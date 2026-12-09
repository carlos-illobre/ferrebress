/* Versión 2 · Los números del negocio (14) de la maqueta, para los dos dispositivos: por período (hoy, esta
   semana, este mes, este año), con el período anterior y el mismo del año pasado, y la serie del gráfico.
     FB2.biz("month") → { name, vs, total, count, avg, prev, year, labels, now[], before[], profit[], ... } */
(function () {
  "use strict";
  var B = window.D2.BIZ;
  function sum(a) { return a.reduce(function (x, y) { return x + (y || 0); }, 0); }
  function pct(a, b) { return b ? Math.round((a - b) / b * 1000) / 10 : null; }
  var PERIODS = {
    today: function () { var hours = ["8", "9", "10", "11", "12"], now = [42000, 118000, 96000, 230000, null], prev = [55000, 87000, 140000, 175000, 160000];
      return { prevName: "Ayer", name: "Hoy", vs: "ayer hasta las 12", yearVs: "el martes 9/12/2025 hasta las 12", labels: hours.map(function (h) { return h + " h"; }), now: now, before: prev, partial: true }; },
    week: function () { return { prevName: "Semana pasada", name: "Esta semana", vs: "los mismos días de la semana pasada", yearVs: "la misma semana de 2025", labels: ["Lun 7", "Mar 8"], now: [B.now[6] || 0, B.now[7]], before: [905000, 610000], partial: true, tip: ["lunes 7", "martes 8, hasta ahora"] }; },
    month: function () { var lab = B.now.map(function (_, i) { return String(i + 1); }); return { prevName: "Noviembre", name: "Este mes", vs: "del 1 al 8 de noviembre", yearVs: "del 1 al 8 de diciembre de 2025", labels: lab, now: B.now, before: B.prev.slice(0, B.now.length), partial: true, tip: lab.map(function (d) { return ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"][new Date(2026, 11, +d).getDay()] + " " + d + "/12 · contra el " + d + "/11"; }) }; },
    year: function () { var m = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
      var now = [14.2, 13.1, 15.8, 16.4, 17.9, 16.2, 18.8, 19.4, 18.1, 20.6, 21.9, 5.434].map(function (v) { return Math.round(v * 1e6); });
      var before = [11.8, 11.2, 13.4, 13.9, 15.1, 14.0, 15.6, 16.8, 15.9, 17.7, 19.2, 4.21].map(function (v) { return Math.round(v * 1e6); });
      return { prevName: "2025", name: "Este año", vs: "2025 hasta el 8 de diciembre", yearVs: "2025 hasta el 8 de diciembre", labels: m, now: now, before: before, partial: true }; }
  };
  function biz(period) {
    var P = PERIODS[period || "month"](), total = sum(P.now), prevT = sum(P.before), yearT = Math.round(total / 1.124);
    var avgT = 23400, count = Math.round(total / avgT), prevC = Math.round(prevT / 22100), yearC = Math.round(yearT / 21000);
    var profit = P.now.map(function (v) { return v == null ? null : Math.round(v * B.profitRate); });
    var r = {
      name: P.name, prevName: P.prevName, vs: P.vs, yearVs: P.yearVs, labels: P.labels, tip: P.tip || P.labels, now: P.now, before: P.before, profit: profit,
      total: total, count: count, avg: count ? Math.round(total / count) : 0,
      prev: { total: prevT, count: prevC, avg: prevC ? Math.round(prevT / prevC) : 0 },
      year: { total: yearT, count: yearC, avg: yearC ? Math.round(yearT / yearC) : 0 },
      gross: Math.round(total * B.profitRate), expenses: Math.round(total * 0.12), invested: 38450000,
      supDebt: 2318000, due7: 612000, custDebt: 344500, late: 251500, credit: 10500, noCost: 46000
    };
    r.result = r.gross - r.expenses;
    r.d = { total: pct(total, prevT), count: pct(count, prevC), avg: pct(r.avg, r.prev.avg), yTotal: pct(total, yearT), yCount: pct(count, yearC), yAvg: pct(r.avg, r.year.avg) };
    var best = P.now.reduce(function (b, v, i) { return v != null && v > (P.now[b] || 0) ? i : b; }, 0);
    r.words = P.name + " se vendieron " + FB2.money(total) + ", " + (r.d.total >= 0 ? r.d.total.toString().replace(".", ",") + " % más" : Math.abs(r.d.total).toString().replace(".", ",") + " % menos") + " que " + P.vs + ". " +
      "El promedio por venta " + (r.d.avg >= 0 ? "subió" : "bajó") + " a " + FB2.money(r.avg) + ". " + (period === "month" ? "El mejor día fue el " + ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"][new Date(2026, 11, best + 1).getDay()] + " " + (best + 1) + ", con " + FB2.money(P.now[best]) + ". " : "") +
      "Hay " + FB2.money(r.due7) + " de facturas de proveedores que vencen en 7 días.";
    return r;
  }
  FB2.biz = biz;
})();
