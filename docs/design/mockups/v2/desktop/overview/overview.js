/* Versión 2 · Negocio → Resumen en la computadora (14 · pantalla 7). Arriba el período, que vale para las seis
   pestañas (R10.1); el resumen en palabras (R10.5); los tres números con sus dos comparaciones (R10.2); el único
   gráfico (R10.4); y a la derecha la plata: ganancia, proveedores, clientes e invertido (R9.10, R10.6).
   Teclado: Alt + P el período (y después su letra); ↑ ↓ recorren los números; Enter abre su pestaña;
   «Actualizar» y «Bajar planilla», en el «…» de la pantalla (Alt + .). */
(function () {
  "use strict";
  var money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var profitOk = FB2.can("Ver la ganancia"), debtOk = FB2.can("Ver la deuda con proveedores");
  var F, period = S.period || "month", at = "12:40", R;
  var PERIODS = [["today", "Hoy", "H"], ["week", "Semana", "S"], ["month", "Mes", "M"], ["year", "Año", "A"], ["range", "Rango…", "R"]];

  FB2.screen({
    id: "overview", part: "business", tab: "overview", title: "Resumen", icon: "data-trending",
    sub: "Cómo va el negocio en el período que elijas, comparado con el anterior y con el mismo del año pasado.",
    perm: "Ver cómo va el negocio", permWhat: "ver cómo va el negocio",
    cases: [["empty", "Sin ventas en el período"], ["loading", "Cargando"]],
    dots: function () { return [
      { label: "Actualizar (números de las " + at + ")", icon: "arrow-sync", key: "A", net: true, act: refresh },
      { label: "Bajar planilla del gráfico", icon: "arrow-download", key: "B", act: function () { FB2.toast("Se bajó «Resumen " + R.name.toLowerCase() + ".xlsx».", { kind: "ok", icon: "arrow-download" }); } },
      { sep: true },
      { label: "Ir a Para recordar", icon: "alert", key: "R", act: function () { FB2.go("to-remember"); } }]; },
    render: function (f) { F = f; head(); draw(); }
  });

  function head() {
    var seg = FB2.h('<div class="ov-period" role="radiogroup" aria-label="Período" data-key="P" title="Período (Alt + P)"></div>');
    F.actions.insertBefore(seg, F.actions.firstChild);
    seg.onclick = function (e) { if (e.target === seg) FB2.menu(seg, PERIODS.map(function (p) { return { label: p[1].replace("…", ""), key: p[2], icon: p[0] === period ? "checkmark" : "calendar", act: function () { pick(p[0]); } }; })); };
    paintSeg();
    F.aside.innerHTML = '<span class="ov-at" data-net>' + icon("clock", "ic-16") + ' De las <b>' + at + '</b> · <button class="link" data-a="refresh">Actualizar</button></span>';
    F.aside.querySelector("[data-a=refresh]").onclick = refresh;
  }
  function paintSeg() {
    var seg = F.actions.querySelector(".ov-period"); if (!seg) return;
    FB2.$$("button", seg).forEach(function (b) { b.remove(); });
    PERIODS.forEach(function (p) {
      var b = FB2.h('<button role="radio" aria-checked="' + (p[0] === period) + '">' + (p[0] === "range" ? icon("calendar", "ic-16") : "") + p[1] + "</button>");
      b.onclick = function () { pick(p[0]); }; seg.appendChild(b);
    });
  }
  function pick(p) {
    if (p === "range") { rangeSheet(); return; }
    period = p; paintSeg(); draw();
  }
  function rangeSheet() {
    var sh = FB2.sheet({ title: "Elegir un rango", body: '<div class="field"><label>Desde</label><div class="input"><input type="date" value="2026-11-01"></div></div><div class="field"><label>Hasta</label><div class="input"><input type="date" value="2026-11-30"></div></div><p class="t2">Se compara con los mismos días de antes: si elegís 30 días, con los 30 días anteriores; y con las mismas fechas de 2025.</p>',
      foot: '<button class="btn" data-a="x">Cancelar</button><button class="btn primary" data-a="ok">Ver ese rango</button>' });
    sh.el.querySelector("[data-a=x]").onclick = sh.close;
    sh.el.querySelector("[data-a=ok]").onclick = function () { sh.close(); period = "month"; paintSeg(); draw(); FB2.toast("En la maqueta, el rango muestra los números de «Este mes».", { kind: "info" }); };
  }
  function refresh() {
    var t = F.aside.querySelector(".ov-at");
    F.page.classList.add("ov-busy");
    setTimeout(function () { at = "12:41"; F.page.classList.remove("ov-busy"); head2(); FB2.toast("Números actualizados a las 12:41.", { kind: "ok", icon: "arrow-sync" }); }, 900);
    function head2() { t.querySelector("b").textContent = at; }
  }

  function delta(d, vs, label) {
    if (d == null) return '<span class="ov-d flat">sin datos de ' + esc(vs) + "</span>";
    var up = d >= 0, txt = Math.abs(d).toString().replace(".", ",") + " %";
    return '<span class="ov-d ' + (up ? "up" : "down") + '">' + icon(up ? "arrow-up" : "arrow-down", "ic-16") + "<b>" + txt + "</b> " + (up ? "más" : "menos") + "</span>" + '<span class="ov-vs">que ' + esc(label || vs) + "</span>";
  }
  function kpi(id, title, val, dPrev, dYear, prevVal, yearVal, go) {
    return '<button class="card ov-kpi" data-row data-go="' + go + '"><span class="ov-k-t">' + title + '</span><span class="ov-k-v num">' + val + "</span>" +
      '<span class="ov-k-c">' + delta(dPrev, R.vs) + "</span>" +
      '<span class="ov-k-y">' + (dYear == null ? "" : (dYear >= 0 ? icon("arrow-up", "ic-16") : icon("arrow-down", "ic-16")) + Math.abs(dYear).toString().replace(".", ",") + " % " + (dYear >= 0 ? "más" : "menos") + " que el año pasado") + '<span class="ov-k-pv">antes ' + prevVal + " · año pasado " + yearVal + "</span></span></button>";
  }
  function draw() {
    R = FB2.biz(period);
    if (S["case"] === "loading") { F.page.innerHTML = '<div class="ov">' + '<div class="card skel" style="height:64px"></div><div class="ov-kpis"><div class="card skel"></div><div class="card skel"></div><div class="card skel"></div></div><div class="ov-main"><div class="card skel" style="height:340px"></div><div class="card skel" style="height:340px"></div></div></div>'; return; }
    if (S["case"] === "empty") {
      F.page.innerHTML = '<div class="card ov-empty"><div class="empty"><div class="art">' + icon("data-bar-vertical") + "</div><h3>No hubo ventas " + (period === "today" ? "hoy" : "en este período") + "</h3><p>El negocio estuvo cerrado o todavía no se vendió nada. Elegí otro período para ver sus números.</p>" +
        '<div class="ov-empty-b"><button class="btn" data-p="week">Esta semana</button><button class="btn primary" data-p="month">Este mes</button><button class="btn" data-p="year">Este año</button></div></div></div>';
      FB2.$$("[data-p]", F.page).forEach(function (b) { b.onclick = function () { S["case"] = ""; pick(b.dataset.p); }; });
      FB2.iconize(F.page); return;
    }
    var cnt = function (n) { return n.toLocaleString("es-AR"); };
    F.page.innerHTML = '<div class="ov">' +
      '<section class="ov-words">' + icon("sparkle") + "<div><b>En pocas palabras</b><p>" + esc(R.words) + "</p></div></section>" +
      '<div class="ov-kpis">' +
        kpi("total", "Total vendido", money(R.total), R.d.total, R.d.yTotal, money(R.prev.total), money(R.year.total), "business-sales") +
        kpi("count", "Ventas", cnt(R.count), R.d.count, R.d.yCount, cnt(R.prev.count), cnt(R.year.count), "business-sales") +
        kpi("avg", "Promedio por venta", money(R.avg), R.d.avg, R.d.yAvg, money(R.prev.avg), money(R.year.avg), "business-sales") +
      "</div>" +
      '<div class="ov-main"><section class="card ov-chart"><div class="card-h"><h2>Ventas por ' + (period === "today" ? "hora" : period === "year" ? "mes" : "día") + "</h2>" +
        '<span class="t2">' + esc(R.name) + " contra " + esc(R.vs) + '</span><button class="dots-btn" data-dots="card" aria-label="Más del gráfico" style="margin-left:auto">' + icon("more-horizontal") + '</button></div><div class="card-b"><div class="ov-plot"></div></div></section>' +
      '<aside class="ov-side">' + side() + "</aside></div></div>";
    FB2.iconize(F.page); FB2.wireGo(F.page);
    var series = [{ name: R.name, values: R.now, color: "var(--series-1)", area: true }, { name: R.prevName, values: R.before, color: "var(--series-prev)", prev: true }];
    if (profitOk) series.push({ name: "Ganancia bruta", values: R.profit, color: "var(--series-2)" });
    FB2.lineChart(F.page.querySelector(".ov-plot"), { labels: R.labels, tipLabels: R.tip, series: series, height: 340 });
    F.page.querySelector("[data-dots=card]").onclick = function () { FB2.menu(this, [{ label: "Bajar planilla", icon: "arrow-download", key: "B", act: function () { FB2.toast("Se bajó la planilla del gráfico.", { kind: "ok" }); } }, { label: "Ver como tabla", icon: "table", key: "T", act: function () { F.page.querySelector(".lc-tbl").click(); } }]); };
  }
  function side() {
    var s = "";
    if (profitOk) s += '<section class="card ov-money"><div class="card-h"><h3>Ganancia</h3><span class="t2">' + esc(R.name.toLowerCase()) + "</span></div>" +
      '<button class="ov-line" data-row data-go="business-sales"><span>Ganancia bruta</span><b class="money">' + money(R.gross) + "</b></button>" +
      '<button class="ov-line" data-row data-go="expenses"><span>Gastos</span><b class="money">− ' + money(R.expenses).replace("$ ", "$ ") + "</b></button>" +
      '<div class="ov-line total"><span>Resultado</span><b class="money">' + money(R.result) + "</b></div>" +
      '<p class="ov-note">' + icon("info", "ic-16") + " " + money(R.noCost) + " se vendieron sin costo cargado y no cuentan en la ganancia.</p></section>";
    if (debtOk) s += '<button class="card ov-tile" data-row data-go="suppliers-debt"><span class="ov-ti">' + icon("building-retail") + '</span><span class="grow"><span class="t2">Deuda con proveedores</span><b class="money">' + money(R.supDebt) + '</b><span class="tag warn">' + icon("clock") + money(R.due7) + " vence en 7 días</span></span>" + icon("chevron-right", "ov-chev") + "</button>";
    if (profitOk) s += '<button class="card ov-tile" data-row data-go="to-remember"><span class="ov-ti">' + icon("people") + '</span><span class="grow"><span class="t2">Los clientes deben</span><b class="money">' + money(R.custDebt) + '</b><span class="ov-sub"><span class="tag bad">' + icon("warning") + money(R.late) + ' atrasado</span><span class="t2">Saldo a favor ' + money(R.credit) + '</span></span></span>' + icon("chevron-right", "ov-chev") + "</button>" +
      '<button class="card ov-tile" data-row data-go="inventory"><span class="ov-ti">' + icon("box") + '</span><span class="grow"><span class="t2">Dinero invertido en mercadería</span><b class="money">' + money(R.invested) + '</b><span class="t2">a precio de costo, hoy</span></span>' + icon("chevron-right", "ov-chev") + "</button>";
    if (!s) s = '<div class="coach">' + icon("lock-closed") + "<b>La plata del negocio no está a tu alcance</b><p>La ganancia, la deuda con proveedores y lo que deben los clientes se ven con sus permisos.</p></div>";
    return s;
  }
})();
