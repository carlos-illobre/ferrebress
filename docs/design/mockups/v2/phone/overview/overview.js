/* Versión 2 · Negocio → Resumen en el celular (14 · pantalla 7). El período en una fila de pastillas; el resumen en
   palabras; el total grande y la cantidad y el promedio al lado, comparados con el período anterior: la del año
   pasado aparece al tocar el número (R10.2); el gráfico compacto; y la plata en renglones que llevan a su pestaña. */
(function () {
  "use strict";
  var money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var profitOk = FB2.can("Ver la ganancia"), debtOk = FB2.can("Ver la deuda con proveedores");
  var F, period = S.period || "month", R, year = {};
  var PERIODS = [["today", "Hoy"], ["week", "Semana"], ["month", "Mes"], ["year", "Año"], ["range", "Rango"]];

  FB2.screen({
    id: "overview", part: "business", tab: "overview", title: "Resumen", phoneTitle: "Negocio", icon: "data-trending",
    perm: "Ver cómo va el negocio", permWhat: "ver cómo va el negocio",
    cases: [["empty", "Sin ventas en el período"]],
    dots: function () { return [
      { label: "Actualizar · 12:40", icon: "arrow-sync", net: true, act: function () { FB2.toast("Actualizado a las 12:41.", { kind: "ok", icon: "arrow-sync" }); } },
      { label: "Bajar planilla", icon: "arrow-download", act: function () { FB2.toast("Se bajó la planilla.", { kind: "ok" }); } },
      { label: "Para recordar", icon: "alert", act: function () { FB2.go("to-remember"); } }]; },
    render: function (f) { F = f; draw(); }
  });

  function pct(d) { return Math.abs(d).toString().replace(".", ",") + " %"; }
  function cmp(d, txt) { return '<span class="po-d ' + (d >= 0 ? "up" : "down") + '">' + icon(d >= 0 ? "arrow-up" : "arrow-down", "ic-16") + pct(d) + "</span>" + (txt ? '<span class="po-vs">' + txt + "</span>" : ""); }
  function draw() {
    R = FB2.biz(period);
    var seg = '<div class="po-period hidden-scroll" role="radiogroup" aria-label="Período">' + PERIODS.map(function (p) { return '<button role="radio" data-p="' + p[0] + '" aria-checked="' + (p[0] === period) + '">' + (p[0] === "range" ? icon("calendar", "ic-16") : "") + p[1] + "</button>"; }).join("") + "</div>";
    if (S["case"] === "empty") {
      F.page.innerHTML = seg + '<div class="empty"><div class="art">' + icon("data-bar-vertical") + "</div><h3>Sin ventas en el período</h3><p>Elegí otro período.</p></div>";
      wire(); return;
    }
    var cnt = function (n) { return n.toLocaleString("es-AR"); };
    function k(id, t, v, d, dy, cls) {
      return '<button class="po-k ' + (cls || "") + (year[id] ? " show-y" : "") + '" data-k="' + id + '"><span class="po-kt">' + t + '</span><b class="num">' + v + '</b><span class="po-kc">' + (year[id] ? cmp(dy, "vs. año pasado") : cmp(d, cls ? "vs. " + R.prevName.toLowerCase().replace("noviembre", "1–8 nov.") : "")) + "</span></button>";
    }
    var rows = "";
    if (profitOk) rows += row("receipt-money", "Resultado", money(R.result), "Ganancia menos gastos", "expenses");
    if (debtOk) rows += row("building-retail", "Proveedores", money(R.supDebt), '<span class="tag warn">' + icon("clock") + money(R.due7) + " en 7 días</span>", "suppliers-debt");
    if (profitOk) rows += row("people", "Los clientes deben", money(R.custDebt), '<span class="tag bad">' + icon("warning") + money(R.late) + " atrasado</span> a favor " + money(R.credit), "to-remember") +
      row("box", "Invertido", money(R.invested), "En mercadería, a costo", "inventory");
    F.page.innerHTML = seg +
      '<section class="po-words">' + icon("sparkle") + "<p>" + esc(short()) + "</p></section>" +
      '<div class="po-kpis">' + k("total", "Total vendido", money(R.total), R.d.total, R.d.yTotal, "big") + k("count", "Ventas", cnt(R.count), R.d.count, R.d.yCount) + k("avg", "Promedio", money(R.avg), R.d.avg, R.d.yAvg) + "</div>" +
      '<p class="po-hint">' + icon("hand-right", "ic-16") + " Tocá un número para compararlo con el año pasado.</p>" +
      '<section class="po-chart"><h3>Ventas por ' + (period === "today" ? "hora" : period === "year" ? "mes" : "día") + '</h3><div class="po-plot"></div></section>' +
      (rows ? '<div class="p-list po-rows">' + rows + "</div>" : "");
    wire();
    var series = [{ name: R.name, values: R.now, color: "var(--series-1)", area: true }, { name: R.prevName, values: R.before, color: "var(--series-prev)", prev: true }];
    if (profitOk) series.push({ name: "Ganancia", values: R.profit, color: "var(--series-2)" });
    FB2.lineChart(F.page.querySelector(".po-plot"), { labels: R.labels, tipLabels: R.tip, series: series, height: 190, compact: true });
  }
  function short() {   // el resumen en palabras, resumido para el celular
    return (R.d.total >= 0 ? "Vendiste " + pct(R.d.total) + " más" : "Vendiste " + pct(R.d.total) + " menos") + " que " + R.vs.replace(" de noviembre", " nov") + ". " +
      "Vencen " + money(R.due7) + " a proveedores en 7 días.";
  }
  function row(ic, t, v, sub, go) {
    return '<button class="p-row po-row" data-go="' + go + '"><span class="po-ri">' + icon(ic) + '</span><span class="grow"><span class="t1">' + t + '</span><span class="t2">' + sub + '</span></span><b class="money">' + v + "</b>" + icon("chevron-right", "po-chev") + "</button>";
  }
  function wire() {
    FB2.iconize(F.page); FB2.wireGo(F.page);
    FB2.$$("[data-p]", F.page).forEach(function (b) { b.onclick = function () {
      if (b.dataset.p === "range") { FB2.toast("Rango: se elige desde y hasta en una hoja.", { kind: "info" }); return; }
      S["case"] = ""; period = b.dataset.p; draw(); }; });
    FB2.$$("[data-k]", F.page).forEach(function (b) { b.onclick = function () { year[b.dataset.k] = !year[b.dataset.k]; draw(); }; });
  }
})();
