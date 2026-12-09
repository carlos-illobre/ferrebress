/* Versión 2 · Depósito, compras y conteos (bloque D: capítulos 09, 11 y 16). Los datos de ejemplo y las piezas que
   comparten las pantallas del bloque en los dos dispositivos. Se carga después de kit.js.
     window.DEP → FAULTY, TO_BUY, ORDERS, PURCHASES, DRAFTS, DEBT, PAYMENTS, SECTOR_STATS, HISTORY, REVIEW,
                  sup(id), order(id), purchase(id), stateTag(estado), why(motivo), boxes(p, cant), perm(nombre)
   Mientras las pantallas del bloque no estén en ../ready.js, este módulo las suma: así se navega entre ellas. */
(function () {
  "use strict";
  var D = window.D2, FB2 = window.FB2, icon = FB2.icon, esc = FB2.esc;
  var MINE = ["stock", "faulty", "to-buy", "purchase-orders", "purchase-order", "receive", "receive-goods", "purchase",
    "suppliers-debt", "supplier-account", "counts", "sectors", "count-review", "count-history"];
  window.FB2_READY = window.FB2_READY || [];
  MINE.forEach(function (id) { if (window.FB2_READY.indexOf(id) < 0) window.FB2_READY.push(id); });

  /* Los permisos del bloque que el kit todavía no le saca al Vendedor (02 · R7.4: al instalar, todo va al Administrador) */
  var EXTRA_LACKS = ["Anular compras", "Registrar pagos a proveedores", "Administrar proveedores"];
  function perm(name) { return FB2.can(name) && !(FB2.S.who === "seller" && EXTRA_LACKS.indexOf(name) >= 0); }
  function sup(id) { return D.SUPPLIERS[id] || { id: id, name: "Sin proveedor", phone: "" }; }
  function P(id) { return D.product(id); }

  /* ---------------- Fallados (09 · R6) ---------------- */
  var FAULTY = [
    { id: "f1", pid: "drill", sid: "imp", qty: 1, closed: 0, from: { kind: "sale", label: "Devolución de la venta B 0003-00012388", go: "today-sales" }, by: "Marcos Paz", at: "18/11 16:20", days: 20, note: "No percute. El cliente lo trajo a los 3 días." },
    { id: "f2", pid: "lamp", sid: "ele", qty: 2, closed: 2, closedHow: "Lo cambió el proveedor", from: { kind: "purchase", label: "Compra C-0309 · Remito 0001-00004512", go: "purchase" }, by: "Tomás Rivas", at: "29/11 10:05", days: 9, note: "Llegaron con el vidrio roto." },
    { id: "f6", pid: "faucet", sid: "her", qty: 1, closed: 0, reopened: true, from: { kind: "purchase", label: "Compra C-0306 · Factura A 0003-00010455", go: "purchase" }, by: "Tomás Rivas", at: "14/11 11:30", days: 24, note: "Pierde por el cartucho." },
    { id: "f3", pid: "pliers", sid: "ace", qty: 1, closed: 0, from: { kind: "adjust", label: "«Sacar N» con el motivo Fallado" }, by: "Ana Núñez", at: "2/12 12:40", days: 6, note: "Aislación cortada." },
    { id: "f4", pid: "paint", sid: "pin", qty: 2, closed: 0, from: { kind: "purchase", label: "Compra C-0312 · Factura A 0007-00031877", go: "purchase" }, by: "Tomás Rivas", at: "5/12 9:30", days: 3, note: "Latas abolladas, pierden." },
    { id: "f5", pid: "roller", sid: "pin", qty: 1, closed: 0, from: { kind: "sale", label: "Cambio de la venta B 0003-00012415", go: "today-sales" }, by: "Lucía Ferreyra", at: "7/12 18:02", days: 1, note: "" }
  ];
  var FAULTY_CLOSED = [
    { id: "x1", pid: "bit8", sid: "ace", qty: 3, how: "Lo cambió el proveedor", by: "Lucía Ferreyra", at: "20/11 10:12", note: "Entraron 3 nuevas al stock." },
    { id: "x2", pid: "lamp", sid: "ele", qty: 2, how: "Lo cambió el proveedor", by: "Tomás Rivas", at: "4/12 9:15", note: "" },
    { id: "x3", pid: "lock", sid: "her", qty: 1, how: "Se descartó", by: "Lucía Ferreyra", at: "12/11 17:40", note: "Sin garantía: tenía más de un año." },
    { id: "x4", pid: "tapeel", sid: "ele", qty: 10, how: "Lo pagó el proveedor", by: "Lucía Ferreyra", at: "30/10 12:00", note: "Nota de crédito 0001-00000231." }
  ];

  /* ---------------- Para comprar (11 · sección 3) ---------------- */
  // why: low (stock bajo) · cust (pedido de un cliente) · nosale (No llevó)
  var TO_BUY = [
    { pid: "plugs", sid: "ace", why: [{ k: "low" }], ordered: 0, suggested: 7 },
    { pid: "wrench", sid: "ace", why: [{ k: "nosale", n: 3 }], ordered: 0, suggested: 3 },
    { pid: "hammer", sid: "ace", why: [{ k: "cust", who: "Julián Sosa", n: 1 }], ordered: 0, suggested: 1 },
    { pid: "grinder", sid: "imp", why: [{ k: "low" }], ordered: 2, suggested: 0 },
    { pid: "drill", sid: "imp", why: [{ k: "cust", who: "Taller Los Hornos", n: 1 }], ordered: 1, suggested: 0 },
    { pid: "faucet", sid: "her", why: [{ k: "cust", who: "Obras del Oeste SRL", n: 3 }], ordered: 0, suggested: 0, note: "Ya está en el pedido P-0147" },
    { pid: "paintx", sid: "pin", why: [{ k: "cust", who: "Graciela Benítez", n: 2 }], ordered: 0, suggested: 2 },
    { pid: "lamp9", sid: "ele", why: [{ k: "nosale", n: 3 }], ordered: 0, suggested: 3 },
    { pid: "screws", sid: "bul", why: [{ k: "low" }, { k: "cust", who: "Ramón Quiroga", n: 6 }], ordered: 12, suggested: 6 },
    { pid: "holesaw25", sid: null, why: [{ k: "nosale", n: 2 }], ordered: 0, suggested: 2 }
  ];

  /* ---------------- Pedidos a proveedores (11 · sección 4) ---------------- */
  // state: draft | sent | partial | received | cancelled | incomplete
  var LATE_DAYS = 5;   // Administración (06): los días para «Atrasado»
  var ORDERS = [
    { id: "P-0148", sid: "ace", state: "draft", date: "8/12", made: "Hoy 9:40", madeBy: "Lucía Ferreyra",
      lines: [{ pid: "plugs", qty: 12 }, { pid: "wrench", qty: 3 }, { pid: "hammer", qty: 1, cust: "Julián Sosa" }] },
    { id: "P-0147", sid: "her", state: "sent", date: "1/12", made: "1/12 9:02", madeBy: "Lucía Ferreyra", sent: "1/12 9:10", sentBy: "Lucía Ferreyra", via: "WhatsApp", days: 7,
      lines: [{ pid: "faucet", qty: 3, cust: "Obras del Oeste SRL" }, { pid: "hinge", qty: 12 }, { pid: "lock", qty: 2 }, { pid: "flex", qty: 6 }] },
    { id: "P-0146", sid: "bul", state: "partial", date: "26/11", made: "26/11 11:20", madeBy: "Lucía Ferreyra", sent: "26/11 11:31", sentBy: "Lucía Ferreyra", via: "WhatsApp", days: 12,
      lines: [{ pid: "screws", qty: 24, got: 12 }, { pid: "nails", qty: 25, got: 25 }, { pid: "plugs", qty: 24, got: 0 }], purchases: ["C-0311"] },
    { id: "P-0145", sid: "imp", state: "sent", date: "6/12", made: "6/12 15:40", madeBy: "Lucía Ferreyra", sent: "6/12 15:44", sentBy: "Lucía Ferreyra", via: "PDF", days: 2,
      lines: [{ pid: "drill", qty: 1, cust: "Taller Los Hornos" }, { pid: "grinder", qty: 2 }, { pid: "disc", qty: 50 }] },
    { id: "P-0144", sid: "pin", state: "received", date: "20/11", made: "20/11 10:00", madeBy: "Marcos Paz", sent: "20/11 10:05", sentBy: "Lucía Ferreyra", via: "WhatsApp",
      lines: [{ pid: "paint", qty: 6, got: 6 }, { pid: "brush", qty: 12, got: 12 }], purchases: ["C-0312"] },
    { id: "P-0141", sid: "dis", state: "cancelled", date: "8/11", made: "8/11 9:30", madeBy: "Lucía Ferreyra", sent: "8/11 9:35", sentBy: "Lucía Ferreyra", via: "PDF",
      end: { by: "Lucía Ferreyra", at: "10/11 12:15", why: "Lo conseguimos en Bulonera Centro." }, lines: [{ pid: "lamp12b", qty: 20 }, { pid: "nails2", qty: 10 }] },
    { id: "P-0139", sid: "ele", state: "incomplete", date: "2/11", made: "2/11 16:00", madeBy: "Lucía Ferreyra", sent: "2/11 16:02", sentBy: "Lucía Ferreyra", via: "WhatsApp",
      end: { by: "Lucía Ferreyra", at: "29/11 8:50", why: "Discontinuaron la lámpara de 9 W cálida." }, lines: [{ pid: "lamp", qty: 60, got: 60 }, { pid: "lamp9", qty: 20, got: 0 }], purchases: ["C-0309"] }
  ];
  var STATES = {
    draft: ["Borrador", "", "edit"], sent: ["Enviado", "info", "send"], partial: ["Recibido en parte", "warn", "box-checkmark"],
    received: ["Recibido", "ok", "checkmark-circle"], cancelled: ["Cancelado", "", "dismiss-circle"], incomplete: ["Cerrado incompleto", "", "subtract-circle"]
  };
  function stateTag(st) { var s = STATES[st]; return '<span class="tag ' + s[1] + '">' + icon(s[2]) + s[0] + "</span>"; }
  function waiting(o) { return o.state === "sent" || o.state === "partial"; }
  function late(o) { return waiting(o) && o.days > LATE_DAYS; }

  /* ---------------- Compras recibidas (11 · secciones 5 a 10) ---------------- */
  var PURCHASES = [
    { id: "C-0314", sid: "bul", doc: "Sin comprobante", date: "8/12", by: "Ana Núñez", at: "Hoy 11:02", lines: [{ pid: "nails", qty: 10 }], unsent: true, total: null },
    { id: "C-0313", sid: "bul", doc: "Remito 0001-00004533", kind: "remito", date: "8/12", by: "Tomás Rivas", at: "Hoy 8:55", order: null,
      lines: [{ pid: "screws", qty: 12 }, { pid: "plugs", qty: 24, notOrdered: true }, { desc: "Arandela plana 1/4\" × 100 (sin producto)", qty: 2, noProduct: true }], total: null },
    { id: "C-0312", sid: "pin", doc: "Factura A 0007-00031877", kind: "invoice", date: "5/12", terms: 30, due: "4/1", by: "Tomás Rivas", at: "5/12 9:30", order: "P-0144",
      lines: [{ pid: "paint", qty: 6, broken: 2, price: 30450 }, { pid: "brush", qty: 12, price: 2660 }, { pid: "thinner", qty: 6, notOrdered: true, price: 3420, priceList: 2870 }],
      net: 234960, vat: { "21": 49342 }, other: 4698, discount: 0, total: 289000, paid: 0 },
    { id: "C-0311", sid: "bul", doc: "Factura A 0002-00087211", kind: "invoice", date: "2/12", terms: 30, due: "1/1", by: "Tomás Rivas", at: "2/12 10:40", order: "P-0146",
      lines: [{ pid: "screws", qty: 12, price: 6300 }, { pid: "nails", qty: 25, price: 2250 }], net: 131850, vat: { "21": 27689 }, other: 2961, discount: 0, total: 162500, paid: 0 },
    { id: "C-0310", sid: "ace", doc: "Factura A 0004-00012345", kind: "invoice", date: "28/11", terms: 15, due: "13/12", by: "Lucía Ferreyra", at: "28/11 17:12", order: null, corrected: { by: "Lucía Ferreyra", at: "29/11 9:05", was: "Martillo: 6 → 4" },
      lines: [{ pid: "hammer", qty: 4, price: 21200 }, { pid: "tape", qty: 24, price: 9920 }, { pid: "bits", qty: 20, price: 2960 }], total: 386200, paid: 200000 },
    { id: "C-0309", sid: "ele", doc: "Factura A 0001-00009820", kind: "invoice", date: "29/11", terms: 30, due: "29/12", by: "Tomás Rivas", at: "29/11 10:05", order: "P-0139",
      lines: [{ pid: "lamp", qty: 60, broken: 4, price: 1350 }], total: 96400, paid: 0 },
    { id: "C-0308", sid: "her", doc: "Factura B 0003-00010402", kind: "invoice", date: "20/11", by: "Marcos Paz", at: "20/11 12:00", cancelled: { by: "Lucía Ferreyra", at: "20/11 12:30", why: "Se cargó dos veces." },
      lines: [{ pid: "teflon", qty: 20, price: 940 }], total: 22700, paid: 0 },
    { id: "C-0307", sid: "imp", doc: "Factura A 0005-00002210", kind: "invoice", date: "18/11", terms: 7, due: "25/11", by: "Lucía Ferreyra", at: "18/11 15:00",
      lines: [{ pid: "drill", qty: 4, price: 61360 }, { pid: "grinder", qty: 3, price: 48380 }], total: 391000, paid: 0 }
  ];
  /* Las recepciones a medio cargar (11 · R5.12) */
  var DRAFTS = [
    { id: "r1", sid: "her", order: "P-0147", by: "Tomás Rivas", at: "Hoy 9:48", lines: 2, of: 4 },
    { id: "r2", sid: null, by: "Ana Núñez", at: "Ayer 18:20", lines: 1, of: 1, photo: true }
  ];

  /* ---------------- La deuda con los proveedores (11 · sección 8) ---------------- */
  var DEBT = [
    { sid: "imp", debt: 391000, late: 391000, next: "25/11", nextLate: true, credit: 0 },
    { sid: "bul", debt: 304800, late: 142300, next: "2/12", nextLate: true, credit: 0 },
    { sid: "ace", debt: 186200, late: 0, next: "13/12", credit: 0 },
    { sid: "ele", debt: 96400, late: 0, next: "29/12", credit: 0 },
    { sid: "pin", debt: 289000, late: 0, next: "4/1", credit: 0 },
    { sid: "her", debt: 0, late: 0, next: null, credit: 18500 },
    { sid: "dis", debt: 0, late: 0, next: null, credit: 0 },
    { sid: "san", debt: 0, late: 0, next: null, credit: 0 }
  ];
  /* Las facturas que deben algo, de todos (para la vista «Facturas» y la ficha) */
  var INVOICES = [
    { sid: "imp", doc: "A 0005-00002210", date: "18/11", total: 391000, paid: 0, due: "25/11", late: 13, pur: "C-0307" },
    { sid: "bul", doc: "A 0002-00085002", date: "2/11", total: 284600, paid: 142300, due: "2/12", late: 6, pur: "C-0305" },
    { sid: "ace", doc: "A 0004-00012345", date: "28/11", total: 386200, paid: 200000, due: "13/12", pur: "C-0310" },
    { sid: "ele", doc: "A 0001-00009820", date: "29/11", total: 96400, paid: 0, due: "29/12", pur: "C-0309" },
    { sid: "bul", doc: "A 0002-00087211", date: "2/12", total: 162500, paid: 0, due: "1/1", pur: "C-0311" },
    { sid: "pin", doc: "A 0007-00031877", date: "5/12", total: 289000, paid: 0, due: "4/1", pur: "C-0312" }
  ];
  var PAID_INVOICES = [{ sid: "bul", doc: "A 0002-00083110", date: "3/10", total: 198000, paid: 198000, due: "2/11", pur: "C-0298" }];
  /* Los pagos y las notas de crédito (de Bulonera Centro, el proveedor de ejemplo de la ficha) */
  var PAYMENTS = [
    { id: "pg4", sid: "bul", kind: "pay", date: "18/11", amount: 142300, how: "Transferencia", to: ["A 0002-00085002 (en parte)"], by: "Lucía Ferreyra" },
    { id: "pg3", sid: "bul", kind: "credit", date: "6/11", amount: 12500, how: "Nota de crédito 0002-00000412", to: ["A 0002-00083110"], faulty: "3 tarugos S8 fallados", by: "Lucía Ferreyra" },
    { id: "pg2", sid: "bul", kind: "pay", date: "1/11", amount: 177500, how: "Efectivo", discount: 8000, to: ["A 0002-00083110"], by: "Lucía Ferreyra", cash: true },
    { id: "pg1", sid: "bul", kind: "pay", date: "15/10", amount: 50000, how: "Cheque 00412233", to: ["A 0002-00083110"], by: "Marcos Paz", void: { by: "Lucía Ferreyra", at: "20/10", why: "El cheque vino rechazado." } }
  ];

  /* ---------------- Los sectores y los conteos (16) ---------------- */
  // n: productos · last: último conteo cerrado · late: vencidos (A, B, C) · open: el conteo abierto
  var SECTOR_STATS = {
    mos: { n: 42, last: "12/11", lastBy: "Lucía Ferreyra", late: [2, 3, 1] },
    fij: { n: 64, last: "3/10", lastBy: "Tomás Rivas", late: [5, 8, 5] },
    gra: { n: 23, last: null, late: [3, 9, 11] },
    her: { n: 11, last: "8/9", lastBy: "Ana Núñez", late: [4, 4, 2], open: { started: "Hoy 8:40", by: "Ana Núñez", people: ["Ana Núñez", "Lucía Ferreyra"], done: 5, of: 11, days: 0 } },
    med: { n: 18, last: "20/11", lastBy: "Lucía Ferreyra", late: [0, 0, 0] },
    pin: { n: 37, last: "1/11", lastBy: "Lucía Ferreyra", late: [3, 4, 2] },
    san: { n: 29, last: "15/10", lastBy: "Tomás Rivas", late: [1, 3, 3] },
    ele: { n: 37, last: "2/9", lastBy: "Tomás Rivas", late: [4, 5, 3], open: { started: "27/11 17:10", by: "Tomás Rivas", people: ["Tomás Rivas"], done: 12, of: 37, days: 11 } },
    dep: { n: 15, last: "5/8", lastBy: "Lucía Ferreyra", late: [0, 2, 9] }
  };
  var NO_SECTOR = { n: 9, late: 4 };
  var OPEN_TOO_LONG = 7;   // Administración (06): días de un conteo abierto antes de ir a las anomalías
  var HISTORY = [
    { id: "h8", sec: "med", closed: "20/11 12:05", counters: ["Tomás Rivas"], closer: "Lucía Ferreyra", n: 18, diffs: 2, money: -6400 },
    { id: "h7", sec: "mos", closed: "12/11 19:20", counters: ["Lucía Ferreyra", "Marcos Paz"], closer: "Lucía Ferreyra", n: 42, diffs: 5, money: -21300 },
    { id: "h6", sec: "pin", closed: "1/11 13:10", counters: ["Ana Núñez"], closer: "Lucía Ferreyra", n: 37, diffs: 7, money: -58900 },
    { id: "h5", sec: "san", closed: "15/10 18:45", counters: ["Tomás Rivas"], closer: "Tomás Rivas", n: 29, diffs: 3, money: 4200 },
    { id: "h4", sec: "fij", closed: "3/10 17:30", counters: ["Tomás Rivas", "Ana Núñez"], closer: "Tomás Rivas", n: 64, diffs: 11, money: -33150 },
    { id: "h3", sec: "her", closed: "8/9 12:00", counters: ["Ana Núñez"], closer: "Lucía Ferreyra", n: 10, diffs: 2, money: -12800 },
    { id: "h2", sec: "ele", closed: "2/9 19:05", counters: ["Tomás Rivas"], closer: "Lucía Ferreyra", n: 35, diffs: 6, money: -9450 },
    { id: "h1", sec: "dep", closed: "5/8 11:40", counters: ["Lucía Ferreyra"], closer: "Lucía Ferreyra", n: 15, diffs: 1, money: 1800 }
  ];
  /* Revisar y cerrar el conteo de Pasillo 2 · Herramientas (16 · R6): lo contado contra lo esperado */
  var REVIEW = {
    sec: "her", people: ["Ana Núñez", "Lucía Ferreyra"],
    diffs: [
      { pid: "hinge", counted: 12, expected: 36, by: "Lucía Ferreyra", at: "9:14" },
      { pid: "disc2", counted: 8, expected: 30, by: "Ana Núñez", at: "9:22" },
      { pid: "disc", counted: 112, expected: 120, by: "Ana Núñez", at: "9:10" },
      { pid: "pliers", counted: 5, expected: 6, by: "Lucía Ferreyra", at: "9:03" },
      { pid: "holesaw", counted: 3, expected: 2, by: "Ana Núñez", at: "9:18" }],
    same: [{ pid: "hammer", counted: 8, by: "Ana Núñez", at: "8:52" }, { pid: "wrench", counted: 14, by: "Lucía Ferreyra", at: "9:15" },
      { pid: "drill", counted: 3, by: "Ana Núñez", at: "9:26" }, { pid: "grinder", counted: 2, by: "Ana Núñez", at: "9:27" }],
    first: [{ pid: "wrench2", counted: 6, by: "Lucía Ferreyra", at: "9:31", entered: 0 }],
    missing: ["lock", "holesaw25"],
    found: [{ desc: "Mango de martillo suelto, sin marca", qty: 3, by: "Ana Núñez" }]
  };
  /* El tope del ajuste grande (09 · R5.8): más del 50 % y más de 10, las dos a la vez */
  function big(before, after) { if (before == null) return false; var d = Math.abs(after - before); if (before === 0) return d > 10; return d / before > 0.5 && d > 10; }

  /* ---------------- Piezas ---------------- */
  var WHY = { low: ["Stock bajo", "warn", "arrow-trending-down"], cust: ["Pedido de ", "info", "person"], nosale: ["No llevó: ", "", "emoji-sad"] };
  function why(w) {
    var x = WHY[w.k];
    var t = w.k === "cust" ? x[0] + w.who + ": " + w.n : w.k === "nosale" ? x[0] + w.n + " veces" : x[0];
    return '<span class="tag ' + x[1] + '">' + icon(x[2]) + esc(t) + "</span>";
  }
  /* «Viene de a N»: la cantidad en cajas, redondeada para arriba (11 · R4.3) */
  function boxes(p, n) { if (!p.pack) return null; return Math.ceil(n / p.pack); }
  function stockText(p) { return p.stock == null ? "sin contar" : FB2.qty(p.stock, p.unit); }
  function stockMarks(p) {
    return (p.stock == null ? '<span class="tag">' + icon("question-circle") + "Sin contar" + (p.entered ? " · entraron " + p.entered : "") + "</span>" : "") +
      (p.reserved ? '<span class="tag info">' + icon("lock-closed") + p.reserved + " apartado" + (p.reserved > 1 ? "s" : "") + "</span>" : "") +
      (p.low ? '<span class="tag warn">' + icon("arrow-trending-down") + "Stock bajo</span>" : "") +
      (p.discontinued ? '<span class="tag bad">' + icon("dismiss-circle") + "Dado de baja</span>" : "");
  }
  function initials(n) { return n.split(" ").map(function (w) { return w[0]; }).join("").slice(0, 2); }
  function avatars(list) { return '<span class="dp-who">' + list.map(function (n) { return '<span class="avatar sm" title="' + esc(n) + '">' + initials(n) + "</span>"; }).join("") + "</span>"; }

  /* Cuando la pestaña abierta está en «Más», «Más» toma su nombre y puede no entrar: se le acorta el nombre (00 · R1.11) */
  function fitMore() {
    var box = document.querySelector(".tabbar .tabs, .p-tabs .tabs"); if (!box || box.scrollWidth <= box.clientWidth + 2) return;
    var more = box.querySelector(".tab.more[aria-selected=true]"), lbl = more && more.querySelector("span:not(.ic):not(.count)"); if (!lbl) return;
    var over = box.scrollWidth - box.clientWidth + 4;
    lbl.style.cssText = "max-width:" + Math.max(48, lbl.offsetWidth - over) + "px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap";
    more.title = lbl.textContent;
  }
  setTimeout(fitMore, 0);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitMore);

  /* ---------------- Una recepción en curso (11 · pantalla 5) ----------------
     receipt(caso, pedido) arma lo cargado: de la foto contra P-0147 (de arranque), de un pedido, de cero, a mano o
     corrigiendo C-0312. Cada renglón: pid | noProduct + desc, ordered (lo que falta del pedido), qty (llegó, en la unidad
     del producto), broken, price (sin IVA), list (precio de la lista, si difiere), notOrdered, review (unido por la
     descripción), pick (la foto no lo reconoció: candidatos), raw (lo leído), cust (pedido de cliente), custDesc. */
  var CUST_DESC = [{ who: "Rosa Medina", what: "Cartucho cerámico 40 mm para canilla FV", since: "28/11" }, { who: "Héctor Gómez", what: "Bisagra de libro 4\" pintada negra", since: "3/12" }];
  function receipt(c, oid) {
    var r = { photo: null, photos: 0, sid: null, order: null, kind: null, num: "", date: "8/12", terms: null, lines: [], other: 0, discount: 0, read: null, correcting: null };
    if (c === "new" || c === "reading") return r;
    if (c === "manual" || c === "offline") { r.noPhoto = c === "offline" ? "offline" : "limit"; return r; }
    if (c === "correct") {
      var p = PURCHASES.filter(function (x) { return x.id === "C-0312"; })[0];
      r.correcting = p; r.sid = p.sid; r.order = p.order; r.kind = "A"; r.num = "0007-00031877"; r.date = "5/12"; r.terms = 30; r.photo = "Factura A 0007-00031877"; r.photos = 1; r.other = p.other;
      r.lines = p.lines.map(function (l) { return { pid: l.pid, qty: l.qty, was: l.qty, broken: l.broken || 0, wasBroken: l.broken || 0, price: l.price, list: l.priceList, notOrdered: l.notOrdered }; });
      r.read = p.total; return r;
    }
    if (c === "nothing" && !oid) oid = "P-0145";
    var o = oid && oid !== "P-0147" ? ORDERS.filter(function (x) { return x.id === oid; })[0] : null;
    if (o) {
      r.sid = o.sid; r.order = o.id;
      r.lines = o.lines.filter(function (l) { return (l.got || 0) < l.qty; }).map(function (l) { var p = P(l.pid), miss = l.qty - (l.got || 0); return { pid: l.pid, ordered: miss, qty: c === "nothing" ? 0 : miss, broken: 0, price: c === "nothing" ? null : Math.round(p.c), cust: l.cust }; });
      return r;
    }
    r.photo = "Factura A 0003-00010588"; r.photos = 2; r.sid = "her"; r.order = "P-0147"; r.kind = "A"; r.num = "0003-00010588"; r.terms = 60; r.other = 2715;
    r.lines = [
      { pid: "faucet", ordered: 3, qty: 3, broken: 0, price: 13175, cust: "Obras del Oeste SRL" },
      { pid: "hinge", ordered: 12, qty: 12, broken: 0, price: 2140, list: 1955 },
      { pid: "lock", ordered: 2, qty: 1, broken: 0, price: 13430 },
      { pid: "flex", ordered: 6, qty: 6, broken: 1, price: 2210 },
      { pid: "teflon", qty: 20, broken: 0, price: 799, notOrdered: true },
      { pid: null, raw: "LLAVE COMB 13MM CR-V", pick: ["wrench2", "wrench"], qty: 4, broken: 0, price: 6970, notOrdered: true },
      { pid: "screws2", qty: 2, broken: 0, price: 6715, notOrdered: true, review: true },
      { noProduct: true, desc: "Cartucho cerámico 40 mm", qty: 1, broken: 0, price: 4200, custDesc: "Rosa Medina", notOrdered: true }
    ];
    return r;
  }
  /* Las cuentas de la recepción: neto, IVA, total y la diferencia con lo leído (11 · R6.3, R6.4) */
  function sums(r) {
    var net = 0, priced = false;
    r.lines.forEach(function (l) { if (l.price != null && l.qty) { net += l.qty * l.price; priced = true; } });
    var vat = Math.round(net * 0.21), total = net + vat + (r.other || 0) - (r.discount || 0);
    var read = r.read != null ? r.read : r.photo && !r.correcting ? total + (FB2.S["case"] === "diff" ? 1200 : 0) : null;
    var units = 0, items = 0, broken = 0, nop = 0, miss = [];
    r.lines.forEach(function (l) {
      if (l.noProduct) { nop++; return; } if (!l.pid) return;
      var ok = (l.qty || 0) - (l.broken || 0); if (ok > 0) { items++; units += ok; } broken += l.broken || 0;
      if (l.ordered && l.qty < l.ordered) miss.push({ pid: l.pid, n: l.ordered - l.qty });
    });
    return { net: Math.round(net), vat: vat, total: Math.round(total), read: read, diff: read != null ? read - Math.round(total) : 0, priced: priced, units: units, items: items, broken: broken, noProduct: nop, miss: miss,
      pick: r.lines.filter(function (l) { return !l.pid && !l.noProduct; }).length, any: r.lines.some(function (l) { return l.noProduct || (l.pid && l.qty > 0); }) };
  }

  window.DEP = {
    perm: perm, sup: sup, P: P, FAULTY: FAULTY, FAULTY_CLOSED: FAULTY_CLOSED, TO_BUY: TO_BUY, ORDERS: ORDERS, LATE_DAYS: LATE_DAYS, STATES: STATES,
    PURCHASES: PURCHASES, DRAFTS: DRAFTS, DEBT: DEBT, INVOICES: INVOICES, PAID_INVOICES: PAID_INVOICES, PAYMENTS: PAYMENTS,
    SECTOR_STATS: SECTOR_STATS, NO_SECTOR: NO_SECTOR, OPEN_TOO_LONG: OPEN_TOO_LONG, HISTORY: HISTORY, REVIEW: REVIEW,
    order: function (id) { return ORDERS.filter(function (o) { return o.id === id; })[0]; },
    purchase: function (id) { return PURCHASES.filter(function (o) { return o.id === id; })[0]; },
    stateTag: stateTag, waiting: waiting, late: late, why: why, boxes: boxes, big: big, stockText: stockText, stockMarks: stockMarks,
    initials: initials, avatars: avatars, receipt: receipt, sums: sums, CUST_DESC: CUST_DESC
  };
})();
