/* Versión 2 · El historial de conteos, en el celular (16 · pantalla 6). Los cerrados, con el filtro por sector; uno se
   abre a pantalla completa con sus renglones. Solo se mira. */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, money = FB2.money, C = S["case"] || "";
  var costs = FB2.can("Ver costos"), list = C === "empty" ? [] : DEP.HISTORY, sec = "", F;
  FB2.screen({
    id: "count-history", part: "deposit", tab: "counts", icon: "history", title: "Historial", back: "counts", noTabs: true,
    cases: [["empty", "Sin conteos"], ["open", "Uno abierto"]],
    render: function (fr) { F = fr; draw(); if (C === "open") setTimeout(function () { show(list[1]); }, 200); }
  });
  function draw() {
    var rows = list.filter(function (h) { return !sec || h.sec === sec; });
    F.page.innerHTML = '<div class="dp-pchips"><label class="dp-chip" aria-pressed="' + !!sec + '">' + icon("location") + '<select id="sec"><option value="">Todos los sectores</option>' + D.SECTORS.map(function (s) { return '<option value="' + s.id + '"' + (sec === s.id ? " selected" : "") + ">" + esc(s.name) + "</option>"; }).join("") + "</select></label></div>" +
      (rows.length ? '<div class="p-list">' + rows.map(function (h) { return '<button class="p-row dp-prow" data-h="' + h.id + '"><span class="grow"><span class="t1">' + esc(D.sector(h.sec).name) + '</span><span class="t2">' + h.closed + " · " + h.n + " contados · cerró " + esc(h.closer.split(" ")[0]) + '</span></span><span class="dp-pq"><b class="num">' + h.diffs + ' dif.</b>' + (costs ? '<span class="hint">' + money(h.money) + "</span>" : "") + "</span></button>"; }).join("") + "</div>"
        : '<div class="empty"><div class="art">' + icon("history") + "</div><h3>Todavía no se cerró ningún conteo</h3></div>");
    FB2.iconize(F.page);
    var s = FB2.$("#sec"); s.onchange = function () { sec = s.value; draw(); };
    FB2.$$("[data-h]", F.page).forEach(function (b) { b.onclick = function () { show(list.filter(function (h) { return h.id === b.dataset.h; })[0]); }; });
  }
  function show(h) {
    var ps = D.PRODUCTS.filter(function (p) { return p.sector === h.sec && p.stock != null; }).slice(0, 8);
    FB2.sheet({ title: D.sector(h.sec).name, full: true, back: true, body: '<div class="dp-pband"><span class="t2">Cerrado ' + h.closed + " por " + esc(h.closer.split(" ")[0]) + '</span><b>' + h.diffs + " diferencias" + (costs ? " · " + money(h.money) : "") + "</b></div>" +
      '<div class="p-list">' + ps.map(function (p, k) { var exp = Math.round(p.stock), d = k < h.diffs ? (k % 2 ? 1 : -Math.max(1, Math.round(exp * 0.15))) : 0; return '<button class="p-row dp-prow" data-go="products" data-go-params=\'{"case":"selected","p":"' + p.id + '"}\'><span class="grow"><span class="t1">' + esc(p.desc) + '</span><span class="t2">Contado ' + (exp + d) + " · esperado " + exp + " · " + esc(h.counters[k % h.counters.length].split(" ")[0]) + "</span></span>" + (d ? '<b class="num" style="color:' + (d < 0 ? "var(--bad-fg)" : "inherit") + '">' + (d > 0 ? "+" : "") + d + "</b>" : "") + "</button>"; }).join("") + "</div>" +
      '<p class="hint" style="margin-top:12px">Solo se mira: no se anula ni se reabre.</p>' });
    FB2.wireGo(document.querySelector(".sheet"));
  }
})();
