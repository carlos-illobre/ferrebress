/* Versión 2 · La caja (14 · pantallas 1 a 6), lo que comparten la computadora y el celular:
     FB2.cash            los datos de la maqueta: la caja abierta, sus movimientos, lo esperado con su cuenta (R2.4),
                         los medios electrónicos, los cierres y quién puede qué (R1.2).
     FB2.cashMove(kind)  «Retiro», «Gasto» e «Ingreso» (pantalla 2): diálogo en la computadora, hoja en el celular.
     FB2.cashVoid(m)     anular un movimiento con su motivo (R3.7).
     FB2.cashAdjust(o)   «Ajuste de caja» (pantalla 6, R7.2).
     FB2.closingView(c)  el cierre guardado (pantalla 5): el html y sus acciones (WhatsApp, posnet, ajuste).
   Hoy es el martes 8/12/2026, 12:40. La caja está abierta desde el lunes 7 a las 20:05. */
(function () {
  "use strict";
  var DEV = FB2.device, S = FB2.S, money = FB2.money, icon = FB2.icon, esc = FB2.esc, big = DEV === "desktop";
  var me = FB2.PEOPLE[S.who].name;

  /* ---------------- Quién puede qué (R1.2). En la maqueta, el Vendedor anota y cierra, pero no ve los cierres. ---------------- */
  var SELLER_HAS = ["Mover dinero de la caja", "Cerrar la caja"];
  function can(p) {
    if (S["case"] === "noperm") return false;
    if (S["case"] === "mover") return SELLER_HAS.indexOf(p) >= 0;
    if (S.who === "admin") return true;
    return SELLER_HAS.indexOf(p) >= 0;
  }

  /* ---------------- Los ajustes de Administración (06 · R20.1) ---------------- */
  var CONF = { tope: 1000, fondo: 20000, daysUnclosed: 2 };
  var REASONS = ["Depósito en el banco", "Retiro del dueño", "Otro"];
  var CATS = ["Sueldos", "Alquiler", "Servicios", "Impuestos", "Flete", "Mantenimiento", "Otros"];
  if (S["case"] === "manycat") CATS = CATS.concat(["Limpieza", "Publicidad", "Comisiones del banco", "Seguros"]);

  /* ---------------- Los movimientos de la caja abierta, del más nuevo al más viejo ---------------- */
  var KIND = {
    sale: { name: "Venta en efectivo", icon: "cart", sign: 1, group: "sale" },
    collect: { name: "Cobro de cuenta corriente", icon: "receipt-money", sign: 1, group: "sale" },
    income: { name: "Ingreso", icon: "add-circle", sign: 1, group: "mine", own: true },
    withdraw: { name: "Retiro", icon: "money-hand", sign: -1, group: "mine", own: true },
    expense: { name: "Gasto", icon: "wallet", sign: -1, group: "mine", own: true },
    supplier: { name: "Pago a proveedor", icon: "building-retail", sign: -1, group: "other" },
    refund: { name: "Reintegro", icon: "arrow-reply", sign: -1, group: "other" },
    creditBack: { name: "Saldo a favor devuelto", icon: "savings", sign: -1, group: "other" },
    adjust: { name: "Ajuste de caja", icon: "arrow-swap", sign: 1, group: "other" }
  };
  var MOVES = [
    { id: "m12", t: "12:20", k: "expense", amt: 2000, what: "Flete", note: "Envío a Obras del Oeste", by: "Marcos Paz" },
    { id: "m11", t: "11:42", k: "sale", amt: 18500, what: "B 0003-00012431", by: "Marcos Paz", go: "today-sales" },
    { id: "m10", t: "11:05", k: "collect", amt: 40000, what: "Ramón Quiroga", by: "Lucía Ferreyra", go: "customer" },
    { id: "m9", t: "10:40", k: "withdraw", amt: 30000, what: "Depósito en el banco", by: "Lucía Ferreyra" },
    { id: "m8", t: "10:15", k: "supplier", amt: 8000, what: "Bulonera Centro", by: "Lucía Ferreyra", go: "supplier-account" },
    { id: "m7", t: "10:02", k: "refund", amt: 3000, what: "Devolución de la venta B 0003-00012380", by: "Ana Núñez", go: "today-sales" },
    { id: "m6", t: "9:48", k: "sale", amt: 25000, what: "B 0003-00012428 · el resto con débito", by: "Marcos Paz", go: "today-sales" },
    { id: "m5", t: "9:30", k: "income", amt: 5000, what: "Cambio del banco", by: "Lucía Ferreyra" },
    { id: "m4", t: "9:12", k: "expense", amt: 1500, what: "Mantenimiento", note: "Lamparitas del local", by: "Ana Núñez", voided: { by: "Lucía Ferreyra", t: "9:40", why: "Estaba repetido" } },
    { id: "m3", t: "9:05", k: "creditBack", amt: 1000, what: "Diego Paredes", by: "Ana Núñez", go: "customer" },
    { id: "m2", t: "8:50", k: "adjust", amt: 5000, what: "Corrige el cierre del sábado 5/12", note: "Un fajo quedó en el sobre del banco", by: "Lucía Ferreyra", ref: "c-0512" },
    { id: "m1", t: "8:35", k: "sale", amt: 12000, what: "B 0003-00012425", by: "Ana Núñez", go: "today-sales" }
  ];
  if (S["case"] === "empty") MOVES = [];
  if (FB2.offline() && S.ow) MOVES.unshift({ id: "m13", t: "12:34", k: "withdraw", amt: 10000, what: "Retiro del dueño", by: me, pending: true });

  var OPEN = S["case"] === "unclosed"
    ? { since: "viernes 4/12 a las 20:12", sinceShort: "Vie 4/12 20:12", by: "Lucía Ferreyra", left: 20000, unclosed: "el viernes 4", days: 4 }
    : { since: "lunes 7/12 a las 20:05", sinceShort: "Lun 7/12 20:05", by: "Lucía Ferreyra", left: 20000 };

  function signed(m) { return KIND[m.k].sign * m.amt * (m.k === "adjust" && m.minus ? -1 : 1); }
  function live(list) { return (list || MOVES).filter(function (m) { return !m.voided; }); }
  /* Lo esperado y su cuenta (R2.4): el fondo, lo que suma y lo que resta */
  function expected(list) {
    var L = live(list), sum = function (k) { return L.filter(function (m) { return m.k === k; }).reduce(function (a, m) { return a + signed(m); }, 0); };
    var rows = [
      ["Fondo que quedó del cierre anterior", OPEN.left, "drawer"],
      ["Ventas en efectivo, sin el vuelto", sum("sale"), "cart"],
      ["Cobros de cuenta corriente en efectivo", sum("collect"), "receipt-money"],
      ["Ingresos", sum("income"), "add-circle"],
      ["Ajustes de caja", sum("adjust"), "arrow-swap"],
      ["Retiros", sum("withdraw"), "money-hand"],
      ["Gastos de la caja", sum("expense"), "wallet"],
      ["Pagos a proveedores", sum("supplier"), "building-retail"],
      ["Reintegros en efectivo", sum("refund"), "arrow-reply"],
      ["Saldo a favor devuelto", sum("creditBack"), "savings"]
    ];
    var total = rows.reduce(function (a, r) { return a + r[1]; }, 0);
    return { rows: rows.filter(function (r, i) { return i === 0 || r[1] !== 0; }), total: total };
  }
  function accountHtml(e, o) {
    o = o || {};
    return '<div class="cx-acc">' + e.rows.map(function (r, i) {
      return '<div class="cx-acc-r">' + icon(r[2], "ic-16") + "<span>" + esc(r[0]) + '</span><b class="money ' + (i && r[1] < 0 ? "neg" : "") + '">' + (i ? (r[1] < 0 ? "− " : "+ ") + money(Math.abs(r[1])) : money(r[1])) + "</b></div>";
    }).join("") + '<div class="cx-acc-r total"><span>' + esc(o.totalLabel || "Debería haber") + '</span><b class="money">' + money(e.total) + "</b></div></div>";
  }

  /* Los medios electrónicos hasta ahora (R6.1, R8.4) */
  var ELEC = [
    { name: "Débito", icon: "payment", n: 2, amt: 27000 },
    { name: "Crédito en 1 cuota", icon: "wallet-credit-card", n: 1, amt: 36000 },
    { name: "Crédito en 3 cuotas", icon: "wallet-credit-card", n: 1, amt: 45000 },
    { name: "Transferencia o QR", icon: "qr-code", n: 2, amt: 234000, note: "$ 20.000 de un cobro de cuenta corriente" }
  ];
  var APART = [{ name: "Vendido en cuenta corriente", icon: "receipt", n: 1, amt: 62000 }, { name: "Pagado con saldo a favor", icon: "savings", n: 0, amt: 0 }];
  var BY_PERSON = [
    { name: "Lucía Ferreyra", cash: 40000, debit: 0, credit: 36000, transfer: 234000, account: 0 },
    { name: "Marcos Paz", cash: 43500, debit: 20000, credit: 45000, transfer: 0, account: 62000 },
    { name: "Ana Núñez", cash: 12000, debit: 7000, credit: 0, transfer: 0, account: 0 }
  ];
  var PENDING_REFUNDS = [
    { what: "Reintegro de la venta B 0003-00012377", pay: "Débito", amt: 6500, from: "Lun 7/12", done: false },
    { what: "Pago de Taller Los Hornos anulado", pay: "Transferencia o QR", amt: 20000, from: "Vie 4/12", done: false }
  ];

  /* ---------------- Los cierres (R8.2): del más nuevo al más viejo ---------------- */
  function cl(id, day, at, by, counted, expected, o) { o = o || {}; return { id: id, day: day, at: at, by: by, counted: counted, expected: expected, diff: counted - expected, recounts: o.recounts || [counted], note: o.note || "", left: o.left == null ? 20000 : o.left, from: o.from, marks: o.marks || [], posnet: o.posnet === undefined ? { posnet: 108000, bank: 214000, okP: true, okB: true } : o.posnet, late: o.late || null, adjusts: o.adjusts || [] }; }
  var CLOSINGS = [
    cl("c-0712b", "Lun 7/12", "20:05", "Lucía Ferreyra", 61200, 61200, { from: "Lun 7/12 13:02" }),
    cl("c-0712a", "Lun 7/12", "13:02", "Marcos Paz", 38400, 38400, { from: "Sáb 5/12 13:10", posnet: null }),
    cl("c-0512", "Sáb 5/12", "13:10", "Marcos Paz", 48000, 53000, { from: "Vie 4/12 20:12", recounts: [47000, 48000], note: "Faltan cinco mil, contamos dos veces. Mañana lo veo con Lucía.", marks: ["adjust"],
      adjusts: [{ t: "Mar 8/12 8:50", by: "Lucía Ferreyra", amt: 5000, why: "Un fajo quedó en el sobre del banco" }] }),
    cl("c-0412", "Vie 4/12", "20:12", "Lucía Ferreyra", 92300, 91800, { from: "Jue 3/12 20:02", note: "Sobró de un vuelto" }),
    cl("c-0312", "Jue 3/12", "20:02", "Ana Núñez", 70150, 70150, { from: "Mié 2/12 20:20" }),
    cl("c-0212", "Mié 2/12", "20:20", "Lucía Ferreyra", 55000, 56700, { from: "Mar 1/12 19:58", marks: ["late"], recounts: [55000],
      late: { items: [{ t: "17:55", what: "Gasto · Flete, hecho sin conexión", by: "Tomás Rivas", amt: -1700 }], newDiff: 0 } }),
    cl("c-0112", "Mar 1/12", "19:58", "Marcos Paz", 64000, 64000, { from: "Lun 30/11 20:10", posnet: null }),
    cl("c-3011", "Lun 30/11", "20:10", "Lucía Ferreyra", 58900, 59100, { from: "Sáb 28/11 13:05" }),
    cl("c-2811", "Sáb 28/11", "13:05", "Ana Núñez", 41000, 41000, { from: "Vie 27/11 20:00" }),
    cl("c-2711", "Vie 27/11", "20:00", "Lucía Ferreyra", 88300, 88800, { from: "Jue 26/11 19:50", posnet: { posnet: 90000, bank: 120000, okP: false, diffP: -1500, okB: true } })
  ];
  function closing(id) { return CLOSINGS.filter(function (c) { return c.id === id; })[0] || null; }
  function diffText(d) { return d === 0 ? "Da justo" : d > 0 ? "Sobran " + money(d) : "Faltan " + money(-d); }
  function diffTag(d, o) {
    o = o || {};
    if (d === 0) return '<span class="tag ok">' + icon("checkmark-circle") + "Da justo</span>";
    var over = Math.abs(d) > CONF.tope;
    return '<span class="tag ' + (over ? "bad" : "warn") + '">' + icon(over ? "error-circle" : "warning") + (o.short ? (d > 0 ? "+ " : "− ") + money(Math.abs(d)) : diffText(d)) + "</span>";
  }

  /* ---------------- Un importe que tipea la persona ---------------- */
  function parse(s) {
    s = String(s || "").replace(/\$|\s/g, "");
    if (!s) return null;
    if (/,/.test(s)) s = s.replace(/\./g, "").replace(",", "."); else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
    var n = Number(s); return isFinite(n) ? n : NaN;
  }
  function fmtInput(n) { return n == null || isNaN(n) ? "" : String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function moneyField(id, o) {
    o = o || {};
    return '<div class="field"><label for="' + id + '">' + esc(o.label || "Importe") + '</label><div class="input ' + (big ? "xl" : "touch") + ' cx-money"><span class="cx-cur">$</span><input id="' + id + '" inputmode="decimal" autocomplete="off" value="' + esc(o.value || "") + '" placeholder="0"' + (big && o.autofocus !== false ? " autofocus" : "") + "></div>" +
      '<span class="cx-err" data-err="' + id + '"></span>' + (o.hint ? '<span class="hint">' + o.hint + "</span>" : "") + "</div>";
  }
  function setErr(root, id, msg) { var e = root.querySelector('[data-err="' + id + '"]'); if (!e) return; e.innerHTML = msg ? '<span class="err">' + icon("error-circle") + esc(msg) + "</span>" : ""; var i = root.querySelector("#" + id); if (i) i.closest(".input").classList.toggle("invalid", !!msg); }

  /* Las pastillas para elegir (motivo, categoría, suma o resta) */
  function pills(name, opts, cur) {
    return '<div class="cx-pills" role="radiogroup" data-pills="' + name + '">' + opts.map(function (o) { var v = typeof o === "string" ? o : o[0], l = typeof o === "string" ? o : o[1], ic = typeof o === "string" ? null : o[2]; return '<button type="button" role="radio" data-v="' + esc(v) + '" aria-checked="' + (v === cur) + '">' + (ic ? icon(ic, "ic-16") : "") + esc(l) + "</button>"; }).join("") + "</div>";
  }
  function wirePills(root, name, onPick) {
    FB2.$$('[data-pills="' + name + '"] button', root).forEach(function (b) { b.onclick = function () { FB2.$$('[data-pills="' + name + '"] button', root).forEach(function (x) { x.setAttribute("aria-checked", x === b); }); onPick(b.dataset.v); }; });
  }
  /* La categoría (R14.8): en el celular, hasta 8 son botones; con más, una lista con búsqueda */
  function catPicker(cur) {
    if (DEV === "phone" && CATS.length > 8) return '<button type="button" class="input touch cx-catpick" data-a="catpick">' + icon("tag") + '<span class="grow" style="text-align:left">' + (cur ? esc(cur) : '<span class="faint">Elegí la categoría</span>') + "</span>" + icon("chevron-down", "ic-16") + "</button>";
    return pills("cat", CATS, cur);
  }
  function catSearch(onPick) {
    var sh = FB2.sheet({ title: "Categoría", body: '<div class="input touch" style="margin-bottom:10px">' + icon("search") + '<input placeholder="Buscar" data-q></div><div class="p-list cx-catlist"></div>' });
    var list = sh.el.querySelector(".cx-catlist"), q = sh.el.querySelector("[data-q]");
    function draw() { var v = q.value.toLowerCase(); list.innerHTML = CATS.filter(function (c) { return c.toLowerCase().indexOf(v) >= 0; }).map(function (c) { return '<button class="p-row" data-c="' + esc(c) + '" style="width:100%;border-left:0;border-right:0;border-top:0;text-align:left;background:#fff"><span class="grow t1">' + esc(c) + "</span></button>"; }).join("") || '<p class="muted" style="padding:14px">Ninguna</p>';
      FB2.$$("[data-c]", list).forEach(function (b) { b.onclick = function () { sh.close(); onPick(b.dataset.c); }; }); }
    q.oninput = draw; draw();
  }

  /* ======================= «Retiro», «Gasto» e «Ingreso» (pantalla 2) ======================= */
  var MOVE_TXT = {
    withdraw: { title: "Retiro", help: "Plata que sale del cajón: un depósito en el banco, lo que se lleva el dueño u otra cosa. Resta de lo que debería haber." },
    expense: { title: "Gasto", help: "Algo que se pagó con el efectivo del cajón. Resta de lo que debería haber y aparece en Negocio → Gastos." },
    income: { title: "Ingreso", help: "Plata que entra al cajón sin ser una venta, como el cambio que se trae del banco. Suma a lo que debería haber." }
  };
  function cashMove(kind, o) {
    o = o || {};
    var st = { kind: kind, reason: null, cat: null };
    var foot = '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="save">' + icon("checkmark") + "Guardar" + (big ? ' <span class="kbd on-brand">Enter</span>' : "") + "</button>";
    var l = big ? FB2.dialog({ title: "Anotar en la caja", icon: "money", body: "", foot: foot }) : FB2.sheet({ title: "Anotar en la caja", body: "", foot: foot });
    l.el.classList.add("cx-move");
    function body() {
      var T = MOVE_TXT[st.kind], html = pills("kind", [["withdraw", "Retiro", "money-hand"], ["expense", "Gasto", "wallet"], ["income", "Ingreso", "add-circle"]], st.kind);
      if (big) html += '<p class="cx-help">' + esc(T.help) + "</p>";
      html += moneyField("cx-amt", { value: st.amt || "" });
      if (st.kind === "withdraw") html += '<div class="field"><span class="label">Motivo</span>' + pills("reason", REASONS, st.reason) + '<span class="cx-err" data-err="cx-reason"></span></div>' +
        '<div class="field"' + (st.reason === "Otro" ? "" : " hidden") + ' data-notef><label for="cx-note">Nota</label><div class="input ' + (big ? "" : "touch") + '"><input id="cx-note" value="' + esc(st.note || "") + '" placeholder="' + (big ? "Para qué se sacó, por ejemplo: pago al plomero del local" : "Para qué") + '"></div><span class="cx-err" data-err="cx-note"></span></div>';
      if (st.kind === "expense") html += '<div class="field"><span class="label">Categoría</span>' + catPicker(st.cat) + '<span class="cx-err" data-err="cx-cat"></span>' + (big ? '<span class="hint">La lista la arma Administración. Es la misma de Negocio → Gastos.</span>' : "") + "</div>" +
        '<div class="field"><label for="cx-note">Nota <span class="faint">(si querés)</span></label><div class="input ' + (big ? "" : "touch") + '"><input id="cx-note" value="' + esc(st.note || "") + '" placeholder="' + (big ? "Por ejemplo: envío a Obras del Oeste" : "Nota") + '"></div></div>';
      if (st.kind === "income") html += '<div class="field"><label for="cx-why">Motivo</label><div class="input ' + (big ? "" : "touch") + '"><input id="cx-why" value="' + esc(st.why || "") + '" placeholder="' + (big ? "Por ejemplo: cambio del banco" : "Motivo") + '"></div><span class="cx-err" data-err="cx-why"></span></div>';
      if (FB2.offline() && S.ow) html += '<div class="msgbar warn">' + icon("cloud-off") + '<span class="grow">' + (big ? "Sin conexión: se guarda en esta computadora como «Sin mandar» y sale solo cuando vuelva." : "Queda «Sin mandar».") + "</span></div>";
      l.body.innerHTML = '<div class="cx-form">' + html + "</div>"; FB2.iconize(l.body);
      wirePills(l.body, "kind", function (v) { keep(); st.kind = v; body(); });
      wirePills(l.body, "reason", function (v) { st.reason = v; l.body.querySelector("[data-notef]").hidden = v !== "Otro"; setErr(l.body, "cx-reason"); if (v === "Otro" && big) l.body.querySelector("#cx-note").focus(); });
      wirePills(l.body, "cat", function (v) { st.cat = v; setErr(l.body, "cx-cat"); });
      var cp = l.body.querySelector("[data-a=catpick]"); if (cp) cp.onclick = function () { keep(); catSearch(function (c) { st.cat = c; body(); }); };
      var a = l.body.querySelector("#cx-amt");
      a.oninput = function () { setErr(l.body, "cx-amt"); };
      if (big) setTimeout(function () { a.focus(); }, 40);
    }
    function keep() { var a = l.body.querySelector("#cx-amt"), n = l.body.querySelector("#cx-note"), w = l.body.querySelector("#cx-why"); st.amt = a ? a.value : st.amt; if (n) st.note = n.value; if (w) st.why = w.value; }
    function save() {
      keep();
      var v = parse(st.amt), ok = true;
      if (v == null || isNaN(v) || v <= 0) { setErr(l.body, "cx-amt", "Va un importe mayor que cero, por ejemplo 30.000"); ok = false; }
      if (st.kind === "withdraw" && !st.reason) { setErr(l.body, "cx-reason", "Elegí el motivo"); ok = false; }
      if (st.kind === "withdraw" && st.reason === "Otro" && !(st.note || "").trim()) { setErr(l.body, "cx-note", "Con «Otro», contá para qué se sacó"); ok = false; }
      if (st.kind === "expense" && !st.cat) { setErr(l.body, "cx-cat", "Elegí la categoría"); ok = false; }
      if (st.kind === "income" && !(st.why || "").trim()) { setErr(l.body, "cx-why", "Escribí el motivo"); ok = false; }
      if (!ok) return;
      var m = { id: "n" + Date.now(), t: "12:41", k: st.kind, amt: v, by: me, fresh: true, pending: FB2.offline(),
        what: st.kind === "withdraw" ? st.reason : st.kind === "expense" ? st.cat : st.why, note: st.kind === "income" ? "" : (st.note || "") };
      l.close();
      MOVES.unshift(m);
      if (o.onSave) o.onSave(m);
      FB2.toast(esc(KIND[m.k].name) + " de " + money(v) + (m.pending ? " guardado: sale cuando vuelva la conexión." : " anotado."), { undo: function () { MOVES.splice(MOVES.indexOf(m), 1); if (o.onSave) o.onSave(null); } });
    }
    body();
    l.el.querySelector("[data-a=save]").onclick = save;
    l.el.addEventListener("keydown", function (e) { if (e.key === "Enter" && big && e.target.tagName === "INPUT") { e.preventDefault(); save(); } });
    return l;
  }

  /* ======================= Anular (R3.7): con motivo, con conexión ======================= */
  function cashVoid(m, onDone) {
    var d = FB2.dialog({ title: "Anular " + KIND[m.k].name.toLowerCase(), icon: "dismiss-circle",
      body: '<div class="cx-form"><p>' + (big ? "Deja de contar en lo que debería haber" + (m.k === "expense" ? " y en los gastos del negocio" : "") + ". Queda a la vista como anulado, con tu nombre y el motivo." : "Deja de contar y queda como anulado.") + "</p>" +
        '<div class="cx-void-what">' + icon(KIND[m.k].icon) + "<span><b>" + esc(KIND[m.k].name) + " · " + money(m.amt) + '</b><span class="hint">' + esc(m.what) + " · " + esc(m.by) + " · " + m.t + "</span></span></div>" +
        '<div class="field"><label for="cx-vwhy">Motivo</label><div class="input ' + (big ? "" : "touch") + '"><input id="cx-vwhy" placeholder="' + (big ? "Por ejemplo: estaba repetido" : "Motivo") + '"></div><span class="cx-err" data-err="cx-vwhy"></span></div></div>',
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary danger" data-a="ok">Anular</button>' });
    d.el.querySelector("[data-a=ok]").style.background = "var(--bad)";
    if (big) setTimeout(function () { d.el.querySelector("#cx-vwhy").focus(); }, 40);
    function ok() { var w = d.el.querySelector("#cx-vwhy").value.trim(); if (!w) { setErr(d.el, "cx-vwhy", "Escribí por qué se anula"); return; } d.close(); m.voided = { by: me, t: "12:41", why: w }; if (onDone) onDone(); FB2.toast(esc(KIND[m.k].name) + " anulado.", { kind: "info", icon: "dismiss-circle" }); }
    d.el.querySelector("[data-a=ok]").onclick = ok;
    d.el.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ok(); } });
  }

  /* ======================= «Ajuste de caja» (pantalla 6, R7.2) ======================= */
  function cashAdjust(o) {
    o = o || {};
    var st = { sign: "plus", ref: o.ref || "" };
    var foot = '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="save">' + icon("checkmark") + "Guardar el ajuste</button>";
    var l = big ? FB2.dialog({ title: "Ajuste de caja", icon: "arrow-swap", body: "", foot: foot }) : FB2.sheet({ title: "Ajuste de caja", body: "", foot: foot });
    var opts = CLOSINGS.slice(0, 6).map(function (c) { return '<option value="' + c.id + '"' + (c.id === st.ref ? " selected" : "") + ">" + c.day + " " + c.at + " · " + esc(c.by) + " · " + diffText(c.diff) + "</option>"; }).join("");
    l.body.innerHTML = '<div class="cx-form">' + (big ? '<p class="cx-help">Corrige un cierre ya guardado sin cambiarlo: el ajuste entra en la caja abierta, suma o resta a lo que debería haber, y el cierre queda marcado «con ajuste».</p>' : "") +
      pills("sign", [["plus", "Suma", "add"], ["minus", "Resta", "subtract"]], st.sign) + moneyField("cx-aamt", {}) +
      '<div class="field"><label for="cx-awhy">Motivo</label><div class="input ' + (big ? "" : "touch") + '"><input id="cx-awhy" placeholder="' + (big ? "Por ejemplo: un fajo quedó en el sobre del banco" : "Motivo") + '"></div><span class="cx-err" data-err="cx-awhy"></span></div>' +
      '<div class="field"><label for="cx-aref">El cierre que corrige</label><div class="input ' + (big ? "" : "touch") + '"><select id="cx-aref"' + (o.ref ? " disabled" : "") + '><option value="">Elegí el cierre</option>' + opts + '</select></div><span class="cx-err" data-err="cx-aref"></span>' + (o.ref && big ? '<span class="hint">Ya elegido: lo abriste desde ese cierre.</span>' : "") + "</div></div>";
    FB2.iconize(l.body);
    wirePills(l.body, "sign", function (v) { st.sign = v; });
    if (big) setTimeout(function () { l.body.querySelector("#cx-aamt").focus(); }, 40);
    function save() {
      var v = parse(l.body.querySelector("#cx-aamt").value), w = l.body.querySelector("#cx-awhy").value.trim(), r = l.body.querySelector("#cx-aref").value, ok = true;
      if (v == null || isNaN(v) || v <= 0) { setErr(l.body, "cx-aamt", "Va un importe mayor que cero"); ok = false; } else setErr(l.body, "cx-aamt");
      if (!w) { setErr(l.body, "cx-awhy", "El motivo es obligatorio"); ok = false; } else setErr(l.body, "cx-awhy");
      if (!r) { setErr(l.body, "cx-aref", "Elegí el cierre que corrige"); ok = false; } else setErr(l.body, "cx-aref");
      if (!ok) return;
      var c = closing(r), m = { id: "a" + Date.now(), t: "12:41", k: "adjust", amt: v, minus: st.sign === "minus", what: "Corrige el cierre del " + c.day.toLowerCase().replace("lun", "lunes").replace("sáb", "sábado").replace("vie", "viernes"), note: w, by: me, ref: r, fresh: true };
      l.close(); MOVES.unshift(m);
      var had = c.marks.indexOf("adjust") >= 0; if (!had) c.marks.push("adjust");
      c.adjusts.push({ t: "Mar 8/12 12:41", by: me, amt: st.sign === "minus" ? -v : v, why: w });
      if (o.onSave) o.onSave(m);
      FB2.toast("Ajuste de " + (st.sign === "minus" ? "− " : "+ ") + money(v) + " anotado en la caja abierta. El cierre del " + c.day + " queda «con ajuste».", { undo: function () { MOVES.splice(MOVES.indexOf(m), 1); c.adjusts.pop(); if (!had) c.marks.splice(c.marks.indexOf("adjust"), 1); if (o.onSave) o.onSave(null); } });
    }
    l.el.querySelector("[data-a=save]").onclick = save;
    l.el.addEventListener("keydown", function (e) { if (e.key === "Enter" && big && e.target.tagName === "INPUT") { e.preventDefault(); save(); } });
  }

  /* ======================= El cierre guardado (pantalla 5, R8.3) ======================= */
  function groups(c) {
    var start = 20000, collect = Math.round(c.expected * 0.18 / 100) * 100, income = 5000, withdraw = Math.round(c.expected * 0.3 / 1000) * 1000, expense = 2500, supplier = c.id === "c-0412" ? 12000 : 0;
    var sales = c.expected - start - collect - income + withdraw + expense + supplier;
    return [["Fondo que quedó del cierre anterior", start, "drawer", 0], ["Ventas en efectivo", sales, "cart", 14], ["Cobros de cuenta corriente", collect, "receipt-money", 2], ["Ingresos", income, "add-circle", 1],
      ["Retiros", -withdraw, "money-hand", 1], ["Gastos", -expense, "wallet", 2], ["Pagos a proveedores", -supplier, "building-retail", supplier ? 1 : 0]].filter(function (g) { return g[1] !== 0; });
  }
  function closingView(c, o) {
    o = o || {};
    var e = c.account || { rows: groups(c).map(function (g) { return [g[0] + (g[3] > 1 ? " (" + g[3] + ")" : ""), g[1], g[2]]; }), total: c.expected };
    var head = '<div class="cx-cv-head"><div class="cx-cv-big"><span class="hint">Contado</span><b class="money">' + money(c.counted) + '</b></div><div class="cx-cv-big"><span class="hint">Debería haber</span><b class="money">' + (c.pendingSend ? "—" : money(c.expected)) + '</b></div><div class="cx-cv-big"><span class="hint">Diferencia</span>' + (c.pendingSend ? '<span class="tag">' + icon("cloud-off") + "Al volver la conexión</span>" : diffTag(c.diff)) + "</div></div>";
    var facts = '<dl class="kv cx-kv"><dt>Cerró</dt><dd>' + esc(c.by) + " · " + c.day + " " + c.at + "</dd><dt>Cubre desde</dt><dd>" + esc(c.from || "—") + "</dd><dt>Se contó</dt><dd>" + (c.recounts.length === 1 ? "una vez" : c.recounts.length + " veces: " + c.recounts.map(money).join(" y ")) + "</dd>" +
      "<dt>Quedó en el cajón</dt><dd>" + money(c.left) + "</dd><dt>Se sacó</dt><dd>" + money(c.counted - c.left) + "</dd></dl>";
    var note = c.note ? '<div class="cx-note">' + icon("note", "ic-16") + "<span>«" + esc(c.note) + "»</span></div>" : "";
    var over = Math.abs(c.diff) > CONF.tope && !c.pendingSend ? '<div class="msgbar warn">' + icon("warning") + '<span class="grow">' + (big ? "La diferencia pasa el tope de " + money(CONF.tope) + ": se guardó igual y quedó en Administración → Anomalías para revisarla." : "Pasa el tope: quedó en Anomalías.") + "</span></div>" : "";
    var pend = c.pendingSend ? '<div class="msgbar warn">' + icon("cloud-off") + '<span class="grow"><b>Sin mandar.</b> ' + (big ? "Lo que debería haber y la diferencia se ven cuando vuelva la conexión: dependen de lo que cobraron los demás. Te avisa cuando llegue." : "La diferencia, al volver la conexión.") + "</span></div>" : "";
    var late = c.late ? '<section class="cx-sec"><h3>' + icon("clock") + "Llegó después del cierre</h3>" + c.late.items.map(function (i) { return '<div class="cx-line"><span>' + i.t + " · " + esc(i.what) + ' <span class="faint">· ' + esc(i.by) + '</span></span><b class="money">' + (i.amt < 0 ? "− " : "+ ") + money(Math.abs(i.amt)) + "</b></div>"; }).join("") +
      '<div class="cx-line total"><span>Con eso, la diferencia queda</span>' + diffTag(c.late.newDiff) + "</div></section>" : "";
    var moves = '<section class="cx-sec"><h3>' + icon("text-bullet-list-square") + "Los movimientos, por tipo</h3>" + accountHtml(e, { totalLabel: "Debería haber" }) + "</section>";
    var elec = '<section class="cx-sec"><h3>' + icon("payment") + "Medios electrónicos</h3>" + ELEC.map(function (x) { return '<div class="cx-line"><span>' + esc(x.name) + ' <span class="faint">· ' + x.n + (x.n === 1 ? " operación" : " operaciones") + '</span></span><b class="money">' + money(x.amt) + "</b></div>"; }).join("") +
      APART.map(function (x) { return '<div class="cx-line soft"><span>' + esc(x.name) + '</span><b class="money">' + money(x.amt) + "</b></div>"; }).join("") + "</section>";
    var people = '<section class="cx-sec"><h3>' + icon("people") + "Lo cobrado por cada persona</h3>" + BY_PERSON.map(function (p) { return '<div class="cx-line"><span>' + esc(p.name) + ' <span class="faint">· efectivo ' + money(p.cash) + (p.debit ? " · débito " + money(p.debit) : "") + (p.credit ? " · crédito " + money(p.credit) : "") + (p.transfer ? " · transf. " + money(p.transfer) : "") + '</span></span><b class="money">' + money(p.cash + p.debit + p.credit + p.transfer) + "</b></div>"; }).join("") + "</section>";
    var P = c.posnet;
    var posnet = '<section class="cx-sec" data-posnet><h3>' + icon("calculator") + "Con el posnet y el banco</h3>" + (P ? '<div class="cx-line"><span>Posnet ' + money(P.posnet) + ' <span class="faint">contra débito y crédito</span></span>' + (P.okP ? '<span class="tag ok">' + icon("checkmark-circle") + "Coincide</span>" : '<span class="tag bad">' + icon("error-circle") + "Difiere " + money(Math.abs(P.diffP)) + "</span>") + "</div>" +
      '<div class="cx-line"><span>Banco ' + money(P.bank) + ' <span class="faint">contra transferencia o QR</span></span>' + (P.okB ? '<span class="tag ok">' + icon("checkmark-circle") + "Coincide</span>" : '<span class="tag bad">' + icon("error-circle") + "Difiere</span>") + "</div>"
      : '<div class="cx-line"><span class="muted">Sin comparar</span>' + (o.canCompare !== false ? '<button class="btn" data-a="compare">' + icon("calculator") + "Comparar ahora</button>" : "") + "</div>") + "</section>";
    var refunds = '<section class="cx-sec"><h3>' + icon("arrow-reply") + "Reintegros electrónicos pendientes</h3>" + PENDING_REFUNDS.map(function (r) { return '<div class="cx-line"><span>' + esc(r.what) + ' <span class="faint">· ' + esc(r.pay) + " · desde " + r.from + '</span></span><b class="money">' + money(r.amt) + "</b></div>"; }).join("") + "</section>";
    var adj = c.adjusts.length ? '<section class="cx-sec"><h3>' + icon("arrow-swap") + "Ajustes que lo corrigen</h3>" + c.adjusts.map(function (a) { return '<div class="cx-line"><span>' + a.t + " · " + esc(a.why) + ' <span class="faint">· ' + esc(a.by) + '</span></span><b class="money">' + (a.amt < 0 ? "− " : "+ ") + money(Math.abs(a.amt)) + "</b></div>"; }).join("") + "</section>" : "";
    if (c.pendingSend) return '<div class="cx-cv">' + pend + head + facts + note + "</div>";
    if (o.wide) return '<div class="cx-cv wide"><div class="cx-cv">' + over + head + facts + note + late + adj + moves + '</div><div class="cx-cv">' + elec + people + posnet + refunds + "</div></div>";
    return '<div class="cx-cv">' + over + head + facts + note + late + adj + moves + (big ? '<div class="cx-cv-2">' + elec + people + "</div>" : elec + people) + posnet + refunds + "</div>";
  }
  function wireClosing(root, c, redraw) {
    var cp = root.querySelector("[data-a=compare]"); if (cp) cp.onclick = function () { comparePosnet(c, redraw); };
  }
  /* La comparación con el posnet y el banco (R6.3), después del cierre */
  function comparePosnet(c, redraw) {
    var d = FB2.dialog({ title: "Comparar con el posnet y el banco", icon: "calculator", body: '<div class="cx-form">' + (big ? '<p class="cx-help">Tipeá el total del cierre del posnet y lo que entró por transferencia o QR. Es opcional; si la diferencia pasa el tope de ' + money(CONF.tope) + ", queda para revisar.</p>" : "") +
      moneyField("cx-pos", { label: "Total del posnet", hint: big ? "Se compara con débito más crédito: " + money(108000) : "" }) + moneyField("cx-bank", { label: "Entró por transferencia o QR", autofocus: false, hint: big ? "Se compara con " + money(234000) : "" }) + "</div>",
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok" data-net>Guardar</button>' });
    d.el.querySelector("[data-a=ok]").onclick = function () { var p = parse(d.el.querySelector("#cx-pos").value) || 108000, b = parse(d.el.querySelector("#cx-bank").value) || 234000; d.close(); c.posnet = { posnet: p, bank: b, okP: p === 108000, diffP: p - 108000, okB: b === 234000 }; if (redraw) redraw(); FB2.toast("Comparación guardada.", {}); };
  }
  /* El resumen por WhatsApp (R8.5): lo contado, la diferencia y el enlace */
  function sendClosing(c) {
    var msg = "Cierre de caja " + c.day + " " + c.at + ". Contado " + money(c.counted) + ". " + diffText(c.diff) + ". Resumen: ferrebress.example/c/7Hk2";
    var d = FB2.dialog({ title: "Mandar el resumen", icon: "chat", body: '<div class="cx-form">' + (big ? '<p class="cx-help">Se abre WhatsApp con este mensaje y el enlace al PDF del cierre. Vos elegís a quién y tocás «Enviar».</p>' : "") + '<div class="cx-wa">' + esc(msg) + "</div>" + (big ? '<span class="hint">El PDF tiene lo contado, lo esperado, la diferencia y su nota, el fondo, lo que se sacó, los totales por tipo y los medios electrónicos. El enlace vence a los 30 días.</span>' : "") + "</div>",
      foot: '<button class="btn" data-a="pdf" data-net>' + icon("arrow-download") + 'Bajar el PDF</button><button class="btn primary" data-a="wa" data-net' + (big ? ' data-key="W"' : "") + ">" + icon("chat") + "Abrir WhatsApp</button>" });
    d.el.querySelector("[data-a=wa]").onclick = function () { d.close(); FB2.toast("Se abrió WhatsApp con el resumen. Falta elegir a quién y tocar «Enviar».", { kind: "info", icon: "chat" }); };
    d.el.querySelector("[data-a=pdf]").onclick = function () { d.close(); FB2.toast("Bajaste el resumen del cierre del " + c.day + ".", {}); };
  }

  FB2.cash = { can: can, CONF: CONF, KIND: KIND, CATS: CATS, REASONS: REASONS, moves: function () { return MOVES; }, live: live, open: OPEN, expected: expected, accountHtml: accountHtml, signed: signed,
    ELEC: ELEC, APART: APART, BY_PERSON: BY_PERSON, PENDING_REFUNDS: PENDING_REFUNDS, CLOSINGS: CLOSINGS, closing: closing, diffText: diffText, diffTag: diffTag,
    parse: parse, fmtInput: fmtInput, moneyField: moneyField, setErr: setErr, pills: pills, wirePills: wirePills, catPicker: catPicker, catSearch: catSearch, me: me };
  FB2.cashMove = cashMove; FB2.cashVoid = cashVoid; FB2.cashAdjust = cashAdjust;
  FB2.closingView = closingView; FB2.wireClosing = wireClosing; FB2.sendClosing = sendClosing; FB2.comparePosnet = comparePosnet;
})();
