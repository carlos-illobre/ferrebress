/* El historial y un conteo cerrado en el celular (16 · pantalla 6, R6.9 y R6.10). La lista, del más nuevo al más
   viejo, con el chip de sector; al tocar uno, se abre como página: sus renglones, lo elegido para lo no contado y lo
   encontrado sin producto. Solo se mira: un conteo cerrado no se anula ni se reabre.
   Estados: ?k=k8 (abre uno; k13 es el de Sanitarios recién cerrado) · ?history=list|empty. */
(function () {
  "use strict";
  var D = window.DEPOT, PD = window.PD;
  var empty = D.q.get("history") === "empty";
  var LIST = empty ? [] : [{ id: "k13", sector: "san", closed: "hoy 11:52", by: "lf", who: ["ag", "mp"], counted: 18, diffs: 5, money: -88900 }].filter(function () { return D.q.get("k") === "k13"; }).concat(D.closedCounts);
  var S = { sector: "all" };

  PD.scaffold({ head: "", main: '<div class="dp-chips" data-chips></div><div class="dp-count" data-count></div><div data-list></div>' });

  var FB, $, $$;
  function costs() { return D.can("costs"); }
  function signed(n) { return (n < 0 ? "−" : "+") + FB.money(Math.abs(n)); }
  function render() {
    var el = $("[data-list]"), c = $("[data-chips]"), rows = LIST.filter(function (k) { return S.sector === "all" || k.sector === S.sector; });
    c.hidden = !LIST.length;
    c.innerHTML = '<button class="chip' + (S.sector !== "all" ? " is-selected" : "") + '" data-c>' + (S.sector === "all" ? "Sector" : D.sector(S.sector).name) + (S.sector !== "all" ? '<span class="x" data-x>' + FB.icon("x", "icon-s") + "</span>" : FB.icon("chevron-down", "icon-s")) + "</button>";
    $("[data-c]", c).addEventListener("click", function (e) {
      if (e.target.closest("[data-x]")) { S.sector = "all"; render(); return; }
      PD.pickFrom({ title: "Sector", icon: "layers", current: S.sector, items: [{ value: "all", label: "Todos" }].concat(D.sectors.map(function (s) { return { value: s.id, label: s.name, icon: "layout-grid", end: '<span class="t-detail num">' + LIST.filter(function (k) { return k.sector === s.id; }).length + "</span>" }; })), onPick: function (it) { S.sector = it.value; render(); } });
    });
    if (!LIST.length) { $("[data-count]").innerHTML = ""; el.innerHTML = PD.empty("history", "Todavía no se cerró ningún conteo", "Cuando se cierre el primero, queda acá con cada renglón."); FB.decorate(el); return; }
    $("[data-count]").innerHTML = rows.length ? "<b>" + rows.length + "</b> conteos cerrados · del más nuevo" : "";
    el.innerHTML = rows.length ? '<div class="list">' + rows.map(function (k) {
      return '<button class="item kh-row" data-k="' + k.id + '"><span class="main"><span class="t-row">' + D.sector(k.sector).name + '</span><span class="t-detail">' + k.closed + " · cerró " + D.person(k.by).short + '</span><span class="t-detail">Contaron ' + k.who.map(function (w) { return D.person(w).short; }).join(", ") + " · " + k.counted + ' contados</span></span><span class="end"><span class="num kh-d">' + k.diffs + '</span><small>con dif.</small>' + (costs() ? '<small class="num' + (k.money < 0 ? " neg" : "") + '">' + signed(k.money) + "</small>" : "") + "</span>" + FB.icon("chevron-right", "icon chev") + "</button>";
    }).join("") + "</div>" : PD.empty("search-x", "Ningún conteo cerrado de ese sector", "Probá con otro o sacá el filtro.");
    FB.decorate(el);
    $$("[data-k]", el).forEach(function (b) { b.addEventListener("click", function () { openK(b.dataset.k); }); });
  }
  function openK(id) {
    var k = LIST.filter(function (x) { return x.id === id; })[0]; if (!k) return;
    var base = k.sector === "san" ? D.san.map(function (p) { return { id: p.id, desc: p.desc, code: p.code, unit: p.unit, cost: p.cost, stock: p.expected == null ? 5 : p.expected, photo: p.photo }; }) : D.products.filter(function (p) { return p.sector === k.sector; });
    var rows = k.id === "k13" ? D.san : base.map(function (p, i) { var e = p.stock == null ? 0 : p.stock; return { id: p.id, desc: p.desc, code: p.code, unit: p.unit, cost: p.cost, expected: e, counted: i < k.diffs ? (i % 2 ? e + 1 : Math.max(0, e - 1)) : e, who: k.who[i % k.who.length], when: k.closed.split(" ")[0] + " " + (9 + i % 6) + ":" + (10 + i * 7 % 50), photo: p.photo }; });
    var lines = rows.filter(function (p) { return p.counted != null; }), nc = rows.filter(function (p) { return p.counted == null; });
    lines.sort(function (a, b) { return Math.abs((b.counted - (b.expected || b.counted)) * b.cost) - Math.abs((a.counted - (a.expected || a.counted)) * a.cost); });
    var body = '<div class="kh"><section class="card kh-card"><dl class="facts"><dt>Se cerró</dt><dd>' + k.closed + " · " + D.person(k.by).name.split(" ")[0] + "</dd><dt>Contaron</dt><dd>" + k.who.map(function (w) { return D.person(w).name.split(" ")[0]; }).join(" y ") + "</dd><dt>Contados</dt><dd>" + lines.length + " · " + k.diffs + " con diferencia</dd>" + (costs() ? "<dt>Al costo</dt><dd>" + signed(k.money) + "</dd>" : "") + "</dl></section>" +
      '<div class="notice">' + FB.icon("lock", "icon") + '<div class="grow">Un conteo cerrado no se anula ni se vuelve a abrir. Para corregir un producto, «Hay N» desde Stock.</div></div>' +
      '<div class="po-lh"><span class="t-section">Lo contado</span><span class="t-detail">Por la diferencia</span></div><div class="list">' + lines.map(function (p) {
        var d = p.expected == null ? null : p.counted - p.expected;
        return '<button class="item kh-line" data-pid="' + p.id + '"><span class="main"><span class="t-row clamp-2">' + FB.esc(p.desc) + '</span><span class="t-detail">Contado ' + FB.qty(p.counted, p.unit) + " · " + (p.expected == null ? "estaba sin contar" : "esperado " + FB.qty(p.expected, p.unit)) + '</span><span class="t-detail">' + D.person(p.who).short + " · " + p.when + '</span></span><span class="end">' +
          (d == null ? '<span class="t-detail">primer número</span>' : d ? '<span class="num kh-dd' + (d < 0 ? " neg" : " pos") + '">' + (d > 0 ? "+" : "−") + FB.qty(Math.abs(d), p.unit) + "</span>" + (costs() ? '<small class="num">' + signed(d * p.cost) + "</small>" : "") : '<span class="t-muted">—</span>') + "</span></button>";
      }).join("") + "</div>" +
      (nc.length ? '<div class="po-lh"><span class="t-section">No se contaron</span></div><div class="list">' + nc.map(function (p) { return '<div class="item"><span class="main"><span class="t-row clamp-2">' + FB.esc(p.desc) + '</span></span><span class="end"><span class="pill sm ' + (p.id === "c15" ? "urgent" : "outline") + '">' + (p.id === "c15" ? "No hay ninguno · quedó en 0" : "No se contó") + "</span></span></div>"; }).join("") + "</div>" : "") +
      (k.sector === "san" ? '<div class="po-lh"><span class="t-section">Encontrado sin producto</span></div><div class="list"><div class="item"><span class="tile muted">' + FB.icon("circle-help", "icon") + '</span><span class="main"><span class="t-row">Llave de paso 1" sin marca, sin código</span><span class="t-detail">2 un. · Ana · fue a las anomalías</span></span></div></div>' : "") + "</div>";
    var pg = FB.page({ title: "Conteo de " + D.sector(k.sector).name, back: "Historial", body: body });
    FB.decorate(pg.el);
    $$("[data-pid]", pg.el).forEach(function (b) { b.addEventListener("click", function () { PD.go("products", window.PDATA && window.PDATA.product(b.dataset.pid) ? "p=" + b.dataset.pid : ""); }); });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    render();
    if (D.q.get("k")) openK(D.q.get("k"));
    PD.state("history", "El historial", "history", [["list", "Con conteos cerrados"], ["empty", "Ninguno cerrado"]]);
    D.permState([["costs", "Sin «Ver costos»"]]);
  });
})();
