/* Negocio → Inventario en el celular (14 · pantalla 10): números de hoy, el período no cambia esta
   pestaña. Con «Ver la ganancia»: el dinero invertido en total, por proveedor y por marca, y cuántos
   productos quedan afuera por estar «sin contar» (R13.1 a R13.3). «Lo que no rota», con lo que vale
   lo parado solo con «Ver la ganancia» (R13.4). */
(function () {
  "use strict";
  var B = window.BIZ;
  var DAYS = 90, shown = 6, by = "sup";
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

  B.explainer("inv-total", function (D) { return { title: "Dinero invertido", lines: [["Productos contados", FB.thousands(D.invested.products)], ["Cada uno: cantidad × costo de la lista vigente, sin IVA", ""]], total: ["Dinero invertido", B.cents(D.invested.total)], note: D.invested.uncounted + " productos «sin contar» no se suman. Los fallados no son stock." }; });
  function lastSale(s) { return s === "Nunca" ? "Nunca se vendió" : "Última venta " + B.fmtDate(s) + "/" + s.slice(2, 4) + " · hace " + Math.round((new Date(2026, 11, 8) - B.parse(s)) / 864e5) + " días"; }

  function investCard(I) {
    var rows = by === "sup" ? I.bySup.slice().sort(function (a, b) { return b.v - a.v; }) : I.byBrand;
    return B.tcard({ id: by === "sup" ? "by-supplier" : "by-brand", title: by === "sup" ? "Por proveedor" : "Por marca", sub: "De mayor a menor",
      tools: '<div class="segmented block"><button data-by="sup" class="' + (by === "sup" ? "is-selected" : "") + '">Por proveedor</button><button data-by="brand" class="' + (by === "brand" ? "is-selected" : "") + '">Por marca</button></div>',
      body: B.rows(rows.map(function (r) { return { label: r.name, cls: r.others ? "muted" : "", value: B.money2(r.v), value2: B.pct(r.v / I.total), go: by === "sup" ? "supplier" : null }; }), { total: ["Total", B.money2(I.total), "100 %"] }) });
  }

  B.mount(function (body, D) {
    var profit = B.can("profit"), I = D.invested, html = "";
    if (B.data === "empty") {
      body.innerHTML = B.empty("package", "Todavía no hay stock contado", "El dinero invertido aparece cuando se cuentan los productos: cantidad por costo. Se cuentan en Depósito → Conteos.", '<button class="btn" data-goto="counts">' + FB.icon("clipboard-list", "icon-s") + "Ir a Conteos</button>");
      return;
    }
    if (profit) {
      html += '<div class="kpis">' + B.kpi({ wide: true, label: "Dinero invertido en stock", icon: "boxes", value: B.money2(I.total), explain: "inv-total", sub: "Lo que cuesta reponerlo hoy: cantidad × costo de la lista vigente, sin IVA · " + FB.thousands(I.products) + " productos" }) + "</div>" +
        '<button class="card bz-out" data-goto="stock"><span class="tile muted">' + FB.icon("circle-help", "icon") + '</span><span class="grow"><b>Quedan afuera ' + I.uncounted + ' productos</b><small>No se suman porque no se sabe cuántos hay. Verlos en Stock.</small></span>' + FB.icon("chevron-right", "icon-s") + "</button>";
      html += investCard(I);
    }
    var rows = STILL.slice(0, shown);
    html += B.tcard({ id: "still", title: "Lo que no rota", sub: "Con stock y sin ninguna venta en los últimos " + DAYS + " días (lo fija Administración)" + (profit ? " · ordenado por lo que vale lo parado" : ""),
      body: B.rows(rows.map(function (r) { return { lead: B.photo(r), label: '<span class="clamp-2">' + FB.esc(r.desc) + "</span>", sub: lastSale(r.last), value: profit ? B.money2(r.value) : FB.qty(r.u), value2: profit ? FB.qty(r.u) : "", go: "products" }; }),
        profit ? { total: ["Total parado en " + STILL.length + " productos", B.money2(STILL.reduce(function (a, r) { return a + r.value; }, 0))] } : null),
      more: STILL.length > shown ? '<button class="btn btn-plain sm" data-more>' + FB.icon("chevron-down", "icon-s") + "Ver " + (STILL.length - shown) + " más</button>" : "" });
    body.innerHTML = html;
    var m = FB.$("[data-more]", body); if (m) m.addEventListener("click", function () { shown = 99; B.repaint(); });
    FB.$$("[data-by]", body).forEach(function (b) { b.addEventListener("click", function () { by = b.dataset.by; var card = FB.$('[data-table="by-supplier"], [data-table="by-brand"]', body), tmp = FB.h(investCard(I)); card.replaceWith(tmp); FB.$(".bz-rows", tmp).classList.add("fade-in"); FB.decorate(tmp); FB.$$("[data-by]", tmp).forEach(function (x) { x.addEventListener("click", function () { by = x.dataset.by; B.repaint(); }); }); }); });
  }, { what: "el inventario", fixed: "Números de hoy · el período no aplica acá", periodName: function () { return "hoy"; } });
})();
