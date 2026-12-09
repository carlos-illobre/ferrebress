/* Versión 2 · El pedido a un proveedor en la computadora (11 · pantalla 3), en cualquiera de sus estados.
   En borrador: sumar productos que vende ese proveedor (buscando o escaneando), cambiar cantidades (en cajas si
   «viene de a N») y quitar renglones; todo se guarda solo, con «Deshacer». Mandarlo muestra antes el texto tal como
   sale. Enviado: recibir contra él, volver a mandarlo o cancelarlo; recibido en parte: cerrarlo como incompleto.
   Letras fijas: Alt + S suma un producto · Alt + W manda por WhatsApp · Alt + R recibe. El PDF, borrar, cancelar y
   cerrar como incompleto, en el «…» del pedido. */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, qty = FB2.qty, money = FB2.money;
  var costs = FB2.can("Ver costos"), order = FB2.can("Encargar compras"), recv = FB2.can("Recibir mercadería");
  var Q = new URLSearchParams(location.search), C = S["case"];
  var BY_CASE = { draft: "P-0148", partial: "P-0146", received: "P-0144", cancelled: "P-0141", incomplete: "P-0139", "": "P-0147" };
  var o = C === "new" ? { id: "P-0149", sid: null, state: "draft", date: "8/12", made: "Hoy 12:05", madeBy: FB2.PEOPLE[S.who].name, lines: [] } : JSON.parse(JSON.stringify(DEP.order(Q.get("o") || BY_CASE[C] || "P-0147")));
  var F, addQ = "";

  FB2.screen({ back: "purchase-orders",
    id: "purchase-order", part: "deposit", tab: "purchase-orders", title: "Pedido " + o.id, icon: "clipboard-text-ltr", perm: "Encargar compras", permWhat: "ver los pedidos a proveedores",
    crumb: "Depósito › Pedidos a proveedores › " + o.id,
    sub: "", cases: [["new", "Armar uno de cero"], ["draft", "Borrador"], ["partial", "Recibido en parte"], ["received", "Recibido"], ["cancelled", "Cancelado"], ["incomplete", "Cerrado incompleto"]],
    dots: function () {
      var it = [{ label: "Bajar el PDF", icon: "document-pdf", key: "P", act: pdf }];
      if (o.state !== "draft" && o.state !== "cancelled") it.push({ label: "Volver a mandar por WhatsApp", icon: "send", key: "V", net: true, perm: "Encargar compras", act: send });
      if (o.state === "draft") it.push({ sep: true }, { label: "Borrar el borrador", icon: "delete", key: "B", danger: true, net: true, perm: "Encargar compras", act: del });
      if (o.state === "sent") it.push({ sep: true }, { label: "Cancelar el pedido…", icon: "dismiss-circle", key: "C", danger: true, net: true, perm: "Encargar compras", act: function () { end("cancelled"); } });
      if (o.state === "partial") it.push({ sep: true }, { label: "Cerrarlo como incompleto…", icon: "subtract-circle", key: "I", net: true, perm: "Encargar compras", act: function () { end("incomplete"); } });
      return it;
    },
    onKey: onKey,
    render: function (fr) { F = fr; build(); }
  });

  function build() { F.page.classList.add("noscroll"); head(); body(); }
  function head() {
    var s = o.sid ? DEP.sup(o.sid) : null;
    F.app.querySelector(".page-head h1").innerHTML = "Pedido " + o.id + (s ? " · " + esc(s.name) : "") + ' <span class="dp-head-tags">' + DEP.stateTag(o.state) + (DEP.late(o) ? '<span class="tag bad">' + icon("clock") + "Atrasado</span>" : "") + "</span>";
    var sub = F.app.querySelector(".ph-sub") || F.app.querySelector(".ph-t").appendChild(FB2.h('<div class="ph-sub"></div>'));
    sub.textContent = o.state === "draft" ? "Borrador: se guarda solo. Revisalo y mandalo por WhatsApp o en PDF; después ya no se edita." :
      o.state === "sent" ? "Enviado hace " + o.days + " días. Cuando llegue la mercadería, recibila contra este pedido." :
      o.state === "partial" ? "Llegó una parte: lo que falta sigue esperando. Si ya no va a llegar, cerralo como incompleto." :
      o.state === "received" ? "Llegó todo. Las compras que lo recibieron están a la derecha." : o.state === "cancelled" ? "Se canceló: no se espera nada." : "Se cerró con faltantes: lo que faltaba ya no va a llegar.";
    FB2.iconize(F.app.querySelector(".page-head"));
    FB2.$$("[data-pa]", F.actions).forEach(function (b) { b.remove(); });
    var dots = F.actions.querySelector("[data-dots=page]");
    function add(html, fn) { var b = FB2.h(html); b.dataset.pa = 1; F.actions.insertBefore(b, dots); b.onclick = fn; return b; }
    if (o.state === "draft" && order) add('<button class="btn primary" data-key="W" data-net' + (o.sid && o.lines.length ? "" : " disabled") + ">" + icon("send") + "Mandar por WhatsApp</button>", send);
    if (DEP.waiting(o) && recv) add('<button class="btn primary" data-key="R">' + icon("vehicle-truck") + "Recibir</button>", function () { FB2.go("receive-goods", { o: o.id }); });
  }
  function body() {
    F.page.innerHTML = '<div class="dp" style="grid-template-columns:minmax(0,1fr) 288px"><section class="card dp-list po-lines"></section><aside class="dp-side scroll-thin"></aside></div>';
    lines(); side();
  }
  function cost(l) { var p = D.product(l.pid), s = (p.s || []).filter(function (e) { return e.sid === o.sid; })[0]; return s ? s.cost : p.c; }
  function lines() {
    var box = FB2.$(".po-lines", F.page), draft = o.state === "draft";
    if (!o.sid) {
      var ss = Object.keys(D.SUPPLIERS).map(function (k) { return D.SUPPLIERS[k]; }).filter(function (s) { return !s.inactive && s.id !== "own"; });
      box.innerHTML = '<div class="card-h"><h3>¿A qué proveedor le pedís?</h3></div><div class="dp-card-b"><p class="hint">Elegilo primero: después se suman solo productos que él vende.</p><div class="po-sups">' +
        ss.map(function (s) { return '<button class="po-sup" data-s="' + s.id + '">' + icon("building-retail") + "<span><b>" + esc(s.name) + '</b><span class="hint">' + (s.seller ? esc(s.seller) + " · " : "") + esc(s.phone || "sin teléfono") + "</span></span></button>"; }).join("") + "</div></div>";
      FB2.iconize(box);
      FB2.$$("[data-s]", box).forEach(function (b) { b.onclick = function () { o.sid = b.dataset.s; head(); lines(); side(); FB2.toast("Pedido a " + esc(DEP.sup(o.sid).name) + ". Ahora sumá los productos.", { kind: "info" }); setTimeout(function () { var i = FB2.$("#add"); if (i) i.focus(); }, 30); }; });
      return;
    }
    var sent = !draft, cols = "minmax(0,1fr) 140px " + (sent ? "72px 72px 96px" : "176px") + (costs ? " 96px" : "") + (draft ? " 32px" : "");
    var tot = o.lines.reduce(function (a, l) { return a + (cost(l) || 0) * l.qty; }, 0);
    box.innerHTML = (draft ? '<div class="dp-top"><div class="input lg dp-q" data-key="S">' + icon("add") + '<input id="add" placeholder="Sumá un producto de ' + esc(DEP.sup(o.sid).name) + ': buscalo o tipeá su código" autocomplete="off"></div><button class="btn lg" data-a="scan">' + icon("barcode-scanner") + 'Escanear</button></div><div class="po-found"></div>' : "") +
      '<div class="dp-rows scroll-thin">' + (o.lines.length ? '<div class="grid-h" style="grid-template-columns:' + cols + '"><span>Producto y código del proveedor</span><span>Para</span>' + (sent ? '<span class="r">Pedido</span><span class="r">Llegó</span><span class="r">Falta</span>' : "<span>Cantidad</span>") + (costs ? '<span class="r">Costo</span>' : "") + (draft ? "<span></span>" : "") + "</div>" : "") +
      o.lines.map(function (l, i) { var p = D.product(l.pid), sp = (p.s || []).filter(function (e) { return e.sid === o.sid; })[0], bx = p.pack ? l.qty / p.pack : null, miss = l.got != null ? Math.max(0, l.qty - l.got) : l.qty;
        return '<div class="row dp-row" data-row data-i="' + i + '" style="grid-template-columns:' + cols + '"><span class="dp-d"><b>' + esc(p.desc) + '</b><span class="hint">' + esc(sp ? sp.code : p.code) + " · " + esc(p.brand) + "</span></span>" +
          "<span>" + (l.cust ? '<span class="tag info">' + icon("person") + esc(l.cust) + "</span>" : '<span class="hint">stock</span>') + "</span>" +
          (sent ? '<b class="r num">' + (bx != null ? bx + (bx === 1 ? " caja" : " cajas") : qty(l.qty, p.unit)) + '</b><span class="r num">' + (l.got != null ? qty(l.got, p.unit) : "—") + '</span><span class="r">' + (o.state === "received" || miss === 0 ? '<span class="tag ok">' + icon("checkmark") + "Completo</span>" : o.state === "cancelled" || o.state === "incomplete" ? '<span class="hint num">' + qty(miss, p.unit) + "</span>" : '<b class="num" style="color:var(--warn-fg)">' + qty(miss, p.unit) + "</b>") + "</span>"
            : '<span class="dp-qty" style="justify-items:start"><span class="stepper"><button data-st="-1" aria-label="Menos">' + icon("subtract") + '</button><input data-q value="' + (bx != null ? bx : l.qty) + '" inputmode="numeric" aria-label="Cantidad"><button data-st="1" aria-label="Más">' + icon("add") + '</button></span><span class="hint">' + (bx != null ? (bx === 1 ? "caja" : "cajas") + " de " + p.pack + " = " + l.qty + " un." : esc(p.unit)) + "</span></span>") +
          (costs ? '<span class="dp-n"><b class="num">' + money((cost(l) || 0) * l.qty) + '</b><span class="hint">' + money(cost(l)) + " c/u</span></span>" : "") +
          (draft ? '<button class="dots-btn" data-dots="row" aria-label="Más del renglón">' + icon("more-horizontal") + "</button>" : "") + "</div>"; }).join("") +
      (!o.lines.length ? '<div class="empty"><div class="art">' + icon("box") + "</div><h3>Todavía no tiene renglones</h3><p>Buscá arriba los productos que le pedís a " + esc(DEP.sup(o.sid).name) + ", o escanealos. Desde Para comprar llegan con la cantidad sugerida.</p></div>" : "") + "</div>" +
      (o.lines.length ? '<div class="dp-foot"><span class="grow hint">' + o.lines.length + " renglones" + (draft ? " · se guarda solo" : "") + "</span>" + (costs ? '<span class="hint">Costo estimado, con la última lista</span><b class="num" style="font-size:18px">' + money(tot) + "</b>" : "") + "</div>" : "");
    FB2.iconize(box);
    if (draft) {
      var ai = FB2.$("#add", box); ai.oninput = function () { addQ = ai.value; found(); };
      ai.onkeydown = function (e) { if (e.key === "Enter") { var f = FB2.$(".po-found [data-p]", box); if (f) { e.preventDefault(); f.click(); } } if (e.key === "Escape" && ai.value) { e.stopPropagation(); ai.value = ""; addQ = ""; found(); } };
      FB2.$("[data-a=scan]", box).onclick = function () { FB2.scanner({ purpose: "el pedido", onRead: function (c) { var p = D.BARCODES[c]; if (p && (p.s || []).some(function (e) { return e.sid === o.sid; })) addLine(p.id); else FB2.toast(p ? esc(DEP.sup(o.sid).name) + " no vende «" + esc(p.desc) + "»." : "Ningún producto tiene ese código.", { kind: "warn" }); } }); };
      FB2.$$(".dp-row", box).forEach(function (r) { var l = o.lines[r.dataset.i], p = D.product(l.pid), qi = r.querySelector("[data-q]");
        function set(v) { if (!(v > 0) || v % 1) { r.querySelector(".stepper").classList.add("bad"); FB2.toast("Va en " + (p.pack ? "cajas" : "unidades") + " enteras, más que 0. Para sacarlo, quitá el renglón.", { kind: "warn" }); return; } var old = l.qty; l.qty = p.pack ? v * p.pack : v; lines(); FB2.toast("Guardado: " + esc(p.desc) + ", " + (p.pack ? v + (v === 1 ? " caja" : " cajas") : qty(l.qty, p.unit)) + ".", { undo: function () { l.qty = old; lines(); }, ms: 3000 }); }
        FB2.$$("[data-st]", r).forEach(function (b) { b.onclick = function () { set(Number(qi.value) + Number(b.dataset.st)); }; });
        qi.onchange = function () { set(Number(qi.value)); }; qi.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); qi.onchange(); } };
        r.querySelector("[data-dots]").onclick = function (e) { e.stopPropagation(); FB2.setMark(r); FB2.menu(e.currentTarget, [{ label: "Quitar el renglón", icon: "delete", key: "Q", danger: true, act: function () { remove(+r.dataset.i); } }]); };
      });
    }
  }
  function found() {
    var box = FB2.$(".po-found", F.page); if (!addQ.trim()) { box.innerHTML = ""; return; }
    var mine = D.search(addQ).filter(function (p) { return !p.kind && (p.s || []).some(function (e) { return e.sid === o.sid; }); }).slice(0, 5);
    box.innerHTML = '<div class="po-drop">' + (mine.length ? mine.map(function (p) { var sp = p.s.filter(function (e) { return e.sid === o.sid; })[0]; return '<button data-p="' + p.id + '">' + D.thumb(p) + '<span class="dp-d"><b>' + esc(p.desc) + '</b><span class="hint">' + esc(sp.code) + " · hay " + DEP.stockText(p) + (p.pack ? " · viene de a " + p.pack : "") + "</span></span>" + (costs ? '<span class="hint num">' + money(sp.cost) + "</span>" : "") + icon("add") + "</button>"; }).join("")
      : '<p class="hint" style="padding:10px 12px">' + esc(DEP.sup(o.sid).name) + " no vende nada con «" + esc(addQ) + "». Solo se suman productos de su lista.</p>") + "</div>";
    FB2.iconize(box);
    FB2.$$("[data-p]", box).forEach(function (b) { b.onclick = function () { addLine(b.dataset.p); }; });
  }
  function addLine(pid) {
    var p = D.product(pid), ex = o.lines.filter(function (l) { return l.pid === pid; })[0];
    if (ex) ex.qty += p.pack || 1; else o.lines.push({ pid: pid, qty: p.pack || 1 });
    addQ = ""; lines(); head();
    FB2.toast("Se sumó «" + esc(p.desc) + "».", { undo: function () { if (ex) ex.qty -= p.pack || 1; else o.lines.pop(); lines(); head(); } });
    setTimeout(function () { FB2.$("#add").focus(); }, 20);
  }
  function remove(i) { var l = o.lines.splice(i, 1)[0]; lines(); head(); FB2.toast("Se quitó «" + esc(D.product(l.pid).desc) + "».", { undo: function () { o.lines.splice(i, 0, l); lines(); head(); } }); }

  function side() {
    var s = FB2.$(".dp-side", F.page), sp = o.sid ? DEP.sup(o.sid) : null, full = o.sid ? (window.CAT.SUPPLIERS.filter(function (x) { return x.id === o.sid; })[0] || {}) : {};
    var tl = [["edit", "Lo armó " + o.madeBy, o.made]];
    if (o.sent) tl.push(["send", "Lo mandó " + o.sentBy + " por " + o.via, o.sent]);
    if (DEP.waiting(o)) tl.push([DEP.late(o) ? "clock" : "timer", "Lleva " + o.days + " días" + (DEP.late(o) ? ": atrasado (más de " + DEP.LATE_DAYS + ")" : ""), "esperando la mercadería"]);
    if (o.end) tl.push([o.state === "cancelled" ? "dismiss-circle" : "subtract-circle", (o.state === "cancelled" ? "Lo canceló " : "Lo cerró ") + o.end.by, o.end.at + " · «" + o.end.why + "»"]);
    s.innerHTML = (sp ? '<section class="card"><div class="card-h"><h3>' + esc(sp.name) + '</h3></div><div class="dp-card-b"><dl class="kv"><dt>Vendedor</dt><dd>' + esc(full.seller || "—") + "</dd><dt>Teléfono</dt><dd>" + esc(sp.phone || "—") + (full.whatsapp ? " · WhatsApp" : "") + "</dd>" + (full.note ? "<dt>Nota</dt><dd>" + esc(full.note) + "</dd>" : "") + "</dl></div></section>" : "") +
      '<section class="card"><div class="card-h"><h3>Qué pasó</h3></div><div class="dp-card-b dp-tl">' + tl.map(function (x) { return "<div>" + icon(x[0]) + "<span><b>" + esc(x[1]) + '</b><span class="hint">' + esc(x[2]) + "</span></span></div>"; }).join("") + "</div></section>" +
      ((o.purchases || []).length ? '<section class="card"><div class="card-h"><h3>Lo que se recibió</h3></div><div class="dp-card-b">' + o.purchases.map(function (id) { var c = DEP.purchase(id); return '<a href="#" class="po-pur" data-go="purchase" data-go-params=\'{"c":"' + id + '"}\'>' + icon("vehicle-truck") + '<span class="dp-d"><b>' + id + " · " + esc(c.doc) + '</b><span class="hint">' + c.at + " · " + esc(c.by) + "</span></span>" + icon("chevron-right", "ic-16") + "</a>"; }).join("") + "</div></section>" : "") +
      (o.state === "draft" ? '<div class="coach">' + icon("lightbulb") + "<b>Qué sale en el pedido</b><p>El nombre del negocio, la fecha y, por renglón, el código del proveedor, la descripción y la cantidad. <b>Nunca los costos.</b></p><p>Lo que es para un cliente se aparta solo para él al recibirlo.</p></div>" : "") +
      (DEP.waiting(o) ? '<div class="coach">' + icon("vehicle-truck") + "<b>Cuando llegue</b><p>Tocá <b>Recibir</b> (Alt + R): los renglones ya vienen cargados con lo que falta. Si llega una parte, el pedido queda «Recibido en parte» y lo demás sigue esperando.</p>" + (o.lines.some(function (l) { return l.cust; }) ? "<p>Lo pedido para un cliente se le aparta solo, y se le puede avisar por WhatsApp.</p>" : "") + "</div>" : "");
    FB2.iconize(s); FB2.wireGo(s);
  }
  function text() {
    var B = D.BUSINESS;
    return B.name + " · " + B.address + "\nPedido " + o.id + " · " + o.date + "/2026\n\n" + o.lines.map(function (l) { var p = D.product(l.pid), sp = (p.s || []).filter(function (e) { return e.sid === o.sid; })[0];
      return (sp ? sp.code : p.code) + "  " + p.desc + "  ×  " + (p.pack ? (l.qty / p.pack) + (l.qty / p.pack === 1 ? " caja" : " cajas") + " (" + l.qty + " un.)" : qty(l.qty, p.unit)); }).join("\n") + "\n\nGracias. Confirmanos la entrega, por favor.";
  }
  function send() {
    var d = FB2.dialog({ title: o.state === "draft" ? "Mandar el pedido" : "Volver a mandar el pedido", icon: "send", body:
      '<p class="hint" style="margin-bottom:10px">Así le llega a ' + esc(DEP.sup(o.sid).name) + " (" + esc(DEP.sup(o.sid).phone) + "). Se abre el WhatsApp de este dispositivo con el texto listo.</p><pre class=\"po-pre\">" + esc(text()) + "</pre>",
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn" data-a="pdf">' + icon("document-pdf") + 'En PDF</button><button class="btn primary" data-a="wa">' + icon("send") + "Abrir WhatsApp</button>" });
    d.el.style.width = "560px";
    d.el.querySelector("[data-a=wa]").onclick = function () { d.close(); sent("WhatsApp"); };
    d.el.querySelector("[data-a=pdf]").onclick = function () { d.close(); pdf(); if (o.state === "draft") sent("PDF"); };
  }
  function sent(via) {
    if (o.state !== "draft") { FB2.toast("Se volvió a mandar por " + via + ".", { kind: "info" }); return; }
    var old = JSON.stringify(o); o.state = "sent"; o.sent = "Hoy 12:10"; o.sentBy = FB2.PEOPLE[S.who].name; o.via = via; o.days = 0; build();
    FB2.toast("Pedido " + o.id + " enviado por " + via + ". Ya no se edita.", { undo: function () { o = JSON.parse(old); build(); } });
  }
  function pdf() { FB2.busy(null, { label: "Armando el PDF…", ms: 900 }).then(function () { FB2.toast("Se bajó «Pedido " + o.id + ".pdf».", { kind: "ok", icon: "arrow-download" }); }); }
  function del() { FB2.confirm({ title: "¿Borrar el borrador " + o.id + "?", text: "Se pierden sus " + o.lines.length + " renglones. Lo de Para comprar sigue ahí.", ok: "Borrar el borrador", danger: true }).then(function (y) { if (y) { FB2.toast("Borrador borrado.", { kind: "info" }); setTimeout(function () { FB2.go("purchase-orders"); }, 600); } }); }
  function end(st) {
    var miss = o.lines.filter(function (l) { return (l.got || 0) < l.qty; }).length;
    var d = FB2.dialog({ title: st === "cancelled" ? "¿Cancelar el pedido " + o.id + "?" : "¿Cerrarlo como incompleto?", icon: st === "cancelled" ? "dismiss-circle" : "subtract-circle", body:
      "<p>" + (st === "cancelled" ? "Ya no se espera nada de " + esc(DEP.sup(o.sid).name) + ". Lo que era para clientes vuelve a Para comprar." : "Lo que falta (" + miss + " renglones) ya no va a llegar y deja de esperarse. Lo recibido queda como está.") + '</p><div class="field" style="margin-top:12px"><label for="why">Motivo <span class="hint">(opcional)</span></label><div class="input">' + icon("note") + '<input id="why" placeholder="Ej.: no tenían stock"></div></div>',
      foot: '<button class="btn" data-close>Volver</button><button class="btn primary" data-a="ok">' + (st === "cancelled" ? "Cancelar el pedido" : "Cerrar como incompleto") + "</button>" });
    setTimeout(function () { d.el.querySelector("#why").focus(); }, 30);
    d.el.querySelector("[data-a=ok]").onclick = function () { var old = JSON.stringify(o), w = d.el.querySelector("#why").value.trim(); d.close(); o.state = st; o.end = { by: FB2.PEOPLE[S.who].name, at: "Hoy 12:12", why: w || "sin motivo" }; build();
      FB2.toast(st === "cancelled" ? "Pedido cancelado." : "Cerrado como incompleto.", { undo: function () { o = JSON.parse(old); build(); } }); };
  }
  function onKey(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { var rs = FB2.$$(".dp-row", F.page), m = FB2.marked(), i = rs.indexOf(m), dir = e.key === "ArrowDown" ? 1 : -1; if (!rs.length) return false; if (document.activeElement.matches("[data-q]")) document.activeElement.blur(); FB2.setMark(rs[i < 0 ? 0 : Math.max(0, Math.min(rs.length - 1, i + dir))]); return true; }
    if (e.key === "Enter") { var mk = FB2.marked(), qi = mk && mk.querySelector("[data-q]"); if (qi) { qi.focus(); qi.select(); return true; } }
    return false;
  }
})();
