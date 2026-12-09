/* cash-register · Caja → Caja (14 · pantallas 1 y 2): la caja abierta.
   El cajón de la registradora, visto desde arriba, con los billetes en sus compartimentos y el visor verde que
   dice cuánto debería haber. Al lado, el rollo de papel de la registradora: cada movimiento es un renglón
   impreso, del más nuevo al más viejo. Abajo del cajón, las tres cosas que se hacen con la plata: el sobre del
   retiro, la boleta pinchada del gasto y el billete que entra. La llave cierra la caja.
   Quien no tiene «Ver los cierres de caja» ve el cajón con la tapa puesta: solo sus retiros, gastos e ingresos. */
(function () {
  "use strict";
  var V3 = window.V3, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, money = V3.money, esc = V3.esc, PH = V3.device === "phone";
  var C = V3.S["case"];
  var SEE = V3.can("Ver los cierres de caja"), MOVE = V3.can("Mover dinero de la caja"), CLOSE = V3.can("Cerrar la caja"), ADJ = V3.can("Ajustar la caja");
  var FUND = 20000;
  var KINDS = {
    sale: { name: "Venta en efectivo", sign: 1, ico: "sell", tone: "cash", go: "today-sales", goLabel: "Ver la venta" },
    collect: { name: "Cobro de cuenta corriente", sign: 1, ico: "people", tone: "account", go: "customer", goLabel: "Ver el pago del cliente" },
    refund: { name: "Reintegro de una devolución", sign: -1, ico: "undo", tone: "red", go: "today-sales", goLabel: "Ver la devolución" },
    out: { name: "Retiro", sign: -1, ico: "mail", tone: "out", own: true },
    expense: { name: "Gasto", sign: -1, ico: "spike", tone: "exp", own: true },
    "in": { name: "Ingreso", sign: 1, ico: "coins", tone: "in", own: true },
    supplier: { name: "Pago a proveedor", sign: -1, ico: "truck", tone: "sup", go: "supplier-account", goLabel: "Ver el pago al proveedor" },
    adjust: { name: "Ajuste de caja", sign: 1, ico: "scale", tone: "adj" }
  };
  var MV = [
    { id: "m10", t: "11:58", k: "in", amt: 10000, why: "Cambio que trajo Lucía del banco", by: "Lucía Ferreyra" },
    { id: "m9", t: "11:42", k: "sale", amt: 18500, why: "B 0003-00012431", by: "Marcos Paz" },
    { id: "m8", t: "11:30", k: "expense", amt: 3200, why: "Limpieza · lavandina y trapos", by: "Marcos Paz", unsent: true },
    { id: "m7", t: "11:05", k: "collect", amt: 25000, why: "Electricidad Lanús", by: "Lucía Ferreyra" },
    { id: "m6", t: "10:40", k: "out", amt: 50000, why: "Depósito en el banco", by: "Lucía Ferreyra" },
    { id: "m5", t: "10:12", k: "supplier", amt: 12000, why: "Distribuidora Sur", by: "Lucía Ferreyra" },
    { id: "m4", t: "09:55", k: "refund", amt: 4500, why: "Pinceles cerda N.º 20 (2)", by: "Marcos Paz", review: true },
    { id: "m3", t: "09:48", k: "sale", amt: 30000, why: "B 0003-00012428 · parte en efectivo", by: "Marcos Paz" },
    { id: "m2", t: "09:20", k: "expense", amt: 6000, why: "Flete · el flete del cemento", by: "Ana Núñez", voided: "Lo pagó el proveedor" },
    { id: "m1", t: "08:50", k: "sale", amt: 12400, why: "B 0003-00012427", by: "Ana Núñez" },
    { id: "m0", t: "08:32", k: "sale", amt: 85000, why: "B 0003-00012426", by: "Lucía Ferreyra" }
  ];
  if (C === "empty") MV = [];
  var ELEC = [["debit", "Débito", 2, 22000], ["credit", "Crédito en 1 cuota", 1, 38000], ["credit", "Crédito en 3 cuotas", 1, 64000], ["transfer", "Transferencia o QR", 1, 214000], ["account", "Vendido en cuenta corriente", 1, 62000], ["credit_bal", "Pagado con saldo a favor", 0, 0]];
  var OUT_WHY = ["Depósito en el banco", "Retiro del dueño", "Otro"];
  var EXP_CAT = V3.EXPENSE_CATS;
  var BILLS = [[20000, "#b3c7a2"], [10000, "#c9b0c9"], [2000, "#a9c6d6"], [1000, "#e3c08a"], [500, "#c7d3a0"]];
  var since = C === "notclosed" ? { day: "viernes 4", hour: "19:40" } : { day: "lunes 7", hour: "19:32" };
  var st = { kind: null, who: null };
  var main;

  var ADJ = document.body.getAttribute("data-screen") === "register-adjustment";
  V3.screen(ADJ ? {
    id: "register-adjustment", drawer: "cash-register", title: "Ajuste de caja", perm: "Ajustar la caja", needsNet: true,
    cases: [["filled", "Cargado, listo para anotar"]],
    render: function (m) { renderCash(m); setTimeout(function () { if (V3.adjustSheet) V3.adjustSheet({ filled: C === "filled" }); }, 250); }
  } : {
    id: "cash-register", drawer: "cash-register", title: "Caja",
    perm: null,
    cases: [["notclosed", "No se cerró desde el viernes"], ["empty", "Recién cerrada: sin movimientos"], ["move", "Anotando un retiro"], ["count", "«¿De dónde sale?» abierto"]],
    render: function (m) { renderCash(m); }
  });
  function renderCash(m) {
      main = m; m.classList.add("cash-screen");
      if (!SEE && !MOVE && !CLOSE) { V3.noPermission(m, "Mover dinero de la caja", "Caja"); return; }
      var left = h('<section class="cash-left"></section>'), right = h('<section class="cash-right"></section>');
      left.innerHTML =
        '<div class="since' + (C === "notclosed" ? " late" : "") + '">' + (C === "notclosed" ?
          '<span class="tag red">' + icon("warning") + '<b>La caja no se cerró desde el ' + since.day + "</b></span><span>Al cerrarla, se cierra todo junto.</span>" :
          icon("clock") + "<span>Abierta desde el último cierre: <b>" + since.day + ", " + since.hour + "</b></span>") +
          (PH ? '<button class="btn sm ghost" data-go="register-closings">' + icon("clock") + "Cierres</button>" : "") + "</div>" +
        (SEE ? '<button class="cvfd" data-count title="¿De dónde sale?"><span class="l">DEBERÍA HABER</span><b id="exp"></b><small>en efectivo · tocá para ver la cuenta</small></button>' : "") +
        '<div class="cash-drawer' + (SEE ? "" : " lidded") + '">' + (SEE ? drawerArt() : lidArt()) + "</div>" +
        '<div class="money-acts">' +
          (MOVE ? obj("out", "R", "Retiro", "Sacás plata del cajón", artOut()) + obj("expense", "G", "Gasto", "Pagaste algo del local", artExpense()) + obj("in", "I", "Ingreso", "Ponés plata en el cajón", artIn()) : "") +
        "</div>" +
        (CLOSE ? '<button class="btn main lg close-key" data-key="C" data-go="close-register">' + artKey() + "<span>Cerrar la caja</span></button>" : "") +
        (SEE ? '<div class="slips"><div class="slips-title">Lo que entró por otros medios, hasta ahora</div><div class="slip-row">' + ELEC.map(slip).join("") + "</div></div>" : "");
      right.innerHTML = '<div class="roll"><span class="roll-core"></span></div><div class="tape-paper"><div class="tape-head"><b>' + (SEE ? "Todo lo que pasó en la caja" : "Retiros, gastos e ingresos") + '</b><span id="flt"></span></div><div class="tape" id="tape"></div></div>';
      m.appendChild(left); m.appendChild(right);
      var cj = V3.cajon([
        { title: "La caja", items: [{ label: "Ajuste de caja", icon: "scale", sub: "Corrige un cierre mal contado", perm: "Ajustar la caja", needsNet: true, letter: "A", onClick: function () { if (V3.adjustSheet) V3.adjustSheet(); else V3.go("register-adjustment"); } }] },
        { title: "Ver solo", items: [["", "Todo"], ["sale", "Ventas en efectivo"], ["collect", "Cobros de cuenta corriente"], ["out", "Retiros"], ["expense", "Gastos"], ["in", "Ingresos"], ["supplier", "Pagos a proveedores"], ["refund", "Reintegros"]]
          .filter(function (x) { return SEE || !x[0] || KINDS[x[0]].own; }).map(function (x) { return { label: x[1], icon: x[0] ? KINDS[x[0]].ico : "list", onClick: function () { st.kind = x[0] || null; st.kindLabel = x[1]; draw(); } }; }) },
        { title: "De quién", items: [["", "De todos"], ["Lucía Ferreyra", "Lucía Ferreyra"], ["Marcos Paz", "Marcos Paz"], ["Ana Núñez", "Ana Núñez"]].map(function (x) { return { label: x[1], icon: "person", onClick: function () { st.who = x[0] || null; draw(); } }; }) }
      ]);
      left.appendChild(cj);
      $$("[data-mv]", m).forEach(function (b) { b.onclick = function () { movement(b.getAttribute("data-mv")); }; });
      var cb = $("[data-count]", m); if (cb) cb.onclick = countSheet;
      V3.markList($("#tape", m), ".mv", { onEnter: function (el) { var f = el.querySelector("[data-flip]"); if (f) f.click(); } });
      draw();
      if (C === "move") setTimeout(function () { movement("out"); }, 300);
      if (C === "count") setTimeout(countSheet, 300);
  }

  function obj(k, key, name, sub, art) { return '<button class="mobj ' + k + '" data-mv="' + k + '" data-key="' + key + '" data-needs-net-ok><span class="mart">' + art + '</span><b>' + name + "</b><small>" + sub + "</small></button>"; }
  function slip(e) {
    return '<div class="slip" style="--pc:var(--pay-' + e[0].replace("_", "-") + ')"><span class="slip-top"></span><span class="sname">' + e[1] + '</span><b>' + money(e[3]) + "</b><small>" + (e[2] ? e[2] + (e[2] === 1 ? " operación" : " operaciones") : "ninguna") + "</small></div>";
  }
  function counted(m) { return !m.voided; }
  function expected() { return MV.filter(counted).reduce(function (a, m) { return a + KINDS[m.k].sign * m.amt; }, FUND); }
  function visible() {
    return MV.filter(function (m) { return (SEE || KINDS[m.k].own) && (!st.kind || m.k === st.kind) && (!st.who || m.by === st.who); });
  }
  function draw() {
    var e = $("#exp", main); if (e) e.textContent = money(expected());
    var flt = $("#flt", main), parts = [];
    if (st.kind) parts.push(st.kindLabel);
    if (st.who) parts.push(st.who);
    flt.innerHTML = parts.length ? '<button class="chip" data-unf>Solo: ' + esc(parts.join(" · ")) + " " + icon("x") + "</button>" : "";
    if (parts.length) $("[data-unf]", flt).onclick = function () { st.kind = null; st.who = null; draw(); };
    var tape = $("#tape", main), L = visible();
    tape.innerHTML = "";
    if (!L.length) {
      tape.innerHTML = '<div class="empty-hint"><span class="hand">' + (MV.length ? "Nada con ese filtro" : "Todavía no pasó nada") + "</span><span>" +
        (MV.length ? "Sacá el filtro para ver todo." : "Desde el último cierre no hubo movimientos. Cuando vendas en efectivo aparece acá; si sacás o ponés plata, anotalo con el sobre, la boleta o el billete.") + "</span></div>";
      return;
    }
    L.forEach(function (m, i) {
      var K = KINDS[m.k], sign = K.sign > 0 ? "+" : "−";
      var front = '<span class="mt">' + m.t + '</span><span class="mico t-' + K.tone + '">' + icon(K.ico) + '</span><span class="mwhat"><b>' + K.name + "</b><small>" + esc(m.why) + " · " + esc(m.by.split(" ")[0]) + "</small>" +
        (m.unsent ? '<span class="tag gray sm-tag">Sin mandar</span>' : "") + (m.review ? '<span class="tag amber sm-tag" title="Se hizo sin conexión y espera que alguien lo acepte o lo rechace">En revisión</span>' : "") + (m.voided ? '<span class="void-note">Anulado: ' + esc(m.voided) + "</span>" : "") + "</span>" +
        '<span class="mamt ' + (K.sign > 0 ? "plus" : "minus") + '">' + sign + " " + money(m.amt) + "</span>" + (m.voided ? '<span class="big-stamp red sm void-stamp">ANULADO</span>' : "");
      var acts = [];
      if (K.go) acts.push({ label: K.goLabel, icon: "eye", onClick: function () { V3.go(K.go); } });
      if (K.own && !m.voided) acts.push({ label: "Anular", icon: "x", tone: "red", perm: "Mover dinero de la caja", needsNet: true, onClick: function () { voidSheet(m); } });
      var row = V3.flipRow(front, acts, { id: m.id, cls: "mv" + (m.voided ? " voided" : "") + (m.fresh ? " anim-print" : ""), backTitle: K.name + " de las " + m.t });
      row.style.setProperty("--d", (i * 25) + "ms");
      tape.appendChild(row); m.fresh = false;
    });
  }

  /* Retiro, gasto e ingreso (pantalla 2) */
  function movement(k) {
    var K = KINDS[k];
    var choose = k === "out" ? OUT_WHY : k === "expense" ? EXP_CAT : null;
    var art = k === "out" ? artOut() : k === "expense" ? artExpense() : artIn();
    var s = V3.sheet({ title: K.name, width: 540, cls: "move-sheet m-" + k, icon: '<span class="sheet-art">' + art + "</span>",
      body: '<p class="muted">' + (k === "out" ? "La plata que sacás del cajón. Resta de lo que debería haber." : k === "expense" ? "Algo del local que pagaste con plata del cajón. Resta de la caja y aparece en los gastos del negocio." : "Plata que ponés en el cajón y no es una venta. Suma a lo que debería haber.") + "</p>" +
        '<div class="amount-pad"><span class="cur">$</span><input id="amt" inputmode="numeric" placeholder="0"' + (PH ? "" : " data-autofocus") + ' autocomplete="off"></div><div class="err-note" id="e-amt" hidden></div>' +
        (choose ? '<div class="why-label">' + (k === "out" ? "¿Para qué?" : "¿De qué?") + '</div><div class="why-row">' + choose.map(function (r) { return '<button class="stamp" data-r="' + esc(r) + '">' + esc(r) + "</button>"; }).join("") + '</div><div class="err-note" id="e-why" hidden></div>' : "") +
        '<label class="field" style="margin-top:10px"><input id="note" placeholder="' + (k === "in" ? "¿De dónde sale? (por ejemplo: cambio que trajo Lucía)" : k === "out" ? "Nota (con «Otro», hace falta)" : "Nota (si querés)") + '"></label><div class="err-note" id="e-note" hidden></div>' +
        (!V3.online() ? '<div class="alert amber">' + icon("cloud") + "<span>Sin conexión: queda anotado como «Sin mandar» y sale cuando vuelva.</span></div>" : ""),
      foot: '<button class="btn" data-x>Cancelar</button><button class="btn main" data-ok>' + icon("check") + "Anotar " + K.name.toLowerCase() + "</button>" });
    var amt = $("#amt", s.el), why = null;
    amt.addEventListener("input", function () { var d = amt.value.replace(/\D/g, ""); amt.value = d ? V3.num(+d) : ""; err("amt"); });
    $$("[data-r]", s.el).forEach(function (b) { b.onclick = function () { $$("[data-r]", s.el).forEach(function (x) { x.classList.toggle("is-on", x === b); }); why = b.getAttribute("data-r"); err("why"); }; });
    function err(id, msg) { var e = $("#e-" + id, s.el); if (!e) return; e.hidden = !msg; e.innerHTML = msg ? icon("warning") + msg : ""; }
    function ok() {
      var v = +amt.value.replace(/\D/g, ""), note = $("#note", s.el).value.trim(), bad = false;
      if (!v) { err("amt", "Poné cuánta plata."); bad = true; }
      if (choose && !why) { err("why", k === "out" ? "Elegí para qué es el retiro." : "Elegí de qué es el gasto."); bad = true; }
      if ((k === "out" && why === "Otro" && !note) || (k === "in" && !note)) { err("note", k === "in" ? "Escribí de dónde sale la plata." : "Con «Otro», escribí la nota."); bad = true; }
      if (bad) { s.el.classList.remove("anim-wobble"); void s.el.offsetWidth; s.el.classList.add("anim-wobble"); return; }
      var me = V3.me(), m = { id: "n" + Date.now(), t: "12:04", k: k, amt: v, why: (why && why !== "Otro" ? why + (note ? " · " + note : "") : note), by: me.name, unsent: !V3.online(), fresh: true };
      MV.unshift(m); s.close(); st.kind = null; st.who = null; draw();
      V3.done(K.name + " de " + money(v) + " anotado" + (k === "expense" ? "" : "") + (m.unsent ? ": sale cuando vuelva la conexión." : "."), function () { MV = MV.filter(function (x) { return x !== m; }); draw(); });
    }
    $("[data-ok]", s.el).onclick = ok; $("[data-x]", s.el).onclick = function () { s.close(); };
    s.el.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT") ok(); });
    if (C === "move") { amt.value = "50.000"; }
  }
  function voidSheet(m) {
    var s = V3.sheet({ title: "Anular " + KINDS[m.k].name.toLowerCase(), width: 460, body: "<p>" + KINDS[m.k].name + " de <b>" + money(m.amt) + "</b> de las " + m.t + ". Queda a la vista como anulado y deja de contar.</p>" +
      '<label class="field"><input id="r" data-autofocus placeholder="¿Por qué se anula?"></label><div class="err-note" id="e" hidden></div>',
      foot: '<button class="btn" data-x>No anular</button><button class="btn danger" data-ok>' + icon("x") + "Anular</button>" });
    function ok() { var r = $("#r", s.el).value.trim(); if (!r) { var e = $("#e", s.el); e.hidden = false; e.innerHTML = icon("warning") + "Escribí el motivo."; return; } m.voided = r; s.close(); draw(); V3.done(KINDS[m.k].name + " anulado.", function () { m.voided = null; draw(); }); }
    $("[data-ok]", s.el).onclick = ok; $("[data-x]", s.el).onclick = function () { s.close(); };
    $("#r", s.el).addEventListener("keydown", function (e) { if (e.key === "Enter") ok(); });
  }
  /* Cuánto debería haber, con su cuenta (R2.4, 00 · R8.1): la tira de la sumadora */
  function countSheet() {
    var sum = function (k) { return MV.filter(function (m) { return m.k === k && counted(m); }).reduce(function (a, m) { return a + m.amt; }, 0); };
    var n = function (k) { return MV.filter(function (m) { return m.k === k && counted(m); }).length; };
    var rows = [["Lo que quedó en el cajón al cerrar", FUND, 1, ""]].concat(["sale", "collect", "in", "out", "expense", "supplier", "refund"].map(function (k) { return [KINDS[k].name + (n(k) > 1 ? " (" + n(k) + ")" : ""), sum(k), KINDS[k].sign, k]; }));
    var s = V3.sheet({ title: "¿De dónde sale?", width: 500, icon: icon("coins"), body: '<div class="adding-tape">' + rows.map(function (r) {
      return '<div class="at-row' + (r[1] ? "" : " zero") + '"><span>' + esc(r[0]) + "</span><b>" + (r[2] > 0 ? "+" : "−") + " " + money(r[1]) + "</b></div>"; }).join("") +
      '<div class="at-total"><span>Debería haber</span><b>' + money(expected()) + "</b></div></div>" +
      '<p class="muted">Lo anulado no cuenta. Lo cobrado con tarjeta, transferencia o QR no está en el cajón.</p>' });
  }

  /* El arte: el cajón de la registradora visto desde arriba, y las tres cosas de la plata */
  function drawerArt() {
    var comp = BILLS.map(function (b, i) {
      var stack = ""; for (var j = 0; j < 4 - (i % 3); j++) stack += '<span class="bill" style="--bc:' + b[1] + ";--j:" + j + ";--rot:" + ((j % 2 ? 1 : -1) * (1 + j)) + 'deg"><i>' + V3.num(b[0]) + "</i></span>";
      return '<div class="comp"><span class="clip"></span>' + stack + '<span class="cval">$ ' + V3.num(b[0]) + "</span></div>";
    }).join("");
    var coins = ""; [[200, 22], [100, 20], [50, 18], [20, 16], [10, 15]].forEach(function (c, i) { coins += '<div class="cup">' + ["", "", ""].map(function (_, j) { return '<span class="cup-coin" style="--s:' + c[1] + "px;--x:" + (j * 7 - 7) + "px;--y:" + (j * 5 - 5) + 'px"></span>'; }).join("") + "</div>"; });
    return '<div class="tray-top">' + comp + '</div><div class="tray-bottom">' + coins + "</div>";
  }
  function lidArt() {
    return '<div class="lid"><span class="lid-lock">' + icon("lock") + '</span><div><b>El cajón está tapado</b><span>Cuánto hay y las ventas los ve quien tiene «Ver los cierres de caja». Acá ves los retiros, los gastos y los ingresos.</span></div></div>';
  }
  var INK = "#2a2119";
  function svg(vb, inner) { return '<svg viewBox="' + vb + '" aria-hidden="true">' + inner + "</svg>"; }
  function artOut() {
    return svg("0 0 90 70", '<rect x="18" y="6" width="40" height="22" rx="2" fill="#b3c7a2" stroke="' + INK + '" stroke-width="1.5" transform="rotate(-8 38 17)"/><rect x="24" y="10" width="40" height="22" rx="2" fill="#c9b0c9" stroke="' + INK + '" stroke-width="1.5" transform="rotate(6 44 21)"/>' +
      '<path d="M8 26h74v38H8z" fill="#c99a5b" stroke="' + INK + '" stroke-width="2"/><path d="M8 26l37 22 37-22" fill="#d9ad72" stroke="' + INK + '" stroke-width="2"/><path d="M70 10v-8M66 6l4-4 4 4" stroke="#c23b22" stroke-width="3" fill="none" stroke-linecap="round"/>');
  }
  function artExpense() {
    return svg("0 0 90 70", '<ellipse cx="45" cy="64" rx="22" ry="4" fill="#5e3a1c"/><path d="M45 62V4" stroke="#6d757c" stroke-width="3"/><path d="M45 4l-2 4h4z" fill="#6d757c"/>' +
      '<g transform="rotate(-6 45 34)"><rect x="24" y="16" width="42" height="38" fill="#fffbf2" stroke="' + INK + '" stroke-width="1.5"/><path d="M29 26h22M29 32h30M29 38h18M29 46h30" stroke="#8e7c69" stroke-width="2"/></g><g transform="rotate(8 45 40)"><rect x="22" y="28" width="44" height="30" fill="#f6ecd8" stroke="' + INK + '" stroke-width="1.5"/><path d="M27 36h20M27 42h28M27 50h16" stroke="#8e7c69" stroke-width="2"/></g><circle cx="45" cy="30" r="2.5" fill="#6d757c"/>');
  }
  function artIn() {
    return svg("0 0 90 70", '<rect x="6" y="40" width="78" height="24" rx="3" fill="#3b2412" stroke="' + INK + '" stroke-width="2"/><rect x="12" y="44" width="66" height="6" rx="2" fill="#1a0f07"/>' +
      '<g class="in-bill"><rect x="22" y="8" width="46" height="26" rx="2" fill="#e3c08a" stroke="' + INK + '" stroke-width="1.5"/><circle cx="45" cy="21" r="6" fill="none" stroke="' + INK + '" stroke-width="1.5"/></g><path d="M45 36v8M41 40l4 4 4-4" stroke="#3f9a4f" stroke-width="3" fill="none" stroke-linecap="round"/>');
  }
  function artKey() {
    return svg("0 0 64 30", '<circle cx="13" cy="15" r="10" fill="#c9a14a" stroke="#fff" stroke-width="2"/><circle cx="13" cy="15" r="4" fill="#1d4f91"/><path d="M23 13h36v4h-4v6h-4v-6h-4v4h-4v-4h-20z" fill="#c9a14a" stroke="#fff" stroke-width="1.5"/>');
  }
})();
