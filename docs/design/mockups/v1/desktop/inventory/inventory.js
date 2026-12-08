/* Negocio → Inventario (14 · pantalla 10): números de hoy, no dependen del período.
   Con «Ver la ganancia»: el dinero invertido en total, por proveedor y por marca, y cuántos productos
   quedan afuera por estar «sin contar» (R13.1 a R13.3). Con «Ver cómo va el negocio»: «Lo que no
   rota», y los importes solo con «Ver la ganancia» (R13.4, E96). */
(function () {
  "use strict";
  var B = window.BIZ;
  var DAYS = 90;
  var STILL = [
    { desc: "Amoladora angular 115 mm 850 W", brand: "Bremen", sup: "Mayorista Oeste", u: 3, last: "2026-07-14", cost: 58400 },
    { desc: "Sierra copa bimetálica 64 mm", brand: "Ezeta", sup: "Mayorista Oeste", u: 6, last: "2026-06-02", cost: 14200 },
    { desc: "Látex exterior color terracota 10 L", brand: "Alba", sup: "Pinturas Centro", photo: "paint", u: 4, last: "2026-08-21", cost: 61300 },
    { desc: "Llave combinada 32 mm", brand: "Bremen", sup: "Mayorista Oeste", photo: "combination-wrench", u: 5, last: "2026-05-11", cost: 16850.5 },
    { desc: "Mecha copa para madera 54 mm", brand: "Ezeta", sup: "Mayorista Oeste", photo: "drill-bit", u: 7, last: "2026-08-30", cost: 8900 },
    { desc: "Grifería ducha monocomando cromo", brand: "FV", sup: "Sanitarios del Plata", u: 2, last: "2026-04-03", cost: 27950 },
    { desc: "Tarugos nylon S14 × 25", brand: "Fischer", sup: "Distribuidora Sur", photo: "wall-plugs", u: 12, last: "2026-07-29", cost: 3480 },
    { desc: "Cinta métrica 10 m", brand: "Stanley", sup: "Mayorista Oeste", photo: "measuring-tape", u: 4, last: "2026-08-05", cost: 9200 },
    { desc: "Lámpara LED 30 W galponera", brand: "Macroled", sup: "Eléctrica Norte", photo: "lamp", u: 9, last: "Nunca", cost: 3950 },
    { desc: "Tornillos madera 6 × 3\" × 50", brand: "Fixser", sup: "Bulonera Centro", photo: "screws", u: 15, last: "2026-08-19", cost: 2140 }
  ].map(function (r) { r.value = Math.round(r.u * r.cost * 100) / 100; return r; }).sort(function (a, b) { return b.value - a.value; });
  var shown = 8;

  B.explainer("inv-total", function (D) { return { title: "Dinero invertido", lines: [["Productos contados", FB.thousands(D.invested.products)], ["Cada uno: cantidad × costo de la lista vigente, sin IVA", ""]], total: ["Dinero invertido", B.money2(D.invested.total)], note: D.invested.uncounted + " productos «sin contar» no se suman. Los fallados no son stock." }; });

  function lastSale(s) { return s === "Nunca" ? '<span class="t-muted">Nunca se vendió</span>' : B.fmtDate(s) + "/" + s.slice(2, 4) + ' <span class="t-detail" style="display:inline">· hace ' + Math.round((new Date(2026, 11, 8) - B.parse(s)) / 864e5) + " días</span>"; }

  B.mount(function (body, D) {
    var profit = B.can("profit"), I = D.invested, html = "";
    if (B.data === "empty") {
      body.innerHTML = B.empty("package", "Todavía no hay stock contado", "El dinero invertido aparece cuando se cuentan los productos: cantidad por costo. Se cuentan en Depósito → Conteos.", '<button class="btn" data-goto="counts">' + FB.icon("clipboard-list", "icon-s") + "Ir a Conteos</button>");
      return;
    }
    if (profit) {
      var supRows = I.bySup.slice().sort(function (a, b) { return b.v - a.v; });
      var tbl = function (rows, first) {
        return '<table class="table"><thead><tr><th>' + first + '</th><th class="r">Invertido</th><th class="r">Del total</th></tr></thead><tbody>' +
          rows.map(function (r) { return "<tr data-row" + (first === "Proveedor" ? ' data-goto="supplier"' : "") + "><td" + (r.others ? ' class="muted"' : "") + ">" + r.name + '</td><td class="r num">' + B.money2(r.v) + '</td><td class="r num muted">' + B.pct(r.v / I.total) + "</td></tr>"; }).join("") +
          '</tbody><tfoot><tr><td>Total</td><td class="r num">' + B.money2(I.total) + '</td><td class="r num">100 %</td></tr></tfoot></table>';
      };
      html += '<div class="kpis" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)">' +
        B.kpi({ label: "Dinero invertido en stock", icon: "boxes", value: B.money2(I.total), explain: "inv-total", sub: "Lo que cuesta reponerlo hoy: cantidad × costo de la lista vigente, sin IVA · " + FB.thousands(I.products) + " productos" }) +
        '<button class="kpi apart" data-row data-goto="stock"><span class="k-label">' + FB.icon("circle-help", "icon-s") + 'Quedan afuera<span class="go">' + FB.icon("chevron-right", "icon-s") + '</span></span><span class="k-value">' + I.uncounted + "<small>productos sin contar</small></span>" +
        '<span class="k-sub">No se suman porque no se sabe cuántos hay. Verlos en Stock.</span></button></div>' +
        '<div class="grid-2">' + B.tcard({ id: "by-supplier", title: "Por proveedor", sub: "De mayor a menor", body: tbl(supRows, "Proveedor") }) +
        B.tcard({ id: "by-brand", title: "Por marca", sub: "De mayor a menor", body: tbl(I.byBrand, "Marca") }) + "</div>";
    }
    var rows = STILL.slice(0, shown);
    html += B.tcard({ id: "still", title: "Lo que no rota", sub: "Con stock y sin ninguna venta en los últimos " + DAYS + " días (lo fija Administración) · ordenado por lo que vale lo parado", body:
      '<table class="table"><thead><tr><th>Producto</th><th class="r">Cantidad</th><th>Última venta</th>' + (profit ? '<th class="r">Lo parado</th>' : "") + "</tr></thead><tbody>" +
      rows.map(function (r) { return '<tr data-row data-goto="products"><td><div class="prod-cell">' + B.photo(r) + '<div class="tx"><b>' + FB.esc(r.desc) + "</b><span>" + r.brand + " · " + r.sup + '</span></div></div></td><td class="r num">' + FB.qty(r.u) + "</td><td>" + lastSale(r.last) + "</td>" + (profit ? '<td class="r num">' + B.money2(r.value) + "</td>" : "") + "</tr>"; }).join("") +
      "</tbody>" + (profit ? '<tfoot><tr><td colspan="3">Total parado en ' + STILL.length + ' productos</td><td class="r num">' + B.money2(STILL.reduce(function (a, r) { return a + r.value; }, 0)) + "</td></tr></tfoot>" : "") + "</table>",
      more: STILL.length > shown ? '<button class="btn btn-plain sm" data-more>' + FB.icon("chevron-down", "icon-s") + "Ver " + (STILL.length - shown) + " más</button>" : "" });
    body.innerHTML = html;
    var m = FB.$("[data-more]", body); if (m) m.addEventListener("click", function () { shown = 99; B.repaint(); });
  }, { what: "el inventario", fixed: "Números de hoy: el período no cambia esta pestaña", periodName: function () { return "hoy"; } });
})();
