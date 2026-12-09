/* e-kit · Bloque E (Vender después de cobrar y Clientes): los datos y las piezas que comparten sus pantallas.
   No cambia el kit común: lo usa. Se carga después de kit.js en cada pantalla del bloque.

     V3.E                      los datos del bloque: las ventas de cada día, los presupuestos, los pedidos de clientes
                               y los clientes con su libreta (pagos, saldo a favor, compras)
     V3.eSend(o)               mandar por WhatsApp o bajar el PDF (10 · R11.10: uno solo para toda la aplicación).
                               El papel entra en el sobre con el número escrito a mano y sale volando.
     V3.openCollect(o)         Cobrar una cuenta (13 · pantalla 4): la registradora en su forma de cuenta, con la
                               libreta del cliente al lado
     V3.newCustomer(o)         dar de alta un cliente (13 · pantalla 3): una tarjeta en blanco del fichero rotativo
     V3.eCopyNote(o)           la copia del catálogo o de los saldos (15 · pantalla 5): un sello con la fecha
     V3.eArt                   los dibujos del bloque (el almanaque, el sobre, la bolsa de encargo, la abrochadora…) */
(function () {
  "use strict";
  var V3 = window.V3, D = window.D2, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, money = V3.money, esc = V3.esc, PH = V3.device === "phone";

  /* Las pantallas del bloque, para que se abran entre sí (el encargado las anota después en ready.js) */
  var R = window.V3_READY = window.V3_READY || [];
  ["today-sales", "send-invoice", "quotes", "customer-orders", "customers", "customer", "to-remember"].forEach(function (id) { if (R.indexOf(id) < 0) R.push(id); });

  var E = V3.E = {};
  var INK = "#2a2119";
  function P(id) { return D.product(id); }
  E.P = P;

  /* ================================================================ Los medios de pago */
  var PAY = D.PAY;
  E.payName = function (id, plan) { return id === "credit" && plan ? "Crédito en " + plan + (plan === 1 ? " cuota" : " cuotas") : PAY[id].name; };
  E.payDot = function (id) { return '<span class="e-dot" style="--pc:var(--pay-' + id.replace("_", "-") + ')"></span>'; };

  /* ================================================================ Las ventas (10 · R12) */
  /* Una venta: sus renglones salen del catálogo con el precio de hoy (o el que se cobró), y la cuenta cierra sola:
     la suma, el descuento del cliente o de la venta, el recargo o descuento de cada medio y el redondeo. */
  function L(pid, qty, o) {
    o = o || {};
    if (!pid) return { pid: null, desc: o.desc, unit: "un.", qty: qty, price: o.price, free: true };
    var p = P(pid);
    return { pid: pid, desc: p.desc, unit: p.unit, qty: qty, price: o.price != null ? o.price : p.p, manual: !!o.manual, disc: o.disc || 0, service: p.kind === "service" };
  }
  function build(s) {
    s.sum = 0; s.lines.forEach(function (l) { l.amount = Math.round(l.price * l.qty); l.discAmt = Math.round(l.amount * (l.disc || 0) / 100); s.sum += l.amount - l.discAmt; });
    var c = s.cust ? E.cust(s.cust) : null;
    s.dPct = (s.dPct || 0) + (c && c.discount ? c.discount : 0);
    s.dAmt = Math.round(s.sum * s.dPct / 100);
    var base = s.sum - s.dAmt, left = base;
    s.pays = s.pays.map(function (x, i) {
      var amt = x[1] == null ? left : x[1]; left -= amt;
      var pct = x[0] === "credit" ? ((PAY.credit.plans.filter(function (pl) { return pl[0] === (x[2] || 1); })[0] || [0, 0])[1]) : PAY[x[0]].pct;
      var adj = Math.round(amt * pct / 100);
      return { id: x[0], base: amt, plan: x[2] || null, pct: pct, adj: adj };
    });
    var adj = s.pays.reduce(function (a, p) { return a + p.adj; }, 0);
    var raw = base + adj;
    var typed = s.lines.some(function (l) { return l.free || l.service || l.manual; });
    s.total = adj > 0 || !typed ? Math.ceil(raw / 1000) * 1000 : raw;
    s.round = s.total - raw;
    // el redondeo se suma al último medio, así lo cobrado con cada uno cierra con el total
    s.pays.forEach(function (p, i) { p.paid = p.base + p.adj + (i === s.pays.length - 1 ? s.round : 0); });
    if (s.annulled) s.marks = (s.marks || []).concat(["Anulada"]);
    // la ganancia (con «Ver la ganancia»): lo vendido sin IVA menos el costo; lo vendido sin costo va aparte
    s.profit = 0; s.noCost = 0;
    var f = s.total / (s.sum || 1);
    s.lines.forEach(function (l) {
      var p = l.pid ? P(l.pid) : null, net = (l.amount - l.discAmt) * f / 1.21;
      if (!p || p.kind === "service" || p.c == null) s.noCost += Math.round((l.amount - l.discAmt) * f); else s.profit += Math.round(net - p.c * l.qty);
    });
    return s;
  }
  E.build = build;

  var DAYNAMES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  var MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  E.dayInfo = function (n) { var d = new Date(2026, 11, 8 - n); return { n: n, date: d, num: d.getDate(), wd: DAYNAMES[d.getDay()], month: MONTHS[d.getMonth()], short: d.getDate() + "/" + (d.getMonth() + 1), label: n === 0 ? "Hoy" : n === 1 ? "Ayer" : DAYNAMES[d.getDay()] + " " + d.getDate() }; };

  var TODAY = [
    { id: "s9", time: "11:42", by: "Marcos Paz", cust: null, lines: [L("screws", 1), L("lamp", 1), L("tapeel", 1), L(null, 1, { desc: "Arandela de goma 1/2\" suelta", price: 500 })], pays: [["cash"]],
      inv: [{ kind: "Factura B", num: "0003-00012431", state: "Emitida" }], unsent: true },
    { id: "s8", time: "11:20", by: "Lucía Ferreyra", cust: "oo", lines: [L("drill", 1), L("grinder", 1), L("disc", 10), L("tapeel", 1)], pays: [["transfer"]],
      inv: [{ kind: "Factura A", num: "0003-00000915", state: "Emitida" }] },
    { id: "s7", time: "10:55", by: "Marcos Paz", cust: "sb", lines: [L("paint", 1), L("roller", 1)], pays: [["account"]],
      inv: [{ kind: "Factura B", num: "0003-00012430", state: "Pendiente", why: "ARCA no contestó: se reintenta sola cada 10 minutos." }] },
    { id: "s6", time: "10:31", by: "Ana Núñez", cust: null, lines: [L("plugs", 1)], pays: [["debit"]],
      inv: [{ kind: "Factura B", num: "0003-00012429", state: "Emitida" }] },
    { id: "s5", time: "10:02", by: "Lucía Ferreyra", cust: "cm", lines: [L("hammer", 1), L("pliers", 1), L("wrench", 1)], pays: [["credit", null, 3]],
      inv: [{ kind: "Factura A", num: "sin número", state: "Rechazada", why: "ARCA la rechazó: el CUIT 30-22222222-7 no figura como responsable inscripto ni monotributista." }] },
    { id: "s4", time: "09:48", by: "Marcos Paz", cust: "js", lines: [L("brush", 2), L("roller", 1), L("thinner", 2), L("tapeel", 2)], pays: [["cash", 30000], ["debit"]],
      inv: [{ kind: "Factura B", num: "0003-00012428", state: "Emitida" }, { kind: "Nota de crédito B", num: "0003-00000312", state: "Emitida" }, { kind: "Factura B", num: "0003-00012433", state: "Emitida" }],
      marks: ["Con cambio"], history: [["10:20", "Marcos Paz", "Cambio: volvió 1 × Rodillo lana 22 cm ($ 11.000) y se llevó 1 × Pincel cerda virgen N.º 20 y 1 × Cinta aisladora ($ 10.000). Quedaron $ 1.000 a favor de Julián Sosa."]] },
    { id: "s3", time: "09:15", by: "Ana Núñez", cust: "dp", lines: [L("lock", 1)], pays: [["cash"]], annulled: { by: "Lucía Ferreyra", at: "09:31", why: "Se llevó la cerradura equivocada y no quiso otra." },
      inv: [{ kind: "Factura B", num: "0003-00012427", state: "Emitida" }, { kind: "Nota de crédito B", num: "0003-00000311", state: "Emitida" }],
      history: [["09:31", "Lucía Ferreyra", "La anuló. Volvieron $ 25.000 en efectivo de la caja y la cerradura al stock. Se emitió la nota de crédito."]] },
    { id: "s2", time: "08:50", by: "Ana Núñez", cust: null, lines: [L("key", 3), L("cut", 1), L(null, 1, { desc: "Varilla roscada 1/4\" cortada", price: 400 })], pays: [["cash"]],
      inv: [{ kind: "Factura B", num: "0003-00012426", state: "Emitida" }] },
    { id: "s1", time: "08:32", by: "Lucía Ferreyra", cust: null, lines: [L("grinder", 1), L("disc", 1), L("cable", 1)], pays: [["cash"]],
      inv: [{ kind: "Factura B", num: "0003-00012425", state: "Emitida" }, { kind: "Factura B", num: "0003-00012425-1", state: "Emitida" }],
      marks: ["Corregida"], history: [["08:40", "Lucía Ferreyra", "La corrigió: agregó 1 m de Cable unipolar 2,5 mm². Antes: $ 83.000; ahora: $ 85.000. Se cobraron $ 2.000 en efectivo."]] }
  ];
  var DAYS = {
    1: [
      { id: "y5", time: "18:40", by: "Marcos Paz", cust: "ae", lines: [L("faucet", 1), L("flex", 2)], pays: [["account"]], inv: [{ kind: "Factura B", num: "0003-00012424", state: "Emitida" }] },
      { id: "y4", time: "17:12", by: "Ana Núñez", cust: "hm", lines: [L("brush", 2), L("paint", 1)], pays: [["debit"]], inv: [{ kind: "Factura B", num: "0003-00012423", state: "Emitida" }, { kind: "Nota de crédito B", num: "0003-00000310", state: "Emitida" }],
        marks: ["Con devolución", "Reintegro sin hacer"], refundPending: { amount: 7000, how: "débito", todo: "Anulá $ 7.000 en el posnet, con la tarjeta del cliente" },
        history: [["17:30", "Ana Núñez", "Devolución: volvió 1 × Pincel cerda virgen N.º 20 ($ 7.000). Reintegro por débito, para hacer en el posnet."]] },
      { id: "y3", time: "12:05", by: "Lucía Ferreyra", cust: "el", lines: [L("cable", 50), L("tapeel", 5)], pays: [["account"]], inv: [{ kind: "Factura A", num: "0003-00000913", state: "Emitida" }] },
      { id: "y2", time: "10:20", by: "Marcos Paz", cust: null, lines: [L("nails", 2), L("hinge", 4)], pays: [["cash"]], inv: [{ kind: "Factura B", num: "0003-00012421", state: "Emitida" }] },
      { id: "y1", time: "08:45", by: "Marcos Paz", cust: null, lines: [L("bit8", 2), L("bits", 1)], pays: [["transfer"]], inv: [{ kind: "Factura B", num: "0003-00012420", state: "Emitida" }] }
    ],
    3: [
      { id: "f2", time: "16:30", by: "Ana Núñez", cust: "lh", lines: [L("wrench", 2), L("hammer", 1)], pays: [["cash"]], offline: true,
        inv: [{ kind: "Factura B", num: "sin número", state: "Pendiente", old: true, why: "Se vendió sin conexión y ARCA ya no acepta su fecha (4/12)." }] },
      { id: "f1", time: "11:10", by: "Lucía Ferreyra", cust: null, lines: [L("mix", 4), L("nails", 1)], pays: [["cash"]], inv: [{ kind: "Factura B", num: "0003-00012390", state: "Emitida" }] }
    ]
  };
  /* Las que aparecen al buscar: siguen dentro de la garantía de lo fallado (R12.6); algunas pasaron el plazo de cambios */
  var OLDER = [
    { id: "o2", day: 28, time: "16:05", by: "Marcos Paz", cust: "rq", lines: [L("drill", 1), L("bit8", 2)], pays: [["cash"]], inv: [{ kind: "Factura B", num: "0003-00011020", state: "Emitida" }] },
    { id: "o1", day: 9, time: "10:40", by: "Ana Núñez", cust: "js", lines: [L("lamp", 6), L("tapeel", 2)], pays: [["debit"]], inv: [{ kind: "Factura B", num: "0003-00012210", state: "Emitida" }] }
  ];
  var built = {};
  E.day = function (n) {
    if (built[n]) return built[n];
    var src = n === 0 ? TODAY : DAYS[n] || [];
    built[n] = src.map(function (s) { var x = JSON.parse(JSON.stringify(s)); x.day = n; return build(x); });
    return built[n];
  };
  E.sale = function (id) { var all = []; [0, 1, 3].forEach(function (n) { all = all.concat(E.day(n)); }); all = all.concat(E.older()); return all.filter(function (s) { return s.id === id; })[0]; };
  var olderB = null;
  E.older = function () { if (!olderB) olderB = OLDER.map(function (s) { var x = JSON.parse(JSON.stringify(s)); return build(x); }); return olderB; };
  E.PLAZO = 15; E.GARANTIA = 180;
  E.ageText = function (s) { var d = s.day || 0; return d === 0 ? "de hoy" : d === 1 ? "de ayer" : "de hace " + d + " días"; };
  E.outOfTerm = function (s) { return (s.day || 0) > E.PLAZO; };
  /* Los totales de un día (R12.2): lo anulado no cuenta; lo devuelto, lo anulado y los cobros de cuenta corriente, aparte */
  E.totals = function (n) {
    var list = E.day(n), ok = list.filter(function (s) { return !s.annulled; });
    var t = { total: 0, count: ok.length, by: {}, annulled: 0, profit: 0, noCost: 0 };
    ok.forEach(function (s) { t.total += s.total; t.profit += s.profit; t.noCost += s.noCost; s.pays.forEach(function (p) { var k = p.id === "credit" ? "credit" + (p.plan || 1) : p.id; t.by[k] = (t.by[k] || 0) + p.paid; }); });
    list.filter(function (s) { return s.annulled; }).forEach(function (s) { t.annulled += s.total; });
    t.avg = t.count ? Math.round(t.total / t.count) : 0;
    t.returned = n === 0 ? 7000 : n === 1 ? 7000 : 0;
    t.collected = n === 0 ? 18000 : n === 1 ? 40000 : 0;
    return t;
  };

  /* ================================================================ Los clientes (13), con su libreta */
  var EXTRA = {
    rq: { pays: [{ id: "p3", date: "2026-11-02", amount: 20000, means: "Transferencia o QR", by: "Lucía Ferreyra", to: "B 0003-00011860", voided: "Se cargó dos veces" },
                 { id: "p2", date: "2026-10-14", amount: 60000, means: "Efectivo", by: "Lucía Ferreyra", to: "B 0003-00011700 y B 0003-00011744" },
                 { id: "p1", date: "2026-09-20", amount: 35000, means: "Efectivo 20.000 · Débito 15.000", by: "Marcos Paz", to: "B 0003-00011510" }],
          zero: "2026-10-14", top: ["screws", "plugs", "teflon", "flex"], quotes: ["0410"], orders: [] },
    oo: { credit: 7000, creditMoves: [["2026-11-30", "Pago de más: pagó $ 307.000 de una deuda de $ 300.000", 7000]], top: ["drill", "disc", "cable"], quotes: ["0412", "0405"], pays: [{ id: "p9", date: "2026-11-30", amount: 307000, means: "Transferencia o QR", by: "Lucía Ferreyra", to: "A 0003-00000880 y 3 más", usedCredit: true }] },
    gb: { orders: ["031"] },
    ae: { old: [{ date: "2026-09-01", amount: 18000, note: "Del cuaderno: herramientas de agosto" }, { date: "2026-08-15", amount: 9000, voided: "Ya la había pagado: estaba tachada en el cuaderno" }] },
    dp: { credit: 3500, creditMoves: [["2026-12-08", "Anulación de la venta de las 09:15 (solo lo que pagó con saldo)", 0], ["2026-11-20", "Cambio sin la venta: devolvió 1 × Bisagra munición 3\"", 3500]], orders: ["029"] },
    sb: { orders: ["038"] },
    lh: { orders: ["036"], quotes: ["0406"] }
  };
  var GONE = [
    { id: "lt", name: "Ferretería La Tuerca", phone: "221 555-0177", doc: "CUIT 30-77777777-1", account: false, unpaid: [], credit: 2000, inactive: "2026-10-03" },
    { id: "rl", name: "Ricardo Luna", phone: "11 5555-0129", doc: "", account: false, unpaid: [], inactive: "2026-06-18" }
  ];
  var CUST = D.CUSTOMERS.map(function (c) { var x = {}; for (var k in c) x[k] = c[k]; var ex = EXTRA[c.id] || {}; for (var j in ex) x[j] = ex[j]; return x; }).concat(GONE.map(function (c) { c.debt = 0; c.late = 0; c.oldest = 0; c.lateAmount = 0; return c; }));
  /* La venta en cuenta corriente de hoy de Sergio Bravo (10:55) */
  CUST.forEach(function (c) {
    c.pays = c.pays || []; c.creditMoves = c.creditMoves || []; c.old = c.old || []; c.top = c.top || []; c.quotes = c.quotes || []; c.orders = c.orders || [];
    if (c.id === "sb") { c.unpaid = [{ days: 0, date: "08/12", label: "Venta B 0003-00012430", inv: "B 0003-00012430", amount: 61000, left: 61000 }]; c.debt = 61000; }
    var oldLeft = c.old.filter(function (o) { return !o.voided; }).reduce(function (a, o) { return a + o.amount; }, 0);
    if (oldLeft) { c.debt += oldLeft; c.oldest = Math.max(c.oldest, 98); c.late = c.oldest > D.LATE_DAYS ? c.oldest : 0; c.lateAmount += oldLeft; }
    c.balance = c.debt ? -c.debt : c.credit || 0;
  });
  E.CUSTOMERS = CUST.sort(function (a, b) { return a.name.localeCompare(b.name, "es"); });
  E.cust = function (id) { return CUST.filter(function (c) { return c.id === id; })[0] || null; };
  E.custName = function (id) { var c = E.cust(id); return c ? c.name : "Consumidor final"; };
  E.balanceText = function (c, short) {
    if (c.debt) return { t: (short ? "Debe " : "Debe ") + money(c.debt), tone: "debt" };
    if (c.credit) return { t: "A favor " + money(c.credit), tone: "credit" };
    return { t: "Al día", tone: "zero" };
  };
  E.ago = function (days) { return days === 0 ? "hoy" : days === 1 ? "ayer" : "hace " + days + " días"; };
  E.dmy = function (s) { var p = s.split("-"); return +p[2] + "/" + +p[1] + "/" + p[0]; };

  /* ================================================================ Los presupuestos (10 · R17) */
  function Q(num, date, until, cust, by, lines, state, extra) { var q = { num: num, date: date, until: until, cust: cust, by: by, lines: lines, state: state }; for (var k in extra || {}) q[k] = extra[k]; return build({ lines: q.lines, pays: [["cash"]], cust: typeof cust === "string" ? cust : null, dPct: q.dPct || 0 }) && fill(q); }
  function fill(q) { var s = build({ lines: q.lines, pays: [["cash"]], cust: typeof q.cust === "string" ? q.cust : null, dPct: q.dPct || 0 }); q.sum = s.sum; q.dAmt = s.dAmt; q.dPctAll = s.dPct; q.total = s.total; return q; }
  E.QUOTES = [
    Q("0412", "8/12", "15/12", "oo", "Lucía Ferreyra", [L("cable", 100), L("tapeel", 10), L("lamp", 20)], "vigente"),
    Q("0411", "6/12", "13/12", { name: "Néstor, el de la obra de calle 9", phone: "11 5555-0170" }, "Marcos Paz", [L("paint", 3), L("roller", 2), L("brush", 2)], "vigente", { dPct: 5 }),
    Q("0410", "3/12", "10/12", "rq", "Marcos Paz", [L("kit", 1), L("cut", 2), L("flex", 1)], "vigente"),
    Q("0409", "28/11", "5/12", "cm", "Lucía Ferreyra", [L("screws", 10, { price: 10000 }), L("plugs", 10, { price: 7000 }), L("bit8", 4)], "vencido", { today: { screws: 11000, plugs: 8000 } }),
    Q("0408", "25/11", "2/12", "js", "Ana Núñez", [L("faucet", 1), L("flex", 2)], "convertido", { sale: "B 0003-00012370 · 27/11" }),
    Q("0407", "20/11", "27/11", { name: "Marta (vecina de la esquina)", phone: "" }, "Marcos Paz", [L("lock", 1, { price: 23000 }), L("hinge", 3, { price: 4000 })], "vencido", { today: { lock: 25000, hinge: 5000 } }),
    Q("0406", "14/11", "21/11", "lh", "Lucía Ferreyra", [L("grinder", 1, { price: 74000 }), L("disc", 20, { price: 3000 })], "convertido", { sale: "B 0003-00012144 · 18/11" }),
    Q("0405", "10/11", "17/11", "oo", "Lucía Ferreyra", [L("mix", 40, { price: 4000 })], "vencido", { today: { mix: 5000 } })
  ];
  E.quoteCust = function (q) { return typeof q.cust === "string" ? { name: E.custName(q.cust), phone: (E.cust(q.cust) || {}).phone || "", saved: true } : { name: q.cust.name, phone: q.cust.phone, saved: false }; };

  /* ================================================================ Los pedidos de clientes (10 · R18), del más viejo al más nuevo */
  function OL(pid, qty, got, out, desc) { var p = pid ? P(pid) : null; return { pid: pid, desc: p ? p.desc : desc, unit: p ? p.unit : "un.", qty: qty, got: got || 0, out: out || 0, price: p ? p.p : null }; }
  E.ORDERS = [
    { num: "029", name: "Diego Paredes", phone: "11 5555-0166", cust: "dp", taken: "3/11", by: "Ana Núñez", promised: "10/11", dep: 5000, state: "Sin retirar", lines: [OL("lock", 1, 1)], notified: "6/11", freed: true },
    { num: "030", name: "Héctor Molina", phone: "11 5555-0104", cust: "hm", taken: "5/11", by: "Marcos Paz", promised: "12/11", dep: 0, state: "Retirado", lines: [OL("hammer", 1, 1, 1)] },
    { num: "031", name: "Graciela Benítez", phone: "11 5555-0177", cust: "gb", taken: "20/11", by: "Marcos Paz", promised: "27/11", dep: 20000, state: "Llegó", lines: [OL("paint", 2, 2), OL("roller", 1, 1)], notified: "5/12" },
    { num: "033", name: "Pedro Ríos", phone: "11 5555-0148", taken: "24/11", by: "Ana Núñez", promised: "1/12", dep: 8000, state: "Cancelado", lines: [OL("pliers", 1)], cancel: "Lo consiguió en otro lado. La seña quedó a favor." },
    { num: "034", name: "Hugo Ferreyra", phone: "11 5555-0161", taken: "26/11", by: "Marcos Paz", promised: "3/12", dep: 0, state: "Pendiente", lines: [OL("paintx", 1)], late: true },
    { num: "036", name: "Taller Los Hornos", phone: "221 555-0131", cust: "lh", taken: "1/12", by: "Lucía Ferreyra", promised: "8/12", dep: 10000, state: "Llegó en parte", lines: [OL("faucet", 2, 1), OL("flex", 4, 0)] },
    { num: "037", name: "Carla, la de la esquina", phone: "221 555-0112", taken: "2/12", by: "Marcos Paz", promised: null, dep: 0, state: "Pendiente", lines: [OL(null, 2, 0, 0, "Bisagra de piano 1 m bronce")] },
    { num: "038", name: "Sergio Bravo", phone: "11 5555-0138", cust: "sb", taken: "4/12", by: "Lucía Ferreyra", promised: "11/12", dep: 30000, state: "Pendiente", lines: [OL("grinder", 1)] }
  ];

  /* ================================================================ Los dibujos del bloque */
  function svg(vb, body, cls) { return '<svg class="' + (cls || "") + '" viewBox="' + vb + '" aria-hidden="true">' + body + "</svg>"; }
  V3.eArt = {
    /* El sobre, con su ventanita */
    envelope: function () { return svg("0 0 120 80", '<rect x="4" y="8" width="112" height="68" rx="4" fill="#fbf3e2" stroke="' + INK + '" stroke-width="2"/><path d="M4 12l56 38 56-38" fill="none" stroke="' + INK + '" stroke-width="2"/><path d="M4 74l40-30M116 74 76 44" stroke="#cbbfa8" stroke-width="2"/><rect x="86" y="14" width="22" height="16" rx="1" fill="#e7a235" stroke="' + INK + '" stroke-width="1.2"/><circle cx="97" cy="22" r="4" fill="none" stroke="#fff" stroke-width="1.5"/>', "e-env-art"); },
    /* El globito de la charla del teléfono (mandar por WhatsApp, sin la marca) */
    chat: function () { return svg("0 0 48 48", '<path d="M24 4C13 4 5 12 5 22c0 4 1 7 3 10L5 43l11-3c3 1.6 5.4 2 8 2 11 0 19-8 19-18S35 4 24 4z" fill="#3f9a4f" stroke="' + INK + '" stroke-width="2"/><path d="M17 15c-1 0-2 1-2 3 0 5 6 12 13 13 2 0 3-1 3-2v-2l-4-2-2 2c-2-1-4-3-5-5l2-2-2-4z" fill="#fff"/>', "e-chat-art"); },
    /* El almanaque de taco: se arranca una hoja por día */
    calendar: function (num, wd, month, small) {
      return '<span class="e-cal' + (small ? " sm" : "") + '"><span class="e-cal-rings"><i></i><i></i></span><span class="e-cal-m">' + esc(month) + '</span><b class="e-cal-n">' + num + '</b><span class="e-cal-w">' + esc(wd) + "</span></span>";
    },
    /* La bolsa de papel madera del encargo: vacía y doblada (falta), a medio llenar (llegó en parte), llena y cerrada (llegó) */
    bag: function (state) {
      var fill = state === "Llegó" ? 1 : state === "Llegó en parte" ? 0.5 : state === "Sin retirar" ? 1 : 0;
      var top = fill ? '<path d="M14 20 L60 20 L56 12 L18 12 Z" fill="#c89c66" stroke="' + INK + '" stroke-width="1.5"/>' : "";
      var goods = fill >= 1 ? '<rect x="22" y="2" width="10" height="16" fill="#1d4f91" stroke="' + INK + '"/><rect x="34" y="6" width="14" height="12" fill="#c23b22" stroke="' + INK + '"/><circle cx="52" cy="13" r="5" fill="#3f9a4f" stroke="' + INK + '"/>' : fill ? '<rect x="28" y="10" width="14" height="10" fill="#c23b22" stroke="' + INK + '"/>' : "";
      var body = fill ? '<path d="M10 20h54l-4 66H14z" fill="#d4ad7b" stroke="' + INK + '" stroke-width="2"/>' : '<path d="M12 40h50l-3 46H15z" fill="#d4ad7b" stroke="' + INK + '" stroke-width="2"/><path d="M12 40l6-8h38l6 8" fill="#c89c66" stroke="' + INK + '" stroke-width="1.5"/>';
      var dust = state === "Sin retirar" ? '<path d="M4 10c8 2 10 8 8 14M70 8c-6 4-6 10-2 14" stroke="#8e7c69" stroke-width="1" fill="none"/><path d="M10 26l6 4M64 24l-6 6" stroke="#8e7c69" stroke-width=".8"/>' : "";
      return svg("0 0 74 90", goods + body + top + dust + '<path d="M20 50h34M20 58h26" stroke="rgba(60,35,10,.25)" stroke-width="1.5"/>', "e-bag-art");
    },
    /* La abrochadora (unir dos clientes) */
    stapler: function () { return svg("0 0 120 50", '<rect x="6" y="34" width="108" height="12" rx="5" fill="#5f6b73" stroke="' + INK + '" stroke-width="2"/><path d="M14 34 L100 20 Q112 18 112 28 L112 34 Z" fill="#c23b22" stroke="' + INK + '" stroke-width="2"/><circle cx="22" cy="36" r="4" fill="#a9b0b6" stroke="' + INK + '"/>', "e-stapler-art"); },
    /* La papelera, para lo que se borra */
    paper: function () { return svg("0 0 60 76", '<path d="M6 4h36l12 12v56H6z" fill="#fffbf2" stroke="' + INK + '" stroke-width="2"/><path d="M42 4v12h12" fill="#efe2c6" stroke="' + INK + '" stroke-width="2"/><path d="M14 28h32M14 36h32M14 44h24M14 56h20" stroke="#8e7c69" stroke-width="2"/>', "e-paper-art"); }
  };

  /* ================================================================ La copia (15 · pantalla 5) */
  /* Un sello con la fecha, como el de una fotocopia: de cuándo es lo que se ve. Vieja, se pone ámbar y ofrece ponerla al día. */
  V3.eCopyNote = function (o) {
    o = o || {};
    var old = V3.S["case"] === "oldcopy" || o.old;
    var el = h('<div class="e-copy' + (old ? " old" : "") + '">' + '<span class="e-copy-stamp">COPIA<b>' + (old ? "5/12 · 8:02" : "hoy · 8:05") + "</b></span>" +
      "<span>" + (o.what || "Buscás en la copia del catálogo que tiene este dispositivo.") + (old ? " <b>Es de hace 3 días:</b> puede haber precios viejos." : "") + "</span>" +
      (old ? '<button class="btn sm" data-copy-up>' + icon("download") + "Ponerla al día con datos · 4,2 MB</button>" : "") + "</div>");
    var b = $("[data-copy-up]", el); if (b) b.onclick = function () { V3.busy(b, 1600, "Bajando la copia del catálogo…").then(function () { el.classList.remove("old"); $(".e-copy-stamp b", el).textContent = "hoy · 11:59"; b.remove(); V3.note("La copia quedó al día."); }); };
    return el;
  };

  /* ================================================================ Mandar por WhatsApp o bajar el PDF (10 · R11) */
  /* o: { title, docs: [{ kind, num, state, why, lines? }], pick, phone, who, message, pdf, needsNet, note, onSent } */
  V3.eSend = function (o) {
    var docs = o.docs || [], pick = o.pick != null ? o.pick : docs.length - 1;
    var off = !V3.online();
    var body = h('<div class="e-send">' +
      '<div class="e-papers' + (docs.length > 1 ? " many" : "") + '"></div>' +
      '<div class="e-envcol"><div class="e-env">' + V3.eArt.envelope() + '<label class="e-addr"><span class="hand">Para</span><input inputmode="tel" data-phone value="' + esc(o.phone || "") + '" placeholder="' + (PH ? "Teléfono" : "Tipeá el teléfono (no se guarda)") + '" data-autofocus></label>' +
      '<small class="e-who">' + esc(o.who || "") + "</small></div>" +
      '<div class="e-bubble">' + V3.eArt.chat() + "<p>" + esc(o.message || "") + "</p></div>" +
      (PH ? "" : '<p class="muted small">' + (o.note || "Se abre WhatsApp con el número y el mensaje ya escritos. Ahí tocás «Enviar».") + "</p>") + "</div></div>");
    var cur = pick;
    function drawPapers() {
      var box = $(".e-papers", body);
      box.innerHTML = docs.map(function (d, i) {
        var ready = d.state === "Emitida" || d.state === "Lista";
        return '<button class="e-doc' + (i === cur ? " on" : "") + (ready ? "" : " notyet") + '" data-doc="' + i + '" style="--i:' + (i - cur) + '">' +
          '<span class="e-doc-h"><b>' + esc(d.kind) + "</b><small>" + esc(d.num || "") + "</small></span>" +
          '<span class="e-doc-l"></span><span class="e-doc-l"></span><span class="e-doc-l s"></span><span class="e-doc-l"></span>' +
          (d.total ? '<span class="e-doc-t">' + esc(d.total) + "</span>" : "") +
          (d.stamp ? '<span class="e-doc-stamp">' + esc(d.stamp) + "</span>" : "") +
          (ready ? "" : '<span class="e-doc-wm">TODAVÍA NO ESTÁ EMITIDA</span>') + "</button>";
      }).join("") + (docs.length > 1 ? '<p class="e-papers-hint">' + (PH ? "Tocá el papel que mandás" : "Hay " + docs.length + " comprobantes: tocá el que mandás. Va propuesto el último.") + "</p>" : "");
      $$("[data-doc]", box).forEach(function (b) { b.onclick = function () { cur = +b.getAttribute("data-doc"); drawPapers(); state(); }; });
    }
    var foot = h('<div class="e-send-foot"><button class="btn" data-pdf data-key="B"' + (o.noPdf ? " hidden" : "") + (o.needsNet === false ? "" : " data-needs-net") + ">" + icon("download") + (PH ? "Bajar PDF" : "Bajar el PDF") + '</button><span class="flex"></span><button class="btn main lg" data-wa data-key="W" data-needs-net>' + icon("chat") + "Mandar por WhatsApp</button></div>");
    var s = V3.sheet({ title: o.title || "Mandar la factura", width: 760, cls: "e-send-sheet", body: body, foot: foot });
    drawPapers();
    var inp = $("[data-phone]", s.el);
    function state() {
      var d = docs[cur] || {}, ready = d.state === "Emitida" || d.state === "Lista";
      $("[data-wa]", s.el).classList.toggle("is-off", !ready); $("[data-pdf]", s.el).classList.toggle("is-off", !ready);
      var w = $(".e-notyet", s.el); if (w) w.remove();
      if (!ready) $(".e-envcol", s.el).insertAdjacentHTML("afterbegin", '<div class="alert amber e-notyet">' + icon("hourglass") + "<span><b>Todavía no está emitida" + (d.state === "Rechazada" ? ": ARCA la rechazó" : "") + ".</b> " + (PH ? "Se habilita sola al emitirse." : "No hay PDF para mandar. Mientras mirás esta venta, se habilita sola cuando ARCA la emita.") + "</span></div>");
    }
    state();
    if (V3.S["case"] === "badphone") { inp.value = "15 55"; setTimeout(check, 50); }
    function check() {
      var v = inp.value.replace(/\D/g, ""), ok = v.length >= 10 && v.length <= 13;
      var e = $(".err-note", s.el); if (e) e.remove();
      if (!ok) $(".e-addr", s.el).insertAdjacentHTML("afterend", '<p class="err-note">' + icon("warning") + (v.length ? "«" + esc(inp.value) + "» no parece un teléfono: van 10 números, con la característica." : "Falta el teléfono.") + "</p>");
      return ok;
    }
    inp.addEventListener("change", check);
    $("[data-pdf]", s.el).onclick = function () { var b = this; V3.busy(b, 700, "Armando el PDF…").then(function () { V3.note("Se bajó «" + (o.pdf || "Factura.pdf") + "»."); }); };
    $("[data-wa]", s.el).onclick = function () {
      if (!check()) { inp.focus(); return; }
      var paper = $(".e-doc.on", s.el), env = $(".e-env", s.el);
      if (paper) { paper.style.transition = "transform .35s cubic-bezier(.5,0,.7,.4), opacity .35s"; paper.style.transform = PH ? "translateY(120px) scale(.3)" : "translate(260px, 40px) scale(.3) rotate(8deg)"; paper.style.opacity = "0"; }
      setTimeout(function () { env.style.transition = "transform .5s cubic-bezier(.5,0,.7,.4), opacity .5s"; env.style.transform = "translate(320px, -260px) rotate(-22deg) scale(.5)"; env.style.opacity = "0"; }, 330);
      setTimeout(function () { s.close("sent"); V3.done(PH ? "Se abrió WhatsApp: tocá «Enviar»." : "Se abrió WhatsApp con el mensaje para " + esc(inp.value) + ": tocá «Enviar» ahí.", null); if (o.onSent) o.onSent(inp.value); }, 860);
    };
    return s;
  };

  /* ================================================================ Cobrar una cuenta (13 · pantalla 4) */
  /* La misma registradora que Cobrar una venta: el visor verde, los medios como objetos y la bandeja; a la izquierda,
     la libreta del cliente con sus ventas impagas (de la más vieja a la más nueva), que se tildan si paga algunas. */
  V3.openCollect = function (o) {
    var c = o.client, ORDER = ["cash", "debit", "credit", "transfer"];
    var items = c.unpaid.slice().map(function (u, i) { return { i: i, label: u.inv ? u.inv : u.label, date: u.date, days: u.days, left: u.left }; });
    c.old.filter(function (x) { return !x.voided; }).forEach(function (x) { items.unshift({ i: "old", label: "Deuda anterior", date: E.dmy(x.date).slice(0, -5), days: 98, left: x.amount }); });
    var st = { amount: c.debt, picked: [], means: [{ id: "cash", amount: c.debt }], paysWith: null, typed: false };
    var body = h('<div class="charge e-collect">' +
      '<div class="vfd"><div class="vfd-l"><span>' + esc(c.name.toUpperCase()) + ' PAGA</span><b class="num" id="ec-total"></b><small id="ec-calc"></small></div><div class="vfd-r" id="ec-r"></div></div>' +
      '<div class="e-col-grid"><div class="e-ledger"><h3 class="hand">La libreta</h3><div class="e-led-paper"><div class="e-led-head"><span>Debe</span><b class="num">' + money(c.debt) + "</b></div>" +
        items.map(function (it, k) { return '<label class="e-led-row"><input type="checkbox" data-it="' + k + '"><span class="e-tick"></span><span class="e-led-d"><b>' + esc(it.label) + "</b><small>" + esc(it.date) + " · " + E.ago(it.days) + (it.days > D.LATE_DAYS ? ' <span class="mark">Atrasada</span>' : "") + '</small></span><span class="num">' + money(it.left) + "</span></label>"; }).join("") +
        '<p class="muted small">' + (PH ? "Tildá las que paga, o se cancela lo más viejo." : "Si no tildás ninguna, el pago cancela lo más viejo primero.") + "</p></div>" +
        '<label class="field sm e-amt" data-key="I"><span class="muted">Paga $</span><input inputmode="numeric" data-amount></label></div>' +
      '<div class="pay-objs"><h3 class="hand">¿Con qué paga?</h3><div class="objs">' + ORDER.map(function (id) {
        return '<button class="pay-obj" data-pay="' + id + '" data-key="' + PAY[id].key + '" style="--pc:var(--pay-' + id + ')">' + V3.art.pay(id) + "<b>" + PAY[id].name + "</b></button>";
      }).join("") + '</div><p class="muted small e-norec">Sin recargos ni descuentos: el pago baja la deuda por lo que paga.</p></div>' +
      '<div class="tray-col"><h3 class="hand">La bandeja</h3><div class="pay-tray" id="ec-tray"></div></div></div>' +
      (V3.online() ? "" : '<div class="alert amber">' + icon("cloud") + "<span>Sin conexión: se cobra igual y queda «Sin mandar». El recibo sale cuando llegue.</span></div>") +
      '<div class="register-drawer"><div class="rd-slots"><span></span><span></span><span></span><span></span></div></div></div>');
    var foot = h('<div class="charge-foot"><button class="btn" data-back>' + icon("back") + (o.backLabel || "Volver") + '</button><span class="flex"></span><button class="btn main lg" data-pay-now>' + icon("check") + '<span id="ec-label">Cobrar</span></button></div>');
    var s = V3.sheet({ title: "Cobrar la cuenta", width: 1060, cls: "charge-sheet e-collect-sheet", body: body, foot: foot });
    var amtIn = $("[data-amount]", s.el);
    function calc() {
      var loaded = st.means.reduce(function (a, m) { return a + m.amount; }, 0), cash = st.means.filter(function (m) { return m.id === "cash"; })[0];
      return { loaded: loaded, missing: st.amount - loaded, extra: Math.max(0, st.amount - c.debt), change: cash && st.paysWith ? st.paysWith - cash.amount : null };
    }
    function draw(fresh) {
      var k = calc();
      if (!st.typed) amtIn.value = V3.num(st.amount);
      $("#ec-total", s.el).textContent = money(st.amount);
      $("#ec-calc", s.el).textContent = st.picked.length ? st.picked.length + (st.picked.length === 1 ? " venta tildada" : " ventas tildadas") : st.amount === c.debt ? "Toda la deuda" : st.amount < c.debt ? "Una parte: cancela lo más viejo" : "Más que la deuda";
      $("#ec-r", s.el).innerHTML = k.missing > 0 ? '<span class="red">FALTAN</span><b class="num red">' + money(k.missing) + "</b>" : k.missing < 0 ? '<span class="red">SOBRAN</span><b class="num red">' + money(-k.missing) + "</b>" :
        k.extra ? "<span>QUEDA A FAVOR</span><b class=\"num\">" + money(k.extra) + "</b>" : k.change != null ? "<span>VUELTO</span><b class=\"num\">" + money(Math.max(0, k.change)) + "</b>" : "<span>QUEDA DEBIENDO</span><b class=\"num\">" + money(c.debt - st.amount) + "</b>";
      $$(".pay-obj", s.el).forEach(function (b) { b.classList.toggle("in-tray", st.means.some(function (m) { return m.id === b.getAttribute("data-pay"); })); });
      $("#ec-tray", s.el).innerHTML = st.means.map(function (m) {
        return '<div class="tray-item' + (m.id === fresh ? " anim-drop" : "") + '" style="--pc:var(--pay-' + m.id + ')"><div class="ti-h"><b>' + PAY[m.id].name + '</b><label class="field sm amt"><span class="muted">$</span><input inputmode="numeric" data-amt="' + m.id + '" value="' + V3.num(m.amount) + '"></label>' +
          (st.means.length > 1 ? '<button class="btn icon sm round" data-rm="' + m.id + '" title="Quitar">' + icon("x") + "</button>" : "") + "</div>" +
          (m.id === "cash" ? '<div class="payswith"><span class="muted small">Paga con</span><div class="bills">' + [10000, 20000].map(function (b) { return '<button class="bill" data-bill="' + b + '">' + money(b) + "</button>"; }).join("") + '</div><label class="field sm" data-key="P"><span class="muted">$</span><input inputmode="numeric" data-payswith placeholder="con cuánto paga" value="' + (st.paysWith ? V3.num(st.paysWith) : "") + '"></label></div>' : "") + "</div>";
      }).join("");
      $$("[data-amt]", s.el).forEach(function (i) { i.onchange = function () { st.means.filter(function (m) { return m.id === i.getAttribute("data-amt"); })[0].amount = parseInt(i.value.replace(/\D/g, ""), 10) || 0; draw(); }; });
      $$("[data-rm]", s.el).forEach(function (b) { b.onclick = function () { st.means = st.means.filter(function (m) { return m.id !== b.getAttribute("data-rm"); }); draw(); }; });
      $$("[data-bill]", s.el).forEach(function (b) { b.onclick = function () { st.paysWith = (st.paysWith || 0) + (+b.getAttribute("data-bill")); draw(); }; });
      var pw = $("[data-payswith]", s.el); if (pw) pw.onchange = function () { st.paysWith = parseInt(pw.value.replace(/\D/g, ""), 10) || null; draw(); };
      var ok = k.missing === 0 && st.amount > 0 && (k.change == null || k.change >= 0);
      $("[data-pay-now]", s.el).classList.toggle("is-off", !ok);
      $("#ec-label", s.el).textContent = "Cobrar " + money(st.amount);
    }
    function setAmount(v) { st.amount = v; if (st.means.length === 1) st.means[0].amount = v; draw(); }
    amtIn.addEventListener("change", function () { st.typed = false; st.picked = []; $$("[data-it]", s.el).forEach(function (x) { x.checked = false; }); setAmount(parseInt(amtIn.value.replace(/\D/g, ""), 10) || 0); });
    amtIn.addEventListener("input", function () { st.typed = true; });
    $$("[data-it]", s.el).forEach(function (x) { x.onchange = function () { st.typed = false; st.picked = $$("[data-it]", s.el).filter(function (y) { return y.checked; }).map(function (y) { return +y.getAttribute("data-it"); }); setAmount(st.picked.length ? st.picked.reduce(function (a, k) { return a + items[k].left; }, 0) : c.debt); }; });
    s.el.addEventListener("click", function (e) {
      var ob = e.target.closest("[data-pay]"); if (!ob) return;
      var id = ob.getAttribute("data-pay"), k = calc();
      if (st.means.some(function (m) { return m.id === id; })) return;
      if (st.means.length === 1 && st.means[0].id === "cash" && !st.paysWith) st.means = [{ id: id, amount: st.amount }];
      else st.means.push({ id: id, amount: Math.max(0, k.missing) });
      ob.classList.remove("anim-pop"); void ob.offsetWidth; ob.classList.add("anim-pop"); draw(id);
    });
    $("[data-back]", s.el).onclick = function () { s.close("back"); };
    $("[data-pay-now]", s.el).onclick = pay;
    s.el.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.target.matches("[data-amount], [data-payswith], [data-amt]")) { e.preventDefault(); pay(); } });
    function pay() {
      var k = calc(); if (k.missing !== 0 || st.amount <= 0) { V3.note(k.missing > 0 ? "Faltan " + money(k.missing) + ": cargalo en otro medio." : "Lo cargado no coincide con lo que paga."); return; }
      s.el.classList.add("paying");
      $$(".tray-item", s.el).forEach(function (t, i) { t.style.animation = "into-drawer .45s " + (i * 80) + "ms ease-in forwards"; });
      setTimeout(function () { s.el.classList.add("paid"); }, 520);
      setTimeout(function () {
        s.close("paid");
        var amount = st.amount;
        V3.done((V3.online() ? "Cobraste " : "Cobraste (sin mandar) ") + money(amount) + " a " + esc(c.name) + (k.extra ? ": quedan " + money(k.extra) + " a favor." : ".") + ' <button class="btn sm e-receipt" data-receipt>' + icon("chat") + "Enviar recibo</button>", function () { if (o.onUndo) o.onUndo(); });
        var rb = $(".stub [data-receipt]"); if (rb) rb.onclick = function () { V3.eSend({ title: "Mandar el recibo", docs: [{ kind: "Recibo", num: "N.º 0000-00000481", state: V3.online() ? "Emitida" : "Pendiente", total: money(amount) }], phone: c.phone, who: c.name, message: "Ferrebress: recibimos tu pago de " + money(amount) + ". Te queda " + (c.debt - amount > 0 ? "un saldo de " + money(c.debt - amount) : "la cuenta en cero") + ". El recibo: ferrebress.ar/r/8fK2q", pdf: "Recibo 481.pdf" }); };
        if (o.onPaid) o.onPaid(amount);
      }, 1250);
    }
    draw();
    if (!PH) setTimeout(function () { $("[data-pay-now]", s.el).focus(); }, 80);
    return s;
  };

  /* ================================================================ Dar de alta un cliente (13 · pantalla 3) */
  /* Una tarjeta en blanco del fichero rotativo. Adelante, el nombre y el teléfono; dándola vuelta, los demás datos.
     Si ya hay uno con ese nombre o teléfono, su tarjeta asoma de atrás con «Usar este» y «Es otro». */
  V3.newCustomer = function (o) {
    o = o || {};
    var quick = !!o.quick;
    var body = h('<div class="e-newc"><div class="flip e-card-flip"><div class="flip-inner">' +
      '<div class="face front e-rcard"><span class="e-rc-notch"></span><span class="e-rc-notch r"></span>' +
        '<label class="e-line"><span>Nombre</span><input data-n data-autofocus placeholder="Como lo llaman en el mostrador" value="' + esc(o.name || "") + '"></label>' +
        '<label class="e-line"><span>Teléfono</span><input data-t inputmode="tel" placeholder="11 5555-0000" value="' + esc(o.phone || "") + '"></label>' +
        (quick ? '<p class="muted small">' + (PH ? "Lo demás, después en la ficha." : "Lo demás se completa después en su ficha.") + "</p>" : '<button class="btn sm ghost e-more" data-more>' + icon("flip") + "Dar vuelta: más datos</button>") + "</div>" +
      (quick ? "" : '<div class="face back e-rcard e-rcard-back"><span class="e-rc-notch"></span><span class="e-rc-notch r"></span>' +
        '<label class="e-line"><span>DNI o CUIT</span><input data-doc inputmode="numeric" placeholder="Opcional"></label>' +
        '<div class="e-line e-iva"><span>IVA</span>' + ["Consumidor final", "Monotributista", "Responsable inscripto", "Exento"].map(function (x, i) { return '<button class="stamp' + (i ? "" : " is-on") + '" data-iva>' + x + "</button>"; }).join("") + "</div>" +
        '<label class="e-line"><span>Razón social</span><input placeholder="Opcional"></label><label class="e-line"><span>Domicilio</span><input placeholder="Opcional"></label>' +
        '<label class="e-line"><span>Correo</span><input placeholder="Opcional"></label><label class="e-line"><span>Nota</span><input placeholder="«Paga los viernes»"></label>' +
        '<button class="btn sm ghost e-more" data-less>' + icon("flip") + "Volver al frente</button></div>") +
      '</div></div><div class="e-dup" hidden></div></div>');
    var s = V3.sheet({ title: quick ? "Cliente nuevo" : "Dar de alta un cliente", width: 560, cls: "e-newc-sheet", body: body,
      foot: '<button class="btn" data-x>Cancelar</button><span class="flex"></span><button class="btn main" data-save>' + icon("check") + "Guardar</button>" });
    var fl = $(".e-card-flip", s.el);
    var m = $("[data-more]", s.el); if (m) m.onclick = function () { fl.classList.add("is-flipped"); setTimeout(function () { var x = $("[data-doc]", s.el); if (x && !PH) x.focus(); }, 300); };
    var l = $("[data-less]", s.el); if (l) l.onclick = function () { fl.classList.remove("is-flipped"); };
    $$("[data-iva]", s.el).forEach(function (b) { b.onclick = function () { $$("[data-iva]", s.el).forEach(function (x) { x.classList.toggle("is-on", x === b); }); }; });
    $("[data-x]", s.el).onclick = function () { s.close(); };
    var dupOk = false;
    function err(where, msg) { var e = $(".err-note", s.el); if (e) e.remove(); if (msg) (where || $(".e-newc", s.el)).insertAdjacentHTML("afterend", '<p class="err-note">' + icon("warning") + msg + "</p>"); }
    function save() {
      var n = $("[data-n]", s.el).value.trim(), t = $("[data-t]", s.el).value.trim(), dn = $("[data-doc]", s.el), doc = dn ? dn.value.replace(/\D/g, "") : "";
      if (!n) { err($(".e-card-flip", s.el), "Falta el nombre: es lo único que se pide."); fl.classList.remove("is-flipped"); $("[data-n]", s.el).focus(); return; }
      if (doc.length === 11 && doc !== "30111111118" && doc.slice(-1) === "0") { err($(".e-card-flip", s.el), "El CUIT " + esc(dn.value) + " no es válido: revisá el último número."); return; }
      if (doc === "30111111118") { err($(".e-card-flip", s.el), "Ese CUIT ya lo tiene Obras del Oeste SRL: el CUIT no se repite."); return; }
      var dup = !dupOk && E.CUSTOMERS.filter(function (c) { return (c.name.toLowerCase() === n.toLowerCase()) || (t && c.phone && c.phone.replace(/\D/g, "") === t.replace(/\D/g, "")); })[0];
      if (dup) {
        var box = $(".e-dup", s.el); box.hidden = false;
        box.innerHTML = '<div class="e-rcard e-dup-card anim-drop"><span class="e-rc-notch"></span><span class="e-rc-notch r"></span><b class="hand">' + esc(dup.name) + "</b><span>" + icon("phone") + " " + esc(dup.phone || "sin teléfono") + "</span><span>" + E.balanceText(dup).t + "</span></div>" +
          '<p><b>Ya hay un cliente ' + (dup.name.toLowerCase() === n.toLowerCase() ? "con ese nombre" : "con ese teléfono") + ".</b> ¿Es el mismo?</p><div class=\"row\"><button class=\"btn\" data-use>" + icon("check") + "Usar este</button><button class=\"btn\" data-other>Es otro</button></div>";
        $("[data-use]", box).onclick = function () { s.close(); V3.note("Elegiste a " + esc(dup.name) + "."); if (o.onPick) o.onPick(dup); };
        $("[data-other]", box).onclick = function () { dupOk = true; box.hidden = true; save(); };
        return;
      }
      var b = $("[data-save]", s.el);
      V3.busy(b, quick || !V3.online() ? 300 : 700).then(function () {
        fl.style.transition = "transform .4s ease-in, opacity .4s"; fl.style.transform = "translateY(70px) scale(.5) rotateX(50deg)"; fl.style.opacity = "0";
        setTimeout(function () { s.close("saved"); var c = { id: "new" + Date.now(), name: n, phone: t, debt: 0, credit: 0, unpaid: [], pays: [], old: [], creditMoves: [], top: [], quotes: [], orders: [], late: 0, balance: 0 }; E.CUSTOMERS.push(c); E.CUSTOMERS.sort(function (a, z) { return a.name.localeCompare(z.name, "es"); });
          V3.done(quick ? esc(n) + " quedó guardado y elegido en la venta." : esc(n) + " quedó en el fichero.", function () { E.CUSTOMERS.splice(E.CUSTOMERS.indexOf(c), 1); if (o.onUndo) o.onUndo(c); }); if (o.onSaved) o.onSaved(c); }, 380);
      });
    }
    $("[data-save]", s.el).onclick = save;
    s.el.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.matches("input")) { e.preventDefault(); save(); } });
    if (V3.S["case"] === "dup") { $("[data-n]", s.el).value = "Ramón Quiroga"; setTimeout(save, 200); }
    return s;
  };

  /* ================================================================ Lo que comparten las pantallas del bloque */
  /* La hoja de un número que se escribe (el límite, el descuento, un importe) */
  E.numSheet = function (title, hint, value, unit, onOk, check) {
    var s = V3.sheet({ title: title, width: 440, body: (hint ? '<p class="muted">' + hint + "</p>" : "") + '<label class="field big"><input inputmode="decimal" value="' + esc(value) + '" data-autofocus>' + (unit ? '<span class="muted">' + unit + "</span>" : "") + "</label>",
      foot: '<button class="btn main" data-ok>' + icon("check") + "Listo</button>" });
    var i = $("input", s.el); setTimeout(function () { i.select(); }, 80);
    function ok() { var v = parseFloat(i.value.replace(/\./g, "").replace(",", ".")); var bad = check ? check(v) : (isNaN(v) ? "Escribí un número." : ""); var e = $(".err-note", s.el); if (e) e.remove(); if (bad) { i.parentNode.insertAdjacentHTML("afterend", '<p class="err-note">' + icon("warning") + bad + "</p>"); return; } s.close(); onOk(v); }
    $("[data-ok]", s.el).onclick = ok; i.addEventListener("keydown", function (e) { if (e.key === "Enter") ok(); });
    return s;
  };
  /* Una confirmación con un botón que dice lo que va a pasar (10 · R1.9) */
  E.confirm = function (o) {
    var s = V3.sheet({ title: o.title, width: o.width || 520, body: o.body, foot: '<button class="btn" data-n>' + (o.no || "No, volver") + '</button><span class="flex"></span><button class="btn ' + (o.tone || "danger") + '" data-y>' + (o.icon ? icon(o.icon) : "") + esc(o.yes) + "</button>" });
    $("[data-n]", s.el).onclick = function () { s.close(); };
    $("[data-y]", s.el).onclick = function () { var b = this; V3.busy(b, o.wait || 600).then(function () { s.close("yes"); o.onYes(s); }); };
    return s;
  };
})();

/* Abrir la ficha de un cliente (13 · pantalla 2) desde cualquier pantalla del bloque */
(function () {
  var V3 = window.V3, E = V3.E;
  E.openCust = function (id) { var c = V3.carry(); location.href = "../customer/index.html" + (c ? c + "&" : "?") + "c=" + encodeURIComponent(id); };
  /* Los atrasados (R9.3), del que más días lleva al que menos */
  E.lateOnes = function () { return E.CUSTOMERS.filter(function (c) { return c.late && !c.inactive; }).sort(function (a, b) { return b.oldest - a.oldest; }); };
})();
