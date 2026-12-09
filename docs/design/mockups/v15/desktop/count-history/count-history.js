/* El historial y un conteo cerrado (16 · pantalla 6, R6.9 y R6.10). La lista, del más nuevo al más viejo,
   filtrada por sector; al abrir uno, sus renglones, lo elegido para lo no contado y lo encontrado sin producto.
   Solo se mira: un conteo cerrado no se anula ni se reabre.
   Estados: ?k=k8 (abre un conteo cerrado; k13 es el de Sanitarios recién cerrado) · ?history=list|empty. */
(function () {
  "use strict";
  var D = window.DEPOT;
  var empty = D.q.get("history") === "empty";
  var LIST = empty ? [] : [{ id: "k13", sector: "san", closed: "hoy 11:52", by: "lf", who: ["ag", "mp"], counted: 18, diffs: 5, money: -88900 }].filter(function () { return D.q.get("k") === "k13"; }).concat(D.closedCounts);
  var S = { sector: "all" };

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = "";
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="dp-list"><div class="dp-bar"><span class="dp-chipsel"><i class="icon-s" data-icon="layout-grid"></i><select id="kh-s" class="select" data-key="R" aria-label="Sector"></select></span><span class="spacer"></span><span class="quiet" data-count></span></div><div class="table-wrap"><table class="table"><thead><tr><th>Sector</th><th>Se cerró</th><th>Contaron</th><th>Lo cerró</th><th class="r">Contados</th><th class="r">Con diferencia</th><th class="go"></th></tr></thead><tbody data-body></tbody></table></div></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  var FB, $, $$, listCtx;
  function costs() { return D.can("costs"); }
  function render() {
    var body = $("[data-body]"), rows = LIST.filter(function (k) { return S.sector === "all" || k.sector === S.sector; });
    if (!LIST.length) { body.innerHTML = '<tr><td colspan="7" style="border:0"><div class="empty"><div class="badge">' + FB.icon("history", "icon-xl") + '</div><div class="t-section">Todavía no se cerró ningún conteo</div></div></td></tr>'; $("[data-count]").textContent = ""; return; }
    body.innerHTML = rows.length ? rows.map(function (k) {
      return '<tr data-row data-k="' + k.id + '"><td class="t-row">' + D.sector(k.sector).name + '</td><td class="num quiet">' + k.closed + '</td><td class="quiet">' + k.who.map(function (w) { return D.person(w).short; }).join(", ") + '</td><td class="quiet">' + D.person(k.by).name + '</td><td class="r num quiet">' + k.counted + '</td><td class="r"><span class="num" style="font-weight:700">' + k.diffs + "</span>" + (costs() ? '<small class="t-detail" style="display:block">' + (k.money < 0 ? "−" : "+") + FB.money(Math.abs(k.money)) + "</small>" : "") + '</td><td class="go">' + FB.icon("chevron-right", "icon-s") + "</td></tr>";
    }).join("") : '<tr><td colspan="7" style="border:0"><div class="empty"><div class="t-section">Ningún conteo cerrado de ese sector</div></div></td></tr>';
    $("[data-count]").innerHTML = "<b>" + rows.length + "</b> cerrados";
    $$("tr[data-k]", body).forEach(function (tr) { tr.addEventListener("click", function () { openK(tr.dataset.k); }); });
  }
  function openK(id) {
    var k = LIST.filter(function (x) { return x.id === id; })[0]; if (!k) return;
    var base = k.sector === "san" ? D.san.map(function (p) { return { id: p.id, desc: p.desc, code: p.code, unit: p.unit, cost: p.cost, stock: p.expected == null ? 5 : p.expected, photo: p.photo }; }) : D.products.filter(function (p) { return p.sector === k.sector; });
    var rows = k.id === "k13" ? D.san : base.map(function (p, i) { var e = p.stock == null ? 0 : p.stock; return { id: p.id, desc: p.desc, code: p.code, unit: p.unit, cost: p.cost, expected: e, counted: i < k.diffs ? (i % 2 ? e + 1 : Math.max(0, e - 1)) : e, who: k.who[i % k.who.length], when: k.closed.split(" ")[0] + " " + (9 + i % 6) + ":" + (10 + i * 7 % 50), photo: p.photo }; });
    var lines = rows.filter(function (p) { return p.counted != null; }), nc = rows.filter(function (p) { return p.counted == null; });
    lines.sort(function (a, b) { return Math.abs((b.counted - (b.expected || b.counted)) * b.cost) - Math.abs((a.counted - (a.expected || a.counted)) * a.cost); });
    var body = '<div class="kh"><dl class="facts kh-facts"><dt>Se cerró</dt><dd>' + k.closed + " · " + D.person(k.by).name + "</dd><dt>Contaron</dt><dd>" + k.who.map(function (w) { return D.person(w).name; }).join(", ") + "</dd><dt>Contados</dt><dd>" + lines.length + " · " + k.diffs + " con diferencia</dd>" + (costs() ? "<dt>Diferencia al costo</dt><dd>" + (k.money < 0 ? "−" : "+") + FB.money(Math.abs(k.money)) + "</dd>" : "") + "</dl>" +
      '<div class="notice">' + FB.icon("lock", "icon") + '<div class="grow">Cerrado: solo se mira</div><button class="help-q" data-help="Un conteo cerrado no se anula ni se vuelve a abrir. Para corregir un producto, «Hay N» desde Stock.">?</button></div>' +
      '<div class="table-wrap"><table class="table dense"><thead><tr><th>Producto</th><th class="r">Contado</th><th class="r">Esperado</th><th class="r">Diferencia</th>' + (costs() ? '<th class="r">En pesos</th>' : "") + "<th>Quién</th></tr></thead><tbody>" + lines.map(function (p) {
        var d = p.expected == null ? null : p.counted - p.expected;
        return '<tr data-pid="' + p.id + '"><td><a class="link kh-prod" href="#" data-go="products">' + FB.esc(p.desc) + '</a><div class="quieter">' + p.code + '</div></td><td class="r num">' + FB.qty(p.counted, p.unit) + '</td><td class="r num t-detail">' + (p.expected == null ? "sin contar" : FB.qty(p.expected, p.unit)) + '</td><td class="r">' + (d == null ? '<span class="t-detail">primer número</span>' : d ? '<span class="num" style="font-weight:800;color:' + (d < 0 ? "var(--error-text)" : "var(--success-text)") + '">' + (d > 0 ? "+" : "−") + FB.qty(Math.abs(d), p.unit) + "</span>" : '<span class="t-muted">—</span>') + "</td>" +
          (costs() ? '<td class="r num">' + (d ? (d < 0 ? "−" : "+") + FB.money(Math.abs(d * p.cost)) : "") + "</td>" : "") + '<td class="t-detail">' + D.person(p.who).short + " · " + p.when + "</td></tr>";
      }).join("") + "</tbody></table></div>" +
      (nc.length ? '<div class="dp-group-head kh-sub"><span class="t-section">No se contaron</span></div><div class="t-detail">' + nc.map(function (p) { return FB.esc(p.desc) + " · " + (p.id === "c15" ? "No hay ninguno (quedó en 0)" : "No se contó"); }).join("<br>") + "</div>" : "") +
      (k.sector === "san" ? '<div class="dp-group-head kh-sub"><span class="t-section">Encontrado sin producto</span></div><div class="t-detail">Llave de paso 1" sin marca, sin código · 2 un. · Ana · fue a las anomalías</div>' : "") + "</div>";
    var dr = FB.drawer({ title: "Conteo de " + D.sector(k.sector).name, subtitle: "Cerrado el " + k.closed.replace("hoy", "08/12"), body: body, foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cerrar <span class="hint">Esc</span></button>' });
    dr.el.classList.add("kh-wide");
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    var sel = $("#kh-s");
    sel.innerHTML = '<option value="all">Todos los sectores</option>' + D.sectors.map(function (s) { return '<option value="' + s.id + '">' + s.name + "</option>"; }).join("");
    sel.addEventListener("change", function () { S.sector = sel.value; render(); });
    listCtx = FB.list($("[data-body]"), { rows: "tr[data-k]", onEnter: function (tr) { openK(tr.dataset.k); } });
    render();
    if (D.q.get("k")) openK(D.q.get("k"));
    D.urlState("history", "El historial", "history", [["list", "Con conteos cerrados"], ["empty", "Ninguno cerrado"]]);
    D.permState([["costs", "Sin «Ver costos»"]]);
  });
})();
