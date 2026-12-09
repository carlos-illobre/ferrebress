/* Versión 2 · Los datos del bloque «Ventas y clientes» (10 · pantallas 4 a 9, 13 · pantallas 1 a 7), los mismos para
   la computadora y el celular: las ventas ya cobradas con sus renglones y su historia, los presupuestos, los
   pedidos de clientes, «Lo que no se vendió», los ítems libres y lo que la ficha del cliente suma a los clientes de
   data.js (pagos, saldo a favor, compras, «Deuda anterior», dados de baja). No dibuja nada.
     window.DE   { SALES, OLD_SALES, QUOTES, ORDERS, NOT_SOLD, FREE, CUSTOMERS, customer(id), sale(id), ... }
   Se carga después de data.js y kit.js. Hoy es el martes 8/12/2026 (como en data.js). */
(function () {
  "use strict";
  var D = window.D2;

  /* Las pantallas de este bloque se abren entre sí aunque todavía no estén en ../ready.js. */
  var IDS = ["today-sales", "quotes", "customer-orders", "not-sold", "free-items", "customers", "customer", "to-remember"];
  window.FB2_READY = window.FB2_READY || [];
  IDS.forEach(function (id) { if (window.FB2_READY.indexOf(id) < 0) window.FB2_READY.push(id); });

  function P(id) { return D.product(id); }
  function L(pid, q, o) { var p = P(pid); o = o || {}; return { pid: pid, desc: o.desc || p.desc, unit: o.unit || p.unit, q: q, price: o.price != null ? o.price : p.p, disc: o.disc || 0, manual: !!o.manual, free: !!o.free, returned: o.returned || 0, faulty: !!o.faulty }; }
  function F(desc, q, price, unit) { return { pid: null, desc: desc, unit: unit || "un.", q: q, price: price, disc: 0, free: true, returned: 0 }; }
  function amount(l) { return Math.round(l.q * l.price * (1 - (l.disc || 0) / 100)); }
  function initials(n) { return String(n || "?").split(" ").filter(Boolean).map(function (w) { return w[0]; }).slice(0, 2).join("").toUpperCase(); }

  /* ---------------- Las ventas de hoy (10 · R12) ---------------- */
  var SALES = [
    { id: "s12", time: "12:31", by: "Marcos Paz", cust: null, inv: "B 0003-00012434", invState: "issued", lines: [L("lamp", 3), L("tapeel", 2)], pays: [["Efectivo", 18000]], offline: true, marks: ["unsent"] },
    { id: "s11", time: "12:07", by: "Lucía Ferreyra", cust: "oo", inv: "A 0003-00000916", invState: "rejected", invError: "ARCA rechazó la factura: el CUIT 30-11111111-8 no coincide con la razón social cargada.",
      lines: [L("paint", 4, { price: 47500 }), L("roller", 2)], pays: [["Transferencia o QR", 212000]], marks: [] },
    { id: "s10", time: "11:42", by: "Marcos Paz", cust: null, inv: "B 0003-00012431", invState: "issued", lines: [L("screws", 1), L("plugs", 1)], pays: [["Efectivo", 19000]], marks: [] },
    { id: "s9", time: "11:20", by: "Lucía Ferreyra", cust: "cm", inv: "A 0003-00000915", invState: "issued", lines: [L("drill", 1), L("bit8", 4), L("disc", 10)], pays: [["Crédito · 3 cuotas", 180000]], marks: ["refund"],
      history: [["Hoy 12:15", "Lucía Ferreyra", "Devolución: 10 × Disco de corte 115 × 1 mm, $ 30.000. Reintegro con Crédito: hay que anularlo en el posnet."]],
      returned: 30000, refundPending: { amount: 30000, method: "Crédito", what: "Anular en el posnet" } },
    { id: "s8", time: "10:55", by: "Marcos Paz", cust: "rq", inv: "B 0003-00012430", invState: "pending", lines: [L("faucet", 1), L("flex", 2), L("teflon", 2, { price: 2000 })], pays: [["Cuenta corriente", 40000]], marks: [] },
    { id: "s7", time: "10:31", by: "Ana Núñez", cust: null, inv: "B 0003-00012429", invState: "issued", lines: [L("key", 2)], pays: [["Débito", 7000]], marks: [] },
    { id: "s6", time: "10:02", by: "Marcos Paz", cust: "js", inv: "B 0003-00012428", invState: "issued", lines: [L("hammer", 1), L("pliers", 1)], pays: [["Efectivo", 25000], ["Débito", 20000]], marks: ["change"],
      history: [["Hoy 11:35", "Marcos Paz", "Cambio: volvió 1 × Pinza universal 8\" aislada; se llevó 1 × Llave combinada 13 mm y 1 × Puntas Phillips PH2 × 10. Se devolvió $ 5.000 en efectivo."]] },
    { id: "s5", time: "09:48", by: "Lucía Ferreyra", cust: "lh", inv: "B 0003-00012427", invState: "issued", lines: [L("cable", 25), L("tapeel", 4)], pays: [["Efectivo", 62000]], marks: ["corrected"],
      history: [["Hoy 10:12", "Lucía Ferreyra", "Corregida: el cable pasó de 20 m a 25 m. Total de $ 52.000 a $ 62.000; se cobró la diferencia en efectivo."]] },
    { id: "s4", time: "09:12", by: "Ana Núñez", cust: null, inv: "B 0003-00012426", invState: "issued", lines: [L("grinder", 1), L("disc", 5)], pays: [["Débito", 95000]], marks: ["annulled"],
      history: [["Hoy 09:30", "Lucía Ferreyra", "Anulada · «Se equivocó de modelo». Nota de crédito B 0003-00000310. Reintegro con Débito: anulado en el posnet."]],
      docs: [["Factura B 0003-00012426", "Hoy 09:12"], ["Nota de crédito B 0003-00000310", "Hoy 09:30"]] },
    { id: "s3", time: "08:51", by: "Marcos Paz", cust: null, inv: "B 0003-00012425", invState: "issued", lines: [L("mix", 4), L("nails", 1.5)], pays: [["Transferencia o QR", 24700]], marks: [] },
    { id: "s2", time: "08:34", by: "Ana Núñez", cust: "ae", inv: "B 0003-00012424", invState: "issued", lines: [L("lock", 1), L("hinge", 3)], pays: [["Cuenta corriente", 40000]], marks: [] },
    { id: "s1", time: "08:15", by: "Lucía Ferreyra", cust: null, inv: "B 0003-00012423", invState: "issued", lines: [F("Repuesto mochila inodoro (sapito)", 1, 4500), L("teflon", 1, { price: 2000 })], pays: [["Efectivo", 6500]], marks: [] }
  ];
  /* Ventas de otros días, para la búsqueda (R12.6): dentro del plazo, fuera del plazo y solo con garantía */
  var OLD_SALES = [
    { id: "o1", date: "02/12", days: 6, time: "17:20", by: "Marcos Paz", cust: "gb", inv: "B 0003-00012301", invState: "issued", lines: [L("paint", 2), L("brush", 1)], pays: [["Efectivo", 107000]], marks: [] },
    { id: "o2", date: "20/11", days: 18, time: "10:05", by: "Lucía Ferreyra", cust: null, inv: "B 0003-00012101", invState: "issued", lines: [L("drill", 1), L("bit8", 2)], pays: [["Débito", 117000]], marks: [] },
    { id: "o3", date: "14/07", days: 147, time: "12:40", by: "Ana Núñez", cust: "sb", inv: "B 0003-00010877", invState: "issued", lines: [L("grinder", 1)], pays: [["Crédito · 6 cuotas", 95000]], marks: [] }
  ];
  function tot(s) { return s.lines.reduce(function (a, l) { return a + amount(l); }, 0); }
  SALES.concat(OLD_SALES).forEach(function (s) {
    s.total = s.pays.reduce(function (a, p) { return a + p[1]; }, 0);
    s.sum = tot(s); s.adj = s.total - s.sum;
    s.history = s.history || []; s.docs = s.docs || [[(s.inv[0] === "A" ? "Factura " : "Factura ") + s.inv, (s.date ? s.date : "Hoy") + " " + s.time]];
    if (s.id === "s9") s.docs.push(["Nota de crédito A 0003-00000088", "Hoy 12:15"]);
    s.annulled = s.marks.indexOf("annulled") >= 0;
    s.days = s.days || 0;
  });
  var TERM = 15, WARRANTY = 180;   // Administración (R9.5): el plazo de cambios y la garantía de lo fallado

  function daySummary(list) {
    var live = list.filter(function (s) { return !s.annulled; });
    var total = live.reduce(function (a, s) { return a + s.total; }, 0) - live.reduce(function (a, s) { return a + (s.returned || 0); }, 0);
    var by = {};
    live.forEach(function (s) { s.pays.forEach(function (p) { var k = p[0].split(" · ")[0]; by[k] = (by[k] || 0) + p[1]; }); });
    var annulled = list.filter(function (s) { return s.annulled; }).reduce(function (a, s) { return a + s.total; }, 0);
    var returned = list.reduce(function (a, s) { return a + (s.returned || 0); }, 0) + 5000;
    return { total: total, n: live.length, avg: live.length ? Math.round(total / live.length) : 0, byMethod: by, annulled: annulled, returned: returned, collected: 40000, profit: Math.round(total * 0.31), noCost: 4500 };
  }

  /* ---------------- Los presupuestos (10 · R17) ---------------- */
  var QUOTES = [
    { n: "0148", date: "08/12", until: "15/12", state: "valid", by: "Lucía Ferreyra", cust: "rq", lines: [L("paint", 4), L("pliers", 1), L("tape", 1)] },
    { n: "0147", date: "07/12", until: "14/12", state: "valid", by: "Marcos Paz", name: "Marcelo", phone: "11 5555-0161", lines: [L("screws", 4), L("plugs", 2), L("bit8", 2, { disc: 10 })] },
    { n: "0146", date: "05/12", until: "19/12", state: "valid", by: "Lucía Ferreyra", cust: "oo", note: "Vigencia de 14 días", lines: [L("paint", 10, { price: 47500 }), L("wrench", 6, { price: 9500 })], totalDisc: 3 },
    { n: "0145", date: "03/12", until: "10/12", state: "converted", sale: "Hoy 08:51", by: "Lucía Ferreyra", cust: "cm", lines: [L("screws", 3), L("plugs", 2)] },
    { n: "0144", date: "30/11", until: "06/12", state: "expired", by: "Lucía Ferreyra", cust: "gb", lines: [L("pliers", 1, { price: 19000, now: 21000 }), L("tape", 1, { price: 13000 }), L("bits", 2)] },
    { n: "0143", date: "28/11", until: "05/12", state: "expired", by: "Marcos Paz", lines: [L("lamp", 3, { price: 3000 })] },
    { n: "0142", date: "25/11", until: "02/12", state: "converted", sale: "27/11 10:12", by: "Ana Núñez", cust: "lh", lines: [L("wrench", 8), L("pliers", 2)] },
    { n: "0141", date: "20/11", until: "27/11", state: "expired", by: "Lucía Ferreyra", cust: "ae", lines: [L("hammer", 1, { price: 22000 }), L("holesaw", 2, { price: 9000, desc: "Sierra copa bimetálica 32 mm" }), L("nails", 2.5)] }
  ];
  QUOTES[4].lines[0].now = 21000; QUOTES[4].lines[1].now = 15000; QUOTES[7].lines[0].now = 24000; QUOTES[7].lines[1].gone = true;
  QUOTES.forEach(function (q) {
    q.sum = q.lines.reduce(function (a, l) { return a + amount(l); }, 0);
    q.disc = q.totalDisc ? Math.round(q.sum * q.totalDisc / 100) : 0;
    q.total = Math.ceil((q.sum - q.disc) / D.STEP) * D.STEP; q.rounding = q.total - (q.sum - q.disc);
  });
  var Q_STATE = { valid: ["Vigente", "ok", "checkmark-circle"], expired: ["Vencido", "warn", "clock"], converted: ["Convertido", "info", "receipt"] };

  /* ---------------- Los pedidos de clientes (10 · R18) ---------------- */
  function R(pid, q, arrived, taken, desc) { var p = pid ? P(pid) : null; return { pid: pid, desc: desc || p.desc, unit: p ? p.unit : "un.", q: q, arrived: arrived || 0, taken: taken || 0, price: p ? p.p : null }; }
  var ORDERS = [
    { n: "0092", date: "07/12", by: "Marcos Paz", cust: "lh", name: "Taller Los Hornos", phone: "221 555-0131", promised: "12/12", deposit: 15000, state: "pending", lines: [R("disc", 10), R("grinder", 1)] },
    { n: "0091", date: "02/12", by: "Lucía Ferreyra", cust: "rq", name: "Ramón Quiroga", phone: "11 5555-0142", promised: "09/12", deposit: 20000, state: "arrived", arrivedAt: "Hoy 10:20", lines: [R("paint", 2, 2)] },
    { n: "0090", date: "30/11", by: "Ana Núñez", name: "Marcelo", phone: "11 5555-0161", promised: "05/12", deposit: 0, state: "partial", arrivedAt: "07/12", notified: "07/12 16:02", lines: [R("faucet", 1, 0), R("flex", 2, 2)] },
    { n: "0089", date: "28/11", by: "Lucía Ferreyra", cust: "gb", name: "Graciela Benítez", phone: "11 5555-0177", promised: "04/12", deposit: 5000, state: "pending", lines: [R("hinge", 8)] },
    { n: "0088", date: "25/11", by: "Marcos Paz", cust: "hm", name: "Héctor Molina", phone: "11 5555-0104", promised: "", deposit: 0, state: "pending", lines: [R(null, 1, 0, 0, "Cartucho cerámico para canilla Peirano vieja")] },
    { n: "0085", date: "01/11", by: "Lucía Ferreyra", cust: "el", name: "Electricidad Lanús", phone: "11 5555-0191", promised: "08/11", deposit: 30000, state: "unclaimed", arrivedAt: "04/11", notified: "05/11 09:14", lines: [R("cable", 100, 100)] },
    { n: "0086", date: "18/11", by: "Marcos Paz", cust: "ae", name: "Ana Etchegaray", phone: "11 5555-0123", promised: "", deposit: 0, state: "taken", arrivedAt: "24/11", lines: [R("paint", 1, 1, 1)], sales: ["B 0003-00012205"] },
    { n: "0084", date: "10/11", by: "Ana Núñez", cust: "js", name: "Julián Sosa", phone: "11 5555-0109", promised: "20/11", deposit: 8000, state: "cancelled", cancelled: "21/11 · «Lo consiguió en otro lado»", lines: [R("wrench2", 1)] }
  ];
  var O_STATE = { pending: ["Pendiente", "", "clock"], partial: ["Llegó en parte", "warn", "box"], arrived: ["Llegó", "ok", "box-checkmark"], unclaimed: ["Sin retirar", "bad", "warning"], taken: ["Retirado", "info", "checkmark-circle"], cancelled: ["Cancelado", "", "dismiss-circle"] };
  function dayNum(dm) { if (!dm) return null; var p = dm.split("/"); return (+p[1] === 12 ? 0 : -1) * 31 + +p[0]; }
  ORDERS.forEach(function (o) { var d = dayNum(o.promised); o.late = d != null && d < 8 && (o.state === "pending" || o.state === "partial"); });

  /* ---------------- Lo que no se vendió (10 · R19) ---------------- */
  var REASONS = { stock: "No había", price: "Precio", nowork: "No lo trabajamos", think: "Lo va a pensar", none: "Sin motivo" };
  function T(day, time, who, q, price, why) { return { day: day, when: (day === 0 ? "Hoy" : day === 1 ? "Ayer" : "Hace " + day + " días") + " " + time, who: who, q: q, price: price, why: why }; }
  var NOT_SOLD = [
    { id: "g1", name: "Disco de corte 115 × 1 mm para metal", pid: "disc", unit: "un.", inCat: true, times: [T(0, "11:42", "Marcos Paz", 10, 3000, "stock"), T(0, "09:15", "Lucía Ferreyra", 5, 3000, "stock"), T(2, "17:30", "Marcos Paz", 20, 3000, "stock"), T(3, "10:02", "Ana Núñez", 4, 3000, "stock"), T(6, "12:20", "Lucía Ferreyra", 10, 3000, "price"), T(12, "16:45", "Marcos Paz", 3, 2800, "stock"), T(20, "11:10", "Lucía Ferreyra", 6, 2800, "none")] },
    { id: "g2", name: "Látex exterior blanco 10 L", pid: "paintx", unit: "un.", inCat: true, times: [T(1, "10:40", "Marcos Paz", 1, 98000, "price"), T(4, "18:05", "Lucía Ferreyra", 1, 98000, "price"), T(5, "09:55", "Ana Núñez", 2, 96000, "think"), T(15, "17:12", "Marcos Paz", 1, 92000, "price"), T(26, "11:30", "Lucía Ferreyra", 1, 92000, "price")] },
    { id: "g3", name: "tarugo nylon 12 con tope", pid: null, unit: "un.", inCat: false, times: [T(0, "10:21", "Marcos Paz", 50, null, "nowork"), T(3, "15:40", "Lucía Ferreyra", 100, null, "nowork"), T(9, "12:02", "Ana Núñez", 30, 90, "nowork"), T(18, "10:44", "Marcos Paz", 40, null, "none")] },
    { id: "g4", name: "Cinta métrica 5 m × 19 mm", pid: "tape", unit: "un.", inCat: true, toBuy: true, times: [T(1, "16:20", "Lucía Ferreyra", 1, 15000, "stock"), T(7, "11:05", "Marcos Paz", 2, 15000, "stock"), T(14, "09:35", "Ana Núñez", 1, 14000, "stock")] },
    { id: "g5", name: "Sierra copa bimetálica 25 mm", pid: "holesaw25", unit: "un.", inCat: true, times: [T(2, "17:55", "Marcos Paz", 1, 9000, "stock"), T(8, "10:18", "Lucía Ferreyra", 2, 9000, "stock")] },
    { id: "g6", name: "Llave combinada 13 mm cromo vanadio", pid: "wrench2", unit: "un.", inCat: true, times: [T(0, "08:50", "Lucía Ferreyra", 2, 12000, "stock"), T(27, "13:15", "Ana Núñez", 1, 11000, "price")] },
    { id: "g7", name: "Taladro percutor 13 mm 750 W", pid: "drill", unit: "un.", inCat: true, times: [T(10, "11:40", "Marcos Paz", 1, 101000, "think")] },
    { id: "g9", name: "tarugo de nylon 12 mm", pid: null, unit: "un.", inCat: false, times: [T(1, "17:10", "Lucía Ferreyra", 25, null, "nowork"), T(11, "09:48", "Marcos Paz", 50, 90, "nowork")] },
    { id: "g8", name: "cable taller 3x1,5 por metro", pid: null, unit: "m", inCat: false, times: [T(23, "16:01", "Lucía Ferreyra", 15, 1800, "nowork")] }
  ];

  /* ---------------- Los ítems libres (10 · R2.9) ---------------- */
  var FREE = [
    { id: "i1", desc: "Tarugo nylon 12 con tope", qty: 40, unit: "un.", price: 90, by: "Marcos Paz", when: "Hoy 11:05", inv: "B 0003-00012431" },
    { id: "i2", desc: "Manguera cristal 3/8 por metro", qty: 6, unit: "m", price: 1200, by: "Lucía Ferreyra", when: "Hoy 09:48", inv: "B 0003-00012427" },
    { id: "i7", desc: "Repuesto mochila inodoro (sapito)", qty: 1, unit: "un.", price: 4500, by: "Lucía Ferreyra", when: "Hoy 08:15", inv: "B 0003-00012423" },
    { id: "i3", desc: "codo epoxi 1/2 gris", qty: 2, unit: "un.", price: 2300, by: "Marcos Paz", when: "Ayer 17:20", inv: "B 0003-00012398" },
    { id: "i5", desc: "Afilado de cadena motosierra", qty: 1, unit: "un.", price: 6000, by: "Lucía Ferreyra", when: "05/12 16:40", inv: "B 0003-00012370" },
    { id: "i6", desc: "Burlete autoadhesivo marrón", qty: 5, unit: "m", price: 800, by: "Ana Núñez", when: "04/12 12:02", inv: "B 0003-00012362" },
    { id: "r1", desc: "Disco flap 115 grano 60", qty: 3, unit: "un.", price: 2900, by: "Marcos Paz", when: "02/12 10:30", inv: "B 0003-00012349", done: { pid: "disc2", by: "Lucía Ferreyra", at: "03/12" } },
    { id: "r2", desc: "pila AA alcalina suelta", qty: 4, unit: "un.", price: 900, by: "Lucía Ferreyra", when: "30/11 18:15", inv: "B 0003-00012331", done: { by: "Lucía Ferreyra", at: "01/12" } },
    { id: "r3", desc: "lámpara led 12w fría", qty: 2, unit: "un.", price: 4000, by: "Ana Núñez", when: "28/11 11:44", inv: "B 0003-00012322", done: { pid: "lamp", by: "Lucía Ferreyra", at: "29/11" } }
  ];

  /* ---------------- Los clientes: lo que la ficha suma a data.js (13) ---------------- */
  var EXTRA = {
    rq: { address: "Calle 132 N.º 1450, Los Hornos", email: "", since: "03/2024", zeroAt: "14/09", prior: { date: "01/03/2026", amount: 18000, left: 0, paid: true },
      payments: [{ id: "p3", date: "28/11", amount: 25000, methods: "Efectivo", by: "Lucía Ferreyra", to: "B 0003-00011860 (completa)" }, { id: "p2", date: "07/11", amount: 18000, methods: "Transferencia o QR", by: "Marcos Paz", to: "Deuda anterior (completa)" },
        { id: "p1", date: "20/10", amount: 10000, methods: "Efectivo", by: "Marcos Paz", to: "B 0003-00011702", annulled: "Se cargó dos veces" }],
      top: [["Cinta de teflón 3/4\" × 10 m", 14], ["Flexible mallado 1/2\" × 40 cm", 9], ["Canilla monocomando cocina", 3]] },
    oo: { address: "Ruta 36 km 41, Abasto", email: "compras@obrasdeloeste.example", razon: "Obras del Oeste S. R. L.", since: "06/2023",
      creditMoves: [["02/12", "Devolución de 2 × Látex 4 L (venta A 0003-00000870)", 95000], ["03/12", "Se aplicó a la venta A 0003-00000877", -88000]],
      payments: [{ id: "p9", date: "01/12", amount: 120000, methods: "Transferencia o QR", by: "Lucía Ferreyra", to: "A 0003-00000850 y A 0003-00000861" }],
      top: [["Látex interior blanco mate 4 L", 38], ["Llave combinada 13 mm", 12], ["Rodillo lana 22 cm con mango", 10]] },
    ae: { payments: [{ id: "p5", date: "15/11", amount: 30000, methods: "Efectivo", by: "Ana Núñez", to: "B 0003-00011880" }], top: [["Cerradura de embutir 503", 2], ["Bisagra munición 3\"", 6]] },
    cm: { razon: "Construcciones Medina S. A.", payments: [{ id: "p6", date: "29/11", amount: 7500, methods: "Débito", by: "Lucía Ferreyra", to: "A 0003-00000871 (en parte)" }], top: [["Tornillos autoperforantes 8 × 1\" × 100", 22], ["Disco de corte 115 × 1 mm", 40]] }
  };
  var GONE = [
    { id: "mg", name: "Mario Gómez", phone: "11 5555-0112", doc: "", iva: "Consumidor final", account: true, limit: 20000, gone: "15/10", unpaid: [{ days: 96, date: "03/09", label: "Venta B 0003-00010990", inv: "B 0003-00010990", amount: 6000, left: 6000 }] },
    { id: "rl", name: "Rosa Ledesma", phone: "221 555-0117", doc: "", account: false, gone: "02/08", unpaid: [] }
  ];
  GONE.forEach(function (c) { c.debt = c.unpaid.reduce(function (a, u) { return a + u.left; }, 0); c.credit = 0; c.oldest = c.unpaid.length ? c.unpaid[0].days : 0; c.late = 0; c.lateAmount = 0; });
  var CUSTOMERS = D.CUSTOMERS.concat(GONE);
  CUSTOMERS.forEach(function (c) {
    var x = EXTRA[c.id] || {}; Object.keys(x).forEach(function (k) { c[k] = x[k]; });
    c.payments = c.payments || []; c.top = c.top || []; c.creditMoves = c.creditMoves || (c.credit ? [["30/11", "Devolución en la venta B 0003-00012280", c.credit]] : []);
    c.aging = [0, 0, 0]; c.unpaid.forEach(function (u) { c.aging[u.days <= 30 ? 0 : u.days <= 60 ? 1 : 2] += u.left; });
    c.room = c.account && c.limit ? c.limit - c.debt : null;
  });
  function customer(id) { return CUSTOMERS.filter(function (c) { return c.id === id; })[0] || null; }
  function balance(c) { return c.debt ? { kind: "debt", n: c.debt, label: "Debe " + FB2.money(c.debt) } : c.credit ? { kind: "credit", n: c.credit, label: "A favor " + FB2.money(c.credit) } : { kind: "zero", n: 0, label: "Sin saldo" }; }
  function salesOf(id) { return SALES.concat(OLD_SALES).filter(function (s) { return s.cust === id; }); }

  /* Lo que se repite en las pantallas del bloque */
  function stateTag(map, k, short) { var s = map[k]; return '<span class="tag ' + s[1] + '">' + FB2.icon(s[2]) + s[0] + "</span>"; }
  function saleMarks(s) {
    var M = { annulled: ["bad", "dismiss-circle", "Anulada"], corrected: ["info", "edit", "Corregida"], returned: ["warn", "arrow-undo", "Con devolución"], change: ["warn", "arrow-swap", "Con cambio"], unsent: ["", "cloud-off", "Sin mandar"], refund: ["bad", "money-hand", "Reintegro sin hacer"] };
    var t = s.marks.map(function (m) { var x = M[m]; return '<span class="tag ' + x[0] + '">' + FB2.icon(x[1]) + x[2] + "</span>"; });
    if (s.returned && s.marks.indexOf("returned") < 0) t.unshift('<span class="tag warn">' + FB2.icon("arrow-undo") + "Con devolución</span>");
    return t.join("");
  }
  function invTag(s) {
    return s.invState === "issued" ? '<span class="tag ok">' + FB2.icon("checkmark-circle") + "Emitida</span>" : s.invState === "pending" ? '<span class="tag warn">' + FB2.icon("clock") + "Pendiente</span>" : '<span class="tag bad">' + FB2.icon("error-circle") + "Rechazada</span>";
  }
  function custName(s) { var c = s.cust ? customer(s.cust) : null; return c ? c.name : s.name || "Consumidor final"; }
  /* WhatsApp: en la maqueta, un aviso con el mensaje que se arma (R11.3, R17.11, R18.6, 13 · R9.4) */
  function whatsapp(phone, text, done) {
    if (!FB2.netOk()) { FB2.toast("Sin conexión: se manda cuando vuelva.", { kind: "warn" }); return; }
    var big = FB2.device === "desktop";
    var d = FB2.dialog({ title: "Abrir WhatsApp", icon: "chat", body: (big ? '<p class="muted" style="margin-bottom:10px">Se abre WhatsApp' + (big ? " Web" : "") + " con este mensaje ya escrito, al " + FB2.esc(phone) + ". Lo mandás vos: nada sale solo.</p>" : "") +
      '<div class="re-wa"><div class="re-wa-to">' + FB2.icon("chat") + FB2.esc(phone) + '</div><div class="re-wa-msg">' + text + "</div></div>",
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-ok>' + FB2.icon("send") + "Abrir WhatsApp</button>" });
    d.el.querySelector("[data-ok]").onclick = function () { d.close(); FB2.toast("Se abrió WhatsApp al " + FB2.esc(phone) + ".", {}); if (done) done(); };
  }

  window.DE = {
    SALES: SALES, OLD_SALES: OLD_SALES, TERM: TERM, WARRANTY: WARRANTY, daySummary: daySummary, sale: function (id) { return SALES.concat(OLD_SALES).filter(function (s) { return s.id === id; })[0] || null; },
    QUOTES: QUOTES, Q_STATE: Q_STATE, ORDERS: ORDERS, O_STATE: O_STATE, NOT_SOLD: NOT_SOLD, REASONS: REASONS, FREE: FREE,
    CUSTOMERS: CUSTOMERS, customer: customer, balance: balance, salesOf: salesOf,
    amount: amount, initials: initials, stateTag: stateTag, saleMarks: saleMarks, invTag: invTag, custName: custName, whatsapp: whatsapp, L: L
  };
})();
