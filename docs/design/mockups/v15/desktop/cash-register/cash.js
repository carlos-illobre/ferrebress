/* La caja (14 · pantallas 1 a 6): lo que comparten la caja abierta (cash-register), cerrar la caja
   (close-register) y los cierres (register-closings).
   - Los permisos de la maqueta (R1.2, R1.3): quién ve qué, con el estado «Permisos en la caja».
   - Los datos: los movimientos de la caja abierta, sus medios electrónicos y los cierres guardados.
     Lo esperado sale de sumarlos (R2.4): fondo + lo que entró − lo que salió.
   - Los diálogos: Retiro, Gasto e Ingreso (pantalla 2), Anular (R3.7), Ajuste de caja (pantalla 6) y
     mandar el resumen del cierre por WhatsApp (R8.5).
   - El resumen de un cierre (pantalla 5), que se ve en la hoja de Cierres y al terminar de cerrar. */
(function () {
  "use strict";
  var q = new URLSearchParams(location.search);
  var KEY = "fb-v15-cash";
  var saved = {}; try { saved = JSON.parse(sessionStorage.getItem(KEY) || "{}"); } catch (e) { saved = {}; }
  var C = window.CASH = {
    perms: q.get("caja") || saved.perms || "all",
    since: q.get("since") || "yesterday", // yesterday | unsent (se cerró sin conexión, 14 · R4.10) | old (la caja no se cerró desde el jueves 3)
    mov: q.get("mov") || "full",           // full | empty
    TOPE: 1000, FUND: 20000
  };
  C.save = function () { try { sessionStorage.setItem(KEY, JSON.stringify({ perms: C.perms })); } catch (e) { /* nada */ } };
  var SETS = {
    all: { close: 1, move: 1, view: 1, adjust: 1 },
    close: { close: 1, move: 1 },
    move: { move: 1 },
    view: { view: 1, move: 1 },
    adjust: { adjust: 1, view: 1 }
  };
  C.can = function (p) { if (window.FB && FB.person && FB.person().perms !== "*" && FB.person().perms.indexOf("business") < 0) return false; return !!(SETS[C.perms] || SETS.all)[p]; };
  C.PERM_OPTIONS = [["all", "Los cuatro (Administrador)"], ["close", "«Cerrar la caja» y «Mover dinero», sin ver los cierres"], ["move", "Solo «Mover dinero de la caja»"], ["view", "«Ver los cierres» y «Mover dinero», sin «Ajustar»"], ["adjust", "Solo «Ajustar la caja» (incluye ver los cierres)"]];
  C.addPermState = function () {
    FB.addState({ id: "cash-perms", label: "Permisos en la caja", value: C.perms, options: C.PERM_OPTIONS,
      onChange: function (v) { C.perms = v; C.save(); var u = new URL(location.href); u.searchParams.delete("caja"); location.href = u.toString(); } });
  };

  /* ---------------- Fechas ---------------- */
  var MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  var DOW = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  function parse(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  C.dayLabel = function (s, withMonth) {
    var x = parse(s);
    if (s === "2026-12-08") return "hoy";
    if (s === "2026-12-07") return "ayer";
    return String(x.getDate()).padStart(2, "0") + "/" + String(x.getMonth() + 1).padStart(2, "0") + (withMonth ? "/" + x.getFullYear() : x.getFullYear() !== 2026 ? "/" + String(x.getFullYear()).slice(2) : "");
  };
  C.ofDay = function (s) { var l = C.dayLabel(s); return (/^(hoy|ayer)/.test(l) ? "de " : "del ") + l; };
  C.cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  C.short = function (s) { var x = parse(s); return String(x.getDate()).padStart(2, "0") + "/" + String(x.getMonth() + 1).padStart(2, "0"); };
  C.full = function (s) { var x = parse(s); return String(x.getDate()).padStart(2, "0") + "/" + String(x.getMonth() + 1).padStart(2, "0") + "/" + x.getFullYear(); };

  /* ---------------- Los movimientos ---------------- */
  var TYPES = C.TYPES = {
    sale: { name: "Venta en efectivo", plural: "Ventas en efectivo", icon: "receipt", dir: "in" },
    deposit: { name: "Seña en efectivo", plural: "Señas en efectivo", icon: "clipboard-list", dir: "in" },
    collect: { name: "Cobro de cuenta corriente", plural: "Cobros de cuenta corriente", icon: "hand-coins", dir: "in" },
    income: { name: "Ingreso", plural: "Ingresos", icon: "log-in", dir: "in", own: true },
    refund: { name: "Reintegro", plural: "Reintegros", icon: "rotate-ccw", dir: "out" },
    withdrawal: { name: "Retiro", plural: "Retiros", icon: "log-out", dir: "out", own: true },
    expense: { name: "Gasto", plural: "Gastos", icon: "wallet", dir: "out", own: true },
    supplier: { name: "Pago a proveedor", plural: "Pagos a proveedores", icon: "truck", dir: "out" },
    credit: { name: "Saldo a favor devuelto", plural: "Saldo a favor devuelto", icon: "piggy-bank", dir: "out" },
    adjust: { name: "Ajuste de caja", plural: "Ajustes de caja", icon: "scale", dir: "adj" }
  };
  var id = 1;
  function m(day, time, type, amount, o) { return Object.assign({ id: id++, day: day, time: time, type: type, amount: amount }, o || {}); }
  var T = "2026-12-08";
  C.MOVS = [
    m(T, "11:28", "sale", 27000, { detail: "Factura B 0003-00012461", who: "Tomás Rivas", go: "today-sales" }),
    m(T, "11:15", "expense", -2000, { reason: "Flete", note: "Cadete", who: "Tomás Rivas" }),
    m(T, "11:05", "collect", 30000, { detail: "Ramón Quiroga · recibo 0001-00000318", who: "Lucía Ferreyra", go: "customer" }),
    m(T, "10:58", "sale", 18000, { detail: "Factura B 0003-00012459", who: "Tomás Rivas", go: "today-sales" }),
    m(T, "10:51", "refund", -6000, { detail: "Devolución de la venta 0003-00012448", who: "Lucía Ferreyra", go: "today-sales" }),
    m(T, "10:42", "sale", 9000, { detail: "Factura B 0003-00012457 · pagó con $ 10.000", who: "Lucía Ferreyra", go: "today-sales" }),
    m(T, "10:30", "supplier", -40000, { detail: "Bulonera Centro · factura A 0002-00004410", who: "Lucía Ferreyra", go: "supplier-account" }),
    m(T, "10:12", "withdrawal", -30000, { reason: "Depósito en el banco", who: "Lucía Ferreyra" }),
    m(T, "10:05", "sale", 44000, { detail: "Factura A 0003-00000981 · Obras del Oeste SRL", who: "Tomás Rivas", go: "today-sales" }),
    m(T, "09:48", "income", 20000, { reason: "Cambio del banco", who: "Lucía Ferreyra" }),
    m(T, "09:40", "sale", 12000, { detail: "Factura B 0003-00012452", who: "Marcos Paz", go: "today-sales" }),
    m(T, "09:31", "credit", -7000, { detail: "Obras del Oeste SRL", who: "Lucía Ferreyra", go: "customer" }),
    m(T, "09:20", "adjust", 5000, { reason: "Un fajo de $ 5.000 quedó en el cajón chico", ref: "Corrige el cierre de ayer 20:12", refId: "c1", who: "Lucía Ferreyra" }),
    m(T, "09:02", "sale", 6000, { detail: "Factura B 0003-00012450", who: "Tomás Rivas", go: "today-sales" }),
    m(T, "08:47", "expense", -3500, { reason: "Otros", note: "Café y azúcar", who: "Marcos Paz", voided: { who: "Lucía Ferreyra", why: "Estaba repetido", time: "09:10" } }),
    m(T, "08:40", "expense", -3500, { reason: "Otros", note: "Café y azúcar", who: "Marcos Paz" }),
    m(T, "08:35", "sale", 15000, { detail: "Factura B 0003-00012449", who: "Marcos Paz", go: "today-sales" })
  ];
  C.START = { day: "2026-12-07", time: "20:12", who: "Lucía Ferreyra", fund: 20000 };
  if (C.since === "old") {
    C.START = { day: "2026-12-03", time: "20:10", who: "Marcos Paz", fund: 20000 };
    C.MOVS = C.MOVS.concat([
      m("2026-12-07", "18:40", "sale", 52000, { detail: "Factura B 0003-00012440", who: "Tomás Rivas", go: "today-sales" }),
      m("2026-12-07", "12:15", "withdrawal", -100000, { reason: "Retiro del dueño", who: "Lucía Ferreyra" }),
      m("2026-12-07", "09:10", "sale", 38000, { detail: "Factura B 0003-00012431", who: "Marcos Paz", go: "today-sales" }),
      m("2026-12-05", "12:50", "sale", 61000, { detail: "Factura B 0003-00012420", who: "Tomás Rivas", go: "today-sales" }),
      m("2026-12-05", "10:05", "expense", -14800, { reason: "Mantenimiento", note: "Repuesto del candado", who: "Marcos Paz" }),
      m("2026-12-04", "17:22", "sale", 47000, { detail: "Factura B 0003-00012405", who: "Lucía Ferreyra", go: "today-sales" }),
      m("2026-12-04", "11:30", "collect", 25000, { detail: "Taller Los Hornos · recibo 0001-00000311", who: "Lucía Ferreyra", go: "customer" })
    ]);
    C.MOVS = C.MOVS.filter(function (x) { return x.type !== "adjust"; });
  }
  if (C.mov === "empty") C.MOVS = [];
  C.counts = function (x) { return !x.voided; };
  C.expected = function () { return C.START.fund + C.MOVS.filter(C.counts).reduce(function (a, x) { return a + x.amount; }, 0); };
  C.flow = function () {
    var ins = 0, outs = 0; C.MOVS.filter(C.counts).forEach(function (x) { if (x.amount > 0) ins += x.amount; else outs -= x.amount; });
    return { fund: C.START.fund, ins: ins, outs: outs };
  };
  C.explainExpected = function () {
    var g = C.groups(C.MOVS);
    return { title: "Lo que debería haber en efectivo", lines: [["Fondo que quedó en el último cierre", FB.money(C.START.fund)]].concat(g.map(function (r) { return [r.name + " (" + r.n + ")", (r.total < 0 ? "− " : "+ ") + FB.money(Math.abs(r.total))]; })),
      total: ["Debería haber", FB.money(C.expected())], note: "Los anulados no cuentan. Lo cobrado con tarjeta o transferencia no es efectivo: va aparte." };
  };
  C.groups = function (movs) {
    var order = ["sale", "deposit", "collect", "income", "adjust", "refund", "withdrawal", "expense", "supplier", "credit"], out = [];
    order.forEach(function (t) {
      var list = movs.filter(function (x) { return x.type === t && C.counts(x); });
      if (list.length) out.push({ type: t, name: TYPES[t].plural, n: list.length, total: list.reduce(function (a, x) { return a + x.amount; }, 0) });
    });
    return out;
  };

  /* Los medios electrónicos de la caja abierta, hasta ahora (R6.1, R8.4) */
  C.ELEC = [
    { name: "Débito", color: "card", sales: 64000, collects: 0, ops: 5 },
    { name: "Crédito · 1 cuota", color: "card", sales: 22000, collects: 0, ops: 1 },
    { name: "Crédito · 3 cuotas", color: "card", sales: 48000, collects: 0, ops: 1 },
    { name: "Transferencia o QR", color: "transfer", sales: 35000, collects: 15000, ops: 4 }
  ];
  C.OTHER = [{ name: "Vendido en cuenta corriente", color: "account", total: 41000, ops: 2 }, { name: "Pagado con saldo a favor", color: "credit-balance", total: 7000, ops: 1 }];
  C.BY_PERSON = [
    { name: "Tomás Rivas", cash: 120000 - 18000, card: 70000, transfer: 20000 },
    { name: "Lucía Ferreyra", cash: 39000, card: 42000, transfer: 30000 },
    { name: "Marcos Paz", cash: 27000 - 9000, card: 22000, transfer: 0 }
  ];
  C.PENDING_REFUNDS = [
    { what: "Reintegro de la venta 0003-00012398", medium: "Débito", amount: 8500, since: "Desde el cierre de ayer 20:12" },
    { what: "Pago anulado de Taller Los Hornos · recibo 0001-00000302", medium: "Transferencia o QR", amount: 20000, since: "Anulado en Clientes después de su cierre" }
  ];

  /* ---------------- Los cierres guardados ---------------- */
  function cl(o) { return Object.assign({ fund: 20000, recounts: null, note: "", late: null, adjusted: null, compared: null, startFund: 20000 }, o); }
  C.CLOSINGS = [
    cl({ id: "c1", date: "2026-12-07", time: "20:12", who: "Lucía Ferreyra", from: "07/12 13:04", expected: 152300, counted: 147300, note: "Revisé dos veces y faltan 5.000.", recounts: [147300, 147300], adjusted: [{ when: "hoy 09:20", who: "Lucía Ferreyra", amount: 5000, why: "Un fajo de $ 5.000 quedó en el cajón chico" }], compared: { posnet: 186000, cards: 186000, bank: 52000, transfer: 52000 } }),
    cl({ id: "c2", date: "2026-12-07", time: "13:04", who: "Marcos Paz", from: "05/12 13:30", expected: 98400, counted: 98400, compared: null }),
    cl({ id: "c3", date: "2026-12-05", time: "13:30", who: "Marcos Paz", from: "04/12 20:05", expected: 133500, counted: 135000, note: "Sobra: capaz un vuelto mal dado.", compared: { posnet: 91000, cards: 91000, bank: 18000, transfer: 18000 } }),
    cl({ id: "c4", date: "2026-12-04", time: "20:05", who: "Lucía Ferreyra", from: "03/12 20:10", expected: 211700, counted: 211400, compared: { posnet: 148500, cards: 148500, bank: 40000, transfer: 40000 } }),
    cl({ id: "c5", date: "2026-12-03", time: "20:10", who: "Marcos Paz", from: "02/12 20:02", expected: 187200, counted: 187200, late: [{ what: "Venta en efectivo hecha sin conexión", when: "03/12 18:02 · llegó el viernes 4, 09:15", who: "Tomás Rivas", amount: 4000 }], compared: { posnet: 120000, cards: 125000, bank: 22000, transfer: 22000 } }),
    cl({ id: "c6", date: "2026-12-02", time: "20:02", who: "Lucía Ferreyra", from: "01/12 20:15", expected: 176900, counted: 176100, compared: null }),
    cl({ id: "c7", date: "2026-12-01", time: "20:15", who: "Marcos Paz", from: "30/11 20:00", expected: 164000, counted: 164000, compared: { posnet: 99000, cards: 99000, bank: 31000, transfer: 31000 } }),
    cl({ id: "c8", date: "2026-11-30", time: "20:00", who: "Lucía Ferreyra", from: "28/11 13:20", expected: 142600, counted: 142800 }),
    cl({ id: "c9", date: "2026-11-28", time: "13:20", who: "Marcos Paz", from: "27/11 20:08", expected: 121300, counted: 121300 }),
    cl({ id: "c10", date: "2026-11-27", time: "20:08", who: "Lucía Ferreyra", from: "26/11 20:01", expected: 198700, counted: 197500, note: "No encuentro el faltante.", recounts: [196500, 197500] }),
    cl({ id: "c11", date: "2026-11-26", time: "20:01", who: "Marcos Paz", from: "25/11 20:11", expected: 168900, counted: 168900 }),
    cl({ id: "c12", date: "2026-11-25", time: "20:11", who: "Lucía Ferreyra", from: "24/11 20:06", expected: 155200, counted: 155700 })
  ];
  C.CLOSINGS.forEach(function (c) { c.diff = c.counted - c.expected; c.out = c.counted - Math.min(c.fund, c.counted); c.left = Math.min(c.fund, c.counted); });
  C.closing = function (cid) { return C.CLOSINGS.filter(function (c) { return c.id === cid; })[0]; };

  C.diffText = function (d) { return d === 0 ? "Da justo" : d > 0 ? "Sobran " + FB.money(d) : "Faltan " + FB.money(-d); };
  C.diffPill = function (d, small) {
    var cls = d === 0 ? "ok" : d > 0 ? "over" : "short";
    if (small) return '<span class="pill ' + (d === 0 ? "success" : d > 0 ? "urgent" : "error") + '">' + C.diffText(d) + "</span>";
    return '<span class="diff-pill ' + cls + '">' + FB.icon(d === 0 ? "circle-check" : "triangle-alert", "icon-s") + C.diffText(d) + "</span>";
  };

  /* ---------------- El resumen de un cierre (pantalla 5, R8.3) ---------------- */
  // Los movimientos de un cierre guardado: armados para que sumen lo esperado
  function closingGroups(c) {
    var k = c.expected / 152300;
    var r = function (v) { return Math.round(v * k / 500) * 500; };
    var g = [
      { type: "collect", n: 2, total: r(38000) }, { type: "income", n: c.id === "c1" ? 0 : 1, total: c.id === "c1" ? 0 : 20000 },
      { type: "refund", n: 1, total: -r(6000) }, { type: "withdrawal", n: 1, total: -r(60000) }, { type: "expense", n: 2, total: -r(6400) },
      { type: "supplier", n: c.id === "c1" ? 1 : 0, total: c.id === "c1" ? -48000 : 0 }, { type: "credit", n: 0, total: 0 }
    ].filter(function (x) { return x.n; });
    var other = g.reduce(function (a, x) { return a + x.total; }, 0);
    g.unshift({ type: "sale", n: Math.round(14 * k + 4), total: c.expected - c.startFund - other });
    return g.map(function (x) { return Object.assign(x, { name: TYPES[x.type].plural }); });
  }
  function closingElec(c) {
    var k = c.expected / 152300;
    var r = function (v) { return Math.round(v * k / 500) * 500; };
    var rows = [
      { name: "Débito", color: "card", sales: c.compared ? Math.round(c.compared.cards * 0.42 / 500) * 500 : r(78000), collects: 0, ops: Math.round(6 * k) + 1 },
      { name: "Crédito · 1 cuota", color: "card", sales: r(41000), collects: 0, ops: Math.round(2 * k) + 1 },
      { name: "Crédito · 3 cuotas", color: "card", sales: 0, collects: 0, ops: 1 },
      { name: "Transferencia o QR", color: "transfer", sales: 0, collects: r(12000), ops: Math.round(3 * k) + 1 }
    ];
    if (c.compared) { rows[2].sales = c.compared.cards - rows[0].sales - rows[1].sales; rows[3].sales = c.compared.transfer - rows[3].collects; }
    else rows[2].sales = r(45000), rows[3].sales = r(40000);
    return rows;
  }
  C.closingGroups = closingGroups; C.closingElec = closingElec;

  function elecTable(rows, other) {
    return '<table class="table"><thead><tr><th>Medio</th><th class="r">Op.</th><th class="r">Ventas</th><th class="r">Cobros de cuentas</th></tr></thead><tbody>' +
      rows.map(function (e) { return '<tr><td><span class="medium-dot" style="background:var(--' + e.color + ')"></span>' + e.name + '</td><td class="r num">' + e.ops + '</td><td class="r num">' + FB.money(e.sales) + '</td><td class="r num">' + (e.collects ? FB.money(e.collects) : '<span class="t-muted">—</span>') + "</td></tr>"; }).join("") +
      (other || []).map(function (e) { return '<tr><td><span class="medium-dot" style="background:var(--' + e.color + ')"></span>' + e.name + '</td><td class="r num">' + e.ops + '</td><td class="r num">' + FB.money(e.total) + '</td><td class="r"><span class="t-detail" style="display:inline">no entra en la caja</span></td></tr>'; }).join("") +
      "</tbody></table>";
  }
  C.elecTable = elecTable;
  function personTable(rows) {
    return '<table class="table"><thead><tr><th>Cobró</th><th class="r">Efectivo</th><th class="r">Tarjetas</th><th class="r">Transferencia o QR</th></tr></thead><tbody>' +
      rows.map(function (p) { return "<tr><td>" + p.name + '</td><td class="r num">' + FB.money(p.cash) + '</td><td class="r num">' + FB.money(p.card) + '</td><td class="r num">' + FB.money(p.transfer) + "</td></tr>"; }).join("") + "</tbody></table>";
  }
  C.personTable = personTable;
  function compareBlock(c) {
    if (!c.compared) return '<div class="block-body" style="padding:12px 14px;display:flex;align-items:center;gap:12px"><span class="pill">Sin comparar</span><span class="t-detail grow" style="flex:1">No se tipeó el cierre del posnet ni lo que entró al banco.</span>' +
      (C.can("view") ? '<button class="btn sm" data-act="compare" data-key="P">' + FB.icon("pencil", "icon-s") + "Tipear la comparación</button>" : "") + "</div>";
    var rowC = function (label, typed, ours) { var d = typed - ours; return '<div class="fig"><span>' + label + '</span><span class="v num">' + FB.money(typed) + " · " + (d === 0 ? '<span class="pill success">' + FB.icon("circle-check", "icon-s") + "Coincide</span>" : '<span class="pill ' + (Math.abs(d) > C.TOPE ? "error" : "urgent") + '">Diferencia ' + FB.money(Math.abs(d)) + (Math.abs(d) > C.TOPE ? " · para revisar" : "") + "</span>") + "</span></div>"; };
    return '<div class="figs">' + rowC("Cierre del posnet, contra Débito + Crédito (" + FB.money(c.compared.cards) + ")", c.compared.posnet, c.compared.cards) + rowC("Transferencia o QR en el banco (" + FB.money(c.compared.transfer) + ")", c.compared.bank, c.compared.transfer) + "</div>";
  }
  // Un bloque del cierre como desplegable (14 · R8.3): la cabecera del bloque es el resumen
  function fold(html, open) {
    if (!html) return html;
    var m = /^<div class="block"([^>]*)><div class="block-head"([^>]*)>([^]*?)<\/div>([^]*)<\/div>$/.exec(html);
    if (!m) return html;
    return '<details class="block fold"' + m[1] + (open ? " open" : "") + '><summary class="block-head"' + m[2] + ">" + m[3] + "</summary>" + m[4] + "</details>";
  }
  C.closingHtml = function (c, o) {
    o = o || {};
    var groups = o.groups || closingGroups(c), elec = o.elec || closingElec(c);
    var late = c.late ? c.late.reduce(function (a, x) { return a + x.amount; }, 0) : 0;
    var head = '<div class="headline">' +
      "<div><span>Contado</span><b class=\"num\">" + FB.money(c.counted) + "</b></div>" +
      '<div><span>Esperado</span><b class="num explain" data-act="explain-closing">' + FB.money(c.expected) + "</b></div>" +
      "<div><span>Diferencia</span>" + C.diffPill(c.diff) + "</div></div>" +
      (Math.abs(c.diff) > C.TOPE ? '<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<span class="grow">La diferencia pasa el tope de ' + FB.money(C.TOPE) + ": se guardó igual y quedó para revisar en Anomalías.</span></div>" : "");
    var recounts = c.recounts && c.recounts.length > 1 ? '<div class="block"><div class="block-head"><h4>Se contó ' + c.recounts.length + ' veces</h4><span class="t-detail">Vale el último</span></div><div class="figs">' +
      c.recounts.map(function (v, i) { return '<div class="fig"><span>' + (i + 1) + ".º recuento</span><span class=\"v num\">" + FB.money(v) + " · " + C.diffText(v - c.expected) + "</span></div>"; }).join("") + "</div></div>" : "";
    var fund = '<div class="block"><div class="block-head"><h4>El fondo para el cambio</h4></div><div class="figs">' +
      '<div class="fig"><span>Quedó en el cajón</span><span class="v num">' + FB.money(c.left) + "</span></div>" +
      '<div class="fig"><span>Se sacó al cerrar</span><span class="v num">' + FB.money(c.out) + '</span></div><div class="quieter" style="padding:2px 0 8px;display:flex;gap:6px;align-items:center">No es un retiro <button class="help-q" data-help="Lo que se saca es parte del cierre: no es un retiro ni lleva motivo." data-help-title="Lo que se sacó">?</button></div></div></div>';
    var movs = '<div class="block"><div class="block-head"><h4>Los movimientos</h4><span class="t-detail">Agrupados por tipo</span></div><table class="table"><tbody>' +
      '<tr><td>Fondo que quedó del cierre anterior</td><td class="r t-detail" style="display:table-cell"></td><td class="r num">' + FB.money(c.startFund) + "</td></tr>" +
      groups.map(function (g) { return '<tr class="group-row"><td>' + g.name + '</td><td class="r t-detail" style="display:table-cell">' + g.n + '</td><td class="r num">' + (g.total < 0 ? "− " : "+ ") + FB.money(Math.abs(g.total)) + "</td></tr>"; }).join("") +
      (o.voided ? '<tr><td class="t-muted">Anulados (' + o.voided + ')</td><td></td><td class="r t-muted">no cuentan</td></tr>' : "") +
      '</tbody><tfoot><tr><td><b>Esperado</b></td><td></td><td class="r num"><b>' + FB.money(c.expected) + "</b></td></tr></tfoot></table></div>";
    var electronic = '<div class="block"><div class="block-head"><h4>Los medios electrónicos</h4><span class="t-detail">No entran en la diferencia</span></div>' + elecTable(elec, o.other || [{ name: "Vendido en cuenta corriente", color: "account", total: Math.round(c.expected * 0.25 / 500) * 500, ops: 3 }, { name: "Pagado con saldo a favor", color: "credit-balance", total: 7000, ops: 1 }]) + "</div>";
    var people = '<div class="block"><div class="block-head"><h4>Lo cobrado por cada persona</h4></div>' + personTable(o.people || [{ name: "Tomás Rivas", cash: Math.round(c.expected * 0.5 / 500) * 500, card: 64000, transfer: 18000 }, { name: "Lucía Ferreyra", cash: Math.round(c.expected * 0.32 / 500) * 500, card: 51000, transfer: 22000 }, { name: "Marcos Paz", cash: Math.round(c.expected * 0.18 / 500) * 500, card: 22000, transfer: 12000 }]) + "</div>";
    var compare = '<div class="block" data-compare-block><div class="block-head"><h4>La comparación con el posnet y el banco</h4><span class="t-detail">Opcional</span></div>' + compareBlock(c) + "</div>";
    var pend = (o.pending || (c.id === "c1" ? [C.PENDING_REFUNDS[0]] : [])), refunds = pend.length ? '<div class="block"><div class="block-head"><h4>Reintegros electrónicos sin hacer</h4><span class="t-detail">Pasan a la caja siguiente hasta que alguien los tilda</span></div><div class="figs">' +
      pend.map(function (p) { return '<div class="fig"><span>' + p.what + ' <span class="t-detail" style="display:block">' + p.medium + "</span></span><span class=\"v num\" style=\"display:flex;align-items:center;gap:12px\">" + FB.money(p.amount) + (o.canTick ? '<label class="check" style="font-size:14px"><input type="checkbox" data-tick> Hecho</label>' : "") + "</span></div>"; }).join("") + "</div></div>" : "";
    var lateBlock = c.late ? '<div class="block" style="border-color:var(--urgent)"><div class="block-head" style="background:var(--urgent-soft)"><h4 style="color:var(--urgent-text)">Llegó después del cierre</h4><span class="pill urgent">Con ventas que llegaron después</span></div><div class="figs">' +
      c.late.map(function (x) { return '<div class="fig"><span>' + x.what + '<span class="t-detail" style="display:block">' + x.when + " · " + x.who + '</span></span><span class="v num">+ ' + FB.money(x.amount) + "</span></div>"; }).join("") +
      '<div class="fig"><span>Con eso, lo esperado sería</span><span class="v num">' + FB.money(c.expected + late) + '</span></div><div class="fig total"><span>Y la diferencia queda</span><span class="v">' + C.diffPill(c.counted - c.expected - late, true) + '</span></div><div class="t-detail" style="padding:2px 0 8px">El cierre conserva sus números. La diferencia quedó en Anomalías. No entra en la caja abierta.</div></div></div>' : "";
    var adj = c.adjusted ? '<div class="block"><div class="block-head"><h4>Ajustes que lo corrigen</h4><span class="pill pine">Con ajuste</span></div><div class="figs">' +
      c.adjusted.map(function (a) { return '<div class="fig"><span>«' + FB.esc(a.why) + '»<span class="t-detail" style="display:block">' + a.when + " · " + a.who + ' · en la caja siguiente</span></span><span class="v num">' + (a.amount > 0 ? "+ " : "− ") + FB.money(Math.abs(a.amount)) + "</span></div>"; }).join("") + "</div></div>" : "";
    // 14 · R8.3: arriba, a la vista, lo contado, lo esperado y la diferencia; lo demás, en desplegables cerrados al abrir,
    // salvo lo que pide algo (la comparación todavía sin hacer y los reintegros sin el tilde), que se ve abierto
    var note = c.note ? '<div class="block"><div class="block-head"><h4>La nota</h4></div><div class="figs"><div class="fig"><span>«' + FB.esc(c.note) + "»</span></div></div></div>" : "";
    lateBlock = fold(lateBlock, false); adj = fold(adj, false); recounts = fold(recounts, false); fund = fold(fund, false); movs = fold(movs, false);
    electronic = fold(electronic, false); people = fold(people, false); note = fold(note, false); compare = fold(compare, !c.compared); refunds = fold(refunds, true);
    if (o.layout === "page") return '<div class="closing">' + head + '<div class="two"><div class="closing">' + note + recounts + fund + movs + '</div><div class="closing">' + electronic + people + compare + refunds + "</div></div></div>";
    return '<div class="closing">' + head + note + lateBlock + adj + recounts + fund + movs + electronic + people + compare + refunds + "</div>";
  };
  C.explainClosing = function (anchor, c, groups) {
    groups = groups || closingGroups(c);
    FB.explain(anchor, { title: "Lo esperado de este cierre", lines: [["Fondo del cierre anterior", FB.money(c.startFund)]].concat(groups.map(function (g) { return [g.name + " (" + g.n + ")", (g.total < 0 ? "− " : "+ ") + FB.money(Math.abs(g.total))]; })), total: ["Esperado", FB.money(c.expected)] });
  };
  // Tipear la comparación después del cierre (R6.3)
  C.wireCompare = function (root, c) {
    var b = FB.$('[data-act="compare"]', root); if (!b) return;
    b.addEventListener("click", function () {
      var cards = closingElec(c).slice(0, 3).reduce(function (a, e) { return a + e.sales; }, 0), transfer = closingElec(c)[3].sales + closingElec(c)[3].collects;
      var d = FB.dialog({ size: "sm", icon: "credit-card", title: "Comparar con el posnet y el banco", subtitle: "Cierre " + C.ofDay(c.date) + " · " + c.time,
        body: '<div class="field"><label for="cp-pos">Total del cierre del posnet</label><div class="input-group lg"><span class="affix">$</span><input id="cp-pos" class="input num" inputmode="numeric" placeholder="0"></div><div class="help">Se compara con Débito más Crédito.</div></div>' +
          '<div class="field"><label for="cp-bank">Lo que entró por transferencia o QR <span class="optional">si lo tenés</span></label><div class="input-group lg"><span class="affix">$</span><input id="cp-bank" class="input num" inputmode="numeric" placeholder="0"></div></div>',
        foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-a="ok">Guardar la comparación <span class="hint">Enter</span></button>' });
      function ok() {
        var p = parseInt(FB.$("#cp-pos", d.el).value.replace(/\D/g, ""), 10), k = parseInt(FB.$("#cp-bank", d.el).value.replace(/\D/g, ""), 10);
        if (!p) { FB.$("#cp-pos", d.el).parentNode.classList.add("is-invalid"); FB.$("#cp-pos", d.el).focus(); return; }
        c.compared = { posnet: p, cards: cards, bank: k || transfer, transfer: transfer };
        d.close();
        var blk = FB.$("[data-compare-block]", root); blk.lastElementChild.outerHTML = compareBlock(c); blk.classList.add("flash-ok");
        var diff = Math.abs(p - cards);
        FB.toast(diff === 0 ? "El posnet coincide" : diff > C.TOPE ? "Hay " + FB.money(diff) + " de diferencia con el posnet: quedó para revisar" : "Hay " + FB.money(diff) + " de diferencia con el posnet", { ok: diff === 0, icon: diff ? "triangle-alert" : null });
      }
      FB.$('[data-a="ok"]', d.el).addEventListener("click", ok);
      d.el.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ok(); } });
    });
  };

  /* ---------------- Mandar el resumen por WhatsApp (R8.5) ---------------- */
  C.sendSummary = function (c) {
    FB.openWhatsApp({ title: "Mandar el resumen del cierre", subtitle: "Cierre " + C.ofDay(c.date) + " · " + c.time + ", con el enlace al PDF", icon: "file-text", noPhone: true,
      // 14 · R8.5: el mensaje lleva solo lo contado, la diferencia y el enlace, igual que desde el celular
      what: "Resumen del cierre (PDF)", whatSub: "Contado " + FB.money(c.counted) + " · " + C.diffText(c.diff).toLowerCase(),
      message: "Cierre de caja " + C.ofDay(c.date) + ", " + c.time + ": contado " + FB.money(c.counted) + ", " + C.diffText(c.diff).toLowerCase() + ". https://f.ferrebress.ar/c/8Hq2Lm4R · vale 30 días.",
      note: "Lo demás va en el PDF: lo esperado, la nota de la diferencia, el fondo, lo que se sacó, los totales por tipo y los medios electrónicos." });
  };

  /* ---------------- Retiro, gasto e ingreso (pantalla 2) ---------------- */
  var CATS = ["Sueldos", "Alquiler", "Servicios", "Impuestos", "Flete", "Mantenimiento", "Publicidad", "Otros"];
  function parseAmount(s) { if (!/^\s*\$?\s*[\d.]+\s*$/.test(s || "")) return null; var v = parseInt(s.replace(/\D/g, ""), 10); return v > 0 ? v : null; }
  C.parseAmount = parseAmount;
  C.formatOnType = function (inp) { inp.addEventListener("input", function () { var raw = inp.value; if (/^[\d.\s]*$/.test(raw)) { var v = raw.replace(/\D/g, ""); inp.value = v ? FB.thousands(+v) : ""; } }); };
  C.openMovement = function (type, onSaved) {
    var body = FB.h('<div style="display:grid;gap:14px">' +
      '<div class="segmented block mv-type" role="radiogroup"><button data-t="withdrawal">' + FB.icon("log-out", "icon-s") + 'Retiro</button><button data-t="expense">' + FB.icon("wallet", "icon-s") + 'Gasto</button><button data-t="income">' + FB.icon("log-in", "icon-s") + "Ingreso</button></div>" +
      '<div class="field"><label for="mv-amount">Importe</label><div class="input-group lg"><span class="affix">$</span><input id="mv-amount" class="input num" inputmode="numeric" placeholder="0" autocomplete="off"></div><div class="error-text" hidden></div></div>' +
      '<div data-for="withdrawal" class="field"><div class="label">Motivo</div><div class="reason-list">' +
      ["Depósito en el banco", "Retiro del dueño", "Otro"].map(function (r, i) { return '<label class="check"><input type="radio" name="mv-reason" value="' + r + '"' + (i === 0 ? " checked" : "") + "> " + r + "</label>"; }).join("") + "</div></div>" +
      '<div data-for="withdrawal-note" class="field" hidden><label for="mv-wnote">Nota</label><input id="mv-wnote" class="input" placeholder="Para qué se sacó"><div class="error-text" hidden></div></div>' +
      '<div data-for="expense" class="field"><label for="mv-cat">Categoría</label><select id="mv-cat" class="select"><option value="">Elegí una</option>' + CATS.map(function (c) { return "<option>" + c + "</option>"; }).join("") + '</select><div class="error-text" hidden></div></div>' +
      '<div data-for="expense" class="field"><label for="mv-enote">Nota <span class="optional">si querés</span></label><input id="mv-enote" class="input" placeholder="Por ejemplo: cadete"></div>' +
      '<div data-for="income" class="field"><label for="mv-inote">Motivo</label><input id="mv-inote" class="input" placeholder="Por ejemplo: cambio del banco"><div class="error-text" hidden></div></div>' +
      "</div>");
    var d = FB.dialog({ size: "sm", icon: "banknote", title: "Anotar en la caja", subtitle: "", body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-a="save"><span data-save-label>Guardar</span> <span class="hint">Enter</span></button>', focus: "#mv-amount" });
    var amt = FB.$("#mv-amount", d.el);
    C.formatOnType(amt);
    function setType(t) {
      type = t;
      FB.$$("[data-t]", d.el).forEach(function (b) { b.classList.toggle("is-selected", b.dataset.t === t); });
      FB.$$("[data-for]", d.el).forEach(function (f) { f.hidden = f.dataset.for !== t && !(f.dataset.for === "withdrawal-note" && t === "withdrawal" && FB.$('[name="mv-reason"]:checked', d.el).value === "Otro"); });
      FB.$(".dialog-head h2", d.el).textContent = { withdrawal: "Retiro", expense: "Gasto", income: "Ingreso" }[t];
      FB.$(".dialog-head p", d.el) ? FB.$(".dialog-head p", d.el).textContent = { withdrawal: "Plata que sale del cajón: resta de lo esperado", expense: "Un gasto pagado con plata del cajón: resta de lo esperado y va a los gastos", income: "Plata que entra al cajón sin ser una venta: suma a lo esperado" }[t] : null;
      FB.$("[data-save-label]", d.el).textContent = { withdrawal: "Guardar el retiro", expense: "Guardar el gasto", income: "Guardar el ingreso" }[t];
      clear();
    }
    if (!FB.$(".dialog-head p", d.el)) FB.$(".dialog-head .titles", d.el).insertAdjacentHTML("beforeend", "<p></p>");
    FB.$$("[data-t]", d.el).forEach(function (b) { b.addEventListener("click", function () { setType(b.dataset.t); amt.focus(); }); });
    FB.$$('[name="mv-reason"]', d.el).forEach(function (r) { r.addEventListener("change", function () { setType("withdrawal"); if (r.value === "Otro") FB.$("#mv-wnote", d.el).focus(); }); });
    function err(input, text) { var f = input.closest(".field"), t = FB.$(".error-text", f); (input.closest(".input-group") || input).classList.add("is-invalid"); t.innerHTML = FB.icon("circle-alert", "icon-s") + text; t.hidden = false; }
    function clear() { FB.$$(".is-invalid", d.el).forEach(function (x) { x.classList.remove("is-invalid"); }); FB.$$(".error-text", d.el).forEach(function (x) { x.hidden = true; }); }
    FB.$$("input,select", d.el).forEach(function (i) { i.addEventListener("input", clear); });
    setType(type);
    function save() {
      clear();
      var v = parseAmount(amt.value), first = null;
      if (!v) { err(amt, amt.value.trim() ? "«" + FB.esc(amt.value) + "» no es un importe: va un importe mayor que cero, por ejemplo 30.000." : "Va un importe mayor que cero, por ejemplo 30.000."); first = amt; }
      var o = { type: type, who: FB.person().name };
      if (type === "withdrawal") {
        o.reason = FB.$('[name="mv-reason"]:checked', d.el).value;
        if (o.reason === "Otro") { o.note = FB.$("#mv-wnote", d.el).value.trim(); if (!o.note) { err(FB.$("#mv-wnote", d.el), "Con «Otro», contá para qué se sacó."); first = first || FB.$("#mv-wnote", d.el); } }
      } else if (type === "expense") {
        o.reason = FB.$("#mv-cat", d.el).value; o.note = FB.$("#mv-enote", d.el).value.trim();
        if (!o.reason) { err(FB.$("#mv-cat", d.el), "Elegí la categoría del gasto."); first = first || FB.$("#mv-cat", d.el); }
      } else {
        o.reason = FB.$("#mv-inote", d.el).value.trim();
        if (!o.reason) { err(FB.$("#mv-inote", d.el), "Contá de dónde viene la plata, por ejemplo «Cambio del banco»."); first = first || FB.$("#mv-inote", d.el); }
      }
      if (first) { first.focus(); return; }
      o.amount = type === "income" ? v : -v;
      d.close();
      if (onSaved) onSaved(o);
    }
    FB.$('[data-a="save"]', d.el).addEventListener("click", save);
    d.el.addEventListener("keydown", function (e) { if (e.key === "Enter" && !(e.target.tagName === "BUTTON" && e.target.closest(".segmented"))) { e.preventDefault(); save(); } });
    return d;
  };

  /* ---------------- Anular (R3.7): con motivo, hasta el cierre, con conexión ---------------- */
  C.openVoid = function (mv, onDone) {
    var t = TYPES[mv.type];
    var d = FB.dialog({ size: "sm", icon: "ban", tone: "error", title: "Anular " + (mv.type === "adjust" ? "el ajuste" : "el " + t.name.toLowerCase()), subtitle: FB.money(Math.abs(mv.amount)) + " · " + (mv.reason || "") + " · " + mv.time + " · " + mv.who,
      body: '<p class="t-body" style="margin:0">Deja de contar en lo esperado' + (mv.type === "expense" ? " y en los gastos" : "") + ", y queda a la vista como anulado, con quién lo anuló y por qué.</p>" +
        '<div class="field"><label for="vd-why">Por qué se anula</label><input id="vd-why" class="input" placeholder="Por ejemplo: estaba repetido"><div class="error-text" hidden></div></div>',
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-danger" data-a="ok">' + FB.icon("ban", "icon-s") + 'Anular <span class="hint">Enter</span></button>', focus: "#vd-why" });
    var why = FB.$("#vd-why", d.el);
    function ok() {
      if (!why.value.trim()) { why.classList.add("is-invalid"); var e = FB.$(".error-text", d.el); e.innerHTML = FB.icon("circle-alert", "icon-s") + "Escribí el motivo: sin motivo no se anula."; e.hidden = false; why.focus(); return; }
      var b = FB.$('[data-a="ok"]', d.el);
      FB.busy(b, 500, null, function () { d.close(); if (onDone) onDone(why.value.trim()); });
    }
    why.addEventListener("input", function () { why.classList.remove("is-invalid"); FB.$(".error-text", d.el).hidden = true; });
    FB.$('[data-a="ok"]', d.el).addEventListener("click", ok);
    d.el.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ok(); } });
  };

  /* ---------------- Ajuste de caja (pantalla 6, R7.2) ---------------- */
  C.openAdjust = function (o) {
    o = o || {};
    var pre = o.closingId ? C.closing(o.closingId) : null;
    var body = FB.h('<div style="display:grid;gap:14px">' +
      '<div class="notice info">' + FB.icon("info", "icon") + '<span class="grow">Un cierre guardado no se cambia: el ajuste va a la caja abierta y suma o resta a lo esperado, con la referencia al cierre que corrige.</span></div>' +
      '<div class="field"><label for="aj-closing">El cierre que corrige</label><select id="aj-closing" class="select"' + (pre ? " disabled" : "") + '><option value="">Elegí el cierre</option>' +
      C.CLOSINGS.slice(0, 8).map(function (c) { return '<option value="' + c.id + '"' + (pre && pre.id === c.id ? " selected" : "") + ">" + C.cap(C.dayLabel(c.date)) + " · " + c.time + " · " + c.who + " · " + C.diffText(c.diff) + "</option>"; }).join("") + '</select><div class="error-text" hidden></div></div>' +
      '<div style="display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:end"><div class="field"><div class="label">Lo esperado</div><div class="segmented" id="aj-sign"><button data-s="1" class="is-selected">' + FB.icon("plus", "icon-s") + 'Suma</button><button data-s="-1">' + FB.icon("minus", "icon-s") + "Resta</button></div></div>" +
      '<div class="field"><label for="aj-amount">Importe</label><div class="input-group lg"><span class="affix">$</span><input id="aj-amount" class="input num" inputmode="numeric" placeholder="0"></div></div></div>' +
      '<div class="error-text" data-amount-err hidden style="font-size:14px;color:var(--error-text);font-weight:650;display:flex;gap:6px"></div>' +
      '<div class="field"><label for="aj-why">Motivo</label><input id="aj-why" class="input" placeholder="Por ejemplo: un fajo quedó sin contar"><div class="error-text" hidden></div></div></div>');
    var d = FB.dialog({ title: "Ajuste de caja", subtitle: pre ? "Corrige el cierre " + C.ofDay(pre.date) + " · " + pre.time + " (" + C.diffText(pre.diff).toLowerCase() + ")" : "Corrige un cierre ya guardado", icon: "scale", body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-a="ok">Guardar el ajuste <span class="hint">Enter</span></button>', focus: "#aj-amount" });
    var amt = FB.$("#aj-amount", d.el), why = FB.$("#aj-why", d.el), sel = FB.$("#aj-closing", d.el), sign = 1;
    C.formatOnType(amt);
    FB.$$("#aj-sign button", d.el).forEach(function (b) { b.addEventListener("click", function () { sign = +b.dataset.s; FB.$$("#aj-sign button", d.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); }); });
    function clear() { FB.$$(".is-invalid", d.el).forEach(function (x) { x.classList.remove("is-invalid"); }); FB.$$(".error-text", d.el).forEach(function (x) { x.hidden = true; }); }
    [amt, why, sel].forEach(function (i) { i.addEventListener("input", clear); i.addEventListener("change", clear); });
    function err(el, box, text) { (el.closest(".input-group") || el).classList.add("is-invalid"); box.innerHTML = FB.icon("circle-alert", "icon-s") + text; box.hidden = false; }
    function ok() {
      clear(); var first = null, v = parseAmount(amt.value);
      if (!sel.value) { err(sel, FB.$(".error-text", sel.closest(".field")), "Elegí el cierre que corrige."); first = sel; }
      if (!v) { err(amt, FB.$("[data-amount-err]", d.el), "Va un importe mayor que cero."); first = first || amt; }
      if (!why.value.trim()) { err(why, FB.$(".error-text", why.closest(".field")), "Escribí el motivo: es obligatorio."); first = first || why; }
      if (first) { first.focus(); return; }
      var c = C.closing(sel.value);
      FB.busy(FB.$('[data-a="ok"]', d.el), 500, null, function () {
        d.close();
        if (o.onSaved) o.onSaved({ type: "adjust", amount: sign * v, reason: why.value.trim(), ref: "Corrige el cierre " + C.ofDay(c.date) + " " + c.time, refId: c.id, who: FB.person().name }, c);
      });
    }
    FB.$('[data-a="ok"]', d.el).addEventListener("click", ok);
    d.el.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.tagName !== "BUTTON") { e.preventDefault(); ok(); } });
  };

  /* ---------------- Las dos vistas de Caja ---------------- */
  C.topHtml = function (active, extra) {
    var canView = C.can("view");
    return '<div class="cash-top">' + /* «Caja» y «Cierres» son las pestañas de la parte Caja (00 · R1.2) */ "" + (extra || "") + "</div>";
  };
  // ← → cambian entre la caja abierta y «Cierres» (pantalla 1, teclado)
  C.arrowSwitch = function (here) {
    var prev = FB.onKey;
    FB.onKey = function (e) {
      if (prev && prev(e) === true) return true;
      if (FB.top() || !C.can("view")) return false;
      var ae = document.activeElement, inText = ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA" || ae.tagName === "SELECT");
      var mk = FB.marked(); if (inText || (mk && (mk.closest(".sidebar") || mk.closest(".tabs")))) return false;
      if (here === "open" && e.key === "ArrowRight") { FB.go("register-closings"); return true; }
      if (here === "closings" && e.key === "ArrowLeft") { FB.go("cash-register"); return true; }
      return false;
    };
  };
  C.blocked = function () { return !(C.can("close") || C.can("move") || C.can("view") || C.can("adjust")); };
})();

