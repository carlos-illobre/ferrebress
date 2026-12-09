/* Versión 2 · Las pestañas de «Cómo va el negocio» (14 · pantallas 8 a 12), lo que comparten la computadora y el
   celular. Usa FB2.biz (business.js) para los totales del período.
     FB2.bizTab(cfg)      arma la pantalla: el período arriba (vale para todas las pestañas y viaja al cambiar de
                          pestaña, R10.1), de qué hora son los números con «Actualizar» (R9.5), sin conexión en gris
                          con «Reintentar» (R9.6) y el estado «cargando». cfg: { id, title, icon, sub, perm, cases,
                          period: "period" | "today" | "month", dots, render(F, R) }.
     FB2.bizData(period)  los números de la maqueta: ventas por medio, persona, día y hora; el ranking; compras por
                          proveedor; el stock en dinero; los gastos; y lo del contador.
     FB2.bz               piezas: kpi, cmp, card, download, can. */
(function () {
  "use strict";
  var DEV = FB2.device, S = FB2.S, money = FB2.money, icon = FB2.icon, esc = FB2.esc, big = DEV === "desktop", D = window.D2;
  var Q = new URLSearchParams(location.search);
  var period = Q.get("period") || "month";
  var PERIODS = [["today", "Hoy", "H"], ["week", "Semana", "S"], ["month", "Mes", "M"], ["year", "Año", "A"], ["range", "Rango…", "R"]];
  var at = "12:40";

  /* ---------------- Quién puede qué (R9.2, R9.3). Los casos de la maqueta prueban los permisos sueltos. ---------------- */
  function can(p) {
    var c = S["case"];
    if (c === "noprofit") return p === "Ver cómo va el negocio";
    if (c === "loader") return p === "Cargar gastos";
    if (c === "debtonly") return p === "Ver la deuda con proveedores";
    return FB2.can(p);
  }

  /* ---------------- Los números ---------------- */
  var BIZ_SUP = [["bul", "Bulonera Centro"], ["ace", "Aceros Litoral"], ["imp", "Importadora Delta"], ["pin", "Pinturas Ribera"], ["ele", "Eléctrica Moreno"], ["her", "Herrajes Oeste"], ["dis", "Distribuidora Norte"]];
  var MONTH_TOTAL = 5434000;
  function pct1(n) { return String(Math.round(n * 10) / 10).replace(".", ","); }
  function data(p) {
    var R = FB2.biz(p === "range" ? "month" : p), f = R.total / MONTH_TOTAL, r = function (n) { return Math.round(n * f / 100) * 100; }, u = function (n) { return Math.max(1, Math.round(n * f)); };
    var pay = [["Efectivo", "money", 0.34, 0.31], ["Débito", "payment", 0.22, 0.23], ["Crédito en 1 cuota", "wallet-credit-card", 0.08, 0.09], ["Crédito en 3 cuotas", "wallet-credit-card", 0.07, 0.06], ["Crédito en 6 cuotas", "wallet-credit-card", 0.03, 0.03],
      ["Transferencia o QR", "qr-code", 0.19, 0.20], ["Cuenta corriente", "receipt", 0.06, 0.07], ["Saldo a favor", "savings", 0.01, 0.01]];
    var byPay = pay.map(function (x) { return { name: x[0], icon: x[1], amt: Math.round(R.total * x[2] / 100) * 100, n: Math.max(1, Math.round(R.count * x[3])), share: x[2] }; });
    var people = [["Marcos Paz", 0.41], ["Lucía Ferreyra", 0.33], ["Ana Núñez", 0.26]].map(function (x) { return { name: x[0], amt: Math.round(R.total * x[1] / 100) * 100, n: Math.round(R.count * x[1]), share: x[1] }; });
    var wd = [["Lunes", 0.15], ["Martes", 0.14], ["Miércoles", 0.15], ["Jueves", 0.16], ["Viernes", 0.21], ["Sábado", 0.19], ["Domingo", 0]].map(function (x) { return { name: x[0], amt: Math.round(R.total * x[1] / 100) * 100, n: Math.round(R.count * x[1]), share: x[1] }; });
    var hours = [["8 a 10", 0.14], ["10 a 12", 0.29], ["12 a 14", 0.12], ["14 a 16", 0.08], ["16 a 18", 0.18], ["18 a 20", 0.19]].map(function (x) { return { name: x[0] + " h", amt: Math.round(R.total * x[1] / 100) * 100, n: Math.round(R.count * x[1]), share: x[1] }; });
    var rk = [["screws", 412, "bul"], ["plugs", 380, "ace"], ["lamp", 344, "ele"], ["paint", 64, "pin"], ["disc", 290, "imp"], ["hammer", 38, "ace"], ["nails", 96, "bul"], ["tapeel", 210, "ele"], ["drill", 7, "imp"], ["key", 120, "own"], ["roller", 45, "pin"], ["cable", 310, "ele"], ["faucet", 18, "her"], ["bit8", 60, "ace"]];
    var ranking = rk.map(function (x) {
      var pr = D.PRODUCTS.filter(function (q) { return q.id === x[0]; })[0], units = u(x[1]), amt = units * (pr.p || 0), cost = pr.id === "key" ? null : units * (pr.c || 0);
      return { id: pr.id, desc: pr.desc, brand: pr.brand, sup: x[2], unit: pr.unit, units: units, amt: amt, profit: cost == null ? null : Math.round((amt / 1.21 - cost) / 100) * 100, p: pr };
    });
    var suppliers = [[1240000, 980000, 640000, 120000, 0, 30], [860000, 860000, 512000, 0, 15000, 15], [720000, 400000, 488000, 88000, 0, 7], [530000, 300000, 344000, 0, 0, 30], [410000, 410000, 190000, 0, 0, 30], [260000, 120000, 144000, 0, 9500, 60], [190000, 90000, 0, 0, 0, 60]]
      .map(function (v, i) { return { sid: BIZ_SUP[i][0], name: BIZ_SUP[i][1], bought: r(v[0]), paid: r(v[1]), debt: v[2], overdue: v[3], credit: v[4], terms: v[5] }; });
    var invSup = [["Aceros Litoral", 11240000, 412], ["Bulonera Centro", 8120000, 640], ["Importadora Delta", 7350000, 118], ["Pinturas Ribera", 5260000, 210], ["Eléctrica Moreno", 3480000, 530], ["Herrajes Oeste", 2010000, 288], ["Distribuidora Norte", 990000, 96]];
    var invBrand = [["Bahco", 6120000], ["Dowen Pagio", 4980000], ["Alba", 4410000], ["Fixser", 3250000], ["Stanley", 2890000], ["Macroled", 2140000], ["Fischer", 1870000], ["Otras 38 marcas", 12790000]];
    var still = [["grinder", 2, "12/7/2026", 87084], ["lock", 4, "2/8/2026", 53720], ["paintx", 3, "21/6/2026", 205800], ["wrench2", 6, "30/7/2026", 41820], ["holesaw", 2, "15/8/2026", 18600], ["hinge", 22, "4/9/2026", 43010], ["thinner", 9, "1/9/2026", 25830], ["lamp12b", 18, "28/8/2026", 17417]]
      .map(function (x) { var pr = D.PRODUCTS.filter(function (q) { return q.id === x[0]; })[0]; return { id: pr.id, desc: pr.desc, brand: pr.brand, unit: pr.unit, qty: x[1], last: x[2], value: x[3], p: pr }; }).sort(function (a, b) { return b.value - a.value; });
    var cats = [["Sueldos", 0.52], ["Alquiler", 0.23], ["Servicios", 0.09], ["Impuestos", 0.08], ["Flete", 0.04], ["Mantenimiento", 0.03], ["Otros", 0.01]];
    var expTotal = R.expenses;
    return {
      R: R, byPay: byPay, people: people, weekdays: wd, hours: hours, ranking: ranking,
      returns: { amt: r(184000), n: u(9) }, gross: R.gross, grossPct: R.total ? Math.round(R.gross / (R.total / 1.21) * 1000) / 10 : 0, noCost: r(R.noCost),
      suppliers: suppliers, bought: suppliers.reduce(function (a, s) { return a + s.bought; }, 0), paid: suppliers.reduce(function (a, s) { return a + s.paid; }, 0),
      debt: 2318000, due7: 612000, due30: 1405000, overdue: 208000, supCredit: 24500,
      invested: 38450000, notCounted: 7, invSup: invSup, invBrand: invBrand, still: still, stillDays: 90,
      expTotal: expTotal, expPrev: Math.round(expTotal * 0.94), expYear: Math.round(expTotal * 0.86), expCats: cats.map(function (c) { return { name: c[0], amt: Math.round(expTotal * c[1] / 100) * 100 }; }),
      owner: r(450000), result: R.result
    };
  }

  /* ---------------- Las piezas ---------------- */
  function cmp(d, label) {
    if (d == null) return '<span class="bz-d flat">sin datos</span>';
    var up = d >= 0; return '<span class="bz-d ' + (up ? "up" : "down") + '">' + icon(up ? "arrow-up" : "arrow-down", "ic-16") + pct1(Math.abs(d)) + " %</span>" + (label ? '<span class="bz-vs">' + esc(label) + "</span>" : "");
  }
  function pctOf(a, b) { return b ? Math.round((a - b) / b * 1000) / 10 : null; }
  /* Un número con sus dos comparaciones (R10.2). En el celular, la del año pasado al tocarlo. */
  function kpi(o) {
    if (!big) return '<button class="bz-k' + (o.wide ? " wide" : "") + '"' + (o.dYear !== undefined ? " data-k" : "") + '><span class="bz-kt">' + esc(o.title) + '</span><b class="num">' + o.value + "</b>" +
      (o.dPrev !== undefined ? '<span class="bz-kc p">' + cmp(o.dPrev, o.vsShort || "") + "</span>" : "") + (o.dYear !== undefined ? '<span class="bz-kc y">' + cmp(o.dYear, "vs. año pasado") + "</span>" : "") +
      (o.foot ? '<span class="bz-kf">' + o.foot + "</span>" : "") + "</button>";
    return '<div class="card bz-k" data-row' + (o.go ? ' data-go="' + o.go + '"' : "") + '><span class="bz-kt">' + esc(o.title) + (o.info ? ' <span class="bz-info" title="' + esc(o.info) + '">' + icon("info", "ic-16") + "</span>" : "") + '</span><b class="num">' + o.value + "</b>" +
      (o.dPrev !== undefined ? '<span class="bz-kc">' + cmp(o.dPrev, "que " + o.vs) + "</span>" : "") +
      (o.dYear !== undefined ? '<span class="bz-ky">' + (o.dYear == null ? "sin datos del año pasado" : icon(o.dYear >= 0 ? "arrow-up" : "arrow-down", "ic-16") + pct1(Math.abs(o.dYear)) + " % " + (o.dYear >= 0 ? "más" : "menos") + " que el año pasado") + (o.pv ? '<span class="bz-pv">' + o.pv + "</span>" : "") + "</span>" : "") +
      (o.foot ? '<span class="bz-kf">' + o.foot + "</span>" : "") + "</div>";
  }
  /* Una tabla en una tarjeta, con su «…» y «Bajar planilla» (R9.8) */
  function card(o) {
    return '<section class="card bz-card ' + (o.cls || "") + '"' + (o.id ? ' data-card="' + o.id + '"' : "") + '><div class="card-h"><h2>' + esc(o.title) + "</h2>" + (o.sub ? '<span class="bz-sub">' + o.sub + "</span>" : "") + '<span class="grow"></span>' + (o.tools || "") +
      (big ? '<button class="dots-btn" data-dots="card" data-csv="' + esc(o.csv || o.title) + '" aria-label="Más de la tabla">' + icon("more-horizontal") + "</button>" : "") + "</div>" + o.body + "</section>";
  }
  function download(name) { FB2.toast("Se bajó «" + name + " · " + data(period).R.name.toLowerCase() + ".xlsx», con los números que estás viendo.", { icon: "arrow-download" }); }
  function wireCards(root) {
    FB2.$$("[data-dots=card]", root).forEach(function (b) { b.onclick = function () { FB2.menu(b, [{ label: "Bajar planilla", icon: "arrow-download", key: "B", act: function () { download(b.dataset.csv); } }]); }; });
  }
  /* El reparto de una tabla en porcentaje (sin gráfico: R9.7) */
  /* La parte de un renglón en el total: una barra fina y el porcentaje. Las barras dentro de las tablas no cuentan
     como gráfico (14 · R9.7): el único gráfico de cada pestaña sigue siendo uno. */
  function share(x) { var w = Math.max(0, Math.min(1, x || 0)); return '<span class="bz-share"><i class="bz-bar" aria-hidden="true"><s style="transform:scaleX(' + w.toFixed(3) + ')"></s></i><span class="num">' + pct1(w * 100) + " %</span></span>"; }

  /* ---------------- La pantalla ---------------- */
  function bizTab(cfg) {
    var F, mode = (typeof cfg.period === "function" ? cfg.period() : cfg.period) || "period";
    if (mode === "this-month") period = "month";   // sin elegir período: «este mes» (quien solo carga gastos, 14 · R14.7)
    var cases = (cfg.cases || []).concat([["loading", "Cargando"]]);
    FB2.screen({
      id: cfg.id, part: "business", tab: cfg.id, title: cfg.title, phoneTitle: "Negocio", icon: cfg.icon, sub: cfg.sub,
      perm: cfg.kitPerm, permWhat: cfg.permWhat, cases: cases, dock: !big && !!cfg.dock,
      dots: function () { return [{ label: "Actualizar (números de las " + at + ")", icon: "arrow-sync", key: "U", net: true, act: refresh }].concat(cfg.dots ? cfg.dots() : []); },
      render: function (f) {
        F = f;
        if (cfg.allowed && !cfg.allowed()) { if (F.dock) F.dock.remove(); FB2.noPermission(F.page, { perm: cfg.needs, what: cfg.permWhat }); return; }
        head(); draw();
      }
    });
    function head() {
      if (big) {
        if (mode === "period") {
          var seg = FB2.h('<div class="bz-period" role="radiogroup" aria-label="Período" data-key="P" title="Período (Alt + P)"></div>');
          F.actions.insertBefore(seg, F.actions.firstChild);
          seg.onclick = function (e) { if (e.target === seg) FB2.menu(seg, PERIODS.map(function (p) { return { label: p[1].replace("…", ""), key: p[2], icon: p[0] === period ? "checkmark" : "calendar", act: function () { pick(p[0]); } }; })); };
          paintSeg();
        }
        F.aside.innerHTML = mode === "this-month" ? '<span class="bz-at">' + icon("calendar", "ic-16") + "<b>Este mes</b> · de las <b>" + at + '</b> · <button class="link" data-a="refresh" data-net>Actualizar</button></span>'
          : mode === "today" ? '<span class="bz-at">' + icon("clock", "ic-16") + "<span title=\"El período no cambia esta pestaña\">Números de hoy, de las <b>" + at + '</b></span> · <button class="link" data-a="refresh" data-net>Actualizar</button></span>'
          : '<span class="bz-at">' + icon("clock", "ic-16") + "De las <b>" + at + '</b> · <button class="link" data-a="refresh" data-net>Actualizar</button></span>';
        F.aside.querySelector("[data-a=refresh]").onclick = refresh;
      }
      /* El período viaja al cambiar de pestaña (R10.1) */
      FB2.$$(".tabs", F.app).forEach(function (t) { t.addEventListener("click", function (e) { var a = e.target.closest("a.tab"); if (!a || a.getAttribute("aria-selected") === "true") return; e.preventDefault(); e.stopImmediatePropagation(); FB2.go(a.dataset.tab, period !== "month" ? { period: period } : null); }, true); });
    }
    function paintSeg() {
      var seg = F.actions.querySelector(".bz-period"); if (!seg) return;
      FB2.$$("button", seg).forEach(function (b) { b.remove(); });
      PERIODS.forEach(function (p) { var b = FB2.h('<button role="radio" aria-checked="' + (p[0] === period) + '">' + (p[0] === "range" ? icon("calendar", "ic-16") : "") + p[1] + "</button>"); b.onclick = function () { pick(p[0]); }; seg.appendChild(b); });
    }
    function pick(p) {
      if (p === "range") { rangeSheet(); return; }
      period = p; if (S["case"] === "empty") S["case"] = ""; paintSeg(); draw();
    }
    function rangeSheet() {
      var sh = FB2.sheet({ title: "Elegir un rango", body: '<div class="cx-form" style="display:grid;gap:14px"><div class="field"><label>Desde</label><div class="input ' + (big ? "" : "touch") + '"><input type="date" value="2026-11-01"></div></div><div class="field"><label>Hasta</label><div class="input ' + (big ? "" : "touch") + '"><input type="date" value="2026-11-30"></div></div>' + (big ? '<p class="hint">Se compara con la misma cantidad de días de antes y con las mismas fechas de 2025.</p>' : "") + "</div>",
        foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok">Ver ese rango</button>' });
      sh.el.querySelector("[data-a=ok]").onclick = function () { sh.close(); period = "month"; paintSeg(); draw(); FB2.toast("En la maqueta, el rango muestra los números de «Este mes».", { kind: "info" }); };
    }
    function refresh() {
      if (FB2.offline()) { FB2.toast("Sin conexión: se ven los números de las " + at + ".", { kind: "warn" }); return; }
      F.page.classList.add("bz-busy");
      setTimeout(function () { at = "12:41"; F.page.classList.remove("bz-busy"); var b = F.aside && F.aside.querySelector("b"); if (b) b.textContent = at; draw(); FB2.toast("Números actualizados a las 12:41.", { kind: "ok", icon: "arrow-sync" }); }, 900);
    }
    function draw() {
      var pre = "";
      if (!big && mode === "this-month") pre += '<div class="bz-note">' + icon("calendar", "ic-16") + "Este mes</div>";
      if (!big && mode === "period") pre += '<div class="bz-pp hidden-scroll" role="radiogroup" aria-label="Período">' + PERIODS.map(function (p) { return '<button role="radio" data-p="' + p[0] + '" aria-checked="' + (p[0] === period) + '">' + (p[0] === "range" ? icon("calendar", "ic-16") : "") + p[1].replace("…", "") + "</button>"; }).join("") + "</div>";
      if (!big && mode === "today") pre += '<div class="bz-note">' + icon("clock", "ic-16") + "Números de hoy · " + at + "</div>";
      if (FB2.offline()) pre += '<div class="msgbar warn">' + icon("cloud-off") + '<span class="grow">' + (big ? "<b>Sin conexión.</b> Estos son los números que se vieron en esta computadora a las " + at + ". Para verlos al día hace falta internet." : "Sin conexión · de las " + at) + '</span><button class="btn" data-a="retry">Reintentar</button></div>';
      if (S["case"] === "loading") { F.page.innerHTML = pre + '<div class="bz-skel"><div class="bz-row4"><div class="card skel"></div><div class="card skel"></div><div class="card skel"></div><div class="card skel"></div></div><div class="card skel" style="height:320px"></div></div>' + (big ? '<div class="waitbar" style="position:fixed"><span class="spin" style="color:var(--brand-80)"></span><div class="grow"><b>Calculando los números de ' + esc(FB2.biz(period === "range" ? "month" : period).name.toLowerCase()) + '…</b><div class="progress"><i style="--p:.45"></i></div></div><span class="faint">45 %</span></div>' : ""); FB2.iconize(F.page); wirePre(); return; }
      var html = cfg.render(F, data(period), period);
      F.page.innerHTML = pre + '<div class="bz' + (FB2.offline() ? " bz-stale" : "") + '">' + html + "</div>";
      FB2.iconize(F.page); FB2.wireGo(F.page); wireCards(F.page); wirePre();
      FB2.$$("[data-k]", F.page).forEach(function (b) { b.onclick = function () { b.classList.toggle("show-y"); }; });
      if (cfg.after) cfg.after(F, data(period), draw);
    }
    function wirePre() {
      FB2.$$("[data-p]", F.page).forEach(function (b) { b.onclick = function () { pick(b.dataset.p); }; });
      var r = F.page.querySelector("[data-a=retry]"); if (r) r.onclick = function () { FB2.busy(r, { label: "Probando la conexión…", ms: 1200 }).then(function () { FB2.toast("Todavía sin conexión.", { kind: "warn" }); }); };
    }
    return { redraw: function () { draw(); }, period: function () { return period; } };
  }

  FB2.bizTab = bizTab; FB2.bizData = data;
  FB2.bz = { kpi: kpi, cmp: cmp, card: card, share: share, download: download, can: can, pct: pctOf, pct1: pct1, SUP: BIZ_SUP };
})();
