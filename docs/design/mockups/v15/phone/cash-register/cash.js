/* La caja en el celular (14 · pantallas 1 a 6): lo que comparten la caja abierta (cash-register),
   cerrar la caja (close-register) y los cierres (register-closings). Los mismos datos que la
   computadora (desktop/cash-register/cash.js): hoy es martes 8, 11:32; la caja abrió ayer 20:12 con
   $ 20.000 de fondo y debería haber $ 117.500.
   - Los permisos de la maqueta (R1.2, R1.3), con el estado «Permisos en la caja».
   - Las hojas: Retiro, Gasto e Ingreso (pantalla 2), Anular (R3.7), Ajuste de caja (pantalla 6),
     la comparación con el posnet (R6.3) y el resumen por WhatsApp (R8.5).
   - El cierre guardado (pantalla 5), que se ve en Cierres y al terminar de cerrar.
   Textos cortos (00 · R3.2). Se carga antes de phone-frame.js. */
(function () {
  "use strict";

  var q = new URLSearchParams(location.search);
  var KEY = "fb-v15-phone-cash";
  var saved = {}; try { saved = JSON.parse(sessionStorage.getItem(KEY) || "{}"); } catch (e) { saved = {}; }
  var C = window.CASH = {
    perms: q.get("caja") || saved.perms || "all",
    since: q.get("since") || "yesterday", // yesterday | unsent | old
    mov: q.get("mov") || "full",           // full | empty
    TOPE: 1000, FUND: 20000, NOW: "11:32"
  };
  C.save = function () { try { sessionStorage.setItem(KEY, JSON.stringify({ perms: C.perms })); } catch (e) { /* nada */ } };
  var SETS = {
    all: { close: 1, move: 1, view: 1, adjust: 1 },
    close: { close: 1, move: 1 },
    move: { move: 1 },
    view: { view: 1, move: 1 },
    adjust: { adjust: 1, view: 1 }
  };
  C.can = function (p) { return !!(SETS[C.perms] || SETS.all)[p]; };
  C.addPermState = function () {
    FB.addState({ id: "cash-perms", label: "Permisos en la caja", value: C.perms,
      options: [["all", "Los cuatro (Administrador)"], ["close", "Cerrar y mover, sin ver los cierres"], ["move", "Solo «Mover dinero de la caja»"], ["view", "Ver los cierres y mover, sin ajustar"], ["adjust", "Solo «Ajustar la caja»"]],
      onChange: function (v) { C.perms = v; C.save(); var u = new URL(location.href); u.searchParams.delete("caja"); location.href = u.toString(); } });
  };
  // La pestaña «Cierres» se ve solo con «Ver los cierres de caja» (R1.2, R8.2): el marco no conoce
  // los permisos de la maqueta, así que se saca acá
  C.fixTabs = function () {
    if (C.can("view")) return;
    var t = FB.$('.ph-tab[data-go="register-closings"]'); if (!t) return;
    t.remove(); C.placeInk();
  };
  // Vuelve a poner la tinta debajo de la pestaña elegida después de sacar una
  C.placeInk = function () {
    var a = FB.$(".ph-tab.is-active"), ink = FB.$(".ph-tabs .ink"); if (!a || !ink) return;
    ink.style.transition = "none"; ink.style.transform = "translateX(" + (a.offsetLeft + 8) + "px) scaleX(" + (a.offsetWidth - 16) + ")";
  };
  C.blocked = function () { return !(C.can("close") || C.can("move") || C.can("view") || C.can("adjust")); };

  /* ---------------- Fechas ---------------- */
  var MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  var DOW = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  function parse(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  C.dayLabel = function (s, withMonth) {
    var x = parse(s);
    if (s === "2026-12-08") return "hoy, martes 8";
    if (s === "2026-12-07") return "ayer, lunes 7";
    return DOW[x.getDay()] + " " + x.getDate() + (withMonth || x.getMonth() !== 11 ? " de " + MONTHS[x.getMonth()] : "");
  };
  C.dayShort = function (s) {
    var x = parse(s);
    if (s === "2026-12-08") return "Hoy";
    if (s === "2026-12-07") return "Ayer";
    return C.cap(DOW[x.getDay()].slice(0, 3)) + " " + x.getDate() + "/" + (x.getMonth() + 1);
  };
  C.ofDay = function (s) { var l = C.dayLabel(s); return (/^(hoy|ayer)/.test(l) ? "de " : "del ") + l; };
  C.cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  C.first = function (name) { return String(name).split(" ")[0]; };

  /* ---------------- Los movimientos ---------------- */
  var TYPES = C.TYPES = {
    sale: { name: "Venta en efectivo", plural: "Ventas en efectivo", icon: "receipt", go: "Ver la venta" },
    deposit: { name: "Seña en efectivo", plural: "Señas en efectivo", icon: "clipboard-list", go: "Ver el pedido" },
    collect: { name: "Cobro de cuenta corriente", plural: "Cobros de cuenta corriente", icon: "hand-coins", go: "Ver el pago del cliente" },
    income: { name: "Ingreso", plural: "Ingresos", icon: "log-in", own: true },
    refund: { name: "Reintegro", plural: "Reintegros", icon: "rotate-ccw", go: "Ver la venta" },
    withdrawal: { name: "Retiro", plural: "Retiros", icon: "log-out", own: true },
    expense: { name: "Gasto", plural: "Gastos", icon: "wallet", own: true },
    supplier: { name: "Pago a proveedor", plural: "Pagos a proveedores", icon: "truck", go: "Ver el pago al proveedor" },
    credit: { name: "Saldo a favor devuelto", plural: "Saldo a favor devuelto", icon: "piggy-bank", go: "Ver el cliente" },
    adjust: { name: "Ajuste de caja", plural: "Ajustes de caja", icon: "scale" }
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
  C.groups = function (movs) {
    var order = ["sale", "deposit", "collect", "income", "adjust", "refund", "withdrawal", "expense", "supplier", "credit"], out = [];
    order.forEach(function (t) {
      var list = movs.filter(function (x) { return x.type === t && C.counts(x); });
      if (list.length) out.push({ type: t, name: TYPES[t].plural, n: list.length, total: list.reduce(function (a, x) { return a + x.amount; }, 0) });
    });
    return out;
  };
  function signed(v) { return (v < 0 ? "− " : "+ ") + FB.money(Math.abs(v)); }
  C.signed = signed;
  C.explainExpected = function () {
    var g = C.groups(C.MOVS);
    return { title: "Debería haber", lines: [["Fondo del último cierre", FB.money(C.START.fund)]].concat(g.map(function (r) { return [r.name + " (" + r.n + ")", signed(r.total)]; })),
      total: ["Debería haber", FB.money(C.expected())], note: "Sin los anulados. Tarjeta y transferencia no son efectivo." };
  };

  /* Los medios electrónicos de la caja abierta, hasta ahora (R6.1, R8.4) */
  C.ELEC = [
    { name: "Débito", color: "card", sales: 64000, collects: 0, ops: 5 },
    { name: "Crédito · 1 cuota", color: "card", sales: 22000, collects: 0, ops: 1 },
    { name: "Crédito · 3 cuotas", color: "card", sales: 48000, collects: 0, ops: 1 },
    { name: "Transferencia o QR", color: "transfer", sales: 35000, collects: 15000, ops: 4 }
  ];
  C.OTHER = [{ name: "Cuenta corriente", color: "account", total: 41000, ops: 2 }, { name: "Saldo a favor", color: "credit-balance", total: 7000, ops: 1 }];
  C.BY_PERSON = [
    { name: "Tomás Rivas", cash: 102000, card: 70000, transfer: 20000 },
    { name: "Lucía Ferreyra", cash: 39000, card: 42000, transfer: 30000 },
    { name: "Marcos Paz", cash: 18000, card: 22000, transfer: 0 }
  ];
  C.PENDING_REFUNDS = [
    { what: "Reintegro de la venta 0003-00012398", medium: "Débito", amount: 8500, since: "Desde el cierre de ayer 20:12" },
    { what: "Pago anulado de Taller Los Hornos", medium: "Transferencia o QR", amount: 20000, since: "Anulado después de su cierre" }
  ];

  /* ---------------- Los cierres guardados ---------------- */
  function cl(o) { return Object.assign({ fund: 20000, recounts: null, note: "", late: null, adjusted: null, compared: null, startFund: 20000 }, o); }
  C.CLOSINGS = [
    cl({ id: "c1", date: "2026-12-07", time: "20:12", who: "Lucía Ferreyra", from: "lunes 7, 13:04", expected: 152300, counted: 147300, note: "Revisé dos veces y faltan 5.000.", recounts: [147300, 147300], adjusted: [{ when: "hoy 09:20", who: "Lucía Ferreyra", amount: 5000, why: "Un fajo de $ 5.000 quedó en el cajón chico" }], compared: { posnet: 186000, cards: 186000, bank: 52000, transfer: 52000 } }),
    cl({ id: "c2", date: "2026-12-07", time: "13:04", who: "Marcos Paz", from: "sábado 5, 13:30", expected: 98400, counted: 98400 }),
    cl({ id: "c3", date: "2026-12-05", time: "13:30", who: "Marcos Paz", from: "viernes 4, 20:05", expected: 133500, counted: 135000, note: "Sobra: capaz un vuelto mal dado.", compared: { posnet: 91000, cards: 91000, bank: 18000, transfer: 18000 } }),
    cl({ id: "c4", date: "2026-12-04", time: "20:05", who: "Lucía Ferreyra", from: "jueves 3, 20:10", expected: 211700, counted: 211400, compared: { posnet: 148500, cards: 148500, bank: 40000, transfer: 40000 } }),
    cl({ id: "c5", date: "2026-12-03", time: "20:10", who: "Marcos Paz", from: "miércoles 2, 20:02", expected: 187200, counted: 187200, late: [{ what: "Venta en efectivo sin conexión", when: "jueves 3, 18:02 · llegó el viernes 4, 09:15", who: "Tomás Rivas", amount: 4000 }], compared: { posnet: 120000, cards: 125000, bank: 22000, transfer: 22000 } }),
    cl({ id: "c6", date: "2026-12-02", time: "20:02", who: "Lucía Ferreyra", from: "martes 1, 20:15", expected: 176900, counted: 176100 }),
    cl({ id: "c7", date: "2026-12-01", time: "20:15", who: "Marcos Paz", from: "lunes 30, 20:00", expected: 164000, counted: 164000, compared: { posnet: 99000, cards: 99000, bank: 31000, transfer: 31000 } }),
    cl({ id: "c8", date: "2026-11-30", time: "20:00", who: "Lucía Ferreyra", from: "sábado 28, 13:20", expected: 142600, counted: 142800 }),
    cl({ id: "c9", date: "2026-11-28", time: "13:20", who: "Marcos Paz", from: "viernes 27, 20:08", expected: 121300, counted: 121300 }),
    cl({ id: "c10", date: "2026-11-27", time: "20:08", who: "Lucía Ferreyra", from: "jueves 26, 20:01", expected: 198700, counted: 197500, note: "No encuentro el faltante.", recounts: [196500, 197500] }),
    cl({ id: "c11", date: "2026-11-26", time: "20:01", who: "Marcos Paz", from: "miércoles 25, 20:11", expected: 168900, counted: 168900 }),
    cl({ id: "c12", date: "2026-11-25", time: "20:11", who: "Lucía Ferreyra", from: "martes 24, 20:06", expected: 155200, counted: 155700 })
  ];
  C.CLOSINGS.forEach(function (c) { c.diff = c.counted - c.expected; c.left = Math.min(c.fund, c.counted); c.out = c.counted - c.left; });
  C.closing = function (cid) { return C.CLOSINGS.filter(function (c) { return c.id === cid; })[0]; };

  C.diffText = function (d) { return d === 0 ? "Da justo" : d > 0 ? "Sobran " + FB.money(d) : "Faltan " + FB.money(-d); };
  C.diffTone = function (d) { return d === 0 ? "success" : d > 0 ? "urgent" : "error"; };
  C.diffPill = function (d, lg) { return '<span class="pill ' + C.diffTone(d) + (lg ? " lg" : "") + '">' + FB.icon(d === 0 ? "circle-check" : "triangle-alert", "icon-s") + C.diffText(d) + "</span>"; };

  /* ---------------- Piezas ---------------- */
  C.dot = function (c) { return '<span class="cr-dot" style="background:var(--' + c + ')"></span>'; };
  C.rows = function (rows) { // [rótulo, valor, clase, sub]
    return '<div class="cr-rows">' + rows.map(function (r) {
      return '<div class="cr-r ' + (r[2] || "") + '"><span class="l">' + r[0] + (r[3] ? "<small>" + r[3] + "</small>" : "") + '</span><span class="v num">' + r[1] + "</span></div>";
    }).join("") + "</div>";
  };
  C.block = function (title, body, o) {
    o = o || {};
    return '<section class="card cr-block' + (o.cls ? " " + o.cls : "") + '"' + (o.attr || "") + '><div class="cr-block-head"><h3>' + title + "</h3>" + (o.right || "") + "</div>" + body + "</section>";
  };
  C.elecRows = function (rows, other) {
    return C.rows(rows.map(function (e) { return [C.dot(e.color) + e.name, FB.money(e.sales + (e.collects || 0)), "", e.ops + " op." + (e.collects ? " · " + FB.money(e.collects) + " de cuentas" : "")]; })
      .concat((other || []).map(function (e) { return [C.dot(e.color) + e.name, FB.money(e.total), "muted", e.ops + " op. · no entra en la caja"]; })));
  };
  C.personRows = function (rows) {
    return '<div class="cr-people">' + rows.map(function (p) {
      return '<div class="cr-person"><b>' + p.name + "</b>" + C.rows([[C.dot("cash") + "Efectivo", FB.money(p.cash)], [C.dot("card") + "Tarjetas", FB.money(p.card)], [C.dot("transfer") + "Transferencia o QR", p.transfer ? FB.money(p.transfer) : "—"]]) + "</div>";
    }).join("") + "</div>";
  };

  /* ---------------- El cierre guardado (pantalla 5, R8.3) ---------------- */
  function closingGroups(c) {
    var k = c.expected / 152300;
    var r = function (v) { return Math.round(v * k / 500) * 500; };
    var g = [
      { type: "collect", n: 2, total: r(38000) }, { type: "income", n: c.id === "c1" ? 0 : 1, total: c.id === "c1" ? 0 : 20000 },
      { type: "refund", n: 1, total: -r(6000) }, { type: "withdrawal", n: 1, total: -r(60000) }, { type: "expense", n: 2, total: -r(6400) },
      { type: "supplier", n: c.id === "c1" ? 1 : 0, total: c.id === "c1" ? -48000 : 0 }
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
    else { rows[2].sales = r(45000); rows[3].sales = r(40000); }
    return rows;
  }
  C.closingGroups = closingGroups; C.closingElec = closingElec;
  C.cardsOf = function (elec) { return elec.slice(0, 3).reduce(function (a, e) { return a + e.sales + e.collects; }, 0); };
  C.transferOf = function (elec) { return elec[3].sales + elec[3].collects; };

  function compareBody(c) {
    if (!c.compared) return '<div class="cr-nocmp"><span class="pill">Sin comparar</span>' + (C.can("view") ? '<button class="btn sm" data-act="compare">' + FB.icon("pencil", "icon-s") + "Tipearla</button>" : "") + "</div>";
    var one = function (label, typed, ours) {
      var d = typed - ours;
      return [label, FB.money(typed), "", "Nuestro: " + FB.money(ours) + " · " + (d === 0 ? '<b class="ok">coincide</b>' : '<b class="' + (Math.abs(d) > C.TOPE ? "bad" : "warn") + '">diferencia ' + FB.money(Math.abs(d)) + (Math.abs(d) > C.TOPE ? ", para revisar" : "") + "</b>")];
    };
    return C.rows([one("Cierre del posnet", c.compared.posnet, c.compared.cards), one("Transferencia o QR", c.compared.bank, c.compared.transfer)]);
  }
  C.closingHtml = function (c, o) {
    o = o || {};
    var groups = o.groups || closingGroups(c), elec = o.elec || closingElec(c);
    var late = c.late ? c.late.reduce(function (a, x) { return a + x.amount; }, 0) : 0;
    var html = '<div class="card cr-head3"><div><span>Contado</span><b class="num">' + FB.money(c.counted) + '</b></div><button data-act="explain-closing"><span>Esperado</span><b class="num explain">' + FB.money(c.expected) + "</b></button>" +
      '<div class="wide">' + C.diffPill(c.diff, true) + (c.recounts && c.recounts.length > 1 ? '<span class="t-detail">Se contó ' + c.recounts.length + " veces</span>" : "") + "</div></div>";
    if (Math.abs(c.diff) > C.TOPE) html += '<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<div class="grow">Pasa el tope de ' + FB.money(C.TOPE) + ": quedó para revisar.</div></div>";
    if (c.note) html += '<div class="notice">' + FB.icon("message-circle", "icon") + '<div class="grow">«' + FB.esc(c.note) + "»</div></div>";
    if (c.late) html += C.block("Llegó después del cierre", C.rows(c.late.map(function (x) { return [x.what, "+ " + FB.money(x.amount), "", x.when + " · " + C.first(x.who)]; }).concat([["Esperado con eso", FB.money(c.expected + late)], ["Y la diferencia queda", C.diffPill(c.counted - c.expected - late), "total"]])) +
      '<p class="cr-foot-note">El cierre conserva sus números. La diferencia quedó para revisar.</p>', { cls: "is-late", right: '<span class="pill urgent sm">Con ventas que llegaron después</span>' });
    if (c.adjusted) html += C.block("Ajustes que lo corrigen", C.rows(c.adjusted.map(function (a) { return ["«" + FB.esc(a.why) + "»", signed(a.amount), "", a.when + " · " + C.first(a.who) + " · en la caja siguiente"]; })), { right: '<span class="pill pine sm">Con ajuste</span>' });
    if (c.recounts && c.recounts.length > 1) html += C.block("Los recuentos", C.rows(c.recounts.map(function (v, i) { return [(i + 1) + ".º" + (i === c.recounts.length - 1 ? " · vale este" : ""), FB.money(v), "", C.diffText(v - c.expected)]; })));
    html += C.block("El fondo", C.rows([["Quedó en el cajón", FB.money(c.left)], ["Se sacó al cerrar", FB.money(c.out), "", "Parte del cierre: no es un retiro"]]));
    html += C.block("Los movimientos", C.rows([["Fondo del cierre anterior", FB.money(c.startFund)]].concat(groups.map(function (g) { return [g.name, signed(g.total), "", g.n === 1 ? "1 movimiento" : g.n + " movimientos"]; }))
      .concat(o.voided ? [["Anulados (" + o.voided + ")", "no cuentan", "muted"]] : []).concat([["Esperado", FB.money(c.expected), "total"]])), { right: '<span class="t-detail">Por tipo</span>' });
    html += C.block("Medios electrónicos", C.elecRows(elec, o.other || [{ name: "Cuenta corriente", color: "account", total: Math.round(c.expected * 0.25 / 500) * 500, ops: 3 }, { name: "Saldo a favor", color: "credit-balance", total: 7000, ops: 1 }]), { right: '<span class="t-detail">No entran en la diferencia</span>' });
    html += C.block("Lo cobrado por persona", C.personRows(o.people || [{ name: "Tomás Rivas", cash: Math.round(c.expected * 0.5 / 500) * 500, card: 64000, transfer: 18000 }, { name: "Lucía Ferreyra", cash: Math.round(c.expected * 0.32 / 500) * 500, card: 51000, transfer: 22000 }, { name: "Marcos Paz", cash: Math.round(c.expected * 0.18 / 500) * 500, card: 22000, transfer: 12000 }]));
    html += C.block("Posnet y banco", compareBody(c), { attr: " data-compare-block", right: '<span class="t-detail">Opcional</span>' });
    var pend = o.pending || (c.id === "c1" ? [C.PENDING_REFUNDS[0]] : []);
    if (pend.length) html += C.block("Reintegros sin hacer", '<div class="cr-ticks">' + pend.map(function (p, i) {
      return '<label class="cr-tick"><span class="l"><b>' + p.what + "</b><small>" + p.medium + " · " + FB.money(p.amount) + "</small></span>" + (o.canTick ? '<span class="row-flex"><span class="t-detail">Hecho</span><input type="checkbox" data-tick="' + i + '"></span>' : "") + "</label>";
    }).join("") + '</div><p class="cr-foot-note">Pasan a la caja siguiente hasta que alguien los tilda.</p>');
    return '<div class="cr-closing stack">' + html + "</div>";
  };
  C.explainClosing = function (c, groups) {
    groups = groups || closingGroups(c);
    FB.explain(null, { title: "Lo esperado de este cierre", lines: [["Fondo del cierre anterior", FB.money(c.startFund)]].concat(groups.map(function (g) { return [g.name + " (" + g.n + ")", signed(g.total)]; })), total: ["Esperado", FB.money(c.expected)] });
  };
  // Tipear la comparación después del cierre (R6.3)
  C.wireCompare = function (root, c, elec) {
    var b = FB.$('[data-act="compare"]', root); if (!b) return;
    elec = elec || closingElec(c);
    b.addEventListener("click", function () {
      if (FB.offline()) { FB.toast("Comparar necesita conexión", { icon: "wifi-off" }); return; }
      var cards = C.cardsOf(elec), transfer = C.transferOf(elec);
      var s = FB.sheet({ icon: "credit-card", title: "Posnet y banco", subtitle: "Cierre " + C.ofDay(c.date) + " · " + c.time,
        body: '<div class="stack-lg"><div class="field"><label for="cp-pos">Cierre del posnet</label><div class="input-group lg"><span class="affix">$</span><input id="cp-pos" class="input num" inputmode="numeric" placeholder="0" autocomplete="off"></div><div class="help">Contra débito y crédito.</div><div class="error-text" hidden></div></div>' +
          '<div class="field"><label for="cp-bank">Transferencia o QR <span class="optional">si lo tenés</span></label><div class="input-group lg"><span class="affix">$</span><input id="cp-bank" class="input num" inputmode="numeric" placeholder="0" autocomplete="off"></div></div></div>',
        foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-dark" data-a="ok">Guardar</button>' });
      var pos = FB.$("#cp-pos", s.el), bank = FB.$("#cp-bank", s.el);
      C.formatOnType(pos); C.formatOnType(bank);
      pos.addEventListener("input", function () { pos.parentNode.classList.remove("is-invalid"); FB.$(".error-text", s.el).hidden = true; });
      FB.$('[data-a="ok"]', s.el).addEventListener("click", function () {
        var p = C.parseAmount(pos.value), k = C.parseAmount(bank.value);
        if (!p) { pos.parentNode.classList.add("is-invalid"); var e = FB.$(".error-text", s.el); e.innerHTML = FB.icon("circle-alert", "icon-s") + "Tipeá el total del posnet."; e.hidden = false; return; }
        c.compared = { posnet: p, cards: cards, bank: k || transfer, transfer: transfer };
        s.close("ok");
        var blk = FB.$("[data-compare-block]", root); blk.querySelector(".cr-nocmp, .cr-rows").outerHTML = compareBody(c); blk.classList.add("flash-ok"); FB.decorate(blk);
        var diff = Math.abs(p - cards);
        FB.toast(diff === 0 ? "El posnet coincide" : "Diferencia de " + FB.money(diff) + " con el posnet" + (diff > C.TOPE ? ": para revisar" : ""), { ok: diff === 0, icon: diff ? "triangle-alert" : null });
      });
    });
  };
  C.wireTicks = function (root) {
    FB.$$("[data-tick]", root).forEach(function (t) { t.addEventListener("change", function () { if (t.checked) FB.toast("Reintegro hecho", { ok: true, undo: function () { t.checked = false; } }); }); });
  };

  /* ---------------- Mandar el resumen por WhatsApp (R8.5) ---------------- */
  C.sendSummary = function (c) {
    FB.openWhatsApp({ title: "Mandar el resumen", subtitle: "Cierre " + C.ofDay(c.date) + " · " + c.time, icon: "file-text", noPhone: true,
      what: "Resumen del cierre (PDF)", whatSub: "Contado " + FB.money(c.counted) + " · " + C.diffText(c.diff).toLowerCase(),
      message: "Contado " + FB.money(c.counted) + ". " + C.diffText(c.diff) + ". https://f.ferrebress.ar/c/8Hq2Lm4R" }); // 14 · R8.5: solo lo contado, la diferencia y el enlace
  };

  /* ---------------- Importes ---------------- */
  function parseAmount(s) { if (!/^\s*\$?\s*[\d.]+\s*$/.test(s || "")) return null; var v = parseInt(s.replace(/\D/g, ""), 10); return v > 0 ? v : null; }
  C.parseAmount = parseAmount;
  C.formatOnType = function (inp) { inp.addEventListener("input", function () { var raw = inp.value; if (/^[\d.\s]*$/.test(raw)) { var v = raw.replace(/\D/g, ""); inp.value = v ? FB.thousands(+v) : ""; } }); };
  function fieldErr(input, text) { var f = input.closest(".field"), t = FB.$(".error-text", f); (input.closest(".input-group") || input).classList.add("is-invalid"); t.innerHTML = FB.icon("circle-alert", "icon-s") + text; t.hidden = false; }
  function clearErrs(root) { FB.$$(".is-invalid", root).forEach(function (x) { x.classList.remove("is-invalid"); }); FB.$$(".error-text", root).forEach(function (x) { x.hidden = true; }); }
  C.fieldErr = fieldErr; C.clearErrs = clearErrs;

  /* ---------------- Retiro, gasto e ingreso (pantalla 2) ---------------- */
  C.CATS = ["Sueldos", "Alquiler", "Servicios", "Impuestos", "Flete", "Mantenimiento", "Publicidad", "Otros"];
  // Estado «?cats=9»: una categoría más que agregó el administrador; con más de 8, se elige de una lista con búsqueda (14 · R14.8)
  if (new URLSearchParams(location.search).get("cats") === "9") C.CATS.splice(7, 0, "Seguridad");
  var SUB = { withdrawal: "Resta de lo esperado", expense: "Resta de lo esperado y va a los gastos", income: "Suma a lo esperado" };
  var NAME = { withdrawal: "Retiro", expense: "Gasto", income: "Ingreso" };
  C.openMovement = function (type, onSaved) {
    var body = FB.h('<div class="stack-lg">' +
      '<div class="segmented block" role="radiogroup" aria-label="Qué es"><button data-t="withdrawal">Retiro</button><button data-t="expense">Gasto</button><button data-t="income">Ingreso</button></div>' +
      '<div class="field"><label for="mv-amount">Importe</label><div class="input-group lg"><span class="affix">$</span><input id="mv-amount" class="input num" inputmode="numeric" placeholder="0" autocomplete="off"></div><div class="error-text" hidden></div></div>' +
      '<div data-for="withdrawal" class="field"><div class="label">Motivo</div><div class="options" role="radiogroup">' +
      ["Depósito en el banco", "Retiro del dueño", "Otro"].map(function (r, i) { return '<label class="option"><input type="radio" name="mv-reason" value="' + r + '"' + (i === 0 ? " checked" : "") + "><span>" + r + "</span></label>"; }).join("") + "</div></div>" +
      '<div data-for="withdrawal-note" class="field" hidden><label for="mv-wnote">Nota</label><input id="mv-wnote" class="input" placeholder="Para qué se sacó"><div class="error-text" hidden></div></div>' +
      '<div data-for="expense" class="field"><div class="label">Categoría</div>' + (C.CATS.length > 8 ? FB.chooseButton({ label: '<span class="t-muted">Elegila</span>', attrs: " data-cats data-catpick" }) :
        '<div class="chips" data-cats>' + C.CATS.map(function (c) { return '<button type="button" class="chip" data-cat="' + c + '">' + c + "</button>"; }).join("") + "</div>") + '<div class="error-text" hidden></div></div>' +
      '<div data-for="expense" class="field"><label for="mv-enote">Nota <span class="optional">opcional</span></label><input id="mv-enote" class="input" placeholder="Ej.: cadete"></div>' +
      '<div data-for="income" class="field"><label for="mv-inote">Motivo</label><input id="mv-inote" class="input" placeholder="Ej.: cambio del banco"><div class="error-text" hidden></div></div>' +
      "</div>");
    var s = FB.sheet({ icon: "banknote", title: NAME[type], subtitle: SUB[type], body: body, size: "tall",
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="save">Guardar</button>' });
    var amt = FB.$("#mv-amount", s.el), cat = "";
    C.formatOnType(amt);
    function setType(t) {
      type = t;
      FB.$$("[data-t]", s.el).forEach(function (b) { b.classList.toggle("is-selected", b.dataset.t === t); });
      FB.$$("[data-for]", s.el).forEach(function (f) { f.hidden = f.dataset.for !== t && !(f.dataset.for === "withdrawal-note" && t === "withdrawal" && FB.$('[name="mv-reason"]:checked', s.el).value === "Otro"); });
      FB.$(".sheet-head h2", s.el).textContent = NAME[t];
      FB.$(".sheet-head p", s.el).textContent = SUB[t];
      FB.$('[data-a="save"]', s.el).textContent = "Guardar el " + NAME[t].toLowerCase();
      clearErrs(s.el);
    }
    FB.$$("[data-t]", s.el).forEach(function (b) { b.addEventListener("click", function () { setType(b.dataset.t); }); });
    FB.$$('[name="mv-reason"]', s.el).forEach(function (r) { r.addEventListener("change", function () { setType("withdrawal"); }); });
    var cp = FB.$("[data-catpick]", s.el);
    if (cp) cp.addEventListener("click", function () {
      FB.pickFrom({ title: "Categoría", icon: "tags", search: "Buscá la categoría", current: cat, currentLabel: "La elegida", items: C.CATS.map(function (c) { return { value: c, label: c, icon: "tag" }; }),
        onPick: function (it) { cat = it.value; FB.$(".grow", cp).textContent = cat; clearErrs(s.el); } });
    });
    FB.$$("[data-cat]", s.el).forEach(function (b) { b.addEventListener("click", function () { cat = b.dataset.cat; FB.$$("[data-cat]", s.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); clearErrs(s.el); }); });
    FB.$$("input", s.el).forEach(function (i) { i.addEventListener("input", function () { clearErrs(s.el); }); });
    setType(type);
    FB.$('[data-a="save"]', s.el).addEventListener("click", function () {
      clearErrs(s.el);
      var v = parseAmount(amt.value), bad = false;
      if (!v) { fieldErr(amt, amt.value.trim() ? "«" + FB.esc(amt.value) + "» no es un importe." : "Falta el importe."); bad = true; }
      var o = { type: type, who: FB.person().name };
      if (type === "withdrawal") {
        o.reason = FB.$('[name="mv-reason"]:checked', s.el).value;
        if (o.reason === "Otro") { o.note = FB.$("#mv-wnote", s.el).value.trim(); if (!o.note) { fieldErr(FB.$("#mv-wnote", s.el), "Con «Otro», va una nota."); bad = true; } }
      } else if (type === "expense") {
        o.reason = cat; o.note = FB.$("#mv-enote", s.el).value.trim();
        if (!cat) { fieldErr(FB.$("[data-cats]", s.el), "Elegí la categoría."); bad = true; }
      } else {
        o.reason = FB.$("#mv-inote", s.el).value.trim();
        if (!o.reason) { fieldErr(FB.$("#mv-inote", s.el), "Falta el motivo."); bad = true; }
      }
      if (bad) { FB.vibrate([20, 40, 20]); return; }
      o.amount = type === "income" ? v : -v;
      s.close("ok");
      if (onSaved) onSaved(o);
    });
    return s;
  };

  /* ---------------- Anular (R3.7): con motivo, hasta el cierre, con conexión ---------------- */
  C.openVoid = function (mv, onDone) {
    var t = TYPES[mv.type];
    var s = FB.sheet({ icon: "ban", tone: "danger", title: "Anular " + (mv.type === "adjust" ? "el ajuste" : "el " + t.name.toLowerCase()), subtitle: FB.money(Math.abs(mv.amount)) + " · " + mv.time + " · " + C.first(mv.who),
      body: '<div class="stack"><p class="t-body" style="margin:0">Deja de contar y queda a la vista como anulado.</p>' +
        '<div class="field"><label for="vd-why">Motivo</label><input id="vd-why" class="input" placeholder="Ej.: estaba repetido"><div class="error-text" hidden></div></div></div>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger" data-a="ok">' + FB.icon("ban", "icon-s") + "Anular</button>" });
    var why = FB.$("#vd-why", s.el);
    why.addEventListener("input", function () { clearErrs(s.el); });
    FB.$('[data-a="ok"]', s.el).addEventListener("click", function () {
      if (!why.value.trim()) { fieldErr(why, "Sin motivo no se anula."); return; }
      FB.busy(this, 500, null, function () { s.close("ok"); if (onDone) onDone(why.value.trim()); });
    });
  };

  /* ---------------- Ajuste de caja (pantalla 6, R7.2) ---------------- */
  C.openAdjust = function (o) {
    o = o || {};
    var pre = o.closingId ? C.closing(o.closingId) : null, chosen = pre ? pre.id : "", sign = 1;
    var list = C.CLOSINGS.slice(0, 6);
    var body = FB.h('<div class="stack-lg">' +
      '<div class="notice info">' + FB.icon("info", "icon") + '<div class="grow">El cierre no cambia: el ajuste va a la caja abierta.</div></div>' +
      '<div class="field"><div class="label">Corrige el cierre</div>' + (pre ? '<div class="cr-fixed">' + FB.icon("history", "icon-s") + C.cap(C.dayLabel(pre.date)) + " · " + pre.time + " · " + C.diffText(pre.diff) + "</div>" :
        '<div class="options" data-closings>' + list.map(function (c) { return '<label class="option"><input type="radio" name="aj-c" value="' + c.id + '"><span class="grow">' + C.cap(C.dayLabel(c.date)) + " · " + c.time + '<small>' + C.first(c.who) + " · " + C.diffText(c.diff) + "</small></span></label>"; }).join("") + "</div>") + '<div class="error-text" hidden></div></div>' +
      '<div class="field"><div class="label">A lo esperado</div><div class="segmented block" id="aj-sign"><button data-s="1" class="is-selected">' + FB.icon("plus", "icon-s") + 'Suma</button><button data-s="-1">' + FB.icon("minus", "icon-s") + "Resta</button></div></div>" +
      '<div class="field"><label for="aj-amount">Importe</label><div class="input-group lg"><span class="affix">$</span><input id="aj-amount" class="input num" inputmode="numeric" placeholder="0" autocomplete="off"></div><div class="error-text" hidden></div></div>' +
      '<div class="field"><label for="aj-why">Motivo</label><input id="aj-why" class="input" placeholder="Ej.: un fajo quedó sin contar"><div class="error-text" hidden></div></div></div>');
    var s = FB.sheet({ title: "Ajuste de caja", subtitle: pre ? "Corrige el cierre " + C.ofDay(pre.date) : "Corrige un cierre guardado", icon: "scale", body: body, size: "full",
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-dark" data-a="ok">Guardar el ajuste</button>' });
    var amt = FB.$("#aj-amount", s.el), why = FB.$("#aj-why", s.el);
    C.formatOnType(amt);
    FB.$$("#aj-sign button", s.el).forEach(function (b) { b.addEventListener("click", function () { sign = +b.dataset.s; FB.$$("#aj-sign button", s.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); }); });
    FB.$$('[name="aj-c"]', s.el).forEach(function (r) { r.addEventListener("change", function () { chosen = r.value; clearErrs(s.el); }); });
    [amt, why].forEach(function (i) { i.addEventListener("input", function () { clearErrs(s.el); }); });
    FB.$('[data-a="ok"]', s.el).addEventListener("click", function () {
      clearErrs(s.el); var bad = false, v = parseAmount(amt.value);
      if (!chosen) { fieldErr(FB.$("[data-closings]", s.el), "Elegí el cierre que corrige."); bad = true; }
      if (!v) { fieldErr(amt, "Falta el importe."); bad = true; }
      if (!why.value.trim()) { fieldErr(why, "El motivo es obligatorio."); bad = true; }
      if (bad) return;
      var c = C.closing(chosen);
      FB.busy(this, 500, null, function () {
        s.close("ok");
        if (o.onSaved) o.onSaved({ type: "adjust", amount: sign * v, reason: why.value.trim(), ref: "Corrige el cierre " + C.ofDay(c.date) + " " + c.time, refId: c.id, who: FB.person().name }, c);
      });
    });
  };
})();

/* 1.5 (para pasar al kit): la píldora de las pestañas se vuelve a ubicar cuando termina de cargar la letra
   (Kanit cambia el ancho de cada pestaña después de que el marco la ubicó). */
(function () {
  function reInk() {
    var a = document.querySelector(".tab.is-active, .ph-tab.is-active:not([hidden])"), ink = document.querySelector(".tab-ink, .ph-tabs .ink");
    if (!a || !ink) return;
    ink.style.transition = "none"; ink.style.width = a.offsetWidth + "px"; ink.style.transform = "translateX(" + a.offsetLeft + "px)";
    requestAnimationFrame(function () { ink.style.transition = ""; });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(reInk, 0); setTimeout(reInk, 400); });
  window.addEventListener("load", function () { setTimeout(reInk, 50); });
})();
