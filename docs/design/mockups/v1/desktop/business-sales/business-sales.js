/* Negocio → Ventas (14 · pantalla 8): el total, la cantidad y el promedio con sus comparaciones; lo
   devuelto aparte; el reparto por medio, por persona, por día de la semana y por hora; y «Lo que más
   se vende». Con «Ver la ganancia», la ganancia en pesos y en porcentaje y lo vendido sin costo. */
(function () {
  "use strict";
  var B = window.BIZ;
  var order = "units", fSup = "", fBrand = "", shown = 12;

  B.explainer("total", function (D) { return { title: "Total vendido", lines: [["Lo cobrado de " + D.sales.count + " ventas, con IVA", FB.money(D.sales.total)], ["Anuladas y en espera", "no cuentan"], ["Lo devuelto", "va aparte"]], total: ["Total vendido", FB.money(D.sales.total)] }; });
  B.explainer("count", function (D) { return { title: "Ventas", lines: [["Cobradas", String(D.sales.count + 3)], ["Anuladas", "− 3"]], total: ["Ventas", String(D.sales.count)] }; });
  B.explainer("avg", function (D) { return { title: "Promedio por venta", lines: [["Total vendido", FB.money(D.sales.total)], ["Dividido ventas", String(D.sales.count)]], total: ["Promedio", FB.money(D.sales.avg)] }; });
  B.explainer("returns", function (D) { return { title: "Lo devuelto", lines: [["Devoluciones", String(D.returns.count)], ["Importe devuelto", FB.money(D.returns.amount)]], total: ["Lo devuelto", FB.money(D.returns.amount)], note: "No se resta del total vendido: cuenta el día en que se devolvió." }; });
  B.explainer("gross", function (D) { return { title: "Ganancia bruta", lines: [["Vendido sin IVA, con costo", B.money2(D.profit.base)], ["Costo de lo vendido", "− " + B.money2(D.profit.cost)]], total: ["Ganancia bruta", B.money2(D.profit.gross)], note: "Con el costo guardado en cada renglón al vender. Lo devuelto descuenta su venta y su costo." }; });
  B.explainer("nocost", function (D) { return { title: "Lo vendido sin costo", lines: [["Servicios", FB.money(Math.round(D.noCost * 0.62 / 100) * 100)], ["Ítems libres", FB.money(D.noCost - Math.round(D.noCost * 0.62 / 100) * 100)]], total: ["Sin costo", FB.money(D.noCost)], note: "Cuenta en las ventas; en la ganancia no se le inventa una." }; });

  function shareTable(rows, total, o) {
    return '<div class="table-scroll"><table class="table"><thead><tr><th>' + o.first + '</th><th class="r">Ventas</th><th class="r">Importe</th><th class="r">' + (o.avg ? "Promedio" : "Del total") + "</th></tr></thead><tbody>" +
      rows.map(function (r) {
        var none = !r.count;
        return "<tr data-row" + (none ? ' class="row-none"' : "") + "><td>" + (o.dot ? B.mediumDot(r.color) : "") + r.name + '</td><td class="r num' + (none ? " muted" : "") + '">' + FB.thousands(r.count) + '</td><td class="r num' + (none ? " muted" : "") + '">' + FB.money(r.total) + '</td><td class="r num muted">' + (o.avg ? (r.count ? FB.money(Math.round(r.total / r.count)) : "—") : B.pct(r.total / total)) + "</td></tr>";
      }).join("") + "</tbody>" +
      '<tfoot><tr><td>Total</td><td class="r num">' + FB.thousands(rows.reduce(function (a, r) { return a + r.count; }, 0)) + '</td><td class="r num">' + FB.money(total) + '</td><td class="r num">' + (o.avg ? FB.money(Math.round(total / rows.reduce(function (a, r) { return a + r.count; }, 0))) : "100 %") + "</td></tr></tfoot></table></div>";
  }

  function rankingHtml(D) {
    var profit = B.can("profit");
    var rows = D.ranking.filter(function (r) { return (!fSup || r.sup === fSup) && (!fBrand || r.brand === fBrand); });
    var key = order === "pesos" ? "pesos" : order === "gain" ? "gain" : "units";
    rows.sort(function (a, b) { return (b[key] == null ? -1 : b[key]) - (a[key] == null ? -1 : a[key]); });
    var brands = D.ranking.map(function (r) { return r.brand; }).filter(function (b, i, a) { return a.indexOf(b) === i && b !== "Servicio" && b !== "Ítem libre"; }).sort();
    var tools = '<div class="segmented" aria-label="Ordenar por">' +
      '<button data-order="units" data-key="U" class="' + (order === "units" ? "is-selected" : "") + '">Unidades</button>' +
      '<button data-order="pesos" data-key="S" class="' + (order === "pesos" ? "is-selected" : "") + '">Pesos</button>' +
      (profit ? '<button data-order="gain" data-key="G" class="' + (order === "gain" ? "is-selected" : "") + '">Ganancia</button>' : "") + "</div>";
    var filters = '<div class="rank-filters"><label class="t-label" for="f-sup">Proveedor</label><select id="f-sup" class="select sm-select" data-key="R"><option value="">Todos</option>' + B.SUPPLIERS.map(function (s) { return "<option" + (s === fSup ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select>" +
      '<label class="t-label" for="f-brand">Marca</label><select id="f-brand" class="select sm-select" data-key="M"><option value="">Todas</option>' + brands.map(function (s) { return "<option" + (s === fBrand ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select>" +
      (fSup || fBrand ? '<button class="btn btn-plain sm" data-clear>' + FB.icon("x", "icon-s") + "Sacar los filtros</button>" : "") + '<span class="spacer"></span><span class="t-detail">' + rows.length + " productos</span></div>";
    var body = filters + (rows.length ? '<table class="table"><thead><tr><th style="width:36px">#</th><th>Producto</th><th class="r" style="width:130px">Unidades</th><th class="r" style="width:150px">Pesos</th>' + (profit ? '<th class="r" style="width:170px">Ganancia</th>' : "") + "</tr></thead><tbody>" +
      rows.slice(0, shown).map(function (r, i) {
        return '<tr data-row data-goto="products"><td class="rank num">' + (i + 1) + '</td><td><div class="prod-cell">' + B.photo(r) + '<div class="tx"><b>' + FB.esc(r.desc) + "</b><span>" + r.brand + (r.sup ? " · " + r.sup : "") + '</span></div></div></td><td class="r num">' + FB.qty(r.units, r.unit) + '</td><td class="r num">' + FB.money(r.pesos) + "</td>" +
          (profit ? '<td class="r">' + (r.gain == null ? '<span class="pill">Sin costo</span>' : '<span class="num">' + B.money2(r.gain) + "</span>") + "</td>" : "") + "</tr>";
      }).join("") + "</tbody></table>"
      : '<div class="empty" style="padding:28px"><p>Ningún producto de ' + (fBrand || fSup) + " se vendió en el período.</p></div>");
    return B.tcard({ id: "ranking", title: "Lo que más se vende", sub: "Ordenado por " + (order === "units" ? "unidades" : order === "pesos" ? "pesos" : "ganancia") + ". Los servicios y los ítems libres van con su descripción.", tools: tools, body: body,
      more: rows.length > shown ? '<button class="btn btn-plain sm" data-more>' + FB.icon("chevron-down", "icon-s") + "Ver " + Math.min(20, rows.length - shown) + " más</button>" : "" });
  }

  B.mount(function (body, D) {
    var s = D.sales, P = D.P, profit = B.can("profit");
    if (B.data === "empty") {
      body.innerHTML = B.empty("receipt", "No hubo ventas " + (P.id === "today" ? "hoy" : "en " + P.label), "Elegí otro período arriba. Las ventas de hoy, una por una, están en «Ventas del día».", '<button class="btn" data-goto="today-sales">' + FB.icon("receipt", "icon-s") + "Ir a Ventas del día</button>");
      return;
    }
    var html = '<div class="kpis" style="grid-template-columns:repeat(' + (profit ? 3 : 4) + ',minmax(0,1fr))">' +
      B.kpi({ label: "Total vendido", icon: "receipt", value: FB.money(s.total), explain: "total", cmp: B.cmp(s.total, D.salesPrev && D.salesPrev.total, D.salesYear && D.salesYear.total, { goodUp: true }) }) +
      B.kpi({ label: "Ventas", icon: "shopping-cart", value: FB.thousands(s.count), explain: "count", cmp: B.cmp(s.count, D.salesPrev && D.salesPrev.count, D.salesYear && D.salesYear.count, { goodUp: true, fmt: function (v) { return FB.thousands(v) + " ventas"; } }) }) +
      B.kpi({ label: "Promedio por venta", icon: "calculator", value: FB.money(s.avg), explain: "avg", cmp: B.cmp(s.avg, D.salesPrev && D.salesPrev.avg, D.salesYear && D.salesYear.avg, { goodUp: true }) }) +
      B.kpi({ label: "Lo devuelto, aparte", icon: "rotate-ccw", value: FB.money(D.returns.amount), explain: "returns", apart: true, sub: D.returns.count === 1 ? "1 devolución" : D.returns.count + " devoluciones · no se resta del total" }) +
      (profit ? B.kpi({ label: "Ganancia bruta", icon: "trending-up", value: B.money2(D.profit.gross), explain: "gross", sub: B.pct(D.profit.pct) + " de lo vendido sin IVA", cmp: B.cmp(D.profit.gross, D.profitPrev && D.profitPrev.gross, D.profitYear && D.profitYear.gross, { goodUp: true, fmt: B.money2 }) }) +
        B.kpi({ label: "Vendido sin costo, aparte", icon: "hand", value: FB.money(D.noCost), explain: "nocost", apart: true, sub: "Servicios e ítems libres: cuentan en las ventas, no en la ganancia" }) : "") +
      "</div>";
    html += '<div class="grid-2"><div class="col">' +
      B.tcard({ id: "media", title: "Por medio de pago", sub: "El crédito, por cuotas", body: shareTable(D.byMedium, s.total, { first: "Medio", dot: true }) }) +
      B.tcard({ id: "weekday", title: "Por día de la semana", sub: P.id === "today" || P.id === "week" ? "Solo los días que tiene el período" : "Lunes a domingo", body: shareTable(D.byWeekday, s.total, { first: "Día", avg: true }) }) +
      '</div><div class="col">' +
      B.tcard({ id: "people", title: "Por persona", sub: "Quien cobró", body: shareTable(D.byPerson, s.total, { first: "Persona" }) }) +
      B.tcard({ id: "hour", title: "Por hora", sub: "La hora en que se cobró", body: shareTable(D.byHour, s.total, { first: "Hora", avg: true }) }) +
      "</div></div>" + rankingHtml(D);
    body.innerHTML = html;
    wire(body);
  }, { what: "las ventas" });

  function wire(body) {
    FB.$$("[data-order]", body).forEach(function (b) { b.addEventListener("click", function () { order = b.dataset.order; redrawRanking(); }); });
    var s1 = FB.$("#f-sup", body), s2 = FB.$("#f-brand", body);
    if (s1) s1.addEventListener("change", function () { fSup = s1.value; shown = 12; redrawRanking(); });
    if (s2) s2.addEventListener("change", function () { fBrand = s2.value; shown = 12; redrawRanking(); });
    var c = FB.$("[data-clear]", body); if (c) c.addEventListener("click", function () { fSup = fBrand = ""; redrawRanking(); });
    var m = FB.$("[data-more]", body); if (m) m.addEventListener("click", function () { shown += 20; redrawRanking(); });
  }
  function redrawRanking() {
    var card = FB.$('.tcard[data-table="ranking"]');
    var wasChosen = card.classList.contains("is-chosen");
    var tmp = FB.h(rankingHtml(B.compute.last));
    card.replaceWith(tmp); if (wasChosen) tmp.classList.add("is-chosen");
    FB.$("tbody", tmp) && FB.$("tbody", tmp).classList.add("fade-in");
    FB.decorate(tmp); wire(tmp.parentNode);
  }
})();
