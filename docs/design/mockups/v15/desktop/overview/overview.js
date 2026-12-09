/* Negocio → Resumen (14 · pantalla 7): el resumen en palabras, las ventas con sus comparaciones, el
   único gráfico y, con «Ver la ganancia», la ganancia, los gastos, el resultado, lo invertido y lo
   que se debe y nos deben. Cada número lleva a su pestaña (R10.6). */
(function () {
  "use strict";
  var B = window.BIZ;

  function sentences(D) {
    var P = D.P, s = D.sales, out = [];
    var when = { today: "Hoy", week: "Esta semana", month: "Este mes", year: "Este año" }[P.id] || "Del " + P.label;
    var ch = D.salesPrev && D.salesPrev.total ? (s.total - D.salesPrev.total) / D.salesPrev.total : null;
    out.push(when + " se vendieron " + FB.money(s.total) + (ch == null ? "." : ", un " + B.pct(Math.abs(ch)) + (ch >= 0 ? " más" : " menos") + " que " + (P.id === "today" ? "ayer hasta las " + B.stamp : P.id === "year" ? "el año pasado a esta altura" : P.id === "range" ? "en los días anteriores" : "en los mismos días " + (P.id === "week" ? "de la semana pasada" : "del mes pasado")) + "."));
    var top = D.byMedium.slice().sort(function (a, b) { return b.total - a.total; })[0];
    out.push("El medio más usado fue " + (top.name === "Efectivo" ? "el efectivo" : top.name.toLowerCase()) + ": " + B.pct(top.total / s.total, 0) + " de lo vendido.");
    var best = D.ranking.slice().sort(function (a, b) { return b.units - a.units; })[0];
    if (best) out.push("Lo más vendido fue «" + best.desc + "», " + FB.qty(best.units, best.unit) + (best.unit ? "." : ""));
    if (B.can("profit")) {
      out.push("La ganancia bruta fue " + B.money2(D.profit.gross) + " y, con los gastos, el resultado da " + B.money2(D.result) + ".");
      out.push("Los clientes atrasados deben " + FB.money(D.customers.late) + ", y a proveedores vencen " + FB.money(B.sum(D.debt, "d7")) + " en los próximos 7 días.");
    }
    return out;
  }

  B.explainer("total", function (D) {
    return { title: "Total vendido", lines: [["Lo cobrado de " + D.sales.count + " ventas, con IVA", FB.money(D.sales.total)], ["Ventas anuladas o en espera", "no cuentan"], ["Cobros de cuenta corriente", "no son ventas"]], total: ["Total vendido", FB.money(D.sales.total)], note: "Con recargos, descuentos y redondeo, como se cobró. Lo devuelto va aparte." };
  });
  B.explainer("count", function (D) { return { title: "Cantidad de ventas", lines: [["Ventas cobradas", String(D.sales.count + 3)], ["Anuladas", "− 3"]], total: ["Ventas", String(D.sales.count)] }; });
  B.explainer("avg", function (D) { return { title: "Promedio por venta", lines: [["Total vendido", FB.money(D.sales.total)], ["Dividido ventas", String(D.sales.count)]], total: ["Promedio", FB.money(D.sales.avg)] }; });
  B.explainer("gross", function (D) {
    return { title: "Ganancia bruta", lines: [["Vendido sin IVA, con costo", B.cents(D.profit.base)], ["Costo de lo vendido", "− " + B.cents(D.profit.cost)]], total: ["Ganancia bruta", B.cents(D.profit.gross)], note: "Con el costo guardado en cada renglón al vender. Lo vendido sin costo (" + FB.money(D.noCost) + ") va aparte." };
  });
  B.explainer("result", function (D) {
    return { title: "Resultado", lines: [["Ganancia bruta", B.cents(D.profit.gross)], ["Gastos del período", "− " + B.cents(D.expenses)]], total: ["Resultado", B.cents(D.result)], note: "Los retiros del dueño (" + FB.money(D.ownerWithdrawals) + ") no restan: van aparte." };
  });
  B.explainer("expenses", function (D) {
    var caja = B.expensesIn(D.P.from, D.P.to).filter(function (e) { return e.cash && !e.voided; }).reduce(function (a, e) { return a + e.amount; }, 0);
    return { title: "Gastos del período", lines: [["Cargados en Gastos", B.cents(D.expenses - caja)], ["De la caja", B.cents(caja)]], total: ["Gastos", B.cents(D.expenses)], note: "Sin los anulados." };
  });
  B.explainer("invested", function (D) { return { title: "Dinero invertido", lines: [["Productos contados", String(D.invested.products)], ["Cantidad × costo de la lista vigente, sin IVA", B.cents(D.invested.total)]], total: ["Dinero invertido", B.cents(D.invested.total)], note: D.invested.uncounted + " productos «sin contar» quedan afuera." }; });
  B.explainer("debt", function (D) { return { title: "Deuda con proveedores", lines: D.debt.filter(function (r) { return r.debt; }).map(function (r) { return [r.name, FB.money(r.debt)]; }), total: ["Deuda a hoy", FB.money(B.sum(D.debt, "debt"))], note: "El saldo a favor (" + FB.money(B.sum(D.debt, "credit")) + ") va aparte: no se resta." }; });
  B.explainer("d7", function (D) { return { title: "Vence en los próximos 7 días", lines: D.debt.filter(function (r) { return r.d7; }).map(function (r) { return [r.name, FB.money(r.d7)]; }), total: ["Vence en 7 días", FB.money(B.sum(D.debt, "d7"))], note: "Lo ya vencido (" + FB.money(B.sum(D.debt, "overdue")) + ") va aparte, en Compras." }; });
  B.explainer("owe", function (D) { return { title: "Lo que deben los clientes", lines: [["Al día", FB.money(D.customers.owe - D.customers.late)], ["Atrasado", FB.money(D.customers.late)]], total: ["Deben", FB.money(D.customers.owe)], note: "De 23 clientes con cuenta corriente." }; });

  /* El único gráfico: barras de ventas, el período anterior en contorno y la ganancia en línea */
  function drawChart(host, C, withProfit, P) {
    var W = host.clientWidth - 24, H = 236, padL = 52, padB = 26, padT = 8;
    var n = C.cur.length, max = Math.max.apply(null, C.cur.concat(C.prev)) || 1;
    var raw = max / 4, mag = Math.pow(10, Math.floor(Math.log10(raw))), step = [1, 2, 2.5, 5, 10].map(function (k) { return k * mag; }).filter(function (k) { return k >= raw; })[0];
    var top = step * 4;
    var plotW = W - padL, plotH = H - padB - padT, bw = plotW / n;
    var y = function (v) { return padT + plotH - v / top * plotH; };
     var short = function (v) { return v >= 1e6 ? "$ " + String(+(v / 1e6).toFixed(2)).replace(".", ",") + " M" : v >= 1e3 ? "$ " + Math.round(v / 1e3) + " mil" : "$ 0"; };
    var g = "", ticks = 4;
    for (var t = 0; t <= ticks; t++) { var v = top / ticks * t; g += '<line x1="' + padL + '" x2="' + W + '" y1="' + y(v) + '" y2="' + y(v) + '"/>'; }
    var axis = ""; for (t = 0; t <= ticks; t++) axis += '<text x="' + (padL - 8) + '" y="' + (y(top / ticks * t) + 4) + '" text-anchor="end">' + short(top / ticks * t) + "</text>";
    var cols = "", gap = Math.min(10, bw * 0.18), inner = bw - gap * 2, half = inner / 2;
    C.labels.forEach(function (l, i) {
      var x0 = padL + i * bw;
      var hc = Math.max(0, padT + plotH - y(C.cur[i])), hp = Math.max(0, padT + plotH - y(C.prev[i]));
      cols += '<g class="col-g" data-i="' + i + '"><rect class="hover-bg" x="' + (x0 + 2) + '" y="' + padT + '" width="' + (bw - 4) + '" height="' + plotH + '" rx="6"/>' +
        (hp ? '<rect class="bar-prev" x="' + (x0 + gap + 1) + '" y="' + (y(C.prev[i]) + 1) + '" width="' + (half - 3) + '" height="' + Math.max(0, hp - 1) + '" rx="3"/>' : "") +
        (hc ? '<path class="bar-cur" d="' + roundTop(x0 + gap + half + 1, y(C.cur[i]), half - 2, hc, 3) + '"/>' : "") +
        '<text x="' + (x0 + bw / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + l + "</text>" +
        '<rect class="hit" x="' + x0 + '" y="0" width="' + bw + '" height="' + H + '"/></g>';
    });
    var line = "", dots = "";
    if (withProfit) {
      var pts = C.profit.map(function (v, i) { return [padL + i * bw + bw / 2, y(v)]; });
      line = '<path class="profit-line" d="M' + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L") + '"/>';
      dots = pts.map(function (p) { return '<circle class="profit-dot" cx="' + p[0] + '" cy="' + p[1] + '" r="4.5"/>'; }).join("");
    }
    host.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Ventas por ' + (C.byMonth ? "mes" : "día") + ' contra el período anterior"><g class="grid">' + g + '</g><g class="axis">' + axis + "</g>" + cols.replace(/<text/g, '<text class="axis-t"') + line + dots + "</svg>" + '<div class="chart-tip"></div>';
    FB.$$("text.axis-t", host).forEach(function (tx) { tx.setAttribute("style", "font:600 12px var(--font);fill:var(--text-3)"); });
    var tip = FB.$(".chart-tip", host);
    FB.$$(".col-g", host).forEach(function (cg) {
      cg.addEventListener("mouseenter", function () {
        var i = +cg.dataset.i; cg.classList.add("is-hover");
        tip.innerHTML = "<b>" + (C.byMonth ? B.cap(B.MONTHS[i]) : C.labels[i]) + "</b>" +
          '<div class="l"><span>' + B.mediumDot("series-sales") + "Ventas</span><span>" + FB.money(C.cur[i]) + "</span></div>" +
          '<div class="l"><span><span class="medium-dot" style="border:2px solid var(--series-prev)"></span>Período anterior</span><span>' + FB.money(C.prev[i]) + "</span></div>" +
          (withProfit ? '<div class="l"><span>' + B.mediumDot("series-profit") + "Ganancia bruta</span><span>" + FB.money(C.profit[i]) + "</span></div>" : "");
        var x = padL + i * bw + bw / 2 + 16; if (x + 230 > W) x = x - 250;
        tip.style.left = x + "px"; tip.style.top = "16px"; tip.classList.add("is-in");
      });
      cg.addEventListener("mouseleave", function () { cg.classList.remove("is-hover"); tip.classList.remove("is-in"); });
    });
  }
  function roundTop(x, y, w, h, r) { r = Math.min(r, w / 2, h); return "M" + x + " " + (y + h) + " V" + (y + r) + " Q" + x + " " + y + " " + (x + r) + " " + y + " H" + (x + w - r) + " Q" + (x + w) + " " + y + " " + (x + w) + " " + (y + r) + " V" + (y + h) + " Z"; }
  function chartTable(C, withProfit) {
    return '<table class="table"><thead><tr><th>' + (C.byMonth ? "Mes" : "Día") + '</th><th class="r">Ventas</th><th class="r">Período anterior</th>' + (withProfit ? '<th class="r">Ganancia bruta</th>' : "") + "</tr></thead><tbody>" +
      C.labels.map(function (l, i) { return "<tr data-row><td>" + (C.byMonth ? B.cap(B.MONTHS[i]) : l) + '</td><td class="r">' + FB.moneyHtml(C.cur[i]) + '</td><td class="r">' + FB.moneyHtml(C.prev[i]) + "</td>" + (withProfit ? '<td class="r">' + FB.moneyHtml(C.profit[i]) + "</td>" : "") + "</tr>"; }).join("") + "</tbody></table>";
  }


  /* 14 · R18.2: en el núcleo, en lugar del gráfico, el reparto por medio de pago */
  function mediaCard(D) {
    var tot = D.sales.total || 1;
    return B.tcard({ id: "media", title: "Por medio de pago", noDownload: true, body: '<div class="figs">' + D.byMedium.filter(function (m) { return m.total; }).map(function (m) {
      return '<div class="fig"><span>' + B.mediumDot(m.color) + m.name + '</span><span class="v num">' + FB.money(m.total) + ' <small class="quieter">' + B.pct(m.total / tot, 0) + "</small></span></div>"; }).join("") + "</div>" });
  }
  var asTable = false;
  B.mount(function (body, D) {
    var P = D.P, s = D.sales, profit = B.can("profit"), debt = B.can("debt");
    var empty = B.data === "empty", full = B.full();
    var html = "";
    // 1.5: el resumen en palabras, una línea; el resto, en un desplegable
    if (!empty && full) { var ws = sentences(D); html += '<div class="words"><span class="ico">' + FB.icon("sparkles", "icon-s") + '</span><div class="grow"><div class="w-first">' + ws[0] + "</div>" + (ws.length > 1 ? '<details class="disclosure"><summary>' + (ws.length - 1) + ' más</summary><div class="disclosure-body"><ul>' + ws.slice(1).map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></div></details>" : "") + "</div></div>"; }
    if (empty) html += B.empty("chart-column", "No hubo ventas " + (P.id === "today" ? "hoy" : "en " + P.label), "Elegí otro período para ver cómo va el negocio. Lo que se debe y lo invertido se ven igual.", '<div style="display:flex;gap:8px"><button class="btn" data-pick="month">Este mes</button><button class="btn" data-pick="year">Este año</button></div>');
    else html += '<div class="kpis" style="grid-template-columns:repeat(' + (profit ? 4 : 3) + ',minmax(0,1fr))">' +
      B.kpi({ label: "Total vendido", icon: "receipt", value: FB.money(s.total), explain: "total", go: B.coreGo("business-sales"), cmp: B.cmp(s.total, D.salesPrev && D.salesPrev.total, D.salesYear && D.salesYear.total, { goodUp: true }) }) +
      B.kpi({ label: "Ventas", icon: "shopping-cart", value: FB.thousands(s.count), explain: "count", go: B.coreGo("business-sales"), cmp: B.cmp(s.count, D.salesPrev && D.salesPrev.count, D.salesYear && D.salesYear.count, { goodUp: true, fmt: function (v) { return FB.thousands(v) + " ventas"; } }) }) +
      B.kpi({ label: "Promedio por venta", icon: "calculator", value: FB.money(s.avg), explain: "avg", go: B.coreGo("business-sales"), cmp: B.cmp(s.avg, D.salesPrev && D.salesPrev.avg, D.salesYear && D.salesYear.avg, { goodUp: true }) }) +
      (profit ? B.kpi({ label: "Ganancia bruta", icon: "trending-up", value: B.money2(D.profit.gross), explain: "gross", go: B.coreGo("business-sales"), sub: B.pct(D.profit.pct) + " de lo vendido sin IVA", cmp: B.cmp(D.profit.gross, D.profitPrev && D.profitPrev.gross, D.profitYear && D.profitYear.gross, { goodUp: true, fmt: B.money2 }) }) : "") +
      "</div>";
    var chart = empty ? "" : !full ? mediaCard(D) : '<section class="tcard chart-card" data-table="chart" data-table-name="Ventas por ' + (D.chart.byMonth ? "mes" : "día") + '">' +
      '<div class="tcard-head"><div class="titles"><h3>Ventas por ' + (D.chart.byMonth ? "mes" : "día") + "</h3><p>" + B.cap(P.label) + " contra " + P.prevLabel + "</p></div>" +
      '<div class="chart-tools"><div class="segmented"><button data-view="chart" class="' + (asTable ? "" : "is-selected") + '">' + FB.icon("chart-column", "icon-s") + 'Gráfico</button><button data-view="table" data-key="T" class="' + (asTable ? "is-selected" : "") + '">' + FB.icon("list", "icon-s") + "Tabla</button></div>" +
      '<button class="btn btn-plain sm" data-download="chart">' + FB.icon("download", "icon-s") + 'Bajar planilla<span class="key" data-scope="screen">B</span></button></div></div>' +
      '<div class="legend chart-legend"><span><i style="background:var(--series-sales)"></i>Ventas</span><span><i class="ghost"></i>Período anterior</span>' + (profit ? '<span><i class="line" style="background:var(--series-profit)"></i>Ganancia bruta</span>' : "") + "</div>" +
      (asTable ? '<div class="chart-table">' + chartTable(D.chart, profit) + "</div>" : '<div class="chart"></div>') + "</section>";
    var right = "";
    if (profit) {
      right += B.tcard({ id: "result", title: "Ganancia y resultado", sub: B.cap(P.label), noDownload: true, body: '<div class="figs">' +
        '<div class="fig" data-row data-goto="business-sales"><span>Ganancia bruta</span><span class="v explain num" data-explain="gross">' + B.money2(D.profit.gross) + "</span></div>" +
        '<div class="fig" data-row data-goto="expenses"><span>Gastos</span><span class="v explain num" data-explain="expenses">− ' + B.money2(D.expenses) + "</span></div>" +
        '<div class="fig total big" data-row data-goto="expenses"><span>Resultado</span><span class="v explain num" data-explain="result" style="color:var(--' + (D.result >= 0 ? "success" : "error") + '-text)">' + B.money2(D.result) + "</span></div>" +
        '<div class="fig" style="font-size:14px"><span>Retiros del dueño, aparte</span><span class="v num">' + FB.money(D.ownerWithdrawals) + "</span></div></div>" });
      right += B.tcard({ id: "money", title: "A hoy", sub: "No dependen del período", noDownload: true, body: '<div class="figs">' +
        (full ? '<div class="fig" data-row data-goto="inventory"><span>Dinero invertido en stock</span><span class="v explain num" data-explain="invested">' + B.money2(D.invested.total) + "</span></div>" : "") +
        '<div class="fig" data-row data-goto="business-purchases"><span>Deuda con proveedores</span><span class="v explain num" data-explain="debt">' + FB.money(B.sum(D.debt, "debt")) + "</span></div>" +
        '<div class="fig" data-row data-goto="business-purchases"><span>Vence en 7 días</span><span class="v explain num" data-explain="d7" style="color:var(--urgent-text)">' + FB.money(B.sum(D.debt, "d7")) + "</span></div>" +
        '<div class="fig" data-row data-goto="to-remember"><span>Deben los clientes</span><span class="v explain num" data-explain="owe">' + FB.money(D.customers.owe) + "</span></div>" +
        '<div class="fig" data-row data-goto="to-remember"><span>De eso, atrasado</span><span class="v num" style="color:var(--error-text)">' + FB.money(D.customers.late) + "</span></div>" +
        '<div class="fig" data-row data-goto="to-remember"><span>Saldo a favor de clientes</span><span class="v num">' + FB.money(D.customers.credit) + "</span></div></div>" +
        '<div class="more"><button class="btn btn-plain sm" data-goto="to-remember" data-key="R">' + FB.icon("bell", "icon-s") + "Ir a «Para recordar»</button></div>" });
    } else if (debt) {
      right += B.tcard({ id: "money", title: "Proveedores, a hoy", noDownload: true, body: '<div class="figs"><div class="fig" data-row data-goto="business-purchases"><span>Deuda con proveedores</span><span class="v explain num" data-explain="debt">' + FB.money(B.sum(D.debt, "debt")) + '</span></div><div class="fig" data-row data-goto="business-purchases"><span>Vence en 7 días</span><span class="v explain num" data-explain="d7">' + FB.money(B.sum(D.debt, "d7")) + "</span></div></div>" });
    }
    html += right ? '<div class="grid-main"><div class="col">' + chart + '</div><div class="col">' + right + "</div></div>" : chart;
    if (!full) html = html.replace(/data-goto="business-purchases"/g, 'data-goto="suppliers-debt"');
    body.innerHTML = html;
    var host = FB.$(".chart", body);
    if (host) drawChart(host, D.chart, profit, P);
    FB.$$("[data-view]", body).forEach(function (b) { b.addEventListener("click", function () { asTable = b.dataset.view === "table"; B.repaint(); }); });
    FB.$$("[data-pick]", body).forEach(function (b) { b.addEventListener("click", function () { var p = FB.$('[data-period="' + b.dataset.pick + '"]'); if (p) p.click(); }); });
  }, { what: "el resumen" });
})();
