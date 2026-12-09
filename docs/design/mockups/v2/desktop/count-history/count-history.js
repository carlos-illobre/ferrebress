/* Versión 2 · El historial de conteos, en la computadora (16 · pantalla 6). Los cerrados, del más nuevo al más viejo,
   filtrados por sector; uno se abre en una hoja al costado con cada renglón. Solo se mira: un conteo cerrado no se
   anula ni se vuelve a abrir. ↑ ↓ recorren; Enter abre. */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, money = FB2.money, C = S["case"] || "";
  var costs = FB2.can("Ver costos"), list = C === "empty" ? [] : DEP.HISTORY, sec = "", F;
  FB2.screen({
    id: "count-history", part: "deposit", tab: "counts", icon: "history", title: "Historial de conteos", back: "counts",
    crumb: "Depósito › Conteos › Historial", sub: "Los conteos cerrados. Se miran: no se anulan ni se vuelven a abrir.",
    cases: [["empty", "Sin conteos cerrados"], ["open", "Uno abierto"]],
    onKey: onKey,
    render: function (fr) { F = fr; draw(); if (C === "open") setTimeout(function () { show(list[1]); }, 200); }
  });
  function draw() {
    F.page.classList.add("noscroll");
    var cols = "minmax(0,1fr) 130px 200px 150px 90px 90px " + (costs ? "110px " : "") + "24px";
    var rows = list.filter(function (h) { return !sec || h.sec === sec; });
    F.page.innerHTML = '<section class="card" style="flex:1;min-height:0;display:flex;flex-direction:column"><div class="card-h">' + icon("history") + '<h3>Conteos cerrados</h3><span style="flex:1"></span><label class="dp-chip" aria-pressed="' + !!sec + '">' + icon("location") + '<select id="sec" aria-label="Sector"><option value="">Todos los sectores</option>' + D.SECTORS.map(function (s) { return '<option value="' + s.id + '"' + (sec === s.id ? " selected" : "") + ">" + esc(s.name) + "</option>"; }).join("") + "</select></label></div>" +
      (rows.length ? '<div class="grid-h" style="grid-template-columns:' + cols + '"><span>Sector</span><span>Cerrado</span><span>Contaron</span><span>Cerró</span><span class="r">Contados</span><span class="r">Con diferencia</span>' + (costs ? '<span class="r">En pesos</span>' : "") + '<span></span></div><div class="scroll-thin" style="overflow:auto">' +
        rows.map(function (h) { return '<div class="row dp-row" data-row data-h="' + h.id + '" style="grid-template-columns:' + cols + '"><b>' + esc(D.sector(h.sec).name) + '</b><span class="hint">' + h.closed + "</span><span>" + DEP.avatars(h.counters) + ' <span class="hint">' + esc(h.counters.map(function (n) { return n.split(" ")[0]; }).join(", ")) + "</span></span><span>" + esc(h.closer) + '</span><span class="r num">' + h.n + '</span><b class="r num">' + h.diffs + "</b>" + (costs ? '<span class="r num" style="color:' + (h.money < 0 ? "var(--bad-fg)" : "inherit") + '">' + money(h.money) + "</span>" : "") + icon("chevron-right", "ic-16") + "</div>"; }).join("") + "</div>"
        : '<div class="empty"><div class="art">' + icon("history") + "</div><h3>" + (list.length ? "Ningún conteo cerrado de este sector" : "Todavía no se cerró ningún conteo") + "</h3><p>Cuando se cierre uno, queda acá con cada renglón.</p></div>") + "</section>";
    FB2.iconize(F.page);
    var s = FB2.$("#sec"); s.onchange = function () { sec = s.value; draw(); };
    FB2.$$("[data-h]", F.page).forEach(function (r) { r.onclick = function () { show(list.filter(function (h) { return h.id === r.dataset.h; })[0]); }; });
  }
  function show(h) {
    var ps = D.PRODUCTS.filter(function (p) { return p.sector === h.sec && p.stock != null; }).slice(0, 8);
    var rows = ps.map(function (p, k) { var exp = Math.max(0, Math.round(p.stock)), d = k < h.diffs ? (k % 2 ? 1 : -Math.max(1, Math.round(exp * 0.15))) : 0; return { p: p, counted: exp + d, exp: exp, d: d, by: h.counters[k % h.counters.length] }; });
    var cols = "minmax(0,1fr) 64px 64px 60px " + (costs ? "90px " : "") + "110px";
    FB2.sheet({ title: D.sector(h.sec).name + " · " + h.closed, wide: true, body: '<div style="display:grid;gap:12px"><dl class="dp-kv"><dt>Contaron</dt><dd>' + esc(h.counters.join(", ")) + "</dd><dt>Cerró</dt><dd>" + esc(h.closer) + "</dd><dt>Contados</dt><dd>" + h.n + "</dd><dt>Con diferencia</dt><dd>" + h.diffs + "</dd>" + (costs ? "<dt>En pesos</dt><dd>" + money(h.money) + "</dd>" : "") + "</dl>" +
      '<div class="card" style="box-shadow:none;border:1px solid var(--stroke-2)"><div class="grid-h" style="grid-template-columns:' + cols + '"><span>Producto</span><span class="r">Contado</span><span class="r">Esperado</span><span class="r">Dif.</span>' + (costs ? '<span class="r">Pesos</span>' : "") + "<span>Contó</span></div>" +
      rows.map(function (r) { return '<div class="row" style="grid-template-columns:' + cols + '"><a href="#" class="dp-link" data-go="products" data-go-params=\'{"case":"selected","p":"' + r.p.id + '"}\'>' + esc(r.p.desc) + '</a><b class="r num">' + r.counted + '</b><span class="r num">' + r.exp + '</span><b class="r num" style="color:' + (r.d < 0 ? "var(--bad-fg)" : "inherit") + '">' + (r.d ? (r.d > 0 ? "+" : "") + r.d : "—") + "</b>" + (costs ? '<span class="r num">' + (r.d && r.p.c ? money(Math.round(r.p.c * r.d)) : "—") + "</span>" : "") + '<span class="hint">' + esc(r.by.split(" ")[0]) + "</span></div>"; }).join("") + "</div>" +
      '<div class="dp-tl"><div>' + icon("question-circle") + '<span><b>No se contaron: 1</b><span class="hint">Se eligió «No se contó»: quedó como estaba.</span></span></div><div>' + icon("box") + '<span><b>Encontrado sin producto: nada</b></span></div></div>' +
      '<p class="hint">Un conteo cerrado no se anula ni se vuelve a abrir. Para corregir un stock, «Hay N» en Stock.</p></div>' });
    FB2.wireGo(document.querySelector(".sheet"));
  }
  function onKey(e) {
    var rs = FB2.$$(".dp-row", F.page), m = FB2.marked(), i = rs.indexOf(m);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { if (!rs.length) return false; FB2.setMark(rs[i < 0 ? 0 : Math.max(0, Math.min(rs.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))]); return true; }
    if (e.key === "Enter" && m && m.dataset.h) { m.click(); return true; }
    return false;
  }
})();
