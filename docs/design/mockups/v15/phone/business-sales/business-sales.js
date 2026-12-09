/* Negocio → Ventas en el celular (14 · pantalla 8): el total, la cantidad y el promedio con sus
   comparaciones; lo devuelto aparte; el reparto por medio, por persona, por día de la semana y por
   hora (cada uno su tabla, de a una por vez); y «Lo que más se vende». Con «Ver la ganancia», la
   ganancia en pesos y en porcentaje y lo vendido sin costo. */
(function () {
  "use strict";
  var B = window.BIZ;
  var order = "units", fSup = "", fBrand = "", shown = 10, split = "media";

  B.explainer("total", function (D) { return { title: "Total vendido", lines: [["Cobrado en " + D.sales.count + " ventas, con IVA", FB.money(D.sales.total)], ["Anuladas y en espera", "no cuentan"], ["Lo devuelto", "va aparte"]], total: ["Total vendido", FB.money(D.sales.total)] }; });
  B.explainer("count", function (D) { return { title: "Ventas", lines: [["Cobradas", String(D.sales.count + 3)], ["Anuladas", "− 3"]], total: ["Ventas", String(D.sales.count)] }; });
  B.explainer("avg", function (D) { return { title: "Promedio por venta", lines: [["Total vendido", FB.money(D.sales.total)], ["Dividido ventas", String(D.sales.count)]], total: ["Promedio", FB.money(D.sales.avg)] }; });
  B.explainer("returns", function (D) { return { title: "Lo devuelto", lines: [["Devoluciones", String(D.returns.count)], ["Importe", FB.money(D.returns.amount)]], total: ["Lo devuelto", FB.money(D.returns.amount)], note: "No se resta del total: cuenta el día en que se devolvió." }; });
  B.explainer("gross", function (D) { return { title: "Ganancia bruta", lines: [["Vendido sin IVA, con costo", B.cents(D.profit.base)], ["Costo de lo vendido", "− " + B.cents(D.profit.cost)]], total: ["Ganancia bruta", B.cents(D.profit.gross)], note: "Con el costo guardado al vender." }; });
  B.explainer("nocost", function (D) { var sv = Math.round(D.noCost * 0.62 / 100) * 100; return { title: "Vendido sin costo", lines: [["Servicios", FB.money(sv)], ["Ítems libres", FB.money(D.noCost - sv)]], total: ["Sin costo", FB.money(D.noCost)], note: "Cuenta en las ventas; en la ganancia, aparte." }; });

  var SPLITS = { media: ["Medio", "Por medio de pago", "El crédito, por cuotas"], people: ["Persona", "Por persona", "Quien cobró"], weekday: ["Día", "Por día de la semana", ""], hour: ["Hora", "Por hora", "La hora del cobro"] };
  function splitCard(D) {
    var s = D.sales, rows = { media: D.byMedium, people: D.byPerson, weekday: D.byWeekday, hour: D.byHour }[split], avg = split === "weekday" || split === "hour";
    var count = rows.reduce(function (a, r) { return a + r.count; }, 0);
    var tools = '<div class="segmented block bz-seg">' + Object.keys(SPLITS).map(function (k) { return '<button data-split="' + k + '" class="' + (split === k ? "is-selected" : "") + '">' + SPLITS[k][0] + "</button>"; }).join("") + "</div>";
    var body = B.rows(rows.map(function (r) {
      return { lead: split === "media" ? B.dot(r.color) : "", label: r.name, cls: r.count ? "" : "muted", sub: FB.thousands(r.count) + (r.count === 1 ? " venta" : " ventas") + (avg && r.count ? " · promedio " + FB.money(Math.round(r.total / r.count)) : ""), value: FB.money(r.total), value2: avg ? "" : B.pct(r.total / s.total) };
    }), { total: ["Total", FB.money(s.total), FB.thousands(count) + " ventas"] });
    return B.tcard({ id: "split-" + split, title: SPLITS[split][1], sub: split === "weekday" && (D.P.id === "today" || D.P.id === "week") ? "Solo los días del período" : SPLITS[split][2], tools: tools, body: body });
  }
  function rankingCard(D) {
    var profit = B.can("profit");
    var rows = D.ranking.filter(function (r) { return (!fSup || r.sup === fSup) && (!fBrand || r.brand === fBrand); });
    var key = order === "pesos" ? "pesos" : order === "gain" ? "gain" : "units";
    rows.sort(function (a, b) { return (b[key] == null ? -1 : b[key]) - (a[key] == null ? -1 : a[key]); });
    var tools = '<div class="segmented block"><button data-order="units" class="' + (order === "units" ? "is-selected" : "") + '">Unidades</button><button data-order="pesos" class="' + (order === "pesos" ? "is-selected" : "") + '">Pesos</button>' +
      (profit ? '<button data-order="gain" class="' + (order === "gain" ? "is-selected" : "") + '">Ganancia</button>' : "") + "</div>" +
      '<div class="chips"><button class="chip' + (fSup ? " is-selected" : "") + '" data-fsel="sup">' + FB.icon("truck", "icon-s") + (fSup || "Proveedor") + FB.icon("chevron-down", "icon-s") + "</button>" +
      '<button class="chip' + (fBrand ? " is-selected" : "") + '" data-fsel="brand">' + FB.icon("tags", "icon-s") + (fBrand || "Marca") + FB.icon("chevron-down", "icon-s") + "</button>" +
      (fSup || fBrand ? '<button class="chip" data-fclear>' + FB.icon("x", "icon-s") + "Sacar</button>" : "") + "</div>";
    var body = rows.length ? B.rows(rows.slice(0, shown).map(function (r, i) {
      var main = order === "pesos" ? FB.money(r.pesos) : order === "gain" ? (r.gain == null ? "Sin costo" : B.money2(r.gain)) : FB.qty(r.units, r.unit);
      var second = [order !== "units" ? FB.qty(r.units, r.unit) : FB.money(r.pesos)];
      if (profit && order !== "gain") second.push(r.gain == null ? "sin costo" : "gan.&nbsp;" + B.money2(r.gain));
      return { lead: '<span class="rank">' + (i + 1) + "</span>" + B.photo(r), label: '<span class="clamp-2">' + FB.esc(r.desc) + "</span>", sub: r.brand + (r.sup ? " · " + r.sup : "") + '<br><span class="bz-2nd">' + second.join(" · ") + "</span>", value: main, go: r.service || r.free ? null : "products" };
    })) : '<div class="empty" style="padding:24px 16px"><p>Ningún producto de ' + FB.esc(fBrand || fSup) + " se vendió en el período.</p></div>";
    return B.tcard({ id: "ranking", title: "Lo que más se vende", sub: rows.length + " productos · servicios e ítems libres, con su descripción", tools: tools, body: body,
      more: rows.length > shown ? '<button class="btn btn-plain sm" data-more>' + FB.icon("chevron-down", "icon-s") + "Ver " + Math.min(10, rows.length - shown) + " más</button>" : "" });
  }

  B.mount(function (body, D) {
    var s = D.sales, P = D.P, profit = B.can("profit");
    if (B.data === "empty") {
      body.innerHTML = B.empty("receipt", "No hubo ventas " + (P.id === "today" ? "hoy" : "en el período"), "Elegí otro período arriba. Las ventas de hoy, una por una, están en «Ventas del día».", '<button class="btn" data-goto="today-sales">' + FB.icon("receipt", "icon-s") + "Ventas del día</button>");
      return;
    }
    var html = '<div class="kpis">' +
      B.kpi({ wide: true, label: "Total vendido", icon: "receipt", value: FB.money(s.total), explain: "total", cmp: B.cmp(s.total, D.salesPrev && D.salesPrev.total, D.salesYear && D.salesYear.total, { goodUp: true }) }) +
      B.kpi({ label: "Ventas", icon: "shopping-cart", value: FB.thousands(s.count), explain: "count", cmp: B.cmp(s.count, D.salesPrev && D.salesPrev.count, D.salesYear && D.salesYear.count, { goodUp: true }) }) +
      B.kpi({ label: "Promedio", icon: "calculator", value: FB.money(s.avg), explain: "avg", cmp: B.cmp(s.avg, D.salesPrev && D.salesPrev.avg, D.salesYear && D.salesYear.avg, { goodUp: true }) }) +
      (profit ? B.kpi({ label: "Ganancia bruta", icon: "trending-up", value: B.money2(D.profit.gross), explain: "gross", sub: B.pct(D.profit.pct) + " de lo vendido sin IVA", cmp: B.cmp(D.profit.gross, D.profitPrev && D.profitPrev.gross, D.profitYear && D.profitYear.gross, { goodUp: true }) }) : "") +
      B.kpi({ label: "Devuelto, aparte", icon: "rotate-ccw", value: FB.money(D.returns.amount), explain: "returns", apart: true, sub: D.returns.count === 1 ? "1 devolución · no se resta" : D.returns.count + " devoluciones · no se resta" }) +
      (profit ? B.kpi({ label: "Sin costo, aparte", icon: "hand", value: FB.money(D.noCost), explain: "nocost", apart: true, sub: "Servicios e ítems libres" }) : "") + "</div>";
    html += splitCard(D) + rankingCard(D);
    body.innerHTML = html;
    wire(body);
  }, { what: "las ventas" });

  function redraw(sel, fn) {
    var card = FB.$(sel), tmp = FB.h(fn(B.compute.last));
    card.replaceWith(tmp); var rows = FB.$(".bz-rows", tmp); if (rows) rows.classList.add("fade-in");
    FB.decorate(tmp); wire(tmp);
  }
  function wire(root) {
    FB.$$("[data-split]", root).forEach(function (b) { b.addEventListener("click", function () { split = b.dataset.split; redraw('[data-table^="split-"]', splitCard); }); });
    FB.$$("[data-order]", root).forEach(function (b) { b.addEventListener("click", function () { order = b.dataset.order; redraw('[data-table="ranking"]', rankingCard); }); });
    var c = FB.$("[data-fclear]", root); if (c) c.addEventListener("click", function () { fSup = fBrand = ""; shown = 10; redraw('[data-table="ranking"]', rankingCard); });
    var m = FB.$("[data-more]", root); if (m) m.addEventListener("click", function () { shown += 10; redraw('[data-table="ranking"]', rankingCard); });
    FB.$$("[data-fsel]", root).forEach(function (b) {
      b.addEventListener("click", function () {
        var D = B.compute.last, isSup = b.dataset.fsel === "sup";
        var opts = isSup ? B.SUPPLIERS : D.ranking.map(function (r) { return r.brand; }).filter(function (x, i, a) { return a.indexOf(x) === i && x !== "Servicio" && x !== "Ítem libre"; }).sort();
        var cur = isSup ? fSup : fBrand;
        FB.menu({ title: isSup ? "Proveedor" : "Marca", items: [{ icon: isSup ? "truck" : "tags", label: isSup ? "Todos los proveedores" : "Todas las marcas", end: cur ? "" : FB.icon("check", "icon-s"), onClick: function () { if (isSup) fSup = ""; else fBrand = ""; shown = 10; redraw('[data-table="ranking"]', rankingCard); } }, "sep"].concat(opts.map(function (o) {
          return { label: o, end: cur === o ? FB.icon("check", "icon-s") : "", onClick: function () { if (isSup) fSup = o; else fBrand = o; shown = 10; redraw('[data-table="ranking"]', rankingCard); } };
        })) });
      });
    });
  }
})();
