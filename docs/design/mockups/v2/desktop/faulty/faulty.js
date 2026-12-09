/* Versión 2 · Depósito → Fallados en la computadora (09 · pantalla 5). Lo fallado que espera al proveedor, agrupado
   por proveedor (con su teléfono, para reclamarle), del más viejo al más nuevo. Cada uno se cierra de tres formas
   desde su «…» (Alt + .): «Lo cambió el proveedor», «Lo pagó el proveedor» o «Se descartó», entero o en parte.
   Letras fijas: Alt + B busca · Alt + A abiertos · Alt + C cerrados. ↑ ↓ recorren; Enter abre el «…» del marcado. */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, qty = FB2.qty;
  var adjust = FB2.can("Ajustar stock");
  var F, q = "", closed = S["case"] === "closed", list = S["case"] === "empty" ? [] : DEP.FAULTY.slice();
  var HOW = [["changed", "Lo cambió el proveedor", "arrow-swap", "Lo nuevo entra al stock, como una compra."], ["paid", "Lo pagó el proveedor", "receipt-money", "No mueve stock. Se carga su nota de crédito en Negocio → Proveedores."], ["discarded", "Se descartó", "delete", "No mueve stock. Sale de la lista."]];

  FB2.screen({
    id: "faulty", part: "deposit", tab: "faulty", title: "Fallados", icon: "wrench",
    sub: "Lo que está fallado y espera al proveedor. Reclamalo y, cuando el proveedor responde, cerralo desde su «…».",
    cases: [["closed", "Los cerrados"], ["close", "Cerrando uno"], ["empty", "No hay nada fallado"]],
    dots: function () { return [{ label: closed ? "Ver los abiertos" : "Ver los cerrados", icon: closed ? "wrench" : "checkmark-circle", key: "C", act: function () { setView(!closed); } }]; },
    onKey: onKey,
    render: function (fr) { F = fr; build(); }
  });

  function build() {
    F.page.classList.add("noscroll");
    F.page.innerHTML = '<div class="dp"><section class="card dp-list"><div class="dp-top"><div class="input lg dp-q" data-key="B">' + icon("search") + '<input id="q" placeholder="Buscá por producto o proveedor" autocomplete="off"></div>' +
      '<div class="dp-seg" role="tablist"><button role="tab" data-v="open" data-key="A">' + icon("wrench") + 'Abiertos <span class="count">' + list.length + '</span></button><button role="tab" data-v="closed" data-key="C">' + icon("checkmark-circle") + "Cerrados</button></div></div>" +
      '<div class="dp-rows scroll-thin" data-list></div></section><aside class="dp-side scroll-thin"></aside></div>';
    FB2.iconize(F.page);
    FB2.$("#q").oninput = function () { q = this.value; draw(); };
    FB2.$$("[data-v]", F.page).forEach(function (b) { b.onclick = function () { setView(b.dataset.v === "closed"); }; });
    draw(); side();
    setTimeout(function () { FB2.$("#q").focus(); }, 40);
    if (S["case"] === "close") setTimeout(function () { closeSheet(list[1]); }, 300);
  }
  function setView(c) { closed = c; draw(); }
  function match(x) { if (!q) return true; var p = D.product(x.pid); return D.norm(p.desc + " " + p.brand + " " + DEP.sup(x.sid).name).indexOf(D.norm(q)) >= 0; }
  function draw() {
    FB2.$$("[data-v]", F.page).forEach(function (b) { b.setAttribute("aria-selected", (b.dataset.v === "closed") === closed); });
    var box = FB2.$("[data-list]", F.page);
    if (closed) {
      var cs = DEP.FAULTY_CLOSED.filter(match);
      box.innerHTML = '<div class="grid-h" style="grid-template-columns:40px minmax(0,1fr) 200px 90px 160px"><span></span><span>Producto</span><span>Cómo se cerró</span><span class="r">Cuántos</span><span>Quién y cuándo</span></div>' +
        cs.map(function (x) { var p = D.product(x.pid); return '<div class="row dp-row off" data-row style="grid-template-columns:40px minmax(0,1fr) 200px 90px 160px">' + D.thumb(p) + '<span class="dp-d"><b>' + esc(p.desc) + '</b><span class="hint">' + esc(DEP.sup(x.sid).name) + (x.note ? " · " + esc(x.note) : "") + '</span></span><span class="tag ' + (x.how === "Se descartó" ? "" : "ok") + '">' + icon(x.how === "Se descartó" ? "delete" : x.how === "Lo pagó el proveedor" ? "receipt-money" : "arrow-swap") + x.how + '</span><b class="r num">' + qty(x.qty, p.unit) + '</b><span class="hint">' + esc(x.by) + "<br>" + x.at + "</span></div>"; }).join("") +
        (cs.length ? "" : '<div class="empty"><h3>Nada cerrado con «' + esc(q) + "»</h3></div>");
      FB2.iconize(box); return;
    }
    var xs = list.filter(match);
    if (!xs.length) {
      box.innerHTML = !list.length ? '<div class="empty"><div class="art">' + icon("checkmark-circle") + "</div><h3>No hay nada fallado</h3><p>Algo llega acá cuando un cliente lo devuelve fallado, cuando llega roto en una compra o con «Sacar N» y el motivo «Fallado».</p></div>"
        : '<div class="empty"><div class="art">' + icon("search") + "</div><h3>Nada con «" + esc(q) + "»</h3><p>Se busca por producto o por proveedor.</p></div>";
      FB2.iconize(box); return;
    }
    var by = {}; xs.forEach(function (x) { (by[x.sid] = by[x.sid] || []).push(x); });
    var cols = "40px minmax(0,1fr) 230px 120px 32px";
    box.innerHTML = Object.keys(by).map(function (sid) {
      var g = by[sid].sort(function (a, b) { return b.days - a.days; }), s = DEP.sup(sid), n = g.reduce(function (a, x) { return a + x.qty; }, 0);
      return '<div class="dp-gh"><span class="grow"><h3>' + esc(s.name) + '</h3><span class="count quiet">' + g.length + '</span><span class="t2">' + n + (n === 1 ? " unidad" : " unidades") + " para reclamar</span></span>" +
        (s.phone ? '<a class="dp-link" href="#" data-a="call" data-s="' + sid + '">' + icon("phone") + esc(s.phone) + "</a>" : "") + "</div>" +
        g.map(function (x) { var p = D.product(x.pid);
          return '<div class="row dp-row" data-row data-f="' + x.id + '" style="grid-template-columns:' + cols + '">' + D.thumb(p) +
            '<span class="dp-d"><b>' + esc(p.desc) + '</b><span class="hint">' + esc(x.note || "Sin nota") + "</span></span>" +
            '<span class="dp-d"><span class="hint">' + (x.from.go ? '<a href="#" class="dp-link" data-go="' + x.from.go + '">' + esc(x.from.label) + "</a>" : esc(x.from.label)) + '</span><span class="hint">' + esc(x.by) + " · " + x.at + "</span></span>" +
            '<span class="dp-n"><b class="num">' + qty(x.qty, p.unit) + "</b>" + (x.closed ? '<span class="hint">' + x.closed + " ya cerrados</span>" : x.reopened ? '<span class="tag warn">Reabierto</span>' : '<span class="hint">hace ' + x.days + " días</span>") + "</span>" +
            (adjust ? '<button class="dots-btn" data-dots="row" aria-label="Más del fallado">' + icon("more-horizontal") + "</button>" : "<span></span>") + "</div>"; }).join("");
    }).join("");
    FB2.iconize(box); FB2.wireGo(box);
    FB2.$$("[data-a=call]", box).forEach(function (a) { a.onclick = function (e) { e.preventDefault(); FB2.toast("Llamando a " + esc(DEP.sup(a.dataset.s).name) + "…", { kind: "info", icon: "phone" }); }; });
    FB2.$$("[data-dots=row]", box).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var r = b.closest(".row"); FB2.setMark(r); rowMenu(b, r.dataset.f); }; });
    FB2.$$(".dp-row[data-f]", box).forEach(function (r) { r.onclick = function (e) { if (e.target.closest("a,button")) return; if (adjust) rowMenu(r.querySelector("[data-dots]"), r.dataset.f); }; });
  }
  function side() {
    var s = FB2.$(".dp-side", F.page), n = list.reduce(function (a, x) { return a + x.qty; }, 0), sups = {}; list.forEach(function (x) { sups[x.sid] = 1; });
    s.innerHTML = '<div class="dp-kpis" style="--n:2"><div class="card dp-kpi warn"><span class="lbl">' + icon("wrench") + "Abiertos</span><b>" + n + '</b><span class="hint">de ' + Object.keys(sups).length + " proveedores</span></div>" +
      '<div class="card dp-kpi"><span class="lbl">' + icon("clock") + "El más viejo</span><b>" + (list.length ? Math.max.apply(null, list.map(function (x) { return x.days; })) : 0) + ' días</b><span class="hint">Taladro, Importadora Delta</span></div></div>' +
      '<div class="coach">' + icon("lightbulb") + "<b>Cómo llega algo acá</b><ul><li>Un cliente lo devuelve fallado (Ventas del día → Cambiar o devolver).</li><li>Llega roto en una compra (Recibir → «Llegó roto»).</li><li>Está fallado en el estante: «Sacar N» con el motivo «Fallado».</li></ul><p>Lo fallado no vuelve al stock ni se vende.</p></div>" +
      '<div class="coach">' + icon("arrow-swap") + "<b>Cómo se cierra</b><p>Desde el «…» del fallado, cuando el proveedor responde:</p><ul><li><b>Lo cambió</b>: lo nuevo entra al stock.</li><li><b>Lo pagó</b>: se carga su nota de crédito.</li><li><b>Se descartó</b>: sale sin mover stock.</li></ul><p>Si cambia 2 de 3, cerrás 2 y queda 1 abierto.</p></div>" +
      (adjust ? "" : '<p class="hint">' + icon("lock-closed", "ic-16") + " Cerrar un fallado pide «Ajustar stock».</p>");
    FB2.iconize(s);
  }
  function rowMenu(anchor, id) {
    var x = list.filter(function (y) { return y.id === id; })[0], p = D.product(x.pid);
    FB2.menu(anchor, HOW.map(function (h) { return { label: h[1], icon: h[2], net: true, act: function () { closeSheet(x, h[0]); } }; }).concat([{ sep: true },
      { label: "Cambiarle el proveedor", icon: "building-retail", key: "P", net: true, disabled: (p.s || []).length < 2, why: (p.s || []).length < 2 ? "El producto tiene un solo proveedor" : null, act: function () { changeSup(x); } }]));
  }
  function changeSup(x) {
    var p = D.product(x.pid);
    FB2.menu(null, [{ head: "Proveedores de " + p.desc }].concat(p.s.map(function (s) { return { label: DEP.sup(s.sid).name + (s.sid === x.sid ? " · ahora" : ""), icon: s.sid === x.sid ? "checkmark" : "building-retail", disabled: s.sid === x.sid, act: function () {
      var old = x.sid; x.sid = s.sid; draw(); FB2.toast("Ahora es de " + esc(DEP.sup(s.sid).name) + ".", { undo: function () { x.sid = old; draw(); } }); } }; })));
  }
  function closeSheet(x, how) {
    var p = D.product(x.pid); how = how || "changed";
    var L = FB2.sheet({ title: "Cerrar el fallado", body:
      '<div class="sa-p">' + D.thumb(p) + '<span class="grow"><b>' + esc(p.desc) + '</b><span class="hint">' + esc(DEP.sup(x.sid).name) + " · " + esc(x.from.label) + '</span></span><span class="sa-now"><span class="hint">Abiertos</span><b>' + qty(x.qty, p.unit) + "</b></span></div>" +
      '<div class="field"><span class="label">¿Qué hizo el proveedor?</span><div class="fl-how" role="radiogroup">' + HOW.map(function (h) { return '<button role="radio" data-h="' + h[0] + '" aria-checked="' + (h[0] === how) + '">' + icon(h[2]) + "<span><b>" + h[1] + '</b><span class="hint">' + h[3] + "</span></span></button>"; }).join("") + "</div></div>" +
      '<div class="field"><label for="fq">¿Cuántos?</label><div style="display:flex;gap:12px;align-items:center"><div class="dp-stepper"><button data-s="-1" aria-label="Uno menos">' + icon("subtract") + '</button><input id="fq" value="' + x.qty + '" inputmode="numeric"><button data-s="1" aria-label="Uno más">' + icon("add") + '</button></div><span class="hint">De arranque, todos los abiertos. Bajalo para cerrar una parte: el resto queda abierto.</span></div><span class="err" hidden></span></div>' +
      '<div class="field"><label for="fn">Nota <span class="hint">(opcional)</span></label><div class="input">' + icon("note") + '<input id="fn" placeholder="Ej.: los cambió Rubén en la visita del martes"></div></div><div class="fl-eff msgbar"></div>',
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok">Cerrar</button>' });
    L.el.classList.add("sa");
    var qi = L.el.querySelector("#fq");
    function eff() {
      var n = Number(qi.value), e = L.el.querySelector(".fl-eff"), er = L.el.querySelector(".err"), bad = !(n > 0) || n > x.qty || (p.unit === "un." && n % 1);
      er.hidden = !bad; er.innerHTML = bad ? icon("error-circle") + (n > x.qty ? "Quedan " + x.qty + " abiertos: no se pueden cerrar " + n + "." : "Tiene que ser más que 0, sin decimales.") : ""; FB2.iconize(er);
      L.el.querySelector(".dp-stepper").classList.toggle("bad", bad);
      e.innerHTML = icon("info") + '<span class="grow">' + (how === "changed" ? "Entran <b>" + qty(n || 0, p.unit) + "</b> al stock de " + esc(p.desc) + "." : how === "paid" ? "Al cerrarlo, se abre la ficha de " + esc(DEP.sup(x.sid).name) + " para cargar la nota de crédito." : "Salen de la lista sin mover el stock.") + (n < x.qty && !bad ? " Quedan " + (x.qty - n) + " abiertos." : "") + "</span>";
      FB2.iconize(e);
      L.el.querySelector("[data-a=ok]").textContent = how === "paid" ? "Cerrar e ir a la nota de crédito" : "Cerrar " + (n || 0) + (n === 1 ? " fallado" : " fallados");
      return !bad;
    }
    FB2.$$("[data-h]", L.el).forEach(function (b) { b.onclick = function () { how = b.dataset.h; FB2.$$("[data-h]", L.el).forEach(function (y) { y.setAttribute("aria-checked", y === b); }); eff(); }; });
    FB2.$$("[data-s]", L.el).forEach(function (b) { b.onclick = function () { qi.value = Math.max(0, Math.min(x.qty, Number(qi.value) + Number(b.dataset.s))); eff(); }; });
    qi.oninput = eff; qi.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); L.el.querySelector("[data-a=ok]").click(); } };
    L.el.querySelector("[data-a=ok]").onclick = function () {
      if (!eff()) { qi.focus(); return; }
      var n = Number(qi.value), before = x.qty; x.qty -= n; var gone = x.qty <= 0, idx = list.indexOf(x); if (gone) list.splice(idx, 1);
      L.close(true); draw(); side();
      if (how === "paid") { FB2.go("supplier-account", { "case": "credit" }); return; }
      FB2.toast(n + " de " + esc(p.desc) + ": " + HOW.filter(function (h) { return h[0] === how; })[0][1].toLowerCase() + ".", { undo: function () { x.qty = before; if (gone) list.splice(idx, 0, x); draw(); side(); } });
    };
    eff(); setTimeout(function () { qi.focus(); qi.select(); }, 60);
  }
  function onKey(e) {
    var inQ = document.activeElement && document.activeElement.id === "q";
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      var rows = FB2.$$(".dp-row", F.page), m = FB2.marked(), i = rows.indexOf(m), dir = e.key === "ArrowDown" ? 1 : -1; if (!rows.length) return false;
      FB2.setMark(rows[i < 0 ? (dir > 0 ? 0 : rows.length - 1) : Math.max(0, Math.min(rows.length - 1, i + dir))]); if (!inQ) FB2.$("#q").focus(); return true;
    }
    if (e.key === "Enter") { var mk = FB2.marked(); if (mk && mk.dataset.f && adjust) { rowMenu(mk.querySelector("[data-dots]"), mk.dataset.f); return true; } }
    return false;
  }
})();
