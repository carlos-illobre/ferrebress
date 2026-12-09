/* Negocio → Resumen en el celular (14 · pantalla 7): el resumen en palabras, las ventas con sus
   comparaciones, el único gráfico (que también se lee como tabla) y, con «Ver la ganancia», la
   ganancia, los gastos, el resultado, lo invertido y lo que se debe y nos deben. Cada número lleva a
   su pestaña o a su detalle (R10.6). */
(function () {
  "use strict";
  var B = window.BIZ;
  var asTable = false, picked = null;

  function sentences(D) {
    var P = D.P, s = D.sales, out = [];
    var when = { today: "Hoy", week: "Esta semana", month: "Este mes", year: "Este año" }[P.id] || "En el rango";
    var ch = D.salesPrev && D.salesPrev.total ? (s.total - D.salesPrev.total) / D.salesPrev.total : null;
    out.push(when + " se vendieron " + FB.money(s.total) + (ch == null ? "." : ", " + B.pct(Math.abs(ch)) + (ch >= 0 ? " más" : " menos") + " que " + (P.id === "today" ? "ayer a esta hora" : P.id === "year" ? "el año pasado" : P.id === "range" ? "antes" : "los mismos días " + (P.id === "week" ? "de la semana pasada" : "del mes pasado")) + "."));
    var top = D.byMedium.slice().sort(function (a, b) { return b.total - a.total; })[0];
    out.push("El medio más usado: " + (top.name === "Efectivo" ? "efectivo" : top.name.toLowerCase()) + ", " + B.pct(top.total / s.total, 0) + ".");
    var best = D.ranking.slice().sort(function (a, b) { return b.units - a.units; })[0];
    if (best) out.push("Lo más vendido: «" + best.desc + "».");
    if (B.can("profit")) out.push("Ganancia bruta " + B.money2(D.profit.gross) + "; con los gastos, el resultado da " + B.money2(D.result) + ".");
    return out;
  }

  B.explainer("total", function (D) { return { title: "Total vendido", lines: [["Cobrado en " + D.sales.count + " ventas, con IVA", FB.money(D.sales.total)], ["Anuladas o en espera", "no cuentan"], ["Cobros de cuentas", "no son ventas"]], total: ["Total vendido", FB.money(D.sales.total)], note: "Lo devuelto va aparte." }; });
  B.explainer("count", function (D) { return { title: "Ventas", lines: [["Cobradas", String(D.sales.count + 3)], ["Anuladas", "− 3"]], total: ["Ventas", String(D.sales.count)] }; });
  B.explainer("avg", function (D) { return { title: "Promedio por venta", lines: [["Total vendido", FB.money(D.sales.total)], ["Dividido ventas", String(D.sales.count)]], total: ["Promedio", FB.money(D.sales.avg)] }; });
  B.explainer("gross", function (D) { return { title: "Ganancia bruta", lines: [["Vendido sin IVA, con costo", B.cents(D.profit.base)], ["Costo de lo vendido", "− " + B.cents(D.profit.cost)]], total: ["Ganancia bruta", B.cents(D.profit.gross)], note: "Con el costo guardado al vender. Lo sin costo (" + FB.money(D.noCost) + ") va aparte." }; });
  B.explainer("result", function (D) { return { title: "Resultado", lines: [["Ganancia bruta", B.cents(D.profit.gross)], ["Gastos", "− " + B.cents(D.expenses)]], total: ["Resultado", B.cents(D.result)], note: "Los retiros del dueño (" + FB.money(D.ownerWithdrawals) + ") no restan." }; });
  B.explainer("expenses", function (D) {
    var caja = B.expensesIn(D.P.from, D.P.to).filter(function (e) { return e.cash && !e.voided; }).reduce(function (a, e) { return a + e.amount; }, 0);
    return { title: "Gastos", lines: [["Cargados en Gastos", B.cents(D.expenses - caja)], ["De la caja", B.cents(caja)]], total: ["Gastos", B.cents(D.expenses)], note: "Sin los anulados." };
  });
  B.explainer("invested", function (D) { return { title: "Dinero invertido", lines: [["Productos contados", FB.thousands(D.invested.products)], ["Cantidad × costo vigente, sin IVA", B.cents(D.invested.total)]], total: ["Invertido", B.cents(D.invested.total)], note: D.invested.uncounted + " «sin contar» quedan afuera." }; });
  B.explainer("debt", function (D) { return { title: "Deuda con proveedores", lines: D.debt.filter(function (r) { return r.debt; }).map(function (r) { return [r.name, FB.money(r.debt)]; }), total: ["Deuda a hoy", FB.money(B.sum(D.debt, "debt"))], note: "El saldo a favor (" + FB.money(B.sum(D.debt, "credit")) + ") va aparte." }; });
  B.explainer("d7", function (D) { return { title: "Vence en 7 días", lines: D.debt.filter(function (r) { return r.d7; }).map(function (r) { return [r.name, FB.money(r.d7)]; }), total: ["Vence en 7 días", FB.money(B.sum(D.debt, "d7"))] }; });
  B.explainer("owe", function (D) { return { title: "Deben los clientes", lines: [["Al día", FB.money(D.customers.owe - D.customers.late)], ["Atrasado", FB.money(D.customers.late)]], total: ["Deben", FB.money(D.customers.owe)], note: "23 clientes con cuenta corriente." }; });

  /* El único gráfico: barras de ventas, el período anterior en contorno y la ganancia en línea */
  function drawChart(host, C, withProfit) {
    if (picked != null && picked >= C.labels.length) picked = null;
    var W = Math.max(280, host.clientWidth), H = 190, padL = 46, padB = 22, padT = 8;
    var n = C.cur.length, max = Math.max.apply(null, C.cur.concat(C.prev)) || 1;
    var raw = max / 4, mag = Math.pow(10, Math.floor(Math.log10(raw))), step = [1, 2, 2.5, 5, 10].map(function (k) { return k * mag; }).filter(function (k) { return k >= raw; })[0];
    var top = step * 4, plotW = W - padL, plotH = H - padB - padT, bw = plotW / n;
    var y = function (v) { return padT + plotH - v / top * plotH; };
    var short = function (v) { return v >= 1e6 ? String(+(v / 1e6).toFixed(1)).replace(".", ",") + " M" : v >= 1e3 ? Math.round(v / 1e3) + " mil" : "0"; };
    var g = "", axis = "";
    for (var t = 0; t <= 4; t++) { var v = top / 4 * t; g += '<line x1="' + padL + '" x2="' + W + '" y1="' + y(v) + '" y2="' + y(v) + '"/>'; axis += '<text class="axis-t" x="' + (padL - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + short(v) + "</text>"; }
    var cols = "", bars = "", gap = Math.min(6, bw * 0.16), inner = bw - gap * 2, half = inner / 2, every = n > 12 ? Math.ceil(n / 8) : 1;
    C.labels.forEach(function (l, i) {
      var x0 = padL + i * bw, hc = Math.max(0, padT + plotH - y(C.cur[i])), hp = Math.max(0, padT + plotH - y(C.prev[i]));
      cols += '<g class="col-g' + (picked === i ? " is-on" : "") + '" data-i="' + i + '"><rect class="hover-bg" x="' + (x0 + 1) + '" y="' + padT + '" width="' + (bw - 2) + '" height="' + plotH + '" rx="5"/>' +
        (i % every === 0 ? '<text class="axis-t" x="' + (x0 + bw / 2) + '" y="' + (H - 5) + '" text-anchor="middle">' + l + "</text>" : "") + "</g>";
      bars += (hp ? '<rect class="bar-prev" x="' + (x0 + gap + 0.75) + '" y="' + (y(C.prev[i]) + 0.75) + '" width="' + Math.max(1, half - 2) + '" height="' + Math.max(0, hp - 0.75) + '" rx="2"/>' : "") +
        (hc ? '<rect class="bar-cur" x="' + (x0 + gap + half) + '" y="' + y(C.cur[i]) + '" width="' + Math.max(1, half - 1) + '" height="' + hc + '" rx="2"/>' : "");
    });
    var line = "";
    if (withProfit) {
      var pts = C.profit.map(function (v, i) { return [padL + i * bw + bw / 2, y(v)]; });
      line = '<path class="profit-line" d="M' + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L") + '"/>' + pts.map(function (p) { return '<circle class="profit-dot" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.2"/>'; }).join("");
    }
    var hits = C.labels.map(function (l, i) { return '<rect class="hit" data-hit="' + i + '" x="' + (padL + i * bw) + '" y="0" width="' + bw + '" height="' + H + '"/>'; }).join("");
    host.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Ventas por ' + (C.byMonth ? "mes" : "día") + ' contra el período anterior"><g class="grid">' + g + "</g>" + axis + cols + '<g class="bars" style="transform-origin:0 ' + (padT + plotH) + 'px">' + bars + line + "</g>" + hits + "</svg>";
    FB.$$("[data-hit]", host).forEach(function (r) { r.addEventListener("click", function () { picked = +r.dataset.hit; tip(C, withProfit); FB.$$(".col-g", host).forEach(function (c) { c.classList.toggle("is-on", +c.dataset.i === picked); }); FB.vibrate(6); }); });
  }
  function tip(C, withProfit) {
    var el = FB.$("[data-tip]"); if (!el) return;
    if (picked == null) { el.innerHTML = '<span class="t-detail">Tocá una barra para ver sus números.</span>'; return; }
    var i = picked;
    el.innerHTML = "<b>" + (C.byMonth ? B.cap(B.MONTHS[i]) : /^\d+$/.test(C.labels[i]) ? "Día " + C.labels[i] : B.cap(C.labels[i])) + "</b>" +
      '<div class="l"><span>' + B.dot("series-sales") + 'Ventas</span><b class="num">' + FB.money(C.cur[i]) + "</b></div>" +
      '<div class="l"><span>Período anterior</span><b class="num">' + FB.money(C.prev[i]) + "</b></div>" +
      (withProfit ? '<div class="l"><span>' + B.dot("series-profit") + 'Ganancia bruta</span><b class="num">' + FB.money(C.profit[i]) + "</b></div>" : "");
  }
  function chartTable(C, withProfit) {
    return B.rows(C.labels.map(function (l, i) {
      return { label: C.byMonth ? B.cap(B.MONTHS[i]) : /^\d+$/.test(l) ? "Día " + l : B.cap(l), sub: "Antes: " + FB.money(C.prev[i]), value: FB.money(C.cur[i]), value2: withProfit ? "Ganancia " + FB.money(C.profit[i]) : "" };
    }));
  }


  /* 14 · R18.2: en el núcleo, en lugar del gráfico, el reparto por medio de pago */
  function mediaCard(D) {
    var tot = D.sales.total || 1;
    return B.tcard({ id: "media", title: "Por medio de pago", noDownload: true, body: B.rows(D.byMedium.filter(function (m) { return m.total; }).map(function (m) {
      return { label: B.mediumDot(m.color) + m.name, value: FB.money(m.total), value2: B.pct(m.total / tot, 0) }; })) });
  }
  B.mount(function (body, D) {
    var P = D.P, s = D.sales, profit = B.can("profit"), debt = B.can("debt"), html = "", full = B.full();
    if (B.data === "empty") {
      html += B.empty("chart-column", "No hubo ventas " + (P.id === "today" ? "hoy" : "en el período"), "Elegí otro período para ver cómo va el negocio. Lo que se debe y lo invertido se ven igual.", '<div class="row-flex"><button class="btn" data-pick="month">Este mes</button><button class="btn" data-pick="year">Este año</button></div>');
    } else {
      var ws = full ? sentences(D) : null;
      if (full) html += '<div class="bz-words"><span class="ico">' + FB.icon("sparkles", "icon-s") + '</span><div class="grow"><div class="w-first">' + ws[0] + "</div>" + (ws.length > 1 ? '<details class="disclosure"><summary>' + (ws.length - 1) + ' más</summary><div class="disclosure-body"><ul>' + ws.slice(1).map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></div></details>" : "") + "</div></div>";
      html += '<div class="kpis">' +
        B.kpi({ wide: true, label: "Total vendido", icon: "receipt", value: FB.money(s.total), explain: "total", go: B.coreGo("business-sales"), goLabel: full ? "Ventas" : "", cmp: B.cmp(s.total, D.salesPrev && D.salesPrev.total, D.salesYear && D.salesYear.total, { goodUp: true }) }) +
        B.kpi({ label: "Ventas", icon: "shopping-cart", value: FB.thousands(s.count), explain: "count", cmp: B.cmp(s.count, D.salesPrev && D.salesPrev.count, D.salesYear && D.salesYear.count, { goodUp: true }) }) +
        B.kpi({ label: "Promedio", icon: "calculator", value: FB.money(s.avg), explain: "avg", cmp: B.cmp(s.avg, D.salesPrev && D.salesPrev.avg, D.salesYear && D.salesYear.avg, { goodUp: true }) }) + "</div>";
      var C = D.chart;
      if (!full) html += mediaCard(D);
      else html += B.tcard({ id: "chart", title: "Ventas por " + (C.byMonth ? "mes" : "día"), sub: "Contra " + P.prevShort,
        tools: '<div class="segmented block"><button data-view="chart" class="' + (asTable ? "" : "is-selected") + '">' + FB.icon("chart-column", "icon-s") + 'Gráfico</button><button data-view="table" class="' + (asTable ? "is-selected" : "") + '">' + FB.icon("list", "icon-s") + "Tabla</button></div>",
        body: asTable ? chartTable(C, profit) : '<div class="bz-legend"><span><i style="background:var(--series-sales)"></i>Ventas</span><span><i class="ghost"></i>Antes</span>' + (profit ? '<span><i class="line" style="background:var(--series-profit)"></i>Ganancia bruta</span>' : "") + '</div><div class="bz-chart"></div><div class="bz-tip" data-tip></div>' });
    }
    if (profit) {
      if (B.data !== "empty") html += B.tcard({ id: "result", title: "Ganancia y resultado", noDownload: true, body: B.rows([
        { label: "Ganancia bruta", sub: B.pct(D.profit.pct) + " de lo vendido sin IVA", value: '<span class="explain" data-explain="gross">' + B.money2(D.profit.gross) + "</span>" },
        { label: "Gastos", value: '<span class="explain" data-explain="expenses">− ' + B.money2(D.expenses) + "</span>", go: "expenses" },
        { label: "Resultado", cls: "big", value: '<span class="explain" data-explain="result" style="color:var(--' + (D.result >= 0 ? "success" : "error") + '-text)">' + B.money2(D.result) + "</span>" },
        { label: "Retiros del dueño", sub: "Aparte: no restan", value: FB.money(D.ownerWithdrawals), cls: "muted" }]) });
      html += B.tcard({ id: "money", title: "A hoy", sub: "No dependen del período", noDownload: true, body: B.rows([
        full ? { label: "Dinero invertido", value: '<span class="explain" data-explain="invested">' + B.money2(D.invested.total) + "</span>", go: "inventory" } : null,
        { label: "Deuda con proveedores", value: '<span class="explain" data-explain="debt">' + FB.money(B.sum(D.debt, "debt")) + "</span>", go: "business-purchases" },
        { label: "Vence en 7 días", value: '<span class="explain" data-explain="d7" style="color:var(--urgent-text)">' + FB.money(B.sum(D.debt, "d7")) + "</span>", go: "business-purchases" },
        { label: "Deben los clientes", sub: "Atrasado: " + FB.money(D.customers.late), value: '<span class="explain" data-explain="owe">' + FB.money(D.customers.owe) + "</span>", go: "to-remember" },
        { label: "Saldo a favor de clientes", value: FB.money(D.customers.credit), go: "to-remember" }]) +
        '<div class="bz-more"><button class="btn btn-plain sm" data-goto="to-remember">' + FB.icon("bell", "icon-s") + "Ir a «Para recordar»</button></div>" });
    } else if (debt) {
      html += B.tcard({ id: "money", title: "Proveedores, a hoy", noDownload: true, body: B.rows([
        { label: "Deuda con proveedores", value: '<span class="explain" data-explain="debt">' + FB.money(B.sum(D.debt, "debt")) + "</span>", go: "business-purchases" },
        { label: "Vence en 7 días", value: '<span class="explain" data-explain="d7">' + FB.money(B.sum(D.debt, "d7")) + "</span>", go: "business-purchases" }]) });
    }
    if (!full) html = html.replace(/data-goto="business-purchases"/g, 'data-goto="suppliers-debt"');
    body.innerHTML = html;
    var host = FB.$(".bz-chart", body);
    if (host) { drawChart(host, D.chart, profit); tip(D.chart, profit); }
    FB.$$("[data-view]", body).forEach(function (b) { b.addEventListener("click", function () { asTable = b.dataset.view === "table"; B.repaint(); }); });
    FB.$$("[data-pick]", body).forEach(function (b) { b.addEventListener("click", function () { var p = FB.$('[data-period="' + b.dataset.pick + '"]'); if (p) p.click(); }); });
  }, { what: "el resumen" });
})();
