/* Versión 2 · El pedido en el celular (11 · pantalla 3). Arriba el proveedor, el estado y los días; los renglones; abajo,
   al alcance del pulgar, lo que toca hacer: «Mandar» en borrador, «Recibir» si espera mercadería. Lo demás, en el «…». */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, qty = FB2.qty, money = FB2.money;
  var costs = FB2.can("Ver costos"), order = FB2.can("Encargar compras"), recv = DEP.perm("Recibir mercadería");
  var Q = new URLSearchParams(location.search), C = S["case"];
  var BY_CASE = { draft: "P-0148", partial: "P-0146", received: "P-0144", cancelled: "P-0141", incomplete: "P-0139", "": "P-0147" };
  var o = C === "new" ? { id: "P-0149", sid: null, state: "draft", date: "8/12", made: "Hoy 12:05", madeBy: FB2.PEOPLE[S.who].name, lines: [] } : JSON.parse(JSON.stringify(DEP.order(Q.get("o") || BY_CASE[C] || "P-0147")));
  var F;
  FB2.screen({
    id: "purchase-order", part: "deposit", tab: "purchase-orders", title: o.id, noTabs: true, back: function () { FB2.go("purchase-orders"); }, icon: "clipboard-text-ltr", dock: true,
    perm: "Encargar compras", permWhat: "ver los pedidos",
    cases: [["new", "De cero"], ["draft", "Borrador"], ["partial", "En parte"], ["received", "Recibido"], ["cancelled", "Cancelado"]],
    dots: function () {
      var it = [{ label: "PDF", icon: "document-pdf", act: function () { FB2.toast("PDF bajado", { kind: "ok", icon: "arrow-download" }); } }];
      if (o.state !== "draft" && o.state !== "cancelled") it.push({ label: "Volver a mandar", icon: "send", net: true, act: send });
      if (o.state === "draft") it.push({ label: "Borrar el borrador", icon: "delete", danger: true, net: true, act: function () { FB2.confirm({ title: "¿Borrar el borrador?", text: o.lines.length + " renglones.", ok: "Borrar", danger: true }).then(function (y) { if (y) FB2.go("purchase-orders"); }); } });
      if (o.state === "sent") it.push({ label: "Cancelar el pedido", icon: "dismiss-circle", danger: true, net: true, act: function () { end("cancelled"); } });
      if (o.state === "partial") it.push({ label: "Cerrar incompleto", icon: "subtract-circle", net: true, act: function () { end("incomplete"); } });
      return it.filter(function () { return order; });
    },
    render: function (fr) { F = fr; draw(); }
  });
  function cost(l) { var p = D.product(l.pid), s = (p.s || []).filter(function (e) { return e.sid === o.sid; })[0]; return s ? s.cost : p.c; }
  function draw() {
    var s = o.sid ? DEP.sup(o.sid) : null, draft = o.state === "draft";
    if (!s) {
      F.page.innerHTML = '<div class="p-section">¿A qué proveedor?</div><div class="po-sups">' + Object.keys(D.SUPPLIERS).map(function (k) { return D.SUPPLIERS[k]; }).filter(function (x) { return !x.inactive && x.id !== "own"; }).map(function (x) { return '<button class="po-sup" data-s="' + x.id + '">' + icon("building-retail") + "<span><b>" + esc(x.name) + '</b><span class="t2">' + esc(x.phone || "") + "</span></span></button>"; }).join("") + "</div>";
      FB2.iconize(F.page); FB2.$$("[data-s]", F.page).forEach(function (b) { b.onclick = function () { o.sid = b.dataset.s; draw(); }; }); F.dock.innerHTML = ""; return;
    }
    var tot = o.lines.reduce(function (a, l) { return a + (cost(l) || 0) * l.qty; }, 0);
    F.page.innerHTML = '<section class="dp-pband"><span class="t2">' + icon("building-retail", "ic-16") + " " + esc(s.name) + " · " + esc(s.phone) + '</span><div class="row2"><b style="font-size:20px">' + DEP.STATES[o.state][0] + "</b>" + (DEP.late(o) ? '<span class="tag bad">Atrasado</span>' : "") + "</div>" +
      '<span class="t2">' + (o.sent ? "Enviado " + o.sent + (DEP.waiting(o) ? " · hace " + o.days + " días" : "") : "Armado " + o.made) + (o.end ? " · «" + esc(o.end.why) + "»" : "") + "</span>" + (costs && o.lines.length ? '<span class="t2">Costo estimado <b style="color:#fff">' + money(tot) + "</b></span>" : "") + "</section>" +
      (draft ? '<div class="input touch">' + icon("add") + '<input id="add" placeholder="Sumar un producto" autocomplete="off"></div><div class="po-found"></div>' : "") +
      '<div class="p-list">' + (o.lines.length ? o.lines.map(function (l, i) { var p = D.product(l.pid), bx = p.pack ? l.qty / p.pack : null, miss = l.got != null ? Math.max(0, l.qty - l.got) : l.qty;
        return '<div class="p-row" data-i="' + i + '"><span class="grow"><span class="t1">' + esc(p.desc) + '</span><span class="t2">' + (l.cust ? icon("person", "ic-16") + esc(l.cust.split(" ")[0]) + " · " : "") + (draft ? (bx != null ? bx * p.pack + " un." : esc(p.unit)) : (l.got != null ? "llegó " + l.got + " · falta " + miss : "falta " + miss)) + "</span></span>" +
          (draft ? '<div class="dp-stepper"><button data-st="-1" aria-label="Menos">' + icon("subtract") + '</button><input value="' + (bx != null ? bx : l.qty) + '" readonly><button data-st="1" aria-label="Más">' + icon("add") + "</button></div>" : '<b class="num">' + (bx != null ? bx + (bx === 1 ? " caja" : " cajas") : qty(l.qty, p.unit)) + "</b>") + "</div>"; }).join("") : '<div class="empty"><h3>Sin renglones</h3></div>') + "</div>" +
      ((o.purchases || []).length ? '<div class="p-section">Recibido</div><div class="p-list">' + o.purchases.map(function (id) { var c = DEP.purchase(id); return '<button class="p-row dp-prow" data-c="' + id + '">' + icon("vehicle-truck") + '<span class="grow"><span class="t1">' + esc(c.doc) + '</span><span class="t2">' + c.at + "</span></span>" + icon("chevron-right", "dp-chev") + "</button>"; }).join("") + "</div>" : "");
    FB2.iconize(F.page);
    FB2.$$("[data-c]", F.page).forEach(function (b) { b.onclick = function () { FB2.go("purchase", { c: b.dataset.c }); }; });
    FB2.$$("[data-i]", F.page).forEach(function (r) { FB2.$$("[data-st]", r).forEach(function (b) { b.onclick = function () { var l = o.lines[r.dataset.i], p = D.product(l.pid), st = (p.pack || 1) * Number(b.dataset.st);
      if (l.qty + st <= 0) { var i = +r.dataset.i, x = o.lines.splice(i, 1)[0]; draw(); FB2.toast("Quitado", { undo: function () { o.lines.splice(i, 0, x); draw(); } }); return; } l.qty += st; draw(); }; }); });
    var ai = FB2.$("#add"); if (ai) ai.oninput = function () { var box = F.page.querySelector(".po-found"), v = ai.value.trim();
      var mine = v ? D.search(v).filter(function (p) { return !p.kind && (p.s || []).some(function (e) { return e.sid === o.sid; }); }).slice(0, 4) : [];
      box.innerHTML = v ? '<div class="po-drop">' + (mine.length ? mine.map(function (p) { return '<button data-p="' + p.id + '">' + D.thumb(p) + '<span class="dp-d"><b>' + esc(p.desc) + '</b><span class="t2">hay ' + DEP.stockText(p) + "</span></span>" + icon("add") + "</button>"; }).join("") : '<p class="t2" style="padding:10px">No lo vende.</p>') + "</div>" : "";
      FB2.iconize(box); FB2.$$("[data-p]", box).forEach(function (b) { b.onclick = function () { var p = D.product(b.dataset.p); o.lines.push({ pid: p.id, qty: p.pack || 1 }); draw(); FB2.toast("Sumado", { undo: function () { o.lines.pop(); draw(); } }); }; }); };
    F.dock.innerHTML = draft && order ? '<button class="btn touch primary" data-a="send" data-net' + (o.lines.length ? "" : " disabled") + ">" + icon("send", "ic-24") + "Mandar por WhatsApp</button>" : DEP.waiting(o) && recv ? '<button class="btn touch primary" data-a="recv">' + icon("vehicle-truck", "ic-24") + "Recibir</button>" : "";
    F.dock.hidden = !F.dock.innerHTML; FB2.iconize(F.dock);
    var sb = F.dock.querySelector("[data-a=send]"); if (sb) sb.onclick = send;
    var rb = F.dock.querySelector("[data-a=recv]"); if (rb) rb.onclick = function () { FB2.go("receive-goods", { o: o.id }); };
  }
  function send() {
    var B = D.BUSINESS, t = B.name + "\nPedido " + o.id + " · " + o.date + "\n\n" + o.lines.map(function (l) { var p = D.product(l.pid); return p.desc + " × " + (p.pack ? l.qty / p.pack + " cajas" : qty(l.qty, p.unit)); }).join("\n");
    var L = FB2.sheet({ title: "Así sale", body: '<pre class="po-pre">' + esc(t) + "</pre>", foot: '<button class="btn" data-a="pdf">PDF</button><button class="btn primary" data-a="wa">WhatsApp</button>' });
    function done(via) { L.close(true); if (o.state !== "draft") { FB2.toast("Mandado otra vez", { kind: "info" }); return; } var old = JSON.stringify(o); o.state = "sent"; o.sent = "Hoy 12:10"; o.days = 0; o.via = via; draw(); FB2.toast("Enviado", { undo: function () { o = JSON.parse(old); draw(); } }); }
    L.el.querySelector("[data-a=wa]").onclick = function () { done("WhatsApp"); }; L.el.querySelector("[data-a=pdf]").onclick = function () { done("PDF"); };
  }
  function end(st) {
    var L = FB2.sheet({ title: st === "cancelled" ? "¿Cancelar?" : "¿Cerrar incompleto?", body: '<div class="input touch">' + icon("note") + '<input id="why" placeholder="Motivo (opcional)"></div>', foot: '<button class="btn" data-close>Volver</button><button class="btn primary" data-a="ok">' + (st === "cancelled" ? "Cancelar" : "Cerrar") + "</button>" });
    L.el.querySelector("[data-a=ok]").onclick = function () { var old = JSON.stringify(o); o.state = st; o.end = { why: L.el.querySelector("#why").value || "sin motivo" }; L.close(true); draw(); FB2.toast(st === "cancelled" ? "Cancelado" : "Cerrado", { undo: function () { o = JSON.parse(old); draw(); } }); };
  }
})();
