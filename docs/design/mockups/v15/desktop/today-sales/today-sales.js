/* Ventas del día (10 · pantalla 4, R12 a R14). La lista con la venta abierta al lado; desde la venta, cada
   acción con su permiso: mandar la factura, anular, corregir, cambiar o devolver (return-exchange.js) y
   marcar «hecho» un reintegro. Datos de mentira; los totales cierran con las ventas. */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search);
  var DAY = Q.get("day") || "today"; // today | yesterday | empty

  /* ---------------- Los datos ---------------- */
  var METHOD = { cash: ["Efectivo", "pay-cash"], debit: ["Débito", "pay-card"], credit: ["Crédito", "pay-card"], transfer: ["Transferencia o QR", "pay-transfer"], account: ["Cuenta corriente", "pay-account"], balance: ["Saldo a favor", "pay-balance"] };
  function L(desc, brand, qty, price, extra) { return Object.assign({ desc: desc, brand: brand, qty: qty, price: price, unit: "un." }, extra || {}); }
  var C = function (id) { return window.CUSTOMERS.get(id); };
  function build() {
    var today = [
      { id: "s1", time: "12:41", who: "Tomás Rivas", client: null, lines: [L("Martillo carpintero 27 mm mango de fibra", "Bahco · BAH-428", 1, 24000), L("Lámpara LED 12 W luz fría", "Macroled · ML-12F", 1, 3000)], adj: [], methods: [{ m: "cash", amount: 27000 }], inv: { type: "B", number: "0003-00012457", status: "emitida" } },
      { id: "s2", time: "12:18", who: "Lucía Ferreyra", client: C("oo"), lines: [L("Látex interior blanco mate 4 L", "Alba · AL-LI4", 2, 36100, { note: "Con el 5 % del cliente" })], adj: [["Redondeo", 800]], methods: [{ m: "transfer", amount: 73000 }], inv: { type: "A", number: "0003-00000915", status: "emitida" } },
      { id: "s3", time: "11:55", who: "Tomás Rivas", client: C("rq"), lines: [L("Tornillos autoperforantes 8 × 1\" × 100", "Fixser · FX-AP81", 2, 8000), L("Puntas Phillips PH2 × 10", "Tramontina · TR-PH2", 1, 5000)], adj: [["Recargo Débito 5 %", 1050], ["Redondeo", 950]], methods: [{ m: "debit", amount: 23000 }], inv: { type: "B", number: "0003-00012455", status: "emitida" } },
      { id: "s4", time: "11:32", who: "Lucía Ferreyra", client: null, lines: [L("Llave combinada 13 mm", "Bremen · BR-LC13", 2, 7000), L("Mecha acero rápido HSS 8 mm", "Ezeta · EZ-HSS8", 1, 6000)], adj: [], methods: [{ m: "cash", amount: 5000 }, { m: "transfer", amount: 15000 }], inv: { type: "B", number: "", status: "pendiente" } },
      { id: "s5", time: "11:10", who: "Tomás Rivas", client: C("js"), lines: [L("Tarugos nylon S8 con tope × 100", "Fischer · FI-S8T", 5, 6000), L("Mecha acero rápido HSS 8 mm", "Ezeta · EZ-HSS8", 2, 6000, { disc: 10 })], adj: [["Redondeo", 200]], methods: [{ m: "cash", amount: 41000 }], inv: { type: "B", number: "0003-00012452", status: "emitida" },
        exchanged: true, returned: [0, 1], events: [{ icon: "arrow-up-down", text: "<b>Cambio</b>: volvió 1 Mecha HSS 8 mm ($ 5.427); se llevó 1 Puntas Phillips PH2 × 10 ($ 5.000). Quedaron $ 427 a favor de Julián Sosa.", who: "Lucía Ferreyra", when: "Hoy 11:40" }] },
      { id: "s6", time: "10:47", who: "Tomás Rivas", client: null, lines: [L("Lámpara LED 12 W luz fría", "Macroled · ML-12F", 3, 3000)], adj: [], methods: [{ m: "cash", amount: 9000 }], inv: { type: "B", number: "0003-00012450", status: "emitida", nc: "0003-00000213" },
        voided: { who: "Lucía Ferreyra", when: "Hoy 11:02", reason: "Se cobró dos veces" } },
      { id: "s7", time: "10:30", who: "Lucía Ferreyra", client: C("lh"), lines: [L("Pinza universal 8\"", "Bahco · BAH-2678", 2, 19000), L("Llave combinada 13 mm", "Bremen · BR-LC13", 2, 7000)], adj: [["Recargo Crédito 3 cuotas 10 %", 5200], ["Redondeo", 800]], methods: [{ m: "credit", amount: 58000, cuotas: 3 }], inv: { type: "A", number: "", status: "rechazada", reason: "el CUIT 20-11111111-2 no figura activo en el padrón" } },
      { id: "s8", time: "10:05", who: "Tomás Rivas", client: null, lines: [L("Puntas Phillips PH2 × 10", "Tramontina · TR-PH2", 1, 5000), L("Llave combinada 13 mm", "Bremen · BR-LC13", 1, 7000)], adj: [], methods: [{ m: "transfer", amount: 12000 }], inv: { type: "B", number: "0003-00012446", status: "emitida", nc: "0003-00000212" },
        corrected: true, events: [{ icon: "pencil", text: "<b>Corregida</b>: antes $ 23.000, con 1 Cinta métrica 5 m ($ 11.000) que no llevó. Se devolvieron $ 11.000 por transferencia (hecho).", who: "Lucía Ferreyra", when: "Hoy 10:20" }] },
      { id: "s9", time: "09:40", who: "Lucía Ferreyra", client: C("gb"), lines: [L("Pinza universal 8\"", "Bahco · BAH-2678", 1, 19000), L("Cinta métrica 5 m", "Stanley · ST-5M", 1, 11000)], adj: [["Descuento 10 %", -3000]], methods: [{ m: "credit", amount: 27000, cuotas: 1 }], inv: { type: "B", number: "0003-00012441", status: "emitida", nc: "0003-00000211" },
        returned: [0, 1], refunds: [{ m: "credit", amount: 9900, done: false }], events: [{ icon: "undo-2", text: "<b>Devolución</b>: volvió 1 Cinta métrica 5 m ($ 9.900, con su parte del descuento). Reintegro por Crédito.", who: "Lucía Ferreyra", when: "Hoy 10:15" }] },
      { id: "s10", time: "09:12", who: "Tomás Rivas", client: null, lines: [L("Copia de llave común", "Servicio · lista propia", 2, 3500, { service: true })], adj: [], methods: [{ m: "cash", amount: 7000 }], inv: { type: "B", number: "0003-00012438", status: "emitida" } },
      { id: "s11", time: "08:55", who: "Lucía Ferreyra", client: C("cm"), lines: [L("Tornillos autoperforantes 8 × 1\" × 100", "Fixser · FX-AP81", 3, 8000), L("Tarugos nylon S8 con tope × 100", "Fischer · FI-S8T", 2, 6000)], adj: [], methods: [{ m: "cash", amount: 36000 }], inv: { type: "A", number: "0003-00000912", status: "emitida" } }
    ];
    var yesterday = [
      { id: "y1", time: "18:40", who: "Lucía Ferreyra", client: null, lines: [L("Pinza universal 8\"", "Bahco · BAH-2678", 1, 19000), L("Llave combinada 13 mm", "Bremen · BR-LC13", 1, 7000), L("Mecha acero rápido HSS 8 mm", "Ezeta · EZ-HSS8", 1, 6000)], adj: [], methods: [{ m: "cash", amount: 32000 }], inv: { type: "B", number: "0003-00012430", status: "emitida" } },
      { id: "y2", time: "16:22", who: "Tomás Rivas", client: C("hm"), lines: [L("Látex interior blanco mate 4 L", "Alba · AL-LI4", 1, 38000)], adj: [["Recargo Débito 5 %", 1900], ["Redondeo", 100]], methods: [{ m: "debit", amount: 40000 }], inv: { type: "B", number: "0003-00012421", status: "emitida" } },
      { id: "y3", time: "10:12", who: "Tomás Rivas", client: null, lines: [L("Clavos punta París 2\"", "Acindar · CL-PP2", 1.5, 4000, { unit: "kg" })], adj: [], methods: [{ m: "cash", amount: 6000 }], inv: { type: "B", number: "0003-00012409", status: "emitida" } }
    ];
    var older = [
      { id: "o1", daysAgo: 3, date: "05/12", time: "17:05", who: "Lucía Ferreyra", client: C("rq"), lines: [L("Martillo carpintero 27 mm mango de fibra", "Bahco · BAH-428", 1, 24000), L("Pinza universal 8\"", "Bahco · BAH-2678", 1, 19000)], adj: [["Descuento 10 %", -4300], ["Redondeo", 300]], methods: [{ m: "cash", amount: 39000 }], inv: { type: "B", number: "0003-00012377", status: "emitida" } },
      { id: "o2", daysAgo: 13, date: "25/11", time: "19:20", who: "Tomás Rivas", client: C("hm"), lines: [L("Látex interior blanco mate 4 L", "Alba · AL-LI4", 1, 38000)], adj: [], methods: [{ m: "cash", amount: 38000 }], inv: { type: "B", number: "0003-00012405", status: "emitida", date: "07/12" }, offlineMade: true,
        // 10 · R10.8: ARCA ya no aceptaba la fecha de la venta y era la única traba: la factura salió sola con la del día
        events: [{ icon: "file-check", text: "<b>Factura B 0003-00012405 emitida sola con la fecha del día</b> (07/12): ARCA ya no aceptaba la de la venta, 25/11. La venta conserva la suya.", who: "Sola, al llegar", when: "07/12 09:02" }] },
      { id: "o3", daysAgo: 18, date: "20/11", time: "12:30", who: "Tomás Rivas", client: C("dp"), lines: [L("Pinza universal 8\"", "Bahco · BAH-2678", 1, 19000), L("Puntas Phillips PH2 × 10", "Tramontina · TR-PH2", 1, 5000)], adj: [["Recargo Débito 5 %", 1200], ["Redondeo", 800]], methods: [{ m: "debit", amount: 26000 }], inv: { type: "B", number: "0003-00012102", status: "emitida" } }
    ];
    [today, yesterday, older].forEach(function (list, k) { list.forEach(function (s) { s.day = ["today", "yesterday", "older"][k]; s.returned = s.returned || s.lines.map(function () { return 0; }); s.events = s.events || []; s.refunds = s.refunds || []; s.total = sumLines(s) + s.adj.reduce(function (a, x) { return a + x[1]; }, 0); }); });
    yesterday.forEach(function (s) { s.date = "07/12"; s.daysAgo = 1; });
    today.forEach(function (s) { s.date = "08/12"; s.daysAgo = 0; });
    return { today: today, yesterday: yesterday, older: older };
  }
  function lineNet(l) { var g = Math.round(l.qty * l.price); return l.disc ? g - Math.round(g * l.disc / 100) : g; }
  function sumLines(s) { return s.lines.reduce(function (a, l) { return a + lineNet(l); }, 0); }
  var DATA = null, S = { list: [], open: null, query: "", asof: "12:45" };

  function own(s) { return s.who === FB.person().name; }
  function canSeeAll() { return FB.can("seeDaySales"); }
  function canVoid(s) { return s.day === "today" ? FB.can("voidToday") : FB.can("voidAnyDay"); }
  function canSearch() { return FB.can("voidToday") || FB.can("voidAnyDay") || FB.can("registerReturns") || FB.can("seeOtherDays"); }
  function salesOfDay() {
    if (DAY === "empty") return [];
    var l = DAY === "yesterday" ? DATA.yesterday : DATA.today;
    return canSeeAll() ? l : l.filter(own);
  }
  var FB;

  /* ---------------- El marcado ---------------- */
  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn sm" data-act="nosale" data-key="X" data-perm-act="acceptNoSale" data-needs-online><i class="icon-s" data-icon="arrow-up-down"></i>Cambio sin la venta</button>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="page">' +
    '<div class="day-sum-wrap"></div>' +
    '<div class="toolbar">' +
    '  <label class="search" for="ts-q" data-search><i class="icon" data-icon="search"></i><input id="ts-q" data-key="B" placeholder="Buscá una venta" autocomplete="off" spellcheck="false"><span class="hint">↑ ↓</span></label>' +
    '  <span class="day-pill"><i class="icon-s" data-icon="calendar"></i><span data-day-label></span></span>' +
    '  <button class="btn sm" data-act="day" data-key="H"><i class="icon-s" data-icon="history"></i>Otro día</button>' +
    '  <span class="spacer"></span><span class="asof" data-asof></span>' +
    '  <button class="btn sm" data-act="refresh" data-key="R"><i class="icon-s" data-icon="refresh-cw"></i>Actualizar</button>' +
    "</div>" +
    '<div class="split"><div class="list-col"><div class="table-wrap"><table class="table" id="ts-table"><thead><tr><th>Hora</th><th>Cliente</th><th>Medios</th><th class="r">Total</th><th>Factura</th></tr></thead><tbody></tbody></table></div><div class="list-foot"></div></div>' +
    '<aside class="card raised detail" aria-live="polite"></aside></div>' +
    "</div>";
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  /* ---------------- Los totales (R12.2, R12.3) ----------------
     1.5: arriba, solo el total, las ventas, el promedio y la ganancia; los medios y lo que va aparte, en un desplegable */
  function sumOpen() { try { return sessionStorage.getItem("fb-v15-ts-more") === "1"; } catch (e) { return false; } }
  function renderSum() {
    var wrap = FB.$(".day-sum-wrap");
    if (!canSeeAll()) {
      wrap.innerHTML = '<div class="mine-note">' + FB.icon("user-round", "icon-s") + "Solo las que cobraste vos" + ' <button class="help-q" data-help="Los totales y las ventas de los demás los ve quien tiene «Ver las ventas del día»." data-help-title="Tus ventas" aria-label="Por qué solo las mías">?</button></div>';
      return;
    }
    var list = salesOfDay(), ok = list.filter(function (s) { return !s.voided; });
    var total = ok.reduce(function (a, s) { return a + s.total; }, 0), n = ok.length;
    var by = {}; ok.forEach(function (s) { s.methods.forEach(function (m) { var k = m.m === "credit" ? "credit" : m.m; by[k] = (by[k] || 0) + m.amount; if (m.m === "credit") { by["c" + m.cuotas] = (by["c" + m.cuotas] || 0) + m.amount; } }); });
    var voided = list.filter(function (s) { return s.voided; }).reduce(function (a, s) { return a + s.total; }, 0);
    var returned = DAY === "today" ? 9900 : 0, accounts = DAY === "today" ? 7500 : 0;
    if (!list.length) { wrap.innerHTML = ""; return; }
    wrap.innerHTML = '<div class="card day-sum">' +
      '<div><span class="lbl">Total vendido</span><span class="big explain" data-x="total">' + FB.moneyHtml(total) + "</span></div>" +
      '<div><span class="lbl">Ventas</span><span class="mid num">' + n + '</span></div>' +
      '<div><span class="lbl">Promedio</span><span class="mid explain" data-x="avg">' + FB.moneyHtml(n ? Math.round(total / n) : 0) + "</span></div>" +
      (FB.can("seeProfit") ? '<div><span class="lbl">Ganancia</span><span class="mid explain" data-x="profit">' + FB.moneyHtml(DAY === "today" ? 118400 : 21300) + '</span></div>' : '<div style="padding:0"></div>') +
      '<div class="grow-col"></div>' +
      '<details class="disclosure day-more"' + (sumOpen() ? " open" : "") + '><summary>Medios y aparte</summary><div class="disclosure-body day-more-body">' +
      '<div class="by-method"><div class="bar">' + ["cash", "debit", "credit", "transfer", "account"].filter(function (k) { return by[k]; }).map(function (k) { return '<b class="mp ' + METHOD[k][1] + '" style="flex:' + by[k] + '"></b>'; }).join("") + "</div>" +
      '<div class="legend">' + ["cash", "debit", "credit", "transfer", "account"].filter(function (k) { return by[k]; }).map(function (k) {
        return '<span class="mp ' + METHOD[k][1] + (k === "credit" ? ' explain" data-x="cuotas' : "") + '">' + METHOD[k][0] + ' <b class="num">' + FB.money(by[k]) + "</b></span>";
      }).join("") + "</div></div>" +
      '<div class="apart-row"><span>Devuelto <b class="num">' + FB.money(returned) + '</b></span><span>Anulado <b class="num">' + FB.money(voided) + '</b></span><span>Cobros de cuenta corriente <b class="explain num" data-x="acc">' + FB.money(accounts) + '</b></span><button class="help-q" data-help="Lo devuelto, lo anulado y los cobros de cuenta corriente van aparte: no suman al total vendido." data-help-title="Aparte" aria-label="Por qué van aparte">?</button></div>' +
      "</div></details></div>";
    var dm = FB.$(".day-more", wrap); if (dm) dm.addEventListener("toggle", function () { try { sessionStorage.setItem("fb-v15-ts-more", dm.open ? "1" : "0"); } catch (e) { /* nada */ } });
    FB.$$("[data-x]", wrap).forEach(function (el) {
      el.addEventListener("click", function () {
        var x = el.dataset.x;
        if (x === "total") FB.explain(el, { title: "Así se calcula", lines: ok.map(function (s) { return [s.time + " · " + (s.client ? s.client.name : "Consumidor final"), FB.money(s.total)]; }), total: ["Total vendido · " + n + " ventas", FB.money(total)], note: "No suman lo anulado (" + FB.money(voided) + "), lo devuelto ni los cobros de cuenta corriente." });
        if (x === "avg") FB.explain(el, { lines: [["Total vendido", FB.money(total)], ["Ventas", String(n)]], total: ["Promedio por venta", FB.money(n ? Math.round(total / n) : 0)] });
        if (x === "profit") FB.explain(el, { lines: [["Total vendido", FB.money(total)], ["Costo de lo vendido", "− $ 198.600"], ["Vendido sin costo (servicios)", "− $ 7.000"]], total: ["Ganancia", FB.money(118400)], note: "Lo vendido sin costo va aparte: no se puede saber cuánto dejó." });
        if (x === "cuotas") FB.explain(el, { title: "Crédito, por cuotas", lines: Object.keys(by).filter(function (k) { return /^c\d/.test(k); }).map(function (k) { return [k.slice(1) + (k === "c1" ? " cuota" : " cuotas"), FB.money(by[k])]; }), total: ["Crédito", FB.money(by.credit || 0)] });
        if (x === "acc") FB.explain(el, { title: "Cobros de cuenta corriente", lines: [["08:40 · Construcciones Medina · Efectivo", "$ 7.500"]], total: ["No suman al total vendido", "$ 7.500"], alignRight: true });
      });
    });
  }

  /* ---------------- La lista ---------------- */
  function invPill(inv, short) {
    if (short) return '<span class="pill ' + { emitida: "success", pendiente: "urgent", rechazada: "error" }[inv.status] + '" title="Factura ' + inv.type + " " + inv.status + '">' + FB.icon({ emitida: "circle-check", pendiente: "clock", rechazada: "circle-x" }[inv.status], "icon-s") + inv.type + "</span>";
    if (inv.status === "emitida") return '<span class="pill success">' + FB.icon("circle-check", "icon-s") + inv.type + "</span>";
    if (inv.status === "pendiente") return '<span class="pill urgent">' + FB.icon("clock", "icon-s") + inv.type + " pendiente</span>";
    return '<span class="pill error">' + FB.icon("circle-x", "icon-s") + inv.type + " rechazada</span>";
  }
  function marks(s) {
    var m = [];
    if (s.voided) m.push('<span class="pill error">Anulada</span>');
    if (s.corrected) m.push('<span class="pill">Corregida</span>');
    if (s.returned.some(function (x) { return x; }) && !s.exchanged) m.push('<span class="pill">Con devolución</span>');
    if (s.exchanged) m.push('<span class="pill">Con cambio</span>');
    if (s.refunds.some(function (r) { return !r.done; })) m.push('<span class="pill urgent">' + FB.icon("triangle-alert", "icon-s") + "Reintegro sin hacer</span>");
    if (s.unsent) m.push(FB.unsentPill());
    if (s.review) m.push(FB.reviewPill());
    if (s.day === "older" && s.daysAgo > 15) m.push('<span class="pill urgent">Pasó el plazo de cambios</span>');
    return m.join("");
  }
  function methodsHtml(s) { return s.methods.map(function (m) { return '<span class="mp ' + METHOD[m.m][1] + '">' + (m.m === "transfer" ? "Transferencia" : METHOD[m.m][0]) + (s.methods.length > 1 ? " " + FB.money(m.amount) : "") + "</span>"; }).join("<br>"); }
  function norm(x) { return window.CUSTOMERS.norm(x); }
  function matches(s, q) {
    var digits = q.replace(/\D/g, "");
    var hay = norm(s.lines.map(function (l) { return l.desc + " " + l.brand; }).join(" ") + " " + (s.client ? s.client.name : "") + " " + s.inv.number);
    if (norm(q).split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; })) return true;
    if (digits.length >= 3 && (String(s.total).indexOf(digits) === 0 || s.inv.number.replace(/\D/g, "").indexOf(digits) >= 0)) return true;
    return false;
  }
  function renderList() {
    var q = S.query.trim(), tb = FB.$("#ts-table tbody"), foot = FB.$(".list-foot");
    var list;
    if (q) {
      var pool = DATA.today.concat(DATA.yesterday, DATA.older);
      if (!canSeeAll()) pool = pool.filter(own);
      list = pool.filter(function (s) { return matches(s, q); });
    } else list = salesOfDay();
    S.list = list;
    FB.$("thead th", FB.$("#ts-table")).textContent = q ? "Cuándo" : "Hora";
    if (!list.length) {
      tb.innerHTML = '<tr><td colspan="5" style="padding:0"><div class="empty">' +
        (q ? '<span class="badge">' + FB.icon("search", "icon-l") + '</span><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">No hay ventas con «' + FB.esc(q) + '» <button class="help-q" data-help="Probá con otro dato: el producto, el cliente, el importe o el número de factura." aria-label="Cómo se busca">?</button></div>' +
          (FB.can("acceptNoSale") ? '<button class="btn" data-act="nosale">' + FB.icon("arrow-up-down", "icon-s") + "Cambio sin la venta</button>" : "")
          : '<span class="badge">' + FB.icon("receipt", "icon-l") + '</span><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">Todavía no hay ventas ' + (DAY === "yesterday" ? "ese día" : "hoy") + ' <button class="help-q" data-help="Cada venta que se cobra en Vender aparece acá." aria-label="Por qué">?</button></div><button class="btn" data-go="sale">' + FB.icon("shopping-cart", "icon-s") + "Ir a Vender</button>") +
        "</div></td></tr>";
      foot.textContent = "";
      renderDetail(null);
      return;
    }
    tb.innerHTML = list.map(function (s) {
      return '<tr data-row data-id="' + s.id + '" class="' + (s.voided ? "muted " : "") + (S.open === s.id ? "is-open" : "") + '">' +
        '<td class="nowrap"><b class="num">' + (q && s.day !== "today" ? s.date : s.time) + '</b><span class="t-detail">' + (q && s.day !== "today" ? "hace " + s.daysAgo + (s.daysAgo === 1 ? " día" : " días") : s.who.split(" ")[0]) + "</span></td>" +
        "<td><b>" + (s.client ? FB.esc(s.client.name) : '<span style="color:var(--text-3);font-weight:600">Consumidor final</span>') + '</b><div class="marks" style="margin-top:4px">' + marks(s) + "</div></td>" +
        '<td style="font-size:14px">' + methodsHtml(s) + "</td>" +
        '<td class="r strong num nowrap' + (s.voided ? ' strike' : "") + '">' + FB.money(s.total) + "</td>" +
        "<td>" + invPill(s.inv, true) + "</td></tr>";
    }).join("");
    foot.innerHTML = q ? "<span>" + list.length + (list.length === 1 ? " venta" : " ventas") + '</span><button class="help-q" data-help="Se busca entre las ventas que siguen en la garantía de lo fallado (6 meses). Una más vieja se busca eligiendo su día." data-help-title="Hasta dónde busca" aria-label="Hasta dónde busca">?</button>' : "<span>" + list.length + (list.length === 1 ? " venta" : " ventas") + "</span>";
    FB.$$("tr[data-row]", tb).forEach(function (tr) { tr.addEventListener("click", function () { openSale(tr.dataset.id); }); });
    if (!S.open || !list.some(function (s) { return s.id === S.open; })) openSale(list[0].id, true);
  }
  function find(id) { return DATA.today.concat(DATA.yesterday, DATA.older).filter(function (s) { return s.id === id; })[0]; }
  function openSale(id, quiet) {
    S.open = id;
    FB.$$("#ts-table tr[data-row]").forEach(function (tr) { tr.classList.toggle("is-open", tr.dataset.id === id); });
    renderDetail(find(id), quiet);
  }

  /* ---------------- La venta abierta (R12.4, R12.5) ---------------- */
  function renderDetail(s) {
    var box = FB.$(".detail");
    if (!s) { box.innerHTML = '<div class="detail-empty"><div>' + FB.icon("receipt", "icon-xl") + '<p class="t-body">Elegí una venta para verla.</p></div></div>'; return; }
    var off = FB.offline();
    var gone = s.returned.reduce(function (a, x) { return a + x; }, 0);
    var notices = [];
    if (s.voided) notices.push('<div class="notice error">' + FB.icon("ban", "icon") + '<span class="grow"><b>Anulada</b> por ' + s.voided.who + " · " + s.voided.when + (s.voided.reason ? " · «" + FB.esc(s.voided.reason) + "»" : "") + ".</span></div>");
    if (s.inv.status === "rechazada") notices.push('<div class="notice error">' + FB.icon("circle-x", "icon") + '<div class="grow"><b>ARCA rechazó la factura ' + s.inv.type + "</b>: " + s.inv.reason + "." + (canVoid(s) ? '<div class="actions"><button class="btn sm" data-act="retry" data-key="T">' + FB.icon("refresh-cw", "icon-s") + "Cambiar los datos y reintentar</button></div>" : "") + "</div></div>");
    if (s.inv.status === "pendiente") notices.push('<div class="notice urgent">' + FB.icon("clock", "icon") + '<span class="grow"><b>Factura pendiente</b>: ARCA no contestó.</span><button class="help-q" data-help="Se reintenta sola. Si pasan 5 días, va a las anomalías." data-help-title="Factura pendiente" aria-label="Qué pasa ahora">?</button></div>');
    // 10 · R10.8: la de una venta hecha sin conexión que ARCA ya no acepta por la fecha sale sola con la del día; no hay botón
    if (s.inv.date && s.inv.date !== s.date) notices.push('<div class="notice">' + FB.icon("file-check", "icon") + '<span class="grow">La factura tiene fecha <b>' + s.inv.date + '</b>; la venta, ' + s.date + '.</span><button class="help-q" data-help="Se hizo sin conexión y, cuando llegó, ARCA ya no aceptaba su fecha: la factura salió sola con la del día. En la caja y en los números del negocio cuenta el día de la venta." data-help-title="La fecha de la factura" aria-label="Por qué">?</button></div>');
    s.refunds.forEach(function (r, i) {
      if (r.done) return;
      notices.push('<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<div class="grow"><b>Reintegro de ' + FB.money(r.amount) + " por " + METHOD[r.m][0] + "</b>: falta hacerlo afuera." + ' <button class="help-q" data-help="' + (r.m === "transfer" ? "Hacé la transferencia" : "Anulá en el posnet") + ' y marcalo hecho. Mientras no tenga el tilde, sale en el cierre de caja." data-help-title="El reintegro">?</button><div class="actions"><button class="btn sm" data-act="refund-done" data-i="' + i + '" data-key="M">' + FB.icon("check", "icon-s") + "Marcar hecho</button></div></div></div>");
    });
    if (s.day === "older" && s.daysAgo > 15) notices.push('<div class="notice urgent">' + FB.icon("clock", "icon") + '<span class="grow">Pasaron ' + s.daysAgo + " días: solo lo fallado, hasta el 20/05/2027.</span>" + '<button class="help-q" data-help="El plazo de cambios es de 15 días. Pasado ese plazo, solo se acepta lo fallado, dentro de la garantía." data-help-title="Fuera de plazo">?</button></div>');
    if (s.review) notices.push('<div class="notice urgent">' + FB.icon("hourglass", "icon") + '<span class="grow"><b>En revisión</b>: no se puede cambiar hasta que la acepten o la rechacen.</span><button class="help-q" data-help="La hiciste sin conexión y, al llegar, quedó para que la revise un Administrador en Anomalías. Si la rechaza, te avisa." data-help-title="En revisión">?</button></div>');
    if (s.unsent) notices.push('<div class="notice">' + FB.icon("cloud-upload", "icon") + '<span class="grow"><b>Sin mandar</b></span><button class="help-q" data-help="La hiciste sin conexión. Sale sola cuando vuelva internet, y ahí se factura." data-help-title="Sin mandar">?</button></div>');

    var lines = s.lines.map(function (l, i) {
      var back = s.returned[i];
      return '<div class="mini-line' + (back && back >= l.qty ? " is-gone" : "") + '"><span class="nm">' + FB.esc(l.desc) + '</span><span class="am num">' + FB.money(lineNet(l)) + "</span>" +
        '<span class="sub"><span>' + FB.qty(l.qty, l.unit) + " × " + FB.money(l.price) + "</span>" + (l.disc ? '<span class="pill action">− ' + l.disc + " %</span>" : "") + (l.service ? '<span class="pill pine">Servicio</span>' : "") + (l.manual ? '<span class="pill">A mano</span>' : "") + (l.note ? "<span>" + l.note + "</span>" : "") + (back ? '<span class="pill">' + FB.icon("undo-2", "icon-s") + FB.qty(back, l.unit) + (s.exchanged ? " cambiada" : " devuelta") + "</span>" : "") + "</span></div>";
    }).join("");
    var acc = '<div class="kv"><div class="ln"><span>Suma de ' + s.lines.length + (s.lines.length === 1 ? " renglón" : " renglones") + '</span><span class="v num">' + FB.money(sumLines(s)) + "</span></div>" +
      s.adj.map(function (a) { return '<div class="ln"><span>' + a[0] + '</span><span class="v num">' + (a[1] < 0 ? "− " + FB.money(-a[1]).slice(2) : FB.money(a[1])) + "</span></div>"; }).join("") +
      '<div class="ln tot"><span>Total</span><span class="v num">' + FB.money(s.total) + "</span></div></div>";
    var pays = '<div class="kv">' + s.methods.map(function (m) { return '<div class="ln"><span class="mp ' + METHOD[m.m][1] + '" style="color:var(--ink)">' + METHOD[m.m][0] + (m.cuotas ? " · " + m.cuotas + (m.cuotas === 1 ? " cuota" : " cuotas") : "") + '</span><span class="v num">' + FB.money(m.amount) + "</span></div>"; }).join("") + "</div>";
    var docs = '<div class="kv"><div class="ln"><span>Factura ' + s.inv.type + (s.inv.number ? " " + s.inv.number : "") + (s.inv.date ? " · del " + s.inv.date : "") + "</span><span>" + invPill(s.inv) + "</span></div>" +
      (s.inv.nc ? '<div class="ln"><span>Nota de crédito ' + s.inv.type + " " + s.inv.nc + '</span><span><span class="pill success">' + FB.icon("circle-check", "icon-s") + "Emitida</span></span></div>" : "") + "</div>";
    var hist = '<ul class="history"><li><span class="ic success">' + FB.icon("check", "icon-s") + "</span><span><b>Cobrada</b> por " + s.who + '<span class="t-detail">' + (s.day === "today" ? "Hoy " : s.date + " ") + s.time + (s.offlineMade ? " · hecha sin conexión, llegó el 07/12" : "") + "</span></span></li>" +
      s.events.map(function (e) { return '<li><span class="ic">' + FB.icon(e.icon, "icon-s") + "</span><span>" + e.text + '<span class="t-detail">' + e.who + " · " + e.when + "</span></span></li>"; }).join("") +
      (s.voided ? '<li><span class="ic error">' + FB.icon("ban", "icon-s") + "</span><span><b>Anulada</b>" + (s.voided.reason ? ": «" + FB.esc(s.voided.reason) + "»" : "") + '<span class="t-detail">' + s.voided.who + " · " + s.voided.when + "</span></span></li>" : "") + "</ul>";

    // Las acciones, cada una con su permiso (R12.5); lo anulado no se toca (R13.6)
    var acts = [];
    acts.push('<button class="btn sm btn-soft" data-act="invoice" data-key="F"' + (off ? " disabled" : "") + ">" + FB.icon("send", "icon-s") + "Mandar la factura</button>");
    if (!s.voided && !s.review) {
      var exch = canVoid(s), ret = FB.can("registerReturns");
      if (exch || ret) acts.push('<button class="btn sm btn-soft" data-act="return" data-key="C">' + FB.icon("undo-2", "icon-s") + (exch && ret ? "Cambiar o devolver" : exch ? "Cambiar" : "Devolver") + "</button>");
      if (exch) {
        var closed = s.day !== "today";
        if (!closed) acts.push('<button class="btn sm btn-plain" data-act="fix" data-key="G">' + FB.icon("pencil", "icon-s") + "Corregir</button>");
        acts.push('<button class="btn sm btn-plain danger-plain" data-act="void" data-key="N">' + FB.icon("ban", "icon-s") + "Anular</button>");
      }
    }
    var closedNote = !s.voided && canVoid(s) && s.day !== "today" ? '<button class="help-q" data-help="Ya no se corrige: la caja del ' + s.date + ' se cerró. Se cambia, se devuelve o se anula." data-help-title="¿Y corregir?" aria-label="Por qué no se corrige">?</button>' : "";

    box.innerHTML = '<div class="detail-head enter"><div class="top"><div class="grow"><h2 class="t-section" style="margin:0">Venta ' + (s.day === "today" ? "de las " + s.time : "del " + s.date + " · " + s.time) + '</h2><div class="quiet">' + s.who + " · " + (s.client ? FB.esc(s.client.name) : "consumidor final") + '</div></div><div class="t-number num' + (s.voided ? " strike" : "") + '" style="font-size:30px">' + FB.money(s.total) + "</div></div>" +
      (marks(s) ? '<div class="marks" style="display:flex;gap:6px;flex-wrap:wrap">' + marks(s) + "</div>" : "") + "</div>" +
      '<div class="detail-body enter">' + notices.join("") +
      '<div><div class="sec-title">Renglones' + (gone ? '<span class="grow"></span><span style="font-weight:650">' + gone + " un. volvieron</span>" : "") + '</div><div class="mini-lines">' + lines + "</div></div>" +
      "<div>" + acc + "</div>" +
      '<div><div class="sec-title">Cómo pagó</div>' + pays + "</div>" +
      '<div><div class="sec-title">Factura</div>' + docs + "</div>" +
      '<details class="disclosure"' + (s.events.length || s.voided ? " open" : "") + '><summary>Lo que le pasó · ' + (1 + s.events.length + (s.voided ? 1 : 0)) + '</summary><div class="disclosure-body">' + hist + "</div></details></div>" +
      '<div class="detail-foot">' + acts.join("") + closedNote + "</div>";
    FB.decorate(box);
    wireDetail(s);
  }
  function wireDetail(s) {
    var box = FB.$(".detail");
    FB.$$("[data-act]", box).forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.getAttribute("aria-disabled") === "true") { FB.toast(b.title, { icon: "info" }); return; }
        var a = b.dataset.act;
        if (a === "invoice") FB.openSendInvoice({ sale: { time: s.time, total: s.total, client: s.client, invoice: { type: s.inv.type, number: s.inv.number || "0003-00012458", status: s.inv.status, reason: s.inv.reason },
          documents: [{ label: "Factura " + s.inv.type, number: s.inv.number || "—", date: s.date + "/2026 · " + s.time }].concat(s.inv.nc ? [{ label: "Nota de crédito " + s.inv.type, number: s.inv.nc, date: s.date + "/2026", note: s.voided ? "Por la anulación" : "Por lo que volvió" }] : []) } });
        if (a === "void") voidSale(s);
        if (a === "fix") fixSale(s);
        if (a === "return") window.RETURNS.open({ sale: s, onDone: function () { renderAll(); } });
        if (a === "refund-done") { var r = s.refunds[+b.dataset.i]; r.done = true; s.events.push({ icon: "check", text: "<b>Reintegro hecho</b>: " + FB.money(r.amount) + " por " + METHOD[r.m][0] + ".", who: FB.person().name, when: "Hoy 12:46" }); renderAll(); FB.toast("Marcaste hecho el reintegro de " + FB.money(r.amount), { ok: true, undo: function () { r.done = false; s.events.pop(); renderAll(); } }); }
        if (a === "retry") retryInvoice(s);
      });
    });
  }

  /* Anular (R13): dice lo que va a pasar y se confirma */
  function voidSale(s) {
    var parts = s.methods.map(function (m) { return m.m === "cash" ? FB.money(m.amount) + " en efectivo" : m.m === "account" ? FB.money(m.amount) + " de su deuda" : m.m === "balance" ? FB.money(m.amount) + " a su saldo a favor" : FB.money(m.amount) + " por " + METHOD[m.m][0]; });
    var label = s.methods.length === 1 ? "Anular y devolver " + parts[0] : "Anular y devolver " + FB.money(s.total);
    var body = '<div style="display:grid;gap:14px"><div class="t-body">Queda a la vista como «Anulada», con quién y cuándo. No se deshace.</div>' +
      '<ul class="history">' +
      '<li><span class="ic">' + FB.icon("package", "icon-s") + "</span><span><b>El stock</b> vuelve: " + s.lines.filter(function (l) { return !l.service; }).map(function (l) { return FB.qty(l.qty, l.unit) + " " + l.desc.split(" ").slice(0, 3).join(" "); }).join(", ") + ".</span></li>" +
      '<li><span class="ic">' + FB.icon("file-x", "icon-s") + "</span><span><b>La factura</b>: " + (s.inv.status === "emitida" ? "sale sola la nota de crédito por toda la factura " + s.inv.type + "." : "está " + s.inv.status + ": no se emite ninguna.") + "</span></li>" +
      '<li><span class="ic">' + FB.icon("banknote", "icon-s") + "</span><span><b>El dinero</b> vuelve por donde entró: " + s.methods.map(function (m) { return m.m === "cash" ? FB.money(m.amount) + " salen de la caja de hoy" : m.m === "account" ? "la deuda baja " + FB.money(m.amount) : "queda un reintegro de " + FB.money(m.amount) + " por " + METHOD[m.m][0] + ", para hacer afuera"; }).join("; ") + ".</span></li></ul>" +
      '<div class="field"><label for="vd-why">Motivo <span class="optional">(opcional)</span></label><input id="vd-why" class="input" placeholder="Por ejemplo: se cobró dos veces"></div></div>';
    var d = FB.dialog({ size: "", icon: "ban", tone: "error", title: "Anular la venta de las " + s.time, subtitle: FB.money(s.total) + " · " + (s.client ? s.client.name : "consumidor final"), body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-danger" data-a="ok" data-key="A">' + FB.icon("ban", "icon-s") + label + "</button>" });
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () {
      var why = FB.$("#vd-why", d.el).value.trim(); var b = this;
      FB.busy(b, 700, null, function () {
        d.close("ok");
        s.voided = { who: FB.person().name, when: "Hoy 12:46", reason: why };
        if (s.inv.status === "emitida") s.inv.nc = "0003-00000215";
        s.methods.forEach(function (m) { if (m.m !== "cash" && m.m !== "account" && m.m !== "balance") s.refunds.push({ m: m.m, amount: m.amount, done: false }); });
        renderAll(); FB.toast("Anulaste la venta de las " + s.time, { ok: true });
      });
    });
  }

  /* Corregir (R14): la venta como en Vender, y antes de guardar el total anterior, el nuevo y la diferencia */
  function fixSale(s) {
    var lines = s.lines.map(function (l) { return Object.assign({}, l); });
    var adjNoRound = s.adj.filter(function (a) { return !/^Redondeo/.test(a[0]); });
    var body = FB.h('<div class="fix"><div><div class="sec-title">Renglones</div><div class="mini-lines" data-lines></div><div class="t-detail" style="margin-top:8px">Para agregar un producto, buscalo en Vender: la corrección se abre ahí con la venta (en la maqueta, solo cantidades).</div></div><div class="rx-sum" data-sum></div></div>');
    var d = FB.dialog({ size: "lg", icon: "pencil", title: "Corregir la venta de las " + s.time, subtitle: "Se guarda lo anterior · hasta el cierre de la caja de hoy", body: body,
      foot: '<span class="spacer"></span><span class="foot-why"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-a="ok" data-key="G"><span class="grow">Guardar</span><span class="hint">Enter</span></button>' });
    function newTotal() {
      var sum = lines.reduce(function (a, l) { return a + lineNet(l); }, 0);
      if (!sum) return 0;
      var adj = adjNoRound.reduce(function (a, x) { return a + Math.round(x[1] * sum / sumLines(s)); }, 0);
      var fixed = lines.filter(function (l) { return l.service; }).reduce(function (a, l) { return a + lineNet(l); }, 0);
      return Math.ceil((sum + adj - fixed) / 1000) * 1000 + fixed;
    }
    function draw() {
      FB.$("[data-lines]", d.el).innerHTML = lines.map(function (l, i) {
        return '<div class="mini-line' + (l.qty ? "" : " is-gone") + '"><span><span class="nm">' + FB.esc(l.desc) + '</span><span class="t-detail" style="display:block">' + FB.money(l.price) + " c/u</span></span>" +
          '<span class="qty"><button data-q="-" data-i="' + i + '" aria-label="Menos">' + FB.icon("minus", "icon-s") + '</button><input value="' + String(l.qty).replace(".", ",") + '" data-i="' + i + '" aria-label="Cantidad"><span class="unit">' + l.unit + '</span><button data-q="+" data-i="' + i + '" aria-label="Más">' + FB.icon("plus", "icon-s") + "</button></span>" +
          '<span class="am num">' + FB.money(lineNet(l)) + "</span>" +
          '<button class="btn btn-plain btn-icon sm" data-rm="' + i + '" aria-label="Quitar">' + FB.icon("x", "icon-s") + "</button></div>";
      }).join("");
      var nt = newTotal(), diff = nt - s.total;
      var cashPaid = s.methods.filter(function (m) { return m.m === "cash"; }).reduce(function (a, m) { return a + m.amount; }, 0);
      // lo que baja vuelve como un reintegro: primero el efectivo, sin pasarse de lo pagado con cada medio (R14.4, R15.7)
      var left = -diff, split = [];
      s.methods.slice().sort(function (a, b) { return (a.m === "cash" ? 0 : 1) - (b.m === "cash" ? 0 : 1); }).forEach(function (m) { var x = Math.min(m.amount, Math.max(0, left)); if (x) split.push(FB.money(x) + (m.m === "cash" ? " en efectivo" : " por " + (m.m === "transfer" ? "transferencia" : METHOD[m.m][0]))); left -= x; });
      var splitText = split.join(" y ");
      FB.$("[data-sum]", d.el).innerHTML = '<div class="kv"><div class="ln"><span>Total anterior</span><span class="v num">' + FB.money(s.total) + '</span></div><div class="ln"><span>Total nuevo</span><span class="v num">' + FB.money(nt) + '</span></div></div>' +
        '<div><div class="t-label">' + (diff < 0 ? "A devolver" : diff > 0 ? "A cobrar" : "Diferencia") + '</div><div class="result ' + (diff < 0 ? "out" : diff > 0 ? "in" : "") + '">' + FB.money(Math.abs(diff)) + "</div></div>" +
        (diff < 0 ? '<div class="t-detail">Vuelve ' + splitText + (split.length > 1 || !cashPaid ? "; lo que no es efectivo queda como reintegro para hacer afuera" : ", de la caja de hoy") + ". Sale nota de crédito solo por lo que baja.</div>" : diff > 0 ? '<div class="t-detail">Se cobra con un medio de pago. Sale factura nueva solo por lo que sube.</div>' : '<div class="t-detail">No se mueve dinero.</div>');
      var why = !nt ? "Una venta no puede quedar sin renglones: para eso se anula" : "";
      FB.$(".foot-why", d.el).textContent = why;
      var ok = FB.$('[data-a="ok"]', d.el); ok.classList.toggle("is-disabled", !!why);
      FB.$(".grow", ok).textContent = why ? "Guardar" : diff < 0 ? "Guardar y devolver " + (split.length === 1 ? splitText : FB.money(-diff)) : diff > 0 ? "Guardar y cobrar " + FB.money(diff) : "Guardar la corrección";
      FB.$$("[data-q]", d.el).forEach(function (b) { b.addEventListener("click", function () { var l = lines[+b.dataset.i]; l.qty = Math.max(0, l.qty + (b.dataset.q === "+" ? 1 : -1)); draw(); }); });
      FB.$$("[data-rm]", d.el).forEach(function (b) { b.addEventListener("click", function () { lines[+b.dataset.rm].qty = 0; draw(); }); });
      FB.$$(".qty input", d.el).forEach(function (inp) { inp.addEventListener("change", function () { lines[+inp.dataset.i].qty = Math.max(0, parseFloat(inp.value.replace(",", ".")) || 0); draw(); }); });
      return { nt: nt, diff: diff, why: why };
    }
    draw();
    function save() {
      var r = draw(); if (r.why) return;
      function finish() {
        var before = s.total;
        s.lines = lines.filter(function (l) { return l.qty; }); s.returned = s.lines.map(function () { return 0; }); s.total = r.nt; s.corrected = true;
        s.adj = [["Ajustes y redondeo", r.nt - sumLines(s)]];
        s.events.push({ icon: "pencil", text: "<b>Corregida</b>: antes " + FB.money(before) + ", ahora " + FB.money(r.nt) + ".", who: FB.person().name, when: "Hoy 12:46" });
        renderAll(); FB.toast("Corregiste la venta de las " + s.time, { ok: true });
      }
      d.close("ok");
      if (r.diff > 0) FB.openCharge({ mode: "sale", total: r.diff, title: "Cobrar la diferencia", client: s.client, onCharged: finish }); else finish();
    }
    FB.$('[data-a="ok"]', d.el).addEventListener("click", save);
    d.el.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.altKey && e.target.tagName !== "BUTTON") { e.preventDefault(); save(); } });
  }

  /* Factura rechazada: cambiar el dato y reintentar (R10.7) */
  function retryInvoice(s) {
    var body = '<div style="display:grid;gap:14px"><div class="notice error">' + FB.icon("circle-x", "icon") + '<span class="grow">ARCA dijo: ' + s.inv.reason + ".</span></div>" +
      '<div class="segmented block" role="radiogroup"><button class="is-selected" data-k="A">Factura A · con CUIT</button><button data-k="B">Factura B · consumidor final</button></div>' +
      '<div class="field" data-cuit><label for="rt-cuit">CUIT del cliente</label><input id="rt-cuit" class="input" inputmode="numeric" value="20-11111111-2"><div class="help">Corregí el número. Se busca de nuevo en el padrón al reintentar.</div></div></div>';
    var d = FB.dialog({ size: "", icon: "refresh-cw", title: "Reintentar la factura", subtitle: "Venta de las " + s.time + " · " + FB.money(s.total), body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-a="ok" data-key="R">' + FB.icon("refresh-cw", "icon-s") + "Reintentar en ARCA</button>" });
    FB.$$("[data-k]", d.el).forEach(function (b) { b.addEventListener("click", function () { FB.$$("[data-k]", d.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); FB.$("[data-cuit]", d.el).hidden = b.dataset.k === "B"; }); });
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () {
      FB.busy(this, 1300, "Esperando a ARCA…", function () {
        d.close("ok"); var type = FB.$("[data-k].is-selected", d.el).dataset.k;
        s.inv = { type: type, number: type === "A" ? "0003-00000916" : "0003-00012459", status: "emitida" };
        s.events.push({ icon: "file-check", text: "<b>Factura reintentada</b>: se cambió el dato y ARCA la emitió.", who: FB.person().name, when: "Hoy 12:47" });
        renderAll(); FB.toast("ARCA emitió la factura " + type + " " + s.inv.number, { ok: true });
      });
    });
  }

  /* ---------------- Día, actualizar, buscar ---------------- */
  function dayLabel() { return DAY === "yesterday" ? "Ayer, 07/12" : "Hoy, 08/12"; }
  function openDay(anchor) {
    var days = [["today", "Hoy", "08/12"], ["yesterday", "Ayer", "07/12"], ["d6", "06/12", "cerrado"], ["d5", "05/12", ""], ["d4", "04/12", ""], ["d3", "03/12", ""], ["d2", "02/12", ""]];   // los últimos 7 días (R12.1)
    var html = '<div style="width:300px"><div class="menu-list">' + days.map(function (x, i) {
      return '<button class="menu-item' + (x[2] === "cerrado" ? " is-disabled" : "") + '" data-d="' + x[0] + '" data-menu-key="' + (i + 1) + '">' + FB.icon("calendar", "icon") + '<span class="grow">' + x[1] + (x[2] ? '<span class="t-detail" style="display:block">' + (x[2] === "cerrado" ? "El local estuvo cerrado: no hay ventas" : x[2]) + "</span>" : "") + "</span>" + ((DAY === x[0]) ? FB.icon("check", "icon-s") : "") + "</button>";
    }).join("") + '</div><div class="menu-sep"></div><div class="pad"><div class="field"><label for="ts-date">Elegir fecha</label><input id="ts-date" class="input" type="date" value="2026-12-08" max="2026-12-08"></div></div></div>';
    var p = FB.popover(anchor, html, { menuKeys: true, alignRight: false });
    FB.$$("[data-d]", p.el).forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.classList.contains("is-disabled")) return;
        p.close(); var v = b.dataset.d;
        if (v === "today" || v === "yesterday") { var u = new URL(location.href); u.searchParams.set("day", v); location.href = u.toString(); }
        else FB.toast("En la maqueta solo están hoy y ayer", { icon: "info" });
      });
    });
  }
  function renderAll() { renderSum(); renderList(); }

  document.addEventListener("fb:ready", function () {
    FB = window.FB;
    DATA = build();
    if (FB.offline() && FB.state.conn !== "nowork") { DATA.today.unshift({ id: "u1", day: "today", date: "08/12", daysAgo: 0, time: "12:52", who: FB.person().name, client: null, lines: [L("Cinta de teflón 3/4\" × 10 m", "Sellador · SE-T34", 2, 1500)], adj: [], methods: [{ m: "cash", amount: 3000 }], inv: { type: "B", number: "", status: "pendiente" }, unsent: true, returned: [0], events: [], refunds: [], total: 3000 }); S.asof = "11:32"; }
    // 15 · R10.5: una venta hecha sin conexión que espera que la acepten o la rechacen («Hecho sin conexión», 06): se ve «En revisión» y no se cambia
    if (Q.get("review") === "yes" && !FB.offline()) DATA.today.unshift({ id: "r1", day: "today", date: "08/12", daysAgo: 0, time: "12:44", who: FB.person().name, client: null, lines: [L("Cinta de teflón 3/4\" × 10 m", "Sellador · SE-T34", 4, 1500)], adj: [], methods: [{ m: "cash", amount: 6000 }], inv: { type: "B", number: "", status: "pendiente" }, review: true, offlineMade: true, returned: [0], events: [], refunds: [], total: 6000 });
    FB.$("[data-day-label]").textContent = dayLabel();
    FB.$("[data-asof]").textContent = FB.offline() ? "Lo de los demás, de las " + S.asof : "Al " + S.asof;
    if (!canSearch()) FB.$("[data-search]").remove();
    if (!FB.can("seeOtherDays")) FB.$('[data-act="day"]').remove();
    var ns = FB.$('[data-act="nosale"]'); if (ns && !FB.can("acceptNoSale")) ns.remove();
    if (ns && FB.offline()) { ns.disabled = true; ns.title = "Necesita conexión"; }
    var q = FB.$("#ts-q");
    if (q) {
      q.addEventListener("input", function () { S.query = q.value; S.open = null; renderList(); });
      FB.list(FB.$("#ts-table"), { rows: "tr[data-row]", input: q, onEnter: function (tr) { openSale(tr.dataset.id); } });
      setTimeout(function () { q.focus(); }, 60);
    } else FB.list(FB.$("#ts-table"), { rows: "tr[data-row]", onEnter: function (tr) { openSale(tr.dataset.id); } });
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest('[data-act="refresh"],[data-act="day"],[data-act="nosale"]');
      if (!b || b.closest(".detail")) return;
      if (b.dataset.act === "refresh") FB.busy(b, 800, "Actualizando…", function () { S.asof = "12:46"; FB.$("[data-asof]").textContent = "Al " + S.asof; renderAll(); FB.toast("Al día: no hubo ventas nuevas desde las 12:45", { icon: "refresh-cw" }); });
      if (b.dataset.act === "day") openDay(b);
      if (b.dataset.act === "nosale" && !b.disabled) window.RETURNS.open({ noSale: true, onDone: renderAll });
    });
    FB.addState({ id: "day", label: "Ventas del día", value: DAY, options: [["today", "Hoy, con ventas"], ["yesterday", "Ayer (caja cerrada)"], ["empty", "Todavía no hay ventas"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("day", v); location.href = u.toString(); } });
    FB.addState({ id: "review", label: "Lo hecho sin conexión", value: Q.get("review") || "no", options: [["no", "Todo aceptado"], ["yes", "Una venta «En revisión»"], ["late", "Una que llegó tarde para ARCA (factura con la fecha del día)"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("review", v); location.href = u.toString(); } });
    FB.on(function () { location.reload(); });
    renderAll();
    if (Q.get("review") === "late") setTimeout(function () { openSale("o2"); }, 200);
    if (Q.get("open") === "return") setTimeout(function () { window.RETURNS.open({ sale: find("s4"), onDone: renderAll }); }, 300);
    if (Q.get("open") === "nosale") setTimeout(function () { window.RETURNS.open({ noSale: true, onDone: renderAll }); }, 300);
  });
  window.TODAY_SALES = { METHOD: METHOD, lineNet: lineNet, sumLines: sumLines };
})();
