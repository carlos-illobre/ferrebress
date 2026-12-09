/* Bloque D · Lo común del depósito (fallados, compras, recepción, conteos y sectores).
   - Suma los ids del bloque a window.V3_READY, para que las pantallas se abran entre sí.
   - V3.D: los datos de ejemplo del depósito (fallados, para comprar, pedidos, recepciones, compras, cuenta del
     proveedor, sectores y conteos). Hoy es el martes 8/12/2026, como en common/data.js.
   - V3.dart: los dibujos propios del bloque (el cajón de reclamos, el tacho, el estante, el sobre de la nota de
     crédito, el broche, el portón, el contador manual, la abrochadora, el avión de papel, la tablilla).
   - V3.goWith(id, params): ir a otra pantalla llevando algo más que el estado (por ejemplo, qué pedido abrir). */
(function () {
  "use strict";
  var V3 = window.V3, D = window.D2;
  var MINE = ["faulty", "to-buy", "purchase-orders", "purchase-order", "receive", "receive-goods", "purchase", "supplier-account",
    "counts", "sectors", "count", "count-review", "count-history"];
  var R = window.V3_READY = window.V3_READY || [];
  MINE.forEach(function (id) { if (R.indexOf(id) < 0) R.push(id); });

  V3.goWith = function (id, params) {
    var q = new URLSearchParams(V3.carry().replace(/^\?/, ""));
    Object.keys(params || {}).forEach(function (k) { if (params[k] != null) q.set(k, params[k]); });
    var s = q.toString();
    if (R.indexOf(id) < 0) { V3.go(id); return; }
    location.href = "../" + id + "/index.html" + (s ? "?" + s : "");
  };
  V3.param = function (k) { return new URLSearchParams(location.search).get(k); };

  function sup(sid) { return D.SUPPLIERS[sid] || { name: "Sin proveedor", phone: "" }; }
  function p(id) { return D.product(id); }

  /* ================================================================ Los datos */
  var DD = V3.D = {};
  DD.sup = sup;
  DD.ATRASADO = 10;          // los días para «Atrasado» (Administración, 11 · R4.9)
  DD.BIG = { pct: 50, qty: 10 };   // el ajuste grande (09 · R5.8)
  DD.OPEN_DAYS = 7;          // el conteo abierto hace mucho (16 · R5.5)

  /* ---- Fallados (09 · R6) ---- */
  DD.FAULTY = [
    { id: "f1", pid: "plugs", sid: "ace", qty: 2, closed: 0, from: ["sale", "Devolución de la venta B 0003-00012388"], by: "Marcos Paz", at: "2/12 10:15", days: 6, note: "El cliente dice que se parten al atornillar." },
    { id: "f2", pid: "lamp", sid: "ele", qty: 1, closed: 2, from: ["purchase", "Llegó roto · Remito R 0002-00004410"], by: "Tomás Rivas", at: "28/11 16:40", days: 10, note: "Rosca floja, no hace contacto." },
    { id: "f3", pid: "tapeel", sid: "ele", qty: 3, closed: 0, from: ["stock", "Sacar N · Fallado"], by: "Ana Núñez", at: "5/12 9:02", days: 3, note: "" },
    { id: "f4", pid: "drill", sid: "imp", qty: 1, closed: 0, from: ["sale", "Devolución de la venta B 0003-00012301"], by: "Lucía Ferreyra", at: "1/12 18:05", days: 7, note: "No arranca: huele a quemado." },
    { id: "f5", pid: "faucet", sid: "her", qty: 1, closed: 0, from: ["stock", "Sacar N · Fallado"], by: "Ana Núñez", at: "24/11 11:30", days: 14, note: "Pierde por el cuerpo.", reopened: "NC 0003-00000298 anulada el 6/12" },
    { id: "f6", pid: "roller", sid: "pin", qty: 2, closed: 0, from: ["purchase", "Llegó roto · Remito R 0003-00007781"], by: "Tomás Rivas", at: "2/12 12:20", days: 6, note: "Mango partido." }
  ];
  DD.FAULTY_CLOSED = [
    { id: "k1", pid: "lamp", sid: "ele", qty: 2, how: "changed", by: "Lucía Ferreyra", at: "4/12 10:10", note: "Las trajo el viajante." },
    { id: "k2", pid: "hinge", sid: "her", qty: 6, how: "changed", by: "Lucía Ferreyra", at: "30/11 17:45", note: "" },
    { id: "k3", pid: "paint", sid: "pin", qty: 1, how: "paid", by: "Lucía Ferreyra", at: "25/11 9:20", note: "NC 0002-00000311" },
    { id: "k4", pid: "disc", sid: "imp", qty: 10, how: "discarded", by: "Tomás Rivas", at: "20/11 15:00", note: "Vencidos, no los toma." }
  ];
  DD.HOW = {
    changed: { name: "Lo cambió el proveedor", short: "Cambiado", stamp: "CAMBIADO", tone: "green" },
    paid: { name: "Lo pagó el proveedor", short: "Pagado", stamp: "PAGADO", tone: "blue" },
    discarded: { name: "Se descartó", short: "Descartado", stamp: "DESCARTADO", tone: "gray" }
  };

  /* ---- Para comprar (11 · sección 3). why: low | cust | miss ---- */
  DD.TO_BUY = [
    { sid: "ace", rows: [
      { pid: "plugs", have: 3, min: 10, why: [["low"]], ordered: 0, sug: 12 },
      { pid: "pliers", have: 6, min: 2, why: [["cust", "Ramón Quiroga", 2]], ordered: 0, sug: 2 },
      { pid: "tape", have: null, entered: 24, min: null, why: [["miss", 3]], ordered: 0, sug: 3 },
      { pid: "bit8", have: 34, reserved: 4, min: 40, why: [["low"]], ordered: 10, sug: 0 } ] },
    { sid: "pin", rows: [
      { pid: "paint", have: 5, reserved: 2, min: 6, why: [["low"], ["cust", "Graciela Benítez", 2]], ordered: 0, sug: 5 },
      { pid: "paintx", have: 0, min: null, why: [["miss", 4]], ordered: 0, sug: 4 },
      { pid: "roller", have: 9, reserved: 1, min: 10, why: [["low"]], ordered: 0, sug: 2 } ] },
    { sid: "bul", rows: [
      { pid: "screws", have: 8, min: 12, why: [["low"]], ordered: 0, sug: 12 },
      { pid: "nails", have: 3.5, min: 5, why: [["low"]], ordered: 0, sug: 2 } ] },
    { sid: "imp", rows: [
      { pid: "grinder", have: 2, min: 3, why: [["low"]], ordered: 0, sug: 1 },
      { pid: "drill", have: 3, min: null, why: [["cust", "Construcciones Medina", 2], ["miss", 2]], ordered: 2, sug: 0 } ] },
    { sid: null, rows: [
      { pid: "holesaw", have: 2, min: null, why: [["cust", "Julián Sosa", 3]], ordered: 0, sug: 1 } ] }
  ];
  DD.TO_BUY_AT = "hoy 11:05";

  /* ---- Pedidos a proveedores (11 · sección 4). state: draft | sent | partial | received | cancelled | short ---- */
  DD.STATES = {
    draft: { name: "Borrador", tone: "gray" }, sent: { name: "Enviado", tone: "blue" }, partial: { name: "Recibido en parte", tone: "amber" },
    received: { name: "Recibido", tone: "green" }, cancelled: { name: "Cancelado", tone: "red" }, short: { name: "Cerrado incompleto", tone: "gray" }
  };
  DD.ORDERS = [
    { id: "0158", sid: "bul", state: "draft", made: ["Lucía Ferreyra", "hoy 10:12"], lines: [["screws", 12, 0], ["nails", 10, 0], ["plugs", 24, 0]] },
    { id: "0157", sid: "ace", state: "sent", made: ["Lucía Ferreyra", "3/12 9:30"], sent: ["Lucía Ferreyra", "3/12 9:41", "WhatsApp"], days: 5,
      lines: [["plugs", 24, 0], ["pliers", 2, 0, "Ramón Quiroga"], ["tape", 6, 0], ["hammer", 3, 0]] },
    { id: "0156", sid: "imp", state: "sent", made: ["Lucía Ferreyra", "24/11 16:02"], sent: ["Lucía Ferreyra", "24/11 16:10", "PDF"], days: 14,
      lines: [["drill", 2, 0, "Construcciones Medina"], ["grinder", 2, 0], ["disc", 50, 0]] },
    { id: "0155", sid: "pin", state: "partial", made: ["Marcos Paz", "1/12 11:20"], sent: ["Lucía Ferreyra", "2/12 8:15", "WhatsApp"], days: 6,
      lines: [["paint", 6, 4], ["roller", 2, 2, "Graciela Benítez"], ["brush", 12, 12], ["thinner", 10, 10]], purchases: ["311"] },
    { id: "0154", sid: "ele", state: "received", made: ["Tomás Rivas", "18/11 10:00"], sent: ["Lucía Ferreyra", "18/11 10:20", "WhatsApp"],
      lines: [["lamp", 60, 60], ["lamp9", 24, 24], ["tapeel", 40, 40], ["cable", 100, 100], ["lamp12b", 10, 10]], purchases: ["310"] },
    { id: "0153", sid: "her", state: "cancelled", made: ["Lucía Ferreyra", "12/11 9:00"], sent: ["Lucía Ferreyra", "12/11 9:05", "WhatsApp"],
      end: ["Lucía Ferreyra", "15/11 12:30", "Lo conseguimos en otro lado"], lines: [["lock", 4, 0], ["hinge", 12, 0]] },
    { id: "0152", sid: "dis", state: "short", made: ["Marcos Paz", "3/11 9:10"], sent: ["Lucía Ferreyra", "3/11 9:30", "PDF"],
      end: ["Lucía Ferreyra", "20/11 18:00", "No le queda más"], lines: [["nails2", 20, 20], ["lamp12b", 20, 8], ["tapeel2", 10, 10], ["plugs", 12, 12]], purchases: ["305"] }
  ];
  DD.order = function (id) { return DD.ORDERS.filter(function (o) { return o.id === id; })[0] || null; };
  DD.waiting = function (o) { return o.state === "sent" || o.state === "partial"; };

  /* ---- Recibir (11 · secciones 5 a 7, 10) ---- */
  DD.HALF = [
    { id: "h1", sid: "ace", order: "0157", by: "Tomás Rivas", at: "hoy 9:40", done: 2, of: 4 },
    { id: "h2", sid: null, order: null, by: "Ana Núñez", at: "ayer 18:10", done: 0, of: 0, photo: true }
  ];
  DD.PURCHASES = [
    { id: "312", sid: "san", doc: ["remito", "R 0001-00000044"], date: "hoy", by: "Ana Núñez", at: "hoy 8:30", marks: ["unsent", "noinvoice"], total: null, lines: [["faucet", 2, 0], ["flex", 6, 0]] },
    { id: "311", sid: "pin", doc: ["remito", "R 0003-00007781"], date: "2/12", by: "Tomás Rivas", at: "2/12 12:20", order: "0155", marks: ["noinvoice"], total: null,
      lines: [["paint", 4, 0, 37845], ["roller", 2, 2, 6460], ["brush", 12, 0, 3230], ["thinner", 10, 0, 3485], [null, 1, 0, 0, "Pincel angular 1\" (no está en la lista)"]] },
    { id: "310", sid: "ele", doc: ["A", "A 0005-00031240"], date: "28/11", by: "Lucía Ferreyra", at: "28/11 16:40", order: "0154", marks: ["fixed"], total: 302610, paid: 0, due: "28/12", terms: 30,
      lines: [["lamp", 60, 3, 1350], ["lamp9", 24, 0, 1120], ["tapeel", 40, 0, 950], ["cable", 100, 0, 690], ["lamp12b", 10, 0, 1180]] },
    { id: "309", sid: "bul", doc: ["A", "A 0001-00098812"], date: "25/11", by: "Tomás Rivas", at: "25/11 10:05", marks: [], total: 486200, paid: 0, due: "25/12", terms: 30,
      lines: [["screws", 48, 0, 6300], ["plugs", 36, 0, 4200], ["nails", 25, 0, 2250]] },
    { id: "308", sid: "her", doc: ["none", "Sin comprobante"], date: "22/11", by: "Ana Núñez", at: "22/11 17:30", marks: ["void"], void: ["Lucía Ferreyra", "22/11 18:02", "Se cargó dos veces"], total: null, lines: [["teflon", 50, 0]] },
    { id: "307", sid: "imp", doc: ["A", "A 0002-00004417"], date: "18/11", by: "Lucía Ferreyra", at: "18/11 9:15", marks: [], total: 1288400, paid: 1288400, due: "25/11", terms: 7, lines: [["disc", 100, 0, 1121], ["drill", 4, 0, 61360]] }
  ];
  DD.purchase = function (id) { return DD.PURCHASES.filter(function (x) { return x.id === id; })[0] || null; };
  DD.DOC = { A: "Factura A", B: "Factura B", C: "Factura C", remito: "Remito", none: "Sin comprobante" };
  DD.MARKS = { unsent: ["Sin mandar", "gray"], noinvoice: ["Falta la factura", "amber"], fixed: ["Corregida", "blue"], void: ["Anulada", "red"] };

  /* ---- La cuenta del proveedor (11 · sección 8): Bulonera Centro ---- */
  DD.ACCOUNT = {
    sid: "bul", terms: 30,
    invoices: [
      { doc: "A 0001-00097540", date: "28/10", total: 312000, paid: 200000, due: "27/11", late: true, purchase: "309" },
      { doc: "A 0001-00098812", date: "25/11", total: 486200, paid: 0, due: "25/12", purchase: "309" },
      { doc: "A 0001-00096001", date: "30/9", total: 158400, paid: 158400, due: "30/10", purchase: "309" }
    ],
    remitos: [{ doc: "R 0001-00045520", date: "4/12", purchase: "309" }],
    moves: [
      { kind: "pay", date: "20/11", amount: 200000, how: "Transferencia", to: "A 0001-00097540 (parte)", by: "Lucía Ferreyra" },
      { kind: "nc", date: "3/11", amount: 18000, how: "Nota de crédito NC 0001-00002210", to: "A 0001-00096001", by: "Lucía Ferreyra", faulty: "6 Tarugos S8 fallados" },
      { kind: "pay", date: "28/10", amount: 140400, how: "Efectivo", disc: 7920, to: "A 0001-00096001", by: "Lucía Ferreyra" },
      { kind: "pay", date: "10/10", amount: 50000, how: "Cheque", to: "A 0001-00095210", by: "Lucía Ferreyra", void: ["Lucía Ferreyra", "14/10", "El cheque vino rechazado"] }
    ]
  };

  /* ---- Sectores y conteos (16) ---- */
  // n: productos; due: vencidos; abc: [A, B, C] de los vencidos; last: [fecha, quién] o null; open: el conteo abierto
  DD.SECTOR_INFO = {
    mos: { n: 8, due: 0, last: ["1/12", "Lucía Ferreyra"], next: "1/1" },
    fij: { n: 12, due: 7, last: ["15/10", "Lucía Ferreyra"] },
    gra: { n: 6, due: 2, last: ["20/11", "Lucía Ferreyra"] },
    her: { n: 11, due: 6, last: ["12/9", "Lucía Ferreyra"], open: { by: ["Ana Núñez", "Lucía Ferreyra"], at: "hoy 8:40", done: 5, of: 11, days: 0 } },
    med: { n: 6, due: 0, last: ["28/11", "Lucía Ferreyra"], next: "28/12" },
    pin: { n: 10, due: 4, last: ["3/11", "Lucía Ferreyra"] },
    san: { n: 9, due: 9, last: null },
    ele: { n: 14, due: 8, last: ["2/8", "Lucía Ferreyra"], open: { by: ["Tomás Rivas"], at: "27/11 17:10", done: 6, of: 14, days: 12 } },
    dep: { n: 5, due: 1, last: ["5/9", "Lucía Ferreyra"] }
  };
  DD.NO_SECTOR = { n: 4, due: 3 };
  DD.HISTORY = [
    { id: "x1", sector: "mos", closed: "1/12 18:20", counters: ["Ana Núñez"], closer: "Lucía Ferreyra", n: 8, diffs: 2, notCounted: 0 },
    { id: "x2", sector: "med", closed: "28/11 19:05", counters: ["Tomás Rivas"], closer: "Lucía Ferreyra", n: 6, diffs: 0, notCounted: 0 },
    { id: "x3", sector: "gra", closed: "20/11 18:40", counters: ["Tomás Rivas", "Ana Núñez"], closer: "Lucía Ferreyra", n: 5, diffs: 3, notCounted: 1 },
    { id: "x4", sector: "pin", closed: "3/11 19:30", counters: ["Lucía Ferreyra"], closer: "Lucía Ferreyra", n: 10, diffs: 4, notCounted: 0 },
    { id: "x5", sector: "fij", closed: "15/10 18:10", counters: ["Ana Núñez"], closer: "Lucía Ferreyra", n: 12, diffs: 5, notCounted: 0, found: true },
    { id: "x6", sector: "her", closed: "12/9 18:55", counters: ["Tomás Rivas"], closer: "Lucía Ferreyra", n: 11, diffs: 1, notCounted: 0 },
    { id: "x7", sector: "dep", closed: "5/9 12:15", counters: ["Tomás Rivas"], closer: "Lucía Ferreyra", n: 4, diffs: 2, notCounted: 1 }
  ];
  // El conteo cerrado de Mostrador, renglón por renglón: [pid, contado, esperado, quién, cuándo, primer número]
  DD.HISTORY_ROWS = [
    ["tape", 22, null, "Ana Núñez", "1/12 17:02", true], ["bit8", 34, 36, "Ana Núñez", "1/12 17:05"], ["bits", 21, 22, "Ana Núñez", "1/12 17:06"]
  ];

  /* El conteo abierto de «Pasillo 2 · Herramientas»: lo contado hasta ahora (sin el stock: se cuenta a ciegas) */
  DD.COUNT_SECTOR = "her";
  DD.COUNT_LINES = {
    hammer: { qty: 8, by: "Ana Núñez", at: "8:52" },
    disc: { qty: 118, by: "Ana Núñez", at: "9:10" },
    pliers: { qty: 5, by: "Lucía Ferreyra", at: "9:03" },
    hinge: { qty: 12, by: "Lucía Ferreyra", at: "9:14", pending: true },
    wrench: { qty: 14, by: "Lucía Ferreyra", at: "9:15", pending: true }
  };
  DD.COUNT_FOUND = [{ desc: "Mango de martillo suelto, sin marca", qty: 3, by: "Ana Núñez" }];
  DD.sectorProducts = function (sid) { return D.PRODUCTS.filter(function (x) { return x.sector === sid && !x.kind; }).sort(function (a, b) { return a.desc.localeCompare(b.desc, "es"); }); };
  DD.LAST_COUNTED = { hammer: ["12/9", false], pliers: ["12/9", true], wrench: ["12/9", false], holesaw: ["12/9", false], holesaw25: ["12/9", false], hinge: ["12/9", true],
    lock: ["12/9", false], drill: ["2/6", true], grinder: ["12/9", true], disc: ["12/9", true], disc2: [null, true] };

  /* ================================================================ Utilidades */
  DD.qtyStr = function (n) { return String(Math.round(n * 100) / 100).replace(".", ","); };
  DD.boxes = function (prod, n) { return prod && prod.pack && n % prod.pack === 0 ? n / prod.pack : null; };
  DD.qtyLabel = function (prod, n) {
    var b = DD.boxes(prod, n);
    return b ? b + (b === 1 ? " caja" : " cajas") + " · " + n + " " + prod.unit : DD.qtyStr(n) + " " + (prod ? prod.unit : "un.");
  };
  DD.initials = function (name) { return name.split(" ").map(function (w) { return w[0]; }).join("").slice(0, 2); };
  DD.p = p;
  /* La miniatura: la foto, o una cajita de cartón con el ícono si no tiene */
  DD.thumb = function (prod, cls) {
    var src = prod && D.photoSrc(prod);
    return '<span class="thumb ' + (src ? "" : "empty ") + (cls || "") + '">' + (src ? '<img src="' + src + '" alt="">' : V3.icon("box")) + "</span>";
  };

  /* ================================================================ Los dibujos del bloque */
  var INK = "#2a2119";
  function svg(vb, body, cls) { return '<svg class="dart ' + (cls || "") + '" viewBox="' + vb + '" aria-hidden="true">' + body + "</svg>"; }
  V3.dart = {
    /* El estante: a donde vuelve lo que el proveedor cambió */
    shelf: function () { return svg("0 0 100 80", '<rect x="6" y="6" width="88" height="70" rx="2" fill="#d9d2c3" stroke="' + INK + '" stroke-width="2"/>' +
      '<rect x="6" y="34" width="88" height="5" fill="#8b949b" stroke="' + INK + '" stroke-width="1.5"/><rect x="6" y="70" width="88" height="5" fill="#8b949b" stroke="' + INK + '" stroke-width="1.5"/>' +
      '<rect x="14" y="16" width="22" height="18" fill="#d4ad7b" stroke="' + INK + '" stroke-width="1.5"/><rect x="40" y="20" width="18" height="14" fill="#c79b64" stroke="' + INK + '" stroke-width="1.5"/>' +
      '<rect x="62" y="12" width="24" height="22" fill="#d4ad7b" stroke="' + INK + '" stroke-width="1.5"/><rect x="16" y="50" width="26" height="20" fill="#c79b64" stroke="' + INK + '" stroke-width="1.5"/>' +
      '<path d="M60 62l10-12 10 12" fill="none" stroke="#2a6d36" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M70 52v18" stroke="#2a6d36" stroke-width="4" stroke-linecap="round"/>'); },
    /* El sobre de la nota de crédito: lo pagó el proveedor */
    ncEnvelope: function () { return svg("0 0 100 80", '<rect x="8" y="14" width="84" height="56" rx="4" fill="#fffbf2" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M8 18l42 28 42-28" fill="none" stroke="' + INK + '" stroke-width="2"/><rect x="58" y="50" width="28" height="14" rx="2" fill="#1d4f91"/>' +
      '<text x="72" y="60" fill="#fff" font-family="monospace" font-size="9" font-weight="700" text-anchor="middle">N/C</text><text x="24" y="64" fill="#2a6d36" font-family="monospace" font-size="16" font-weight="700">$</text>'); },
    /* El tacho: se descartó */
    bin: function () { return svg("0 0 100 80", '<path d="M26 22h48l-6 54H32z" fill="#8b949b" stroke="' + INK + '" stroke-width="2"/><path d="M38 30l2 40M50 30v40M62 30l-2 40" stroke="#5d656b" stroke-width="2"/>' +
      '<rect x="20" y="14" width="60" height="9" rx="3" fill="#a9b0b6" stroke="' + INK + '" stroke-width="2"/><rect x="42" y="8" width="16" height="7" rx="2" fill="#a9b0b6" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M66 6c6-4 14 0 12 6" fill="none" stroke="#e9dcc0" stroke-width="3"/>'); },
    /* El cajón de reclamos: un cajón plástico rojo, con su cartel */
    crate: function () { return svg("0 0 120 60", '<path d="M4 10h112l-6 46H10z" fill="#c23b22" stroke="' + INK + '" stroke-width="2"/>' +
      '<g fill="#8f2615"><rect x="18" y="22" width="14" height="6" rx="3"/><rect x="38" y="22" width="14" height="6" rx="3"/><rect x="58" y="22" width="14" height="6" rx="3"/><rect x="78" y="22" width="14" height="6" rx="3"/><rect x="98" y="22" width="8" height="6" rx="3"/></g>'); },
    /* El broche de la ropa: cuelga cada pedido de la soga */
    pin: function () { return svg("0 0 20 44", '<rect x="5" y="2" width="10" height="40" rx="3" fill="#d39a60" stroke="' + INK + '" stroke-width="1.5"/><path d="M10 4v36" stroke="#7a4a22" stroke-width="1.2"/><rect x="3" y="16" width="14" height="5" rx="2" fill="#a9b0b6" stroke="' + INK + '" stroke-width="1"/>', "pin-art"); },
    /* El portón del depósito, con la persiana a medio subir y un camión */
    gate: function () { return svg("0 0 220 150", '<rect x="0" y="0" width="220" height="150" fill="#efe4cc"/><rect x="18" y="14" width="184" height="128" fill="#5e3a1c" stroke="' + INK + '" stroke-width="3"/>' +
      '<rect x="28" y="22" width="164" height="120" fill="#2b2420"/>' +
      '<g><rect x="34" y="88" width="120" height="44" rx="4" fill="#c9ced2" stroke="' + INK + '" stroke-width="2"/><rect x="154" y="100" width="34" height="32" rx="4" fill="#1d4f91" stroke="' + INK + '" stroke-width="2"/><rect x="160" y="104" width="18" height="12" rx="2" fill="#bfe3ff" stroke="' + INK + '" stroke-width="1.5"/>' +
      '<circle cx="62" cy="134" r="8" fill="#2a2119" stroke="#6d757c" stroke-width="3"/><circle cx="168" cy="134" r="8" fill="#2a2119" stroke="#6d757c" stroke-width="3"/>' +
      '<rect x="44" y="96" width="30" height="26" fill="#d4ad7b" stroke="' + INK + '" stroke-width="1.5"/><rect x="78" y="102" width="26" height="20" fill="#c79b64" stroke="' + INK + '" stroke-width="1.5"/><rect x="108" y="98" width="30" height="24" fill="#d4ad7b" stroke="' + INK + '" stroke-width="1.5"/></g>' +
      '<g class="gate-slats"><rect x="28" y="22" width="164" height="62" fill="#a9b0b6"/><path d="M28 30h164M28 38h164M28 46h164M28 54h164M28 62h164M28 70h164M28 78h164" stroke="#6d757c" stroke-width="2"/><rect x="96" y="78" width="28" height="6" rx="2" fill="#5d656b"/></g>' +
      '<rect x="18" y="6" width="184" height="12" fill="#1d4f91" stroke="' + INK + '" stroke-width="2"/><text x="110" y="15.5" fill="#fff" font-family="monospace" font-size="9" font-weight="700" text-anchor="middle" letter-spacing="2">CARGA Y DESCARGA</text>'); },
    /* El contador manual de metal (el «clicker»): cada lectura suma 1 */
    clicker: function (n) {
      var s = ("0000" + (n || 0)).slice(-4);
      return svg("0 0 120 120", '<rect x="56" y="4" width="10" height="20" rx="3" fill="#a9b0b6" stroke="' + INK + '" stroke-width="2"/><rect x="50" y="2" width="22" height="8" rx="3" fill="#d9dde0" stroke="' + INK + '" stroke-width="2"/>' +
        '<circle cx="60" cy="68" r="46" fill="#c9ced2" stroke="' + INK + '" stroke-width="3"/><circle cx="60" cy="68" r="38" fill="#e9ecee" stroke="#6d757c" stroke-width="2"/>' +
        '<rect x="26" y="54" width="68" height="26" rx="3" fill="#2a2119"/>' + s.split("").map(function (d, i) { return '<rect x="' + (29 + i * 16.5) + '" y="57" width="14" height="20" rx="2" fill="#fffbf2"/><text x="' + (36 + i * 16.5) + '" y="73" font-family="monospace" font-size="16" font-weight="700" text-anchor="middle" fill="#2a2119">' + d + "</text>"; }).join("") +
        '<circle cx="96" cy="100" r="8" fill="#a9b0b6" stroke="' + INK + '" stroke-width="2"/>', "clicker-art");
    },
    /* La abrochadora: unirle la factura al remito */
    stapler: function () { return svg("0 0 100 60", '<path d="M8 44h84v8H8z" fill="#5d656b" stroke="' + INK + '" stroke-width="2"/><path d="M12 42l70-24c6-2 10 2 10 6v6L14 44z" fill="#c23b22" stroke="' + INK + '" stroke-width="2"/><rect x="72" y="36" width="10" height="8" fill="#a9b0b6" stroke="' + INK + '" stroke-width="1.5"/>'); },
    /* El avión de papel: mandar por WhatsApp */
    plane: function () { return svg("0 0 60 44", '<path d="M4 22L56 4 40 40 28 28z" fill="#fffbf2" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"/><path d="M56 4L28 28l-4 12 4-12" fill="#e9dcc0" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"/>'); },
    /* La tablilla con la planilla y el lápiz */
    clipboard: function (done, of) { return svg("0 0 60 76", '<rect x="4" y="8" width="52" height="66" rx="5" fill="#9a6334" stroke="' + INK + '" stroke-width="2"/><rect x="10" y="16" width="40" height="52" fill="#fffbf2"/>' +
      '<path d="M15 28h30M15 36h30M15 44h30M15 52h30M15 60h20" stroke="#b5c6db" stroke-width="2"/><rect x="20" y="3" width="20" height="10" rx="3" fill="#a9b0b6" stroke="' + INK + '" stroke-width="2"/>' +
      (of ? '<rect x="12" y="24" width="' + Math.round(36 * done / of) + '" height="2" fill="#2a6d36"/>' : "") +
      '<path d="M46 40l10-10 4 4-10 10-6 2z" fill="#f2c230" stroke="' + INK + '" stroke-width="1.5"/>', "clipboard-art"); },
    /* La huella: el recorrido del local */
    step: function () { return svg("0 0 20 30", '<ellipse cx="10" cy="18" rx="6" ry="9" fill="currentColor"/><circle cx="5" cy="5" r="2" fill="currentColor"/><circle cx="10" cy="3" r="2.2" fill="currentColor"/><circle cx="15" cy="5" r="2" fill="currentColor"/>', "step-art"); },
    /* El cartel colgado del pasillo */
    aisleSign: function (txt) { return '<span class="aisle-sign"><span class="chains"></span><span class="sign">' + V3.esc(txt) + "</span></span>"; }
  };
})();
