/* Cómo va el negocio (14 · pantallas 7 a 12): lo que comparten las seis pestañas.
   - El período (R10.1), que vale para todas y se recuerda al pasar de una a otra; sus comparaciones
     contra el período anterior y el mismo del año pasado, por días enteros (R10.2).
   - Los permisos de la maqueta (R9.2, R9.3): quién ve qué pestaña y qué números.
   - Los datos de mentira, coherentes entre pestañas: los totales salen de sumar sus partes.
   - Las piezas: el número con sus comparaciones, la tarjeta con tabla y «Bajar planilla» (R9.8),
     «Actualizar» y de qué hora son los números (R9.5).
   Cada pestaña carga este archivo y llama a BIZ.mount(function (body, D) { … }). */
(function () {
  "use strict";
  var q = new URLSearchParams(location.search);
  var KEY = "fb-v15-business";
  function load() { try { return JSON.parse(sessionStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify({ period: B.period, range: B.range, perms: B.perms })); } catch (e) { /* sin almacenamiento */ } }
  var saved = load();

  /* Un ícono que el kit no tiene (Lucide 0.460) */
  window.ICONS["trending-down"] = '<polyline points="22 17 13.5 8.5 8.5 13.5 2 7" /> <polyline points="16 17 22 17 22 11" />';

  var B = window.BIZ = {
    period: q.get("period") || saved.period || "month",
    range: saved.range || { from: "2026-11-01", to: "2026-11-15" },
    perms: q.get("perms") || saved.perms || "profit",
    data: q.get("data") || "full", // full | empty | loading | short (menos de un año de datos)
    stamp: "11:32"
  };

  /* ---------------- Los permisos (R9.2, R9.3) ---------------- */
  var PERMS = {
    profit: { business: 1, profit: 1, debt: 1, expenses: 1 },
    business: { business: 1 },
    debt: { debt: 1 },
    expenses: { expenses: 1 }
  };
  B.can = function (p) { return !!(PERMS[B.perms] || PERMS.profit)[p]; };
  var TAB_RULE = {
    "overview": function () { return B.can("business"); },
    "business-sales": function () { return B.can("business"); },
    "business-purchases": function () { return B.can("debt"); },
    "inventory": function () { return B.can("business") || B.can("profit"); },
    "expenses": function () { return B.can("profit") || B.can("expenses"); },
    "accountant": function () { return B.can("profit"); }
  };
  var TAB_PERM = {
    "overview": "Ver cómo va el negocio", "business-sales": "Ver cómo va el negocio",
    "business-purchases": "Ver la deuda con proveedores", "inventory": "Ver cómo va el negocio",
    "expenses": "Ver la ganancia» o «Cargar gastos", "accountant": "Ver la ganancia"
  };

  /* ---------------- Fechas ---------------- */
  var MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  var DOW = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  var TODAY = new Date(2026, 11, 8);
  function d(y, m, day) { return new Date(y, m, day); }
  function iso(x) { return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); }
  function parse(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(x, n) { var r = new Date(x); r.setDate(r.getDate() + n); return r; }
  function days(a, b) { return Math.round((b - a) / 864e5) + 1; }
  function dm(x) { return String(x.getDate()).padStart(2, "0") + "/" + String(x.getMonth() + 1).padStart(2, "0"); }
  function fmtRange(a, b, forceYear) {
    // 00 · R8.5: dd/mm, con el año si no es el actual o si se pide
    var y = forceYear || a.getFullYear() !== 2026, f = function (x) { return dm(x) + (y ? "/" + x.getFullYear() : ""); };
    if (iso(a) === iso(b)) return f(a);
    return "del " + f(a) + " al " + f(b);
  }
  function fmtShort(a, b, forceYear) {
    var y = forceYear || a.getFullYear() !== 2026, f = function (x) { return dm(x) + (y ? "/" + String(x.getFullYear()).slice(2) : ""); };
    if (iso(a) === iso(b)) return f(a);
    return f(a) + " al " + f(b);
  }
  B.fmtDate = function (s) { var x = parse(s); return String(x.getDate()).padStart(2, "0") + "/" + String(x.getMonth() + 1).padStart(2, "0"); };
  B.fmtDateLong = function (s) { var x = parse(s); return String(x.getDate()).padStart(2, "0") + "/" + String(x.getMonth() + 1).padStart(2, "0") + "/" + x.getFullYear(); };
  B.MONTHS = MONTHS; B.parse = parse; B.iso = iso;
  // Las fechas se tipean día, mes y año (00 · R8.5): 08/12/2026
  B.toDMY = function (s) { var p = s.split("-"); return p[2] + "/" + p[1] + "/" + p[0]; };
  B.fromDMY = function (s) {
    var m = /^\s*(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2}|\d{4})\s*$/.exec(s || ""); if (!m) return null;
    var y = m[3].length === 2 ? 2000 + +m[3] : +m[3], x = new Date(y, +m[2] - 1, +m[1]);
    if (x.getMonth() !== +m[2] - 1) return null; return iso(x);
  };

  /* Cada período: qué días son, contra qué se compara y cuánto se mueve (relativo a «este mes») */
  function periodInfo() {
    if (!B.full() && B.period === "range") B.period = "month";   // 14 · R18.2: sin rango en el núcleo
    var p = B.period, cur, prev, year, f, fp, fy, name;
    if (p === "today") {
      cur = [TODAY, TODAY]; prev = [d(2026, 11, 7), d(2026, 11, 7)]; year = [d(2025, 11, 8), d(2025, 11, 8)];
      f = 0.052; fp = 0.047; fy = 0.041; name = "Hoy";   // 14 · R10.2: contra ayer y el mismo día del año pasado, hasta la misma hora
    } else if (p === "week") {
      cur = [d(2026, 11, 7), TODAY]; prev = [d(2026, 10, 30), d(2026, 11, 1)]; year = [d(2025, 11, 8), d(2025, 11, 9)];
      f = 0.19; fp = 0.252; fy = 0.168; name = "Esta semana";
    } else if (p === "year") {
      cur = [d(2026, 0, 1), TODAY]; prev = [d(2025, 0, 1), d(2025, 11, 8)]; year = prev;
      f = 11.6; fp = 7.42; fy = 7.42; name = "Este año";
    } else if (p === "range") {
      var a = parse(B.range.from), b = parse(B.range.to), n = days(a, b);
      cur = [a, b]; prev = [addDays(a, -n), addDays(a, -1)]; year = [new Date(a.getFullYear() - 1, a.getMonth(), a.getDate()), new Date(b.getFullYear() - 1, b.getMonth(), b.getDate())];
      f = n * 0.118; fp = n * 0.109; fy = n * 0.074; name = "Rango";
    } else {
      cur = [d(2026, 11, 1), TODAY]; prev = [d(2026, 10, 1), d(2026, 10, 8)]; year = [d(2025, 11, 1), d(2025, 11, 8)];
      f = 1; fp = 0.88; fy = 0.62; name = "Este mes";
    }
    if (B.data === "short") fy = null;
    var sameAsYear = p === "year";
    return {
      id: p, name: name, cur: cur, f: f, fp: fp, fy: fy, sameAsYear: sameAsYear,
      label: p === "today" ? "hoy, " + fmtRange(cur[0], cur[1]) : p === "year" ? "este año, del 01/01 a hoy" : fmtRange(cur[0], cur[1]),
      prevLabel: p === "today" ? "ayer, " + fmtRange(prev[0], prev[1]) + ", hasta las " + B.stamp : fmtRange(prev[0], prev[1], p === "year"),
      yearLabel: fmtRange(year[0], year[1], true) + (p === "today" ? ", hasta las " + B.stamp : ""),
      prevShort: p === "today" ? "ayer hasta las " + B.stamp : p === "year" ? "2025 a esta altura" : fmtShort(prev[0], prev[1]),
      yearShort: fmtShort(year[0], year[1], true) + (p === "today" ? " hasta las " + B.stamp : ""),
      from: iso(cur[0]), to: iso(cur[1]), prevFrom: iso(prev[0]), prevTo: iso(prev[1]), yearFrom: iso(year[0]), yearTo: iso(year[1]),
      unfinished: p !== "range"
    };
  }

  /* ---------------- Cuentas ---------------- */
  function r100(n) { return Math.round(n / 100) * 100; }
  function split(total, weights, step) {
    step = step || 100;
    var sum = weights.reduce(function (a, b) { return a + b; }, 0) || 1;
    var parts = weights.map(function (w) { return Math.round(total * w / sum / step) * step; });
    var diff = total - parts.reduce(function (a, b) { return a + b; }, 0);
    var big = parts.indexOf(Math.max.apply(null, parts)); parts[big] += diff;
    return parts;
  }
  B.split = split;
  B.pct = function (x, dec) { return (x * 100).toFixed(dec == null ? 1 : dec).replace(".", ",").replace(/,0$/, "") + " %"; };
  // 00 · R8.2: las tablas de totales del negocio van en pesos enteros en pantalla (la planilla lleva los centavos);
  // las cuentas que se abren al tocar un número, con centavos (B.cents)
  B.money2 = function (n) { return FB.money(Math.round(n)); };
  B.cents = function (n) { return FB.money(n, { decimals: 2 }); };
  B.moneyHtml2 = function (n) { return FB.moneyHtml(n, { decimals: 2 }); };

  /* ---------------- Los datos de mentira ---------------- */
  var SALES_MONTH = 7412000, COUNT_MONTH = 398;
  function salesAt(f) {
    if (f == null) return null;
    var total = r100(SALES_MONTH * f), count = Math.max(1, Math.round(COUNT_MONTH * f));
    return { total: total, count: count, avg: Math.round(total / count) };
  }
  function profitOf(total, noCost) {
    var base = Math.round((total - noCost) / 1.21 * 100) / 100;
    var cost = Math.round(base * 0.6372 * 100) / 100;
    var gross = Math.round((base - cost) * 100) / 100;
    return { base: base, cost: cost, gross: gross, pct: gross / base };
  }
  var MEDIA = [
    { name: "Efectivo", color: "cash", w: 0.45, c: 0.55 },
    { name: "Débito", color: "card", w: 0.21, c: 0.2 },
    { name: "Crédito · 1 cuota", color: "card", w: 0.07, c: 0.05 },
    { name: "Crédito · 3 cuotas", color: "card", w: 0.06, c: 0.03 },
    { name: "Crédito · 6 cuotas", color: "card", w: 0.03, c: 0.01 },
    { name: "Transferencia o QR", color: "transfer", w: 0.12, c: 0.1 },
    { name: "Cuenta corriente", color: "account", w: 0.05, c: 0.05 },
    { name: "Saldo a favor", color: "credit-balance", w: 0.01, c: 0.01 }
  ];
  var PEOPLE = [{ name: "Tomás Rivas", w: 0.44 }, { name: "Lucía Ferreyra", w: 0.36 }, { name: "Marcos Paz", w: 0.2 }];
  var SUPPLIERS = ["Distribuidora Sur", "Mayorista Oeste", "Pinturas Centro", "Bulonera Centro", "Eléctrica Norte", "Sanitarios del Plata"];
  B.SUPPLIERS = SUPPLIERS;
  var PH = "../../common/photos/";
  /* El ranking del mes: unidades, precio y costo guardado al vender (R12.1) */
  var RANK = [
    { desc: "Tornillos autoperforantes 8 × 1\" × 100", brand: "Fixser", sup: "Bulonera Centro", photo: "screws", u: 96, p: 8000, c: 4600 },
    { desc: "Látex interior blanco mate 4 L", brand: "Alba", sup: "Pinturas Centro", photo: "paint", u: 41, p: 38000, c: 24500 },
    { desc: "Lámpara LED 12 W luz fría", brand: "Macroled", sup: "Eléctrica Norte", photo: "lamp", u: 188, p: 3000, c: 1700 },
    { desc: "Tarugos nylon S8 con tope × 100", brand: "Fischer", sup: "Distribuidora Sur", photo: "wall-plugs", u: 77, p: 6000, c: 3500 },
    { desc: "Clavos punta París 2\"", brand: "Acindar", sup: "Bulonera Centro", photo: "nails", u: 64.5, unit: "kg", p: 4000, c: 2300 },
    { desc: "Martillo carpintero 27 mm mango de fibra", brand: "Bahco", sup: "Distribuidora Sur", photo: "hammer", u: 14, p: 24000, c: 15000 },
    { desc: "Mecha acero rápido HSS 8 mm", brand: "Ezeta", sup: "Mayorista Oeste", photo: "drill-bit", u: 52, p: 6000, c: 3400 },
    { desc: "Copia de llave común", brand: "Servicio", sup: null, service: true, u: 61, p: 3500 },
    { desc: "Pinza universal 8\"", brand: "Bahco", sup: "Distribuidora Sur", photo: "pliers", u: 15, p: 19000, c: 11800 },
    { desc: "Cinta métrica 5 m", brand: "Stanley", sup: "Mayorista Oeste", photo: "measuring-tape", u: 22, p: 11000, c: 6800 },
    { desc: "Llave combinada 13 mm", brand: "Bremen", sup: "Mayorista Oeste", photo: "combination-wrench", u: 31, p: 7000, c: 4100 },
    { desc: "Puntas Phillips PH2 × 10", brand: "Tramontina", sup: "Mayorista Oeste", photo: "screwdriver-bits", u: 38, p: 5000, c: 2900 },
    { desc: "Cinta de teflón 3/4\" × 10 m", brand: "Sellador", sup: "Sanitarios del Plata", u: 70, p: 1500, c: 800 },
    { desc: "Arandela de goma suelta", brand: "Ítem libre", sup: null, free: true, u: 46, p: 500 },
    { desc: "Látex exterior blanco 10 L", brand: "Alba", sup: "Pinturas Centro", photo: "paint", u: 6, p: 79000, c: 52500 },
    { desc: "Sierra copa bimetálica 32 mm", brand: "Ezeta", sup: "Mayorista Oeste", u: 9, p: 9000, c: 5200 }
  ];
  B.photo = function (r) { return r.photo ? '<span class="thumb"><img src="' + PH + r.photo + '.webp" alt=""></span>' : '<span class="thumb">' + FB.icon(r.service ? "hand" : r.free ? "pencil" : "package", "icon-s") + "</span>"; };

  B.compute = function () {
    var P = periodInfo();
    var cur = salesAt(P.f), prev = salesAt(P.fp), year = salesAt(P.fy);
    var noCost = r100(214000 * P.f);
    var D = { P: P, sales: cur, salesPrev: prev, salesYear: year };
    D.returns = { count: Math.round(6 * P.f), amount: 0 };
    D.returns.amount = D.returns.count ? r100(86500 * P.f) : 0;
    D.noCost = noCost;
    D.profit = profitOf(cur.total, noCost);
    D.profitPrev = prev ? profitOf(prev.total, r100(214000 * P.fp)) : null;
    D.profitYear = year ? profitOf(year.total, r100(214000 * P.fy)) : null;
    // Por medio de pago (R11.5)
    var amts = split(cur.total, MEDIA.map(function (m) { return m.w; })), cnts = split(cur.count, MEDIA.map(function (m) { return m.c; }), 1);
    D.byMedium = MEDIA.map(function (m, i) { return { name: m.name, color: m.color, total: amts[i], count: cnts[i] }; });
    var pa = split(cur.total, PEOPLE.map(function (x) { return x.w; })), pc = split(cur.count, PEOPLE.map(function (x) { return x.w * (x.name === "Tomás Rivas" ? 1.1 : 1); }), 1);
    D.byPerson = PEOPLE.map(function (x, i) { return { name: x.name, total: pa[i], count: pc[i] }; });
    // Por día de la semana: solo los días que tiene el período
    var wd = [0.17, 0.16, 0.16, 0.16, 0.18, 0.17, 0]; // lunes a domingo
    if (P.id === "today") wd = [0, 1, 0, 0, 0, 0, 0];
    if (P.id === "week") wd = [0.55, 0.45, 0, 0, 0, 0, 0];
    var wa = split(cur.total, wd), wc = split(cur.count, wd.map(function (w, i) { return w * [1.04, 0.97, 1.02, 0.95, 0.93, 1.1, 1][i]; }), 1);
    D.byWeekday = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"].map(function (n, i) { return { name: n, total: wa[i], count: wc[i], off: P.id === "today" || P.id === "week" ? !wd[i] : false }; })
      .filter(function (r) { return !r.off; });
    // Por hora (E87)
    var hw = [0.05, 0.1, 0.12, 0.12, 0.09, 0.06, 0.05, 0.06, 0.09, 0.1, 0.1, 0.06];
    if (P.id === "today") hw = [0.18, 0.3, 0.34, 0.18, 0, 0, 0, 0, 0, 0, 0, 0];
    var hadj = [1.25, 1.1, 0.95, 0.9, 1, 1.15, 1.2, 1.05, 0.92, 0.88, 0.97, 1.1];
    var ha = split(cur.total, hw), hc = split(cur.count, hw.map(function (w, i) { return w * hadj[i]; }), 1);
    D.byHour = hw.map(function (w, i) { return { name: (8 + i) + " a " + (9 + i) + " h", total: ha[i], count: hc[i], none: !w }; });
    // El ranking (R11.4)
    D.ranking = RANK.map(function (r) {
      var units = r.unit === "kg" ? Math.round(r.u * P.f * 10) / 10 : Math.round(r.u * P.f);
      var pesos = Math.round(units * r.p);
      var gain = r.service || r.free ? null : Math.round((r.p / 1.21 - r.c) * units * 100) / 100;
      return Object.assign({}, r, { units: units, pesos: pesos, gain: gain });
    }).filter(function (r) { return r.units > 0; });
    // El gráfico: ventas por día (o por mes, «este año») contra el anterior (R10.4)
    D.chart = chartData(P, cur.total, prev ? prev.total : 0);
    // Gastos y resultado (R12.3, R14.4)
    D.expenses = B.expensesIn(P.from, P.to).filter(function (e) { return !e.voided; }).reduce(function (a, e) { return a + e.amount; }, 0);
    D.expensesPrev = prev ? B.expensesIn(P.prevFrom, P.prevTo).filter(function (e) { return !e.voided; }).reduce(function (a, e) { return a + e.amount; }, 0) : null;
    D.expensesYear = P.fy != null ? B.expensesIn(P.yearFrom, P.yearTo).filter(function (e) { return !e.voided; }).reduce(function (a, e) { return a + e.amount; }, 0) : null;
    D.result = Math.round((D.profit.gross - D.expenses) * 100) / 100;
    D.ownerWithdrawals = P.id === "today" ? 0 : r100(350000 * P.f / (P.id === "year" ? 1.1 : 1));
    // Deuda con proveedores a la fecha (no depende del período, R15.1)
    D.debt = B.debtRows();
    D.customers = { owe: 1284000, late: 412000, credit: 63000 };
    D.invested = B.invested();
    return D;
  };

  function chartData(P, total, prevTotal) {
    var labels = [], w = [], wp = [];
    if (P.id === "year") {
      for (var m = 0; m < 12; m++) { labels.push(MONTHS[m].slice(0, 3)); w.push(m === 11 ? 0.27 : 0.75 + m * 0.04 + (m % 3 === 1 ? 0.06 : 0)); wp.push(m === 11 ? 0.27 : 0.75 + m * 0.035); }
    } else {
      var a = P.cur[0], n = days(P.cur[0], P.cur[1]);
      for (var i = 0; i < n; i++) {
        var x = addDays(a, i);
        labels.push(n > 9 ? String(x.getDate()) : DOW[x.getDay()].slice(0, 3) + " " + x.getDate());
        var sunday = x.getDay() === 0;
        var base = sunday ? 0 : 1 + ((i * 7) % 5) * 0.07 - (x.getDay() === 6 ? 0.12 : 0);
        if (P.id === "today" || (iso(x) === iso(TODAY) && P.id !== "range")) base *= P.id === "today" ? 1 : 0.38;
        w.push(base);
        wp.push(sunday ? 0 : 1 + ((i * 3) % 4) * 0.06);
      }
    }
    var cur = split(total, w, 1000), prev = split(prevTotal, wp, 1000);
    var profit = cur.map(function (v) { return Math.round(v * 0.3 / 1000) * 1000; });
    return { labels: labels, cur: cur, prev: prev, profit: profit, byMonth: P.id === "year" };
  }

  /* Los gastos: los cargados en Negocio → Gastos y los de la caja (R14.4). Los que se repiten se
     generan para 2025 y 2026 para que las comparaciones tengan con qué. */
  var EXP = [];
  (function buildExpenses() {
    var id = 1;
    var monthly = [
      { day: 5, cat: "Sueldos", amount: 1950000, medium: "Transferencia", note: "Sueldos de noviembre · 2 personas", rec: true },
      { day: 10, cat: "Alquiler", amount: 180000, medium: "Transferencia", note: "Local", rec: true },
      { day: 15, cat: "Servicios", amount: 46800, medium: "Débito", note: "Luz", rec: true },
      { day: 18, cat: "Servicios", amount: 32000, medium: "Débito", note: "Internet y teléfono", rec: true },
      { day: 20, cat: "Impuestos", amount: 21000, medium: "Transferencia", note: "Tasa municipal", rec: true },
      { day: 12, cat: "Flete", amount: 9500, cash: true, note: "Envío de Mayorista Oeste" },
      { day: 22, cat: "Mantenimiento", amount: 18400, cash: true, note: "Cerrajero de la persiana" }
    ];
    for (var y = 2025; y <= 2026; y++) for (var m = 0; m < 12; m++) {
      if (y === 2026 && m === 11) break;
      var back = (2026 - y) * 12 + (10 - m);
      monthly.forEach(function (e) {
        EXP.push({ id: id++, date: iso(new Date(y, m, e.day)), cat: e.cat, amount: r100(e.amount * Math.pow(0.968, back)), medium: e.cash ? "Efectivo de la caja" : e.medium, note: e.note, who: e.cash ? "Tomás Rivas" : "Lucía Ferreyra", rec: !!e.rec, cash: !!e.cash });
      });
    }
    EXP.push({ id: id++, date: "2026-12-02", cat: "Flete", amount: 6500, medium: "Efectivo de la caja", note: "Envío de pinturas", who: "Tomás Rivas", cash: true });
    EXP.push({ id: id++, date: "2026-12-04", cat: "Sueldos", amount: 1950000, medium: "Transferencia", note: "Sueldos de noviembre · 2 personas", who: "Lucía Ferreyra", rec: true });
    EXP.push({ id: id++, date: "2026-12-05", cat: "Mantenimiento", amount: 14800, medium: "Efectivo de la caja", note: "Repuesto del candado", who: "Marcos Paz", cash: true });
    EXP.push({ id: id++, date: "2026-12-05", cat: "Otros", amount: 12000, medium: "Efectivo de la caja", note: "Estaba repetido", who: "Marcos Paz", cash: true, voided: { who: "Lucía Ferreyra", why: "Estaba repetido" } });
    EXP.push({ id: id++, date: "2026-12-07", cat: "Otros", amount: 4200, medium: "Efectivo de la caja", note: "Artículos de limpieza", who: "Tomás Rivas", cash: true });
    EXP.push({ id: id++, date: "2026-12-07", cat: "Publicidad", amount: 25000, medium: "Crédito", note: "Volantes para el barrio", who: "Lucía Ferreyra" });
    EXP.push({ id: id++, date: "2026-12-08", cat: "Flete", amount: 2000, medium: "Efectivo de la caja", note: "Cadete", who: "Tomás Rivas", cash: true });
  })();
  B.EXP = EXP;
  B.nextExpenseId = function () { return EXP.length + 1000; };
  B.expensesIn = function (from, to) { return EXP.filter(function (e) { return e.date >= from && e.date <= to; }); };
  B.CATEGORIES = ["Sueldos", "Alquiler", "Servicios", "Impuestos", "Flete", "Mantenimiento", "Publicidad", "Otros"];

  /* Lo que se debe a proveedores, a hoy (R15.1, E106, E126). «Vence en 30 días» incluye los 7. */
  B.debtRows = function () {
    return [
      { name: "Distribuidora Sur", bought: 1840000, paid: 1200000, debt: 1395000, d7: 420000, d30: 980000, overdue: 0, credit: 0 },
      { name: "Mayorista Oeste", bought: 1265000, paid: 900000, debt: 812500, d7: 0, d30: 512500, overdue: 300000, credit: 0 },
      { name: "Sanitarios del Plata", bought: 356000, paid: 0, debt: 356000, d7: 0, d30: 0, overdue: 0, credit: 0 },
      { name: "Pinturas Centro", bought: 980000, paid: 980000, debt: 240000, d7: 240000, d30: 240000, overdue: 0, credit: 0 },
      { name: "Bulonera Centro", bought: 412000, paid: 250000, debt: 162000, d7: 0, d30: 162000, overdue: 0, credit: 0 },
      { name: "Eléctrica Norte", bought: 0, paid: 150000, debt: 0, d7: 0, d30: 0, overdue: 0, credit: 48000 }
    ];
  };
  B.sum = function (rows, k) { return rows.reduce(function (a, r) { return a + (r[k] || 0); }, 0); };

  /* El stock en dinero, a hoy (R13), con centavos porque sale de costos (00 · R8.2) */
  B.invested = function () {
    var bySup = [
      { name: "Distribuidora Sur", v: 6418250.4 }, { name: "Mayorista Oeste", v: 4876120.75 }, { name: "Pinturas Centro", v: 3254800 },
      { name: "Bulonera Centro", v: 2190415.3 }, { name: "Sanitarios del Plata", v: 1688930.5 }, { name: "Eléctrica Norte", v: 1342006.1 }
    ];
    var total = Math.round(bySup.reduce(function (a, r) { return a + r.v; }, 0) * 100) / 100;
    var brandW = [["Bahco", 0.16], ["Alba", 0.14], ["Fischer", 0.09], ["Stanley", 0.081], ["Ezeta", 0.077], ["Fixser", 0.072], ["Tramontina", 0.066], ["Macroled", 0.06], ["Bremen", 0.052], ["FV", 0.047], ["Acindar", 0.041], ["Otras 38 marcas", 0.114]];
    var parts = split(Math.round(total * 100), brandW.map(function (b) { return b[1]; }), 1);
    var byBrand = brandW.map(function (b, i) { return { name: b[0], v: parts[i] / 100, others: /^Otras/.test(b[0]) }; });
    return { total: total, bySup: bySup, byBrand: byBrand, uncounted: 34, products: 1288 };
  };

  /* ---------------- Las piezas ---------------- */
  // La comparación de un número (R10.2): importe del otro período y cuánto subió o bajó
  function deltaHtml(cur, other, goodUp) {
    if (other == null) return '<span class="delta none">sin datos</span>';
    if (!other) return '<span class="delta none">sin datos</span>';
    var ch = (cur - other) / Math.abs(other);
    if (Math.abs(ch) < 0.0005) return '<span class="delta">igual</span>';
    var up = ch > 0, good = goodUp === undefined ? null : (up === goodUp);
    return '<span class="delta ' + (good === null ? "" : good ? "good" : "bad") + '">' + FB.icon(up ? "trending-up" : "trending-down", "icon-s") + (up ? "+" : "−") + B.pct(Math.abs(ch)) + "</span>";
  }
  B.delta = deltaHtml;
  /* 14 · R18: sin la extensión «Cómo va el negocio completo», el núcleo: sin rango, sin el año pasado,
     sin gráfico ni resumen en palabras y sin bajar planillas (R18.2). Lo dice el panel «Estados». */
  B.full = function () { return !(window.FB && FB.ext) || FB.ext.installed("business-full"); };
  // Adónde lleva un número en el núcleo: lo que deben los proveedores está en Proveedores (11)
  B.coreGo = function (id) { if (B.full()) return id; return { "business-purchases": "suppliers-debt", "business-sales": null, inventory: null }[id] === undefined ? id : { "business-purchases": "suppliers-debt", "business-sales": null, inventory: null }[id]; };
  B.cmp = function (cur, prev, year, o) {
    o = o || {}; var P = B.compute.last ? B.compute.last.P : periodInfo();
    var fmt = o.fmt || FB.money;
    var line = function (val, label, cls) {
      return '<div class="cmp-line' + (cls || "") + '">' + deltaHtml(cur, val, o.goodUp) + '<span class="against-what">' + (val == null ? "" : fmt(val) + " · ") + label + "</span></div>";
    };
    // 14 · R10.2: a la vista, solo la comparación con el período anterior; la del año pasado, en la explicación que abre el número
    return '<div class="cmp">' + line(prev, P.prevShort) + (P.sameAsYear || !B.full() ? "" : '<div class="cmp-year" hidden>' + line(year, P.yearShort + " (año pasado)") + "</div>") + "</div>";
  };
  // El número con sus comparaciones
  B.kpi = function (o) {
    var tag = o.go || o.act ? "button" : "div";
    return "<" + tag + ' class="kpi' + (o.tone ? " tone-" + o.tone : "") + (o.apart ? " apart" : "") + '"' + (o.go ? ' data-goto="' + o.go + '" data-row' : "") + (o.act ? ' data-act="' + o.act + '" data-row' : "") + (o.id ? ' id="' + o.id + '"' : "") + ">" +
      // 1.5: en lo que va aparte, el porqué es complementario: va en «?»
      '<span class="k-label">' + (o.icon ? FB.icon(o.icon, "icon-s") : "") + o.label + (o.apart && o.sub && !o.go && !o.act ? ' <span class="help-q" role="button" tabindex="0" data-help="' + FB.esc(String(o.sub).replace(/<[^>]+>/g, "")) + '" data-help-title="' + FB.esc(String(o.label).replace(/<[^>]+>/g, "")) + '">?</span>' : "") + (o.go ? '<span class="go">' + FB.icon("chevron-right", "icon-s") + "</span>" : "") + "</span>" +
      '<span class="k-value"><span class="explain num" data-explain="' + (o.explain || "") + '">' + o.value + "</span>" + (o.small ? "<small>" + o.small + "</small>" : "") + "</span>" +
      (o.sub && !(o.apart && !o.go && !o.act) ? '<span class="k-sub">' + o.sub + "</span>" : "") + (o.cmp || "") + "</" + tag + ">";
  };
  // La tarjeta con una tabla (R9.8: cada tabla se baja como planilla)
  B.tcard = function (o) {
    return '<section class="tcard" data-table="' + o.id + '" data-table-name="' + FB.esc(o.title) + '"' + (o.style ? ' style="' + o.style + '"' : "") + ">" +
      '<div class="tcard-head"><div class="titles"><h3>' + o.title + (o.sub ? ' <button class="help-q" data-help="' + FB.esc(String(o.sub).replace(/<[^>]+>/g, "")) + '" data-help-title="' + FB.esc(String(o.title).replace(/<[^>]+>/g, "")) + '">?</button>' : "") + "</h3></div>" + (o.tools || "") +
      (o.noDownload || !B.full() ? "" : '<button class="btn ' + (o.dlKey ? "" : "btn-plain ") + 'sm" data-download="' + o.id + '"' + (o.dlKey ? ' data-key="' + o.dlKey + '"' : "") + ">" + FB.icon("download", "icon-s") + (o.dlLabel || "Bajar planilla") + "" + "</button>") + "</div>" +
      (o.body || "") + (o.more ? '<div class="more">' + o.more + "</div>" : "") + "</section>";
  };
  // 00 · R3.6: la vacía muestra su título y la acción; por qué está vacía o cómo se llena, en su «?»
  B.empty = function (icon, title, text, btn) {
    return '<div class="card"><div class="empty"><div class="badge">' + FB.icon(icon, "icon-xl") + '</div><div class="t-section"><span style="display:inline-flex;gap:8px;align-items:center">' + title + (text ? ' <button class="help-q" data-help="' + FB.esc(text) + '" aria-label="Por qué está vacía">?</button>' : "") + "</span></div>" + (btn || "") + "</div></div>";
  };
  B.mediumDot = function (c) { return '<span class="medium-dot" style="background:var(--' + c + ')"></span>'; };

  /* ---------------- Las explicaciones (00 · R8.1) ---------------- */
  var explainers = {};
  B.explainer = function (id, fn) { explainers[id] = fn; };

  /* ---------------- La barra del período ---------------- */
  function barHtml(opts) {
    var P = periodInfo();
    var seg = [["today", "Hoy", "1"], ["week", "Esta semana", "2"], ["month", "Este mes", "3"], ["year", "Este año", "4"], ["range", "Rango…", "5"]].filter(function (s) { return s[0] !== "range" || B.full(); });
    var left;
    var order = ["today", "week", "month", "year"], nextP = order[(order.indexOf(P.id) + 1) % order.length];
    if (opts.fixed) left = '<span class="fixed-note">' + FB.icon("calendar", "icon-s") + opts.fixed + "</span>";
    else if (opts.month) left = typeof opts.month === "function" ? opts.month() : opts.month;
    // Una letra fija para el período (14, teclado): Alt + P pasa al siguiente (Hoy → semana → mes → año)
    else left = '<div class="segmented" role="radiogroup" aria-label="Período">' + seg.map(function (s) {
      return '<button data-period="' + s[0] + '"' + (s[0] === nextP ? ' data-key="P" data-dots-label="Período siguiente"' : "") + ' class="' + (P.id === s[0] ? "is-selected" : "") + '">' + (s[0] === "range" && P.id === "range" ? FB.icon("calendar", "icon-s") + fmtRange(P.cur[0], P.cur[1]) : s[1]) + "</button>";
    }).join("") + "</div>" +
      '<span class="against">' + (P.id === "range" ? "" : "<b>" + cap(P.label) + "</b> ") + '<button class="help-q" data-help="Se compara contra ' + FB.esc(P.prevLabel + (P.sameAsYear || !B.full() ? "" : " y " + P.yearLabel) + (P.unfinished && P.id !== "today" && P.id !== "range" ? ", los mismos días" : "")) + '." data-help-title="Contra qué se compara" aria-label="Contra qué se compara">?</button></span>';
    var st = FB.$("[data-stamp]"); if (st) st.innerHTML = FB.icon("clock", "icon-s") + "Números de las " + B.stamp;
    return '<div class="biz-bar">' + left + (opts.barRight || "") + "</div>";
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  B.cap = cap;

  function openRange(anchor) {
    var el = FB.h('<div class="pad" style="width:330px;display:grid;gap:12px"><div class="t-row">Elegí el rango</div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div class="field"><label for="rg-from">Desde</label><input id="rg-from" class="input" inputmode="numeric" placeholder="dd/mm/aaaa" value="' + B.toDMY(B.range.from) + '"></div>' +
      '<div class="field"><label for="rg-to">Hasta</label><input id="rg-to" class="input" inputmode="numeric" placeholder="dd/mm/aaaa" value="' + B.toDMY(B.range.to) + '"></div></div>' +
      '<div class="error-text" hidden style="font-size:14px;color:var(--error-text);font-weight:650;display:flex;gap:6px"></div>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn btn-plain sm" data-a="cancel">Cancelar</button><button class="btn btn-dark sm" data-a="apply">Ver el rango <span class="hint" style="background:rgba(255,255,255,.18);color:#fff">Enter</span></button></div></div>');
    var p = FB.popover(anchor, el, { width: 360 });
    var from = FB.$("#rg-from", p.el), to = FB.$("#rg-to", p.el), err = FB.$(".error-text", p.el);
    setTimeout(function () { from.focus(); }, 40);
    function apply() {
      var fv = B.fromDMY(from.value), tv = B.fromDMY(to.value);
      if (!fv || !tv) { err.hidden = false; err.innerHTML = FB.icon("circle-alert", "icon-s") + "Van las dos fechas, día, mes y año: por ejemplo 01/11/2026."; return; }
      if (tv > "2026-12-08") { err.hidden = false; err.innerHTML = FB.icon("circle-alert", "icon-s") + "«Hasta» no puede ser después de hoy."; return; }
      if (fv > tv) { err.hidden = false; err.innerHTML = FB.icon("circle-alert", "icon-s") + "«Desde» es después de «Hasta»: el rango no se aplica. Cambiá una de las dos."; from.classList.add("is-invalid"); return; }
      B.range = { from: fv, to: tv }; B.period = "range"; p.close(); changed();
    }
    FB.$('[data-a="apply"]', p.el).addEventListener("click", apply);
    FB.$('[data-a="cancel"]', p.el).addEventListener("click", function () { p.close(); });
    p.el.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); apply(); } });
    [from, to].forEach(function (i) { i.addEventListener("input", function () { err.hidden = true; from.classList.remove("is-invalid"); }); });
  }

  /* ---------------- Montaje ---------------- */
  var render, opts, root, body, list;
  B.mount = function (fn, o) { render = fn; opts = o || {}; };
  function changed() {
    save();
    reload(null, true);
  }
  function reload(btn, periodChanged) {
    if (!root) return;
    root.classList.add("is-loading");
    var note = FB.h('<div class="loading-note fade-in"><span class="spinner"></span><span class="grow">Calculando ' + (opts.what || "los números") + "…</span><span class=\"meter\"><b style=\"width:20%\"></b></span></div>");
    var t = setTimeout(function () { root.insertBefore(note, body); var b = FB.$(".meter b", note); requestAnimationFrame(function () { b.style.transition = "width 700ms var(--ease)"; b.style.width = "85%"; }); }, 300);
    if (btn) FB.busy(btn, 1000);
    setTimeout(function () {
      clearTimeout(t); note.remove();
      var now = new Date(); B.stamp = btn ? String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0") : B.stamp;
      paint(periodChanged);
      root.classList.remove("is-loading");
      if (btn) FB.toast("Números actualizados a las " + B.stamp, { ok: true });
    }, 1000);
  }
  function paint(anim) {
    var D = B.compute.last = B.compute();
    FB.$(".biz-bar", root).outerHTML = barHtml(opts);
    wireBar();
    body.innerHTML = "";
    if (B.data === "loading") {
      body.innerHTML = '<div class="loading-note"><span class="spinner"></span><span class="grow">Calculando ' + (opts.what || "los números") + " de " + D.P.label + "… tarda unos segundos la primera vez del día</span><span class=\"meter\"><b style=\"width:46%\"></b></span></div>" +
        '<div class="kpis"><div class="skeleton sk-kpi"></div><div class="skeleton sk-kpi"></div><div class="skeleton sk-kpi"></div><div class="skeleton sk-kpi"></div></div><div class="grid-2"><div class="skeleton sk-card"></div><div class="skeleton sk-card"></div></div>';
    } else render(body, D);
    var first = FB.$(".tcard[data-table]", root); if (first && !FB.$(".tcard.is-chosen", root)) { first.classList.add("is-chosen"); B.chosenTable = first; }
    if (anim) { body.classList.remove("fade-in"); void body.offsetWidth; body.classList.add("fade-in"); }
    FB.decorate(root);
  }
  function wireBar() {
    FB.$$("[data-period]", root).forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.dataset.period === "range") { openRange(b); return; }
        if (B.period === b.dataset.period) return;
        B.period = b.dataset.period; changed();
      });
    });
    if (opts.wireBar) opts.wireBar(root);
  }
  B.repaint = function () { paint(false); };
  B.recalc = function () { reload(null, true); };
  B.chosenTable = null;
  function download(card) {
    if (!card) card = B.chosenTable && document.contains(B.chosenTable) ? B.chosenTable : FB.$(".tcard[data-table]", root);
    if (!card) return;
    var P = periodInfo();
    FB.$$(".tcard.is-chosen").forEach(function (c) { c.classList.remove("is-chosen"); });
    card.classList.add("is-chosen");
    var btn = FB.$("[data-download]", card);
    var period = opts.periodName ? opts.periodName() : P.label;
    if (btn) FB.busy(btn, 700, null, function () {
      FB.toast("Bajaste «" + card.dataset.tableName + "» de " + period + ", con los mismos números que ves", { ok: true, ms: 4200 });
    });
  }
  B.download = download;

  function pickTable(el) { var c = el && el.closest && el.closest(".tcard[data-table]"); if (c) { B.chosenTable = c; FB.$$(".tcard.is-chosen").forEach(function (x) { if (x !== c) x.classList.remove("is-chosen"); }); } }

  // Las acciones de la cabecera: «Actualizar» (R9.5)
  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<span class="stamp-head" data-stamp></span><button class="btn" data-act="refresh" data-key="A">' + FB_icon("refresh-cw") + "Actualizar</button>";
  document.body.appendChild(tpl);
  function FB_icon(n) { return '<i class="icon-s" data-icon="' + n + '"></i>'; }

  document.addEventListener("fb:ready", function () {
    var screenId = document.body.dataset.screen;
    // Las pestañas que no puede ver no aparecen (R9.3)
    FB.$$(".tabs .tab").forEach(function (t) { var rule = TAB_RULE[t.dataset.go]; if (rule && !rule()) t.remove(); });
    FB.placeInk();
    FB.addState({ id: "biz-perms", label: "Permisos en Negocio", value: B.perms, options: [["profit", "«Ver la ganancia» y «Cargar gastos» (Administrador)"], ["business", "Solo «Ver cómo va el negocio»"], ["debt", "Solo «Ver la deuda con proveedores»"], ["expenses", "Solo «Cargar gastos»"]],
      onChange: function (v) { B.perms = v; save(); var u = new URL(location.href); u.searchParams.delete("perms"); location.href = u.toString(); } });
    FB.addState({ id: "biz-data", label: "Los números", value: B.data, options: [["full", "Con datos"], ["empty", "Vacía: sin nada en el período"], ["loading", "Calculando (tarda)"], ["short", "Menos de un año de datos"]],
      onChange: function (v) { var u = new URL(location.href); u.searchParams.set("data", v); location.href = u.toString(); } });
    if (opts.states) opts.states.forEach(function (s) { FB.addState(s); });
    var section = FB.$(".screen");
    if (FB.person().perms !== "*" && FB.person().perms.indexOf("business") < 0) return; // el marco ya dijo «Sin permiso»
    if (TAB_RULE[screenId] && !TAB_RULE[screenId]()) {
      FB.noPermission(section, { screen: FB.titleOf(screenId), permission: TAB_PERM[screenId] });
      var r = FB.$('[data-act="refresh"]'); if (r) r.remove();
      return;
    }
    root = FB.h('<div class="biz"><div class="biz-bar"></div><div class="biz-body"></div></div>');
    section.appendChild(root);
    body = FB.$(".biz-body", root);
    paint(false);
    if (opts.after) opts.after(root);
    list = FB.list(root, { rows: "[data-row]", onEnter: function (el) { el.click(); } });
    FB.$('[data-act="refresh"]').addEventListener("click", function () { reload(this); });
    root.addEventListener("click", function (e) {
      pickTable(e.target);
      var dl = e.target.closest("[data-download]"); if (dl) { download(dl.closest(".tcard")); return; }
      var ex = e.target.closest("[data-explain]");
      if (ex && ex.dataset.explain && explainers[ex.dataset.explain]) {
        e.stopPropagation();
        var o = explainers[ex.dataset.explain](B.compute.last), card = ex.closest(".kpi"), yr = card && card.querySelector(".cmp-year");
        if (yr) o = Object.assign({}, o, { note: (o.note ? o.note + '<div style="height:8px"></div>' : "") + '<div class="t-label" style="margin-bottom:4px">Contra el mismo período del año pasado</div>' + yr.innerHTML });
        FB.explain(ex, o); return;
      }
      var g = e.target.closest("[data-goto]");
      if (g) { FB.go(g.dataset.goto); return; }
    });
    FB.onMark = (function (prev) { return function (el, ctx) { if (prev) prev(el, ctx); pickTable(el); }; })(FB.onMark);
    // «Bajar planilla» no lleva letra fija: va en «Otras cosas» de cada tabla (14 · pantallas, teclado de las seis pestañas)
  });
})();

