/* Vender → Ventas del día en el celular (10 · pantalla 4, R12 a R14). Arriba los números del día (con «Ver las
   ventas del día»); la lista de la más nueva a la más vieja; al tocar una venta, ocupa la pantalla (R12.4) con
   sus acciones: «Mandar la factura» y «Cambiar o devolver» abajo, lo demás en su «…». Los mismos datos que
   desktop/today-sales. Estados: ?day=today|yesterday|empty · ?open=<id>|return|nosale */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search);
  var DAY = Q.get("day") || "today";
  var FB, $, $$;
  var METHOD = { cash: "Efectivo", debit: "Débito", credit: "Crédito", transfer: "Transferencia o QR", account: "Cuenta corriente", balance: "Saldo a favor" };
  function L(desc, brand, qty, price, extra) { return Object.assign({ desc: desc, brand: brand, qty: qty, price: price, unit: "un." }, extra || {}); }
  function C(id) { return window.CUSTOMERS.get(id); }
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
  var DATA = null, S = { query: "", asof: "12:45", page: null };

  function own(s) { return s.who === FB.person().name; }
  function canSeeAll() { return FB.can("todaySales"); }
  function canVoid(s) { return s.day === "today" ? FB.can("voidToday") : FB.can("voidAny"); }
  function canSearch() { return FB.can("voidToday") || FB.can("voidAny") || FB.can("returns") || FB.can("otherDays"); }
  function salesOfDay() {
    if (DAY === "empty") return [];
    var l = DAY === "yesterday" ? DATA.yesterday : DATA.today;
    return canSeeAll() ? l : l.filter(own);
  }
  function find(id) { return DATA.today.concat(DATA.yesterday, DATA.older).filter(function (s) { return s.id === id; })[0]; }
  function dayLabel() { return DAY === "yesterday" ? "Ayer, 07/12" : "Hoy, 08/12"; }

  /* ---------------- El marcado ---------------- */
  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn btn-icon sm btn-soft" data-act="screen-more" aria-label="Más acciones de Ventas del día"><i class="icon" data-icon="ellipsis"></i></button>';
  var bar = document.createElement("template"); bar.id = "action-bar";
  bar.innerHTML = '<div class="bar-row" data-searchbar><label class="search" for="ts-q"><i class="icon" data-icon="search"></i><input id="ts-q" placeholder="Buscá una venta" autocomplete="off" spellcheck="false" enterkeyhint="search"><button class="clear" data-act="clear" hidden aria-label="Borrar"><i class="icon-s" data-icon="x"></i></button></label></div>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div data-sum></div><div class="ts-day" data-daybar></div><div data-list></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  /* ---------------- Los números del día (R12.2, R12.3) ---------------- */
  function renderSum() {
    var wrap = $("[data-sum]");
    if (!canSeeAll()) { wrap.innerHTML = '<div class="notice inline ts-mine">' + FB.icon("user-round", "icon") + '<span class="grow">Ves solo las ventas que cobraste ' + (DAY === "yesterday" ? "ese día" : "hoy") + ".</span></div>"; FB.decorate(wrap); return; }
    var list = salesOfDay(), ok = list.filter(function (s) { return !s.voided; });
    if (!list.length) { wrap.innerHTML = ""; return; }
    // 1.5: a la vista, el total y sus tres números; los medios y lo aparte, en un desplegable
    function sumOpen() { try { return sessionStorage.getItem("fb-v15-ts-more") === "1"; } catch (e) { return false; } }
    var total = ok.reduce(function (a, s) { return a + s.total; }, 0), n = ok.length;
    var by = {}; ok.forEach(function (s) { s.methods.forEach(function (m) { by[m.m] = (by[m.m] || 0) + m.amount; if (m.m === "credit") by["c" + m.cuotas] = (by["c" + m.cuotas] || 0) + m.amount; }); });
    var voided = list.filter(function (s) { return s.voided; }).reduce(function (a, s) { return a + s.total; }, 0);
    var returned = DAY === "today" ? 9900 : 0, accounts = DAY === "today" ? 7500 : 0;
    var keys = ["cash", "debit", "credit", "transfer", "account"].filter(function (k) { return by[k]; });
    wrap.innerHTML = '<div class="card ts-sum">' +
      '<button class="ts-total" data-x="total"><span class="t-label">Total vendido</span><span class="big num">' + FB.moneyHtml(total) + "</span></button>" +
      '<div class="ts-nums"><button data-x="count"><span class="t-label">Ventas</span><b class="num">' + n + '</b></button><button data-x="avg"><span class="t-label">Promedio</span><b class="num">' + FB.money(n ? Math.round(total / n) : 0) + "</b></button>" +
      (FB.can("profit") ? '<button data-x="profit"><span class="t-label">Ganancia</span><b class="num">' + FB.money(DAY === "today" ? 118400 : 21300) + "</b></button>" : "") + "</div>" +
      '<details class="disclosure ts-more"' + (sumOpen() ? " open" : "") + '><summary>Medios y aparte</summary><div class="disclosure-body ts-more-body">' +
      '<div class="ts-bar">' + keys.map(function (k) { return '<b class="m-' + k + '" style="flex:' + by[k] + '"></b>'; }).join("") + "</div>" +
      '<div class="ts-legend">' + keys.map(function (k) { return '<button class="ts-leg" data-x="' + (k === "credit" ? "cuotas" : "m") + '">' + window.CUSTOMERS.mp(k, k === "transfer" ? "Transferencia" : METHOD[k]) + '<b class="num">' + FB.money(by[k]) + "</b></button>"; }).join("") + "</div>" +
      '<div class="ts-aside"><div><span>Devuelto</span><b class="num">' + FB.money(returned) + '</b></div><div><span>Anulado</span><b class="num">' + FB.money(voided) + '</b></div><button data-x="acc"><span>Cobros de cuenta corriente</span><b class="num explain">' + FB.money(accounts) + "</b></button></div></div></details></div>";
    var dm = FB.$(".ts-more", wrap); if (dm) dm.addEventListener("toggle", function () { try { sessionStorage.setItem("fb-v15-ts-more", dm.open ? "1" : "0"); } catch (e) { /* nada */ } });
    FB.decorate(wrap);
    $$("[data-x]", wrap).forEach(function (el) {
      el.addEventListener("click", function () {
        var x = el.dataset.x;
        if (x === "total" || x === "count") FB.explain(el, { title: "Total vendido", lines: ok.map(function (s) { return [s.time + " · " + (s.client ? s.client.name : "Consumidor final"), FB.money(s.total)]; }), total: [n + " ventas", FB.money(total)], note: "No suman lo anulado (" + FB.money(voided) + "), lo devuelto ni los cobros de cuenta corriente." });
        if (x === "avg") FB.explain(el, { title: "Promedio", lines: [["Total vendido", FB.money(total)], ["Ventas", String(n)]], total: ["Promedio por venta", FB.money(n ? Math.round(total / n) : 0)] });
        if (x === "profit") FB.explain(el, { title: "Ganancia", lines: [["Total vendido", FB.money(total)], ["Costo de lo vendido", "− $ 198.600"], ["Vendido sin costo (servicios)", "− $ 7.000"]], total: ["Ganancia", FB.money(118400)], note: "Lo vendido sin costo va aparte: no se puede saber cuánto dejó." });
        if (x === "cuotas") FB.explain(el, { title: "Crédito, por cuotas", lines: Object.keys(by).filter(function (k) { return /^c\d/.test(k); }).map(function (k) { return [k.slice(1) + (k === "c1" ? " cuota" : " cuotas"), FB.money(by[k])]; }), total: ["Crédito", FB.money(by.credit || 0)] });
        if (x === "m") FB.explain(el, { title: "Cobrado con cada medio", lines: keys.map(function (k) { return [METHOD[k], FB.money(by[k])]; }), total: ["Total vendido", FB.money(total)] });
        if (x === "acc") FB.explain(el, { title: "Cobros de cuenta corriente", lines: [["08:40 · Construcciones Medina · Efectivo", "$ 7.500"]], total: ["No suman al total vendido", "$ 7.500"] });
      });
    });
  }
  function renderDay() {
    var off = FB.offline();
    $("[data-daybar]").innerHTML = '<span class="pill lg outline">' + FB.icon("calendar", "icon-s") + (S.query ? "En todos los días" : dayLabel()) + '</span><span class="spacer"></span><span class="asof">' + (off ? "Lo de los demás, de las 11:32" : "Al " + S.asof) + '</span><button class="btn btn-icon sm btn-plain" data-act="refresh" data-net aria-label="Actualizar">' + FB.icon("refresh-cw", "icon-s") + "</button>";
    FB.decorate($("[data-daybar]"));
    $('[data-act="refresh"]').addEventListener("click", function () { var b = this; FB.busy(b, 800, null, function () { S.asof = "12:46"; renderAll(); FB.toast("Al día: no hubo ventas nuevas desde las 12:45", { icon: "refresh-cw" }); }); });
  }

  /* ---------------- La lista ---------------- */
  function invPill(inv) {
    var t = { emitida: ["success", "circle-check", ""], pendiente: ["urgent", "clock", " pendiente"], rechazada: ["error", "circle-x", " rechazada"] }[inv.status];
    return '<span class="pill ' + t[0] + '">' + FB.icon(t[1], "icon-s") + inv.type + t[2] + "</span>";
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
  function methodsText(s) { return s.methods.map(function (m) { return window.CUSTOMERS.mp(m.m, (m.m === "transfer" ? "Transferencia" : METHOD[m.m]) + (s.methods.length > 1 ? " " + FB.money(m.amount) : "")); }).join(""); }
  function matches(s, q) {
    var N = window.CUSTOMERS.norm, digits = q.replace(/\D/g, "");
    var hay = N(s.lines.map(function (l) { return l.desc + " " + l.brand; }).join(" ") + " " + (s.client ? s.client.name : "") + " " + s.inv.number);
    if (N(q).split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; })) return true;
    return digits.length >= 3 && (String(s.total).indexOf(digits) === 0 || s.inv.number.replace(/\D/g, "").indexOf(digits) >= 0);
  }
  function renderList() {
    var q = S.query.trim(), box = $("[data-list]"), list;
    if (q) { var pool = DATA.today.concat(DATA.yesterday, DATA.older); if (!canSeeAll()) pool = pool.filter(own); list = pool.filter(function (s) { return matches(s, q); }); }
    else list = salesOfDay();
    if (!list.length) {
      box.innerHTML = q ? window.SC.empty("search-x", "No hay ventas con «" + FB.esc(q) + "» <button class=\"help-q\" data-help=\"Probá con otro dato: el producto, el cliente, el importe o el número de factura.\" aria-label=\"Cómo se busca\">?</button>", "", FB.can("exchangeNoSale") ? '<button class="btn" data-act="nosale" data-net>' + FB.icon("arrow-up-down", "icon-s") + "Cambio sin la venta</button>" : "")
        : window.SC.empty("receipt", "Todavía no hay ventas " + (DAY === "yesterday" ? "ese día" : "hoy") + " <button class=\"help-q\" data-help=\"Cada venta que se cobra en Vender aparece acá.\" aria-label=\"Por qué\">?</button>", "", '<button class="btn" data-go="sale">' + FB.icon("shopping-cart", "icon-s") + "Ir a Vender</button>");
      FB.decorate(box); wireEmpty(box); return;
    }
    box.innerHTML = '<div class="sc-count">' + list.length + (list.length === 1 ? " venta" : " ventas") + (q ? " · en la garantía" : "") + "</div>" +
      '<div class="list">' + list.map(function (s) {
        var older = q && s.day !== "today";
        return '<button class="item sc-row has-lead' + (s.voided ? " is-muted" : "") + '" data-id="' + s.id + '"><div class="lead"><b class="num">' + (older ? s.date : s.time) + "</b><span>" + (older ? "hace " + s.daysAgo + (s.daysAgo === 1 ? " día" : " días") : s.who.split(" ")[0]) + "</span></div>" +
          '<div class="main"><div class="t-row">' + (s.client ? FB.esc(s.client.name) : '<span class="t-muted">Consumidor final</span>') + '</div><div class="mps">' + methodsText(s) + "</div>" + (marks(s) ? '<div class="pills">' + marks(s) + "</div>" : "") + "</div>" +
          '<div class="end"><b class="num' + (s.voided ? " strike" : "") + '">' + FB.money(s.total) + "</b>" + invPill(s.inv) + "</div></button>";
      }).join("") + "</div>";
    FB.decorate(box);
    $$("[data-id]", box).forEach(function (b) { b.addEventListener("click", function () { openSale(find(b.dataset.id)); }); });
  }
  function wireEmpty(box) { var ns = $('[data-act="nosale"]', box); if (ns) ns.addEventListener("click", function () { window.RETURNS.open({ noSale: true, onDone: renderAll }); }); }
  function renderAll() { renderSum(); renderDay(); renderList(); if (S.page && !S.page.closed) paintSale(S.page, S.page.sale); }

  /* ---------------- La venta abierta (R12.4, R12.5): ocupa la pantalla ---------------- */
  function openSale(s) {
    var pg = window.SC.page({ title: "", back: "Ventas del día", body: '<div class="sc-stack" data-sale></div>', foot: '<div data-foot></div>',
      more: function () { return moreItems(s); }, moreTitle: "Venta de las " + s.time, moreSub: FB.money(s.total) + " · " + (s.client ? s.client.name : "consumidor final"), onClose: function () { S.page = null; } });
    pg.sale = s; S.page = pg; paintSale(pg, s);
  }
  function paintSale(pg, s) {
    var off = FB.offline(), gone = s.returned.reduce(function (a, x) { return a + x; }, 0), notices = [];
    if (s.voided) notices.push('<div class="notice error">' + FB.icon("ban", "icon") + '<span class="grow"><b>Anulada</b> por ' + s.voided.who + " · " + s.voided.when + (s.voided.reason ? " · «" + FB.esc(s.voided.reason) + "»" : "") + ".</span></div>");
    if (s.inv.status === "rechazada") notices.push('<div class="notice error">' + FB.icon("circle-x", "icon") + '<div class="grow"><b>ARCA rechazó la factura ' + s.inv.type + "</b>: " + s.inv.reason + "." + (canVoid(s) ? '<div class="actions"><button class="btn sm" data-a="retry" data-net>' + FB.icon("refresh-cw", "icon-s") + "Cambiar y reintentar</button></div>" : "") + "</div></div>");
    if (s.inv.status === "pendiente") notices.push('<div class="notice urgent">' + FB.icon("clock", "icon") + '<span class="grow"><b>Factura pendiente</b>: ARCA no contestó.</span><button class="help-q" data-help="Se reintenta sola. Si pasan 5 días, va a las anomalías." data-help-title="Factura pendiente">?</button></div>');
    // 10 · R10.8: la de una venta hecha sin conexión que ARCA ya no acepta por la fecha sale sola con la del día; no hay botón
    if (s.inv.date && s.inv.date !== s.date) notices.push('<div class="notice">' + FB.icon("file-check", "icon") + '<span class="grow">La factura tiene fecha <b>' + s.inv.date + '</b>; la venta, ' + s.date + '.</span><button class="help-q" data-help="Se hizo sin conexión y, cuando llegó, ARCA ya no aceptaba su fecha: la factura salió sola con la del día. En la caja y en los números del negocio cuenta el día de la venta." data-help-title="La fecha de la factura" aria-label="Por qué">?</button></div>');
    s.refunds.forEach(function (r, i) { if (!r.done) notices.push('<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<div class="grow"><b>Reintegro de ' + FB.money(r.amount) + " por " + METHOD[r.m] + "</b>: " + (r.m === "transfer" ? "hacé la transferencia" : "anulalo en el posnet") + ' y marcalo.<div class="actions"><button class="btn sm" data-a="refund-done" data-i="' + i + '">' + FB.icon("check", "icon-s") + "Marcar hecho</button></div></div></div>"); });
    if (s.day === "older" && s.daysAgo > 15) notices.push('<div class="notice urgent">' + FB.icon("clock", "icon") + '<span class="grow">Pasaron ' + s.daysAgo + " días: solo se acepta lo fallado, hasta el 20/05/2027.</span></div>");
    if (s.review) notices.push('<div class="notice urgent">' + FB.icon("hourglass", "icon") + '<span class="grow"><b>En revisión</b>: no se puede cambiar hasta que la acepten o la rechacen.</span><button class="help-q" data-help="La hiciste sin conexión y, al llegar, quedó para que la revise un Administrador en Anomalías. Si la rechaza, te avisa." data-help-title="En revisión">?</button></div>');
    if (s.unsent) notices.push('<div class="notice">' + FB.icon("cloud-upload", "icon") + '<span class="grow"><b>Sin mandar</b>: sale sola al volver internet.</span></div>');
    var lines = s.lines.map(function (l, i) {
      var back = s.returned[i];
      return '<div class="mini-line' + (back && back >= l.qty ? " is-gone" : "") + '"><span class="nm">' + FB.esc(l.desc) + '</span><span class="am num">' + FB.money(lineNet(l)) + "</span>" +
        '<span class="sub"><span>' + FB.qty(l.qty, l.unit) + " × " + FB.money(l.price) + "</span>" + (l.disc ? '<span class="pill action">− ' + l.disc + " %</span>" : "") + (l.service ? '<span class="pill pine">Servicio</span>' : "") + (l.note ? "<span>" + l.note + "</span>" : "") + (back ? '<span class="pill">' + FB.icon("undo-2", "icon-s") + FB.qty(back, l.unit) + (s.exchanged ? " cambiada" : " devuelta") + "</span>" : "") + "</span></div>";
    }).join("");
    var acc = window.SC.kv([["Suma de " + s.lines.length + (s.lines.length === 1 ? " renglón" : " renglones"), FB.money(sumLines(s))]].concat(s.adj.map(function (a) { return [a[0], a[1] < 0 ? "− " + FB.money(-a[1]).slice(2) : FB.money(a[1])]; })), ["Total", FB.money(s.total)]);
    var pays = '<div class="kv">' + s.methods.map(function (m) { return '<div class="ln"><span>' + window.CUSTOMERS.mp(m.m, METHOD[m.m] + (m.cuotas ? " · " + m.cuotas + (m.cuotas === 1 ? " cuota" : " cuotas") : "")) + '</span><span class="v num">' + FB.money(m.amount) + "</span></div>"; }).join("") + "</div>";
    var docs = '<div class="kv"><div class="ln"><span>Factura ' + s.inv.type + (s.inv.number ? " " + s.inv.number : "") + (s.inv.date ? " · del " + s.inv.date : "") + "</span><span>" + invPill(s.inv) + "</span></div>" +
      (s.inv.nc ? '<div class="ln"><span>Nota de crédito ' + s.inv.nc + '</span><span><span class="pill success">' + FB.icon("circle-check", "icon-s") + "Emitida</span></span></div>" : "") + "</div>";
    var hist = window.SC.history([["check", "<b>Cobrada</b> por " + s.who, (s.day === "today" ? "Hoy " : s.date + " ") + s.time + (s.offlineMade ? " · hecha sin conexión" : ""), "success"]]
      .concat(s.events.map(function (e) { return [e.icon, e.text, e.who + " · " + e.when]; }))
      .concat(s.voided ? [["ban", "<b>Anulada</b>" + (s.voided.reason ? ": «" + FB.esc(s.voided.reason) + "»" : ""), s.voided.who + " · " + s.voided.when, "error"]] : []));
    var body = $("[data-sale]", pg.el);
    body.innerHTML = '<div class="dh"><div class="kicker">' + (s.day === "today" ? "Venta de las " + s.time : "Venta del " + s.date + " · " + s.time) + '</div><div class="top"><div class="grow"><div class="dh-who"><span class="t-row">' + (s.client ? FB.esc(s.client.name) : "Consumidor final") + '</span><span class="t-detail">Cobró ' + s.who + " · " + (s.day === "today" ? "hoy " : s.date + " ") + s.time + '</span></div></div><div class="amount num' + (s.voided ? " strike" : "") + '">' + FB.money(s.total) + "</div></div>" +
      (marks(s) ? '<div class="pills">' + marks(s) + "</div>" : "") + "</div>" + notices.join("") +
      '<div class="card sc-box"><div class="sec">Renglones' + (gone ? '<span class="spacer"></span><span class="t-detail">' + gone + " un. volvieron</span>" : "") + '</div><div class="mini-lines">' + lines + "</div>" + acc + "</div>" +
      '<div class="card sc-box"><div class="sec">Cómo pagó</div>' + pays + '<div class="sec">Factura</div>' + docs + "</div>" +
      '<div class="card sc-box"><div class="sec">Lo que le pasó</div>' + hist + "</div>" +
      (!s.voided && canVoid(s) && s.day !== "today" ? '<p class="quiet" style="margin:0 4px;display:flex;gap:6px;align-items:center">Ya no se corrige <button class="help-q" data-help="La caja del ' + s.date + ' se cerró. Se cambia, se devuelve o se anula." data-help-title="¿Y corregir?" aria-label="Por qué">?</button></p>' : "");
    var exch = !s.voided && !s.review && canVoid(s), ret = !s.voided && !s.review && FB.can("returns");
    var foot = $("[data-foot]", pg.el);
    foot.innerHTML = '<div class="pf"><button class="btn btn-dark" data-a="invoice" data-net>' + FB.icon("send", "icon-s") + "Mandar la factura</button>" +
      (exch || ret ? '<button class="btn" data-a="return">' + FB.icon("undo-2", "icon-s") + (exch && ret ? "Cambiar o devolver" : exch ? "Cambiar" : "Devolver") + "</button>" : "") + "</div>";
    FB.decorate(pg.el);
    $$("[data-a]", pg.el).forEach(function (b) { b.addEventListener("click", function () { act(b.dataset.a, s, b); }); });
    if (off) $$("[data-net]", pg.el).forEach(function (b) { b.disabled = true; });
  }
  function moreItems(s) {
    var it = [], off = FB.offline();
    if (!s.voided && canVoid(s) && s.day === "today") it.push({ icon: "pencil", label: "Corregir", sub: "Hasta el cierre de la caja de hoy", onClick: function () { fixSale(s); } });
    if (s.inv.status === "rechazada" && canVoid(s)) it.push({ icon: "refresh-cw", label: "Reintentar la factura", sub: off ? "Necesita conexión" : "Cambiando el dato que ARCA rechazó", disabled: off, onClick: function () { retryInvoice(s); } });
    s.refunds.forEach(function (r, i) { if (!r.done) it.push({ icon: "check", label: "Marcar hecho el reintegro", sub: FB.money(r.amount) + " por " + METHOD[r.m], onClick: function () { refundDone(s, i); } }); });
    if (!s.voided && canVoid(s)) { if (it.length) it.push("sep"); it.push({ icon: "ban", label: "Anular", danger: true, sub: "Pide confirmar", onClick: function () { voidSale(s); } }); }
    return it;
  }
  function act(a, s, b) {
    if (a === "invoice") FB.openSendInvoice({ sale: { time: s.time, total: s.total, client: s.client, invoice: { type: s.inv.type, number: s.inv.number || "0003-00012458", status: s.inv.status, reason: s.inv.reason },
      documents: [{ label: "Factura " + s.inv.type, number: s.inv.number || "—", date: s.inv.date || (s.date + " · " + s.time) }].concat(s.inv.nc ? [{ label: "Nota de crédito " + s.inv.type, number: s.inv.nc, date: s.date, note: s.voided ? "Por la anulación" : "Por lo que volvió" }] : []) } });
    if (a === "return") window.RETURNS.open({ sale: s, onDone: renderAll });
    if (a === "refund-done") refundDone(s, +b.dataset.i);
    if (a === "retry") retryInvoice(s);
  }
  function refundDone(s, i) {
    var r = s.refunds[i]; r.done = true;
    s.events.push({ icon: "check", text: "<b>Reintegro hecho</b>: " + FB.money(r.amount) + " por " + METHOD[r.m] + ".", who: FB.person().name, when: "Hoy 12:46" });
    renderAll(); FB.toast("Marcaste hecho el reintegro de " + FB.money(r.amount), { ok: true, undo: function () { r.done = false; s.events.pop(); renderAll(); } });
  }

  /* Anular (R13): dice lo que va a pasar y se confirma */
  function voidSale(s) {
    var parts = s.methods.map(function (m) { return m.m === "cash" ? FB.money(m.amount) + " en efectivo" : FB.money(m.amount) + " por " + METHOD[m.m]; });
    var label = s.methods.length === 1 ? "Anular y devolver " + parts[0] : "Anular y devolver " + FB.money(s.total);
    var body = '<div class="sc-stack">' + window.SC.history([
      ["package", "<b>El stock</b> vuelve: " + s.lines.filter(function (l) { return !l.service; }).map(function (l) { return FB.qty(l.qty, l.unit) + " " + l.desc.split(" ").slice(0, 3).join(" "); }).join(", ") + "."],
      ["file-x", "<b>La factura</b>: " + (s.inv.status === "emitida" ? "sale sola la nota de crédito." : "está " + s.inv.status + ": no se emite ninguna.")],
      ["banknote", "<b>El dinero</b> vuelve por donde entró: " + s.methods.map(function (m) { return m.m === "cash" ? FB.money(m.amount) + " salen de la caja" : "queda un reintegro de " + FB.money(m.amount) + " por " + METHOD[m.m] + ", para hacer afuera"; }).join("; ") + "."]]) +
      '<p class="t-detail" style="margin:0">Queda a la vista como «Anulada». No se deshace.</p><div class="field"><label for="vd-why">Motivo <span class="optional">opcional</span></label><input id="vd-why" class="input" placeholder="Por ejemplo: se cobró dos veces"></div></div>';
    var d = FB.sheet({ icon: "ban", tone: "error", title: "Anular la venta de las " + s.time, subtitle: FB.money(s.total) + " · " + (s.client ? s.client.name : "consumidor final"), body: body, footClass: "stack-foot",
      foot: '<button class="btn btn-danger lg" data-a="ok">' + FB.icon("ban", "icon-s") + label + '</button><button class="btn btn-plain" data-close>Cancelar</button>' });
    $('[data-a="ok"]', d.el).addEventListener("click", function () {
      var why = $("#vd-why", d.el).value.trim();
      FB.busy(this, 700, null, function () {
        d.close("ok"); s.voided = { who: FB.person().name, when: "Hoy 12:46", reason: why };
        if (s.inv.status === "emitida") s.inv.nc = "0003-00000215";
        s.methods.forEach(function (m) { if (m.m !== "cash" && m.m !== "account" && m.m !== "balance") s.refunds.push({ m: m.m, amount: m.amount, done: false }); });
        renderAll(); FB.toast("Anulaste la venta de las " + s.time, { ok: true });
      });
    });
  }

  /* Corregir (R14): la venta, y antes de guardar el total anterior, el nuevo y la diferencia */
  function fixSale(s) {
    var lines = s.lines.map(function (l) { return Object.assign({}, l); });
    var adjNoRound = s.adj.filter(function (a) { return !/^Redondeo/.test(a[0]); });
    var body = FB.h('<div class="sc-stack"><div class="list ts-fix" data-lines></div><p class="t-detail" style="margin:0 4px">Para agregar un producto, la corrección se abre en Vender (en la maqueta, solo cantidades).</p><div class="card sc-box" data-sum></div></div>');
    var d = FB.sheet({ icon: "pencil", title: "Corregir la venta de las " + s.time, subtitle: "Se guarda lo anterior", size: "full", body: body, footClass: "stack-foot",
      foot: '<div class="foot-why" data-why></div><button class="btn btn-primary lg" data-a="ok">Guardar</button><button class="btn btn-plain" data-close>Cancelar</button>' });
    function newTotal() {
      var sum = lines.reduce(function (a, l) { return a + lineNet(l); }, 0); if (!sum) return 0;
      var adj = adjNoRound.reduce(function (a, x) { return a + Math.round(x[1] * sum / sumLines(s)); }, 0);
      var fixed = lines.filter(function (l) { return l.service; }).reduce(function (a, l) { return a + lineNet(l); }, 0);
      return Math.ceil((sum + adj - fixed) / 1000) * 1000 + fixed;
    }
    function draw() {
      $("[data-lines]", d.el).innerHTML = lines.map(function (l, i) {
        return '<div class="item ts-fixrow' + (l.qty ? "" : " is-muted") + '"><div class="main"><div class="t-row">' + FB.esc(l.desc) + '</div><div class="t-detail">' + FB.money(l.price) + ' c/u · <b class="num">' + FB.money(lineNet(l)) + '</b></div></div><div class="qty"><button data-q="-" data-i="' + i + '" aria-label="Uno menos">' + FB.icon("minus", "icon-s") + '</button><input class="num" value="' + String(l.qty).replace(".", ",") + '" data-i="' + i + '" inputmode="decimal" aria-label="Cantidad"><button data-q="+" data-i="' + i + '" aria-label="Uno más">' + FB.icon("plus", "icon-s") + "</button></div></div>";
      }).join("");
      var nt = newTotal(), diff = nt - s.total;
      $("[data-sum]", d.el).innerHTML = window.SC.kv([["Total anterior", FB.money(s.total)], ["Total nuevo", FB.money(nt)]]) +
        '<div><div class="t-label">' + (diff < 0 ? "A devolver" : diff > 0 ? "A cobrar" : "Diferencia") + '</div><div class="result num ' + (diff < 0 ? "out" : diff > 0 ? "in" : "") + '">' + FB.money(Math.abs(diff)) + "</div></div>" +
        '<p class="t-detail" style="margin:0">' + (diff < 0 ? "Vuelve primero en efectivo, sin pasarse de lo pagado con cada medio. Sale nota de crédito solo por lo que baja." : diff > 0 ? "Se cobra con un medio de pago. Sale factura nueva solo por lo que sube." : "No se mueve dinero.") + "</p>";
      var why = !nt ? "Una venta no queda sin renglones: para eso se anula" : "", ok = $('[data-a="ok"]', d.el);
      $("[data-why]", d.el).textContent = why; ok.disabled = !!why;
      ok.textContent = why ? "Guardar" : diff < 0 ? "Guardar y devolver " + FB.money(-diff) : diff > 0 ? "Guardar y cobrar " + FB.money(diff) : "Guardar la corrección";
      FB.decorate(d.el);
      $$("[data-q]", d.el).forEach(function (b) { b.addEventListener("click", function () { var l = lines[+b.dataset.i]; l.qty = Math.max(0, l.qty + (b.dataset.q === "+" ? 1 : -1)); draw(); }); });
      $$(".qty input", d.el).forEach(function (inp) { inp.addEventListener("change", function () { lines[+inp.dataset.i].qty = Math.max(0, parseFloat(inp.value.replace(",", ".")) || 0); draw(); }); });
      return { nt: nt, diff: diff, why: why };
    }
    draw();
    $('[data-a="ok"]', d.el).addEventListener("click", function () {
      var r = draw(); if (r.why) return;
      function finish() {
        var before = s.total;
        s.lines = lines.filter(function (l) { return l.qty; }); s.returned = s.lines.map(function () { return 0; }); s.total = r.nt; s.corrected = true;
        s.adj = [["Ajustes y redondeo", r.nt - sumLines(s)]];
        s.events.push({ icon: "pencil", text: "<b>Corregida</b>: antes " + FB.money(before) + ", ahora " + FB.money(r.nt) + ".", who: FB.person().name, when: "Hoy 12:46" });
        renderAll(); FB.toast("Corregiste la venta de las " + s.time, { ok: true });
      }
      d.close("ok");
      if (r.diff > 0) setTimeout(function () { FB.openCharge({ mode: "sale", total: r.diff, client: s.client, totals: { roundable: r.diff, fixed: 0, sum: r.diff, td: 0, rounding: 0, count: 1 }, onCharged: finish }); }, 260); else finish();
    });
  }

  /* Factura rechazada: cambiar el dato y reintentar (R10.7) */
  function retryInvoice(s) {
    var body = '<div class="sc-stack"><div class="notice error">' + FB.icon("circle-x", "icon") + '<span class="grow">ARCA dijo: ' + s.inv.reason + ".</span></div>" +
      '<div class="segmented block" role="radiogroup"><button class="is-selected" data-k="A">Factura A</button><button data-k="B">Factura B</button></div>' +
      '<div class="field" data-cuit><label for="rt-cuit">CUIT del cliente</label><input id="rt-cuit" class="input" inputmode="numeric" value="20-11111111-2"><div class="help">Se busca de nuevo en el padrón al reintentar.</div></div></div>';
    var d = FB.sheet({ icon: "refresh-cw", title: "Reintentar la factura", subtitle: "Venta de las " + s.time + " · " + FB.money(s.total), body: body,
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-dark" data-a="ok">' + FB.icon("refresh-cw", "icon-s") + "Reintentar</button>" });
    $$("[data-k]", d.el).forEach(function (b) { b.addEventListener("click", function () { $$("[data-k]", d.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); $("[data-cuit]", d.el).hidden = b.dataset.k === "B"; }); });
    $('[data-a="ok"]', d.el).addEventListener("click", function () {
      FB.busy(this, 1300, "Esperando a ARCA…", function () {
        var type = $("[data-k].is-selected", d.el).dataset.k; d.close("ok");
        s.inv = { type: type, number: type === "A" ? "0003-00000916" : "0003-00012459", status: "emitida" };
        s.events.push({ icon: "file-check", text: "<b>Factura reintentada</b>: ARCA la emitió.", who: FB.person().name, when: "Hoy 12:47" });
        renderAll(); FB.toast("ARCA emitió la factura " + type + " " + s.inv.number, { ok: true });
      });
    });
  }

  /* El «…» de la pantalla: actualizar, otro día, cambio sin la venta */
  function screenMenu() {
    var off = FB.offline(), items = [{ icon: "refresh-cw", label: "Actualizar", sub: "Al " + S.asof, disabled: off, onClick: function () { $('[data-act="refresh"]').click(); } }];
    if (FB.can("otherDays")) items.push({ icon: "calendar", label: "Otro día", sub: dayLabel(), onClick: pickDay });
    if (FB.can("exchangeNoSale")) items.push({ icon: "arrow-up-down", label: "Cambio sin la venta", sub: off ? "Necesita conexión" : "Lo que vuelve, a precio de hoy", disabled: off, onClick: function () { window.RETURNS.open({ noSale: true, onDone: renderAll }); } });
    FB.menu({ title: "Ventas del día", items: items });
  }
  function pickDay() {
    var days = [["today", "Hoy", "08/12"], ["yesterday", "Ayer", "07/12"], ["d6", "06/12", "El local estuvo cerrado"], ["d5", "05/12", ""], ["d4", "04/12", ""], ["d3", "03/12", ""], ["d2", "02/12", ""]];   // los últimos 7 días (R12.1)
    FB.menu({ title: "Otro día", subtitle: "Las ventas de ese día", items: days.map(function (x) {
      return { icon: "calendar", label: x[1], sub: x[2], disabled: x[0] === "d6", end: DAY === x[0] ? FB.icon("check", "icon-s") : "", onClick: function () { if (x[0] === "today" || x[0] === "yesterday") FB.reloadWith("day", x[0]); else FB.toast("En la maqueta solo están hoy y ayer", { icon: "info" }); } };
    }).concat(["sep", { icon: "calendar", label: "Elegir fecha", onClick: pickDate }]) });
  }
  // «Elegir fecha» (R12.1): cualquier día de antes, con el calendario del teléfono
  function pickDate() {
    var s = FB.sheet({ title: "Elegir fecha", icon: "calendar", body: '<div class="field"><label for="ts-date">El día</label><input id="ts-date" class="input" type="date" value="2026-12-08" max="2026-12-08"></div>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok">Ver ese día</button>' });
    $('[data-a="ok"]', s.el).addEventListener("click", function () {
      var v = $("#ts-date", s.el).value; s.close("ok");
      if (v === "2026-12-08") FB.reloadWith("day", "today"); else if (v === "2026-12-07") FB.reloadWith("day", "yesterday"); else FB.toast("En la maqueta solo están hoy y ayer", { icon: "info" });
    });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    DATA = build();
    if (FB.offline() && FB.state.conn !== "nowork") { DATA.today.unshift({ id: "u1", day: "today", date: "08/12", daysAgo: 0, time: "12:52", who: FB.person().name, client: null, lines: [L("Cinta de teflón 3/4\" × 10 m", "Sellador · SE-T34", 2, 1500)], adj: [], methods: [{ m: "cash", amount: 3000 }], inv: { type: "B", number: "", status: "pendiente" }, unsent: true, returned: [0], events: [], refunds: [], total: 3000 }); }
    // 15 · R10.5: una venta hecha sin conexión que espera que la acepten o la rechacen («Hecho sin conexión», 06): se ve «En revisión» y no se cambia
    if (Q.get("review") === "yes" && !FB.offline()) DATA.today.unshift({ id: "r1", day: "today", date: "08/12", daysAgo: 0, time: "12:44", who: FB.person().name, client: null, lines: [L("Cinta de teflón 3/4\" × 10 m", "Sellador · SE-T34", 4, 1500)], adj: [], methods: [{ m: "cash", amount: 6000 }], inv: { type: "B", number: "", status: "pendiente" }, review: true, offlineMade: true, returned: [0], events: [], refunds: [], total: 6000 });
    if (!canSearch()) { var sb = $("[data-searchbar]"); if (sb) sb.remove(); }
    var q = $("#ts-q");
    if (q) {
      var clr = $('[data-act="clear"]');
      q.addEventListener("input", function () { S.query = q.value; clr.hidden = !q.value; renderAll(); });
      clr.addEventListener("click", function () { q.value = ""; S.query = ""; clr.hidden = true; renderAll(); });
    }
    $('[data-act="screen-more"]').addEventListener("click", screenMenu);
    FB.addState({ id: "day", label: "Ventas del día", value: DAY, options: [["today", "Hoy, con ventas"], ["yesterday", "Ayer (caja cerrada)"], ["empty", "Todavía no hay ventas"]], onChange: function (v) { FB.reloadWith("day", v); } });
    FB.addState({ id: "open", label: "Abrir", value: Q.get("open") || "", options: [["", "La lista"], ["s9", "Una con reintegro sin hacer"], ["s7", "Una con la factura rechazada"], ["s4", "Una con la factura pendiente"], ["return", "Cambiar o devolver"], ["nosale", "Cambio sin la venta"]], onChange: function (v) { FB.reloadWith("open", v); } });
    FB.addState({ id: "review", label: "Lo hecho sin conexión", value: Q.get("review") || "no", options: [["no", "Todo aceptado"], ["yes", "Una venta «En revisión»"], ["late", "Una que llegó tarde para ARCA (factura con la fecha del día)"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("review", v); location.href = u.toString(); } });
    FB.on(function () { renderAll(); });
    renderAll();
    var o = Q.get("open");
    if (o === "return") setTimeout(function () { window.RETURNS.open({ sale: find("s4"), onDone: renderAll }); }, 350);
    else if (o === "nosale") setTimeout(function () { window.RETURNS.open({ noSale: true, onDone: renderAll }); }, 350);
    else if (o && find(o)) setTimeout(function () { openSale(find(o)); }, 300);
    else if (Q.get("review") === "late") setTimeout(function () { openSale(find("o2")); }, 300);
  });
  window.TODAY_SALES = { METHOD: METHOD, lineNet: lineNet, sumLines: sumLines };
})();
