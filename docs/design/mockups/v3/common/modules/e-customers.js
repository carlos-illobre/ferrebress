/* e-customers · Negocio → Clientes (13 · pantalla 1): el fichero rotativo.
   Los clientes son tarjetas de un fichero de mostrador, en orden alfabético, con las pestañas de las letras.
   Se gira la perilla (o ↑ ↓) y la tarjeta elegida se saca del fichero y queda parada adelante, grande: su nombre
   en fibrón, el teléfono y el saldo. Arriba, lo que deben todos es una libreta del fiado y el saldo a favor es un
   vale: tocarlos filtra. Los filtros son llaves de luz. «Para recordar» es un papelito pegado al fichero.
   Al fondo del fichero hay siempre una tarjeta en blanco: dar de alta un cliente. */
(function () {
  "use strict";
  var V3 = window.V3, D = window.D2, E = V3.E, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, money = V3.money, esc = V3.esc, PH = V3.device === "phone";
  var C = V3.S["case"];
  var ALL = C === "empty" ? [] : E.CUSTOMERS;
  var st = { f: C === "debt" ? "debt" : C === "gone" ? "gone" : C === "late" ? "late" : C === "nofilter" ? "credit" : null, goneBal: C === "gone", q: C === "search" ? "medina" : C === "nofilter" ? "zz" : "", pick: null };
  var els = {};
  var offOw = !V3.online() && V3.S.ow;
  var ADMIN = V3.can("Administrar clientes"), COLLECT = V3.can("Cobrar cuentas corrientes"), SEE = V3.can("Ver clientes");

  var FIL = [["debt", "Con deuda"], ["late", "Atrasados"], ["credit", "Con saldo a favor"], ["gone", "Dados de baja"]];

  V3.screen({
    id: "customers", title: "Clientes", needsNet: !V3.S.ow,
    cases: [["empty", "Sin clientes"], ["search", "Buscando «medina»"], ["debt", "Filtro: con deuda"], ["late", "Filtro: atrasados"], ["gone", "Dados de baja con deuda o saldo"], ["nofilter", "Un filtro sin resultados"], ["new", "Dando de alta"], ["dup", "Alta con un nombre repetido"], ["collect", "Cobrándole a uno"]],
    render: function (m) {
      m.classList.add("e-custs");
      if (PH) phone(m); else desk(m);
      draw();
      setTimeout(function () {
        if (C === "new" || C === "dup") newOne();
        if (C === "collect") collect(E.cust("rq"));
      }, 300);
    }
  });

  function totals() { var d = 0, c = 0; ALL.forEach(function (x) { if (!x.inactive) { d += x.debt; c += x.credit; } }); return { debt: d, credit: c }; }
  function setF(f) { st.f = st.f === f ? null : f; if (st.f !== "gone") st.goneBal = false; draw(); }

  function topObjects() {
    var t = totals();
    return '<div class="e-cobjs"><button class="e-libreta' + (st.f === "debt" ? " on" : "") + '" data-tot="debt" aria-pressed="' + (st.f === "debt") + '"><span class="e-lib-spiral"></span><span class="e-lib-t">' + (PH ? "Te deben" : "Te deben todos") + '</span><b class="num">' + money(t.debt) + "</b></button>" +
      '<button class="e-vale' + (st.f === "credit" ? " on" : "") + '" data-tot="credit" aria-pressed="' + (st.f === "credit") + '"><span class="e-vale-t">VALE · ' + (PH ? "A favor" : "Saldo a favor") + '</span><b class="num">' + money(t.credit) + "</b></button></div>";
  }
  function switches() {
    return '<div class="e-switches">' + FIL.map(function (f) {
      return '<button class="e-sw' + (st.f === f[0] ? " on" : "") + '" data-f="' + f[0] + '" aria-pressed="' + (st.f === f[0]) + '"><span class="e-sw-plate"><span class="e-sw-tog"></span></span><span>' + f[1] + "</span></button>";
    }).join("") + (st.f === "gone" ? '<label class="e-sw-sub"><input type="checkbox" data-gb' + (st.goneBal ? " checked" : "") + '><span class="e-tick"></span>con deuda o saldo</label>' : "") + "</div>";
  }
  function postit() {
    var n = E.lateOnes().length;
    if (!n || C === "empty") return "";
    return '<button class="e-postit" data-go="to-remember"><span class="e-pi-tape"></span><b class="hand">Para recordar</b><span><b class="num">' + n + "</b> atrasados</span></button>";
  }
  function cajon() {
    var it = [];
    if (ADMIN) it.push({ label: "Dar de alta un cliente", icon: "plus", needsNet: true, letter: "N", onClick: newOne });
    it.push({ label: "Para recordar", icon: "note", letter: "R", go: "to-remember" });
    return [{ title: "", items: it }, { title: "Filtros", items: FIL.map(function (f) { return { label: f[1], icon: f[0] === "late" ? "clock" : f[0] === "credit" ? "voucher" : f[0] === "gone" ? "door" : "book", letter: { debt: "D", late: "A", credit: "S", gone: "J" }[f[0]], onClick: function () { setF(f[0]); } }; }) }];
  }

  function desk(m) {
    m.innerHTML = '<section class="e-c-left"><div id="e-top"></div><label class="field" data-key="B">' + icon("search") + '<input id="e-cq" data-autofocus placeholder="Nombre, teléfono o CUIT" autocomplete="off" value="' + esc(st.q) + '"></label><div id="e-sws"></div><div id="e-pi"></div><span class="flex"></span></section>' +
      '<section class="e-c-mid"><div class="e-rolo"><div class="e-rolo-knob" aria-hidden="true"><button class="e-knob" data-k="-1" title="Girar para atrás">' + icon("minus") + '</button><span class="e-knob-axis"></span><button class="e-knob" data-k="1" title="Girar para adelante">' + icon("plus") + '</button></div><div class="e-rolo-cards" id="e-cards"></div><div class="e-az" id="e-az"></div></div></section>' +
      '<section class="e-c-right" id="e-pull"></section>';
    var cj = V3.cajon(cajon()); $(".e-c-left", m).appendChild(cj);
    els.top = $("#e-top", m); els.sws = $("#e-sws", m); els.pi = $("#e-pi", m); els.cards = $("#e-cards", m); els.pull = $("#e-pull", m); els.az = $("#e-az", m); els.q = $("#e-cq", m);
    els.q.addEventListener("input", function () { st.q = els.q.value.trim(); drawCards(); });
    $$("[data-k]", m).forEach(function (b) { b.onclick = function () { turn(+b.getAttribute("data-k")); }; });
    V3.markList(els.cards, ".e-strip", { onMark: function (b) { pick(b.getAttribute("data-c"), true); }, onEnter: function (b) { E.openCust(b.getAttribute("data-c")); }, enterWithText: true });
    document.addEventListener("keydown", function (e) { if (e.altKey && (e.code === "KeyC" || e.key === "c" || e.key === "C")) { var c = st.pick && E.cust(st.pick); if (c && c.debt && COLLECT) { e.preventDefault(); collect(c); } } });
  }
  function phone(m) {
    m.innerHTML = '<div id="e-top"></div><div class="e-ph-row"><label class="field e-ph-qf">' + icon("search") + '<input id="e-cq" placeholder="Nombre, teléfono o CUIT" value="' + esc(st.q) + '"></label></div><div id="e-sws"></div><div id="e-pi"></div><div class="e-rolo-cards" id="e-cards"></div>';
    var cj = V3.cajon(cajon()); cj.classList.add("e-ph-cajon"); $(".e-ph-row", m).appendChild(cj);
    els.top = $("#e-top", m); els.sws = $("#e-sws", m); els.pi = $("#e-pi", m); els.cards = $("#e-cards", m); els.q = $("#e-cq", m);
    els.q.addEventListener("input", function () { st.q = els.q.value.trim(); drawCards(); });
  }

  function visible() {
    var w = D.norm(st.q), dg = st.q.replace(/\D/g, "");
    return ALL.filter(function (c) {
      if (st.f === "gone") { if (!c.inactive) return false; if (st.goneBal && !c.debt && !c.credit) return false; }
      else if (c.inactive) return false;
      if (st.f === "debt" && !c.debt) return false;
      if (st.f === "late" && !c.late) return false;
      if (st.f === "credit" && !c.credit) return false;
      if (!w) return true;
      return D.norm(c.name).indexOf(w) >= 0 || (dg.length > 2 && ((c.phone || "").replace(/\D/g, "").indexOf(dg) >= 0 || (c.doc || "").replace(/\D/g, "").indexOf(dg) >= 0));
    });
  }
  function draw() {
    els.top.innerHTML = topObjects();
    $$("[data-tot]", els.top).forEach(function (b) { b.onclick = function () { setF(b.getAttribute("data-tot")); }; });
    els.sws.innerHTML = PH ? phoneChips() : switches();
    $$("[data-f]", els.sws).forEach(function (b) { b.onclick = function () { setF(b.getAttribute("data-f")); }; });
    var gb = $("[data-gb]", els.sws); if (gb) gb.onchange = function () { st.goneBal = gb.checked; drawCards(); };
    els.pi.innerHTML = offOw ? "" : postit();
    if (offOw) { els.pi.appendChild(V3.eCopyNote({ what: "Los saldos son los que tenía este dispositivo. Se puede cobrar igual." })); }
    drawCards();
  }
  function phoneChips() {
    if (!st.f) return "";
    var f = FIL.filter(function (x) { return x[0] === st.f; })[0];
    return '<div class="e-ph-fil"><button class="e-sw on" data-f="' + st.f + '"><span class="e-sw-plate"><span class="e-sw-tog"></span></span><span>' + f[1] + "</span>" + icon("x") + "</button>" + (st.f === "gone" ? '<label class="e-sw-sub"><input type="checkbox" data-gb' + (st.goneBal ? " checked" : "") + '><span class="e-tick"></span>con deuda o saldo</label>' : "") + "</div>";
  }
  function bal(c) {
    var b = E.balanceText(c);
    return '<span class="e-bal ' + b.tone + '">' + (b.tone === "debt" ? "Debe " : b.tone === "credit" ? "A favor " : "") + '<b class="num">' + (b.tone === "zero" ? "—" : money(c.debt || c.credit)) + "</b></span>";
  }
  function stripHtml(c) {
    return '<button class="e-strip' + (st.pick === c.id ? " is-pick" : "") + (c.inactive ? " gone" : "") + '" data-c="' + c.id + '"><span class="e-st-name hand">' + esc(c.name) + "</span>" +
      '<span class="e-st-ph">' + (c.phone ? esc(c.phone) : '<span class="muted">sin teléfono</span>') + "</span>" + bal(c) +
      (c.late ? '<span class="mark e-st-late">Atrasado · ' + c.oldest + " días</span>" : "") + (c.inactive ? '<span class="mark gray">Dado de baja</span>' : "") +
      (PH && c.debt && COLLECT ? '<span class="e-st-coin" data-col="' + c.id + '" role="button">' + icon("money") + "Cobrar</span>" : "") + "</button>";
  }
  function drawCards() {
    var L = visible();
    if (!ALL.length) {
      els.cards.innerHTML = '<div class="empty-hint e-c-empty"><span class="hand">El fichero está vacío</span><span>' + (ADMIN ? "Un cliente se guarda al venderle («Cliente nuevo» en Vender) o con la tarjeta en blanco de acá." : "Un cliente se guarda al venderle: «Cliente nuevo», en Vender.") + "</span></div>" + blank();
      wireBlank(); if (els.pull) drawPull(); return;
    }
    if (!L.length) {
      var f = FIL.filter(function (x) { return x[0] === st.f; })[0];
      els.cards.innerHTML = '<div class="empty-hint e-c-empty"><span class="hand">Ninguna tarjeta</span><span>' + (st.q ? "Nadie con «" + esc(st.q) + "»" + (f ? " en «" + f[1] + "»" : "") + "." : "Nadie en «" + f[1] + "».") + '</span><span class="row">' + (f ? '<button class="btn sm" data-unf>Sacar «' + f[1] + "»</button>" : "") + (st.q ? '<button class="btn sm" data-unq>Borrar la búsqueda</button>' : "") + "</span></div>";
      var u = $("[data-unf]", els.cards); if (u) u.onclick = function () { st.f = null; draw(); };
      var uq = $("[data-unq]", els.cards); if (uq) uq.onclick = function () { st.q = ""; els.q.value = ""; drawCards(); };
      st.pick = null; if (els.pull) drawPull(); return;
    }
    var out = "", last = "";
    L.forEach(function (c) {
      var l = D.norm(c.name)[0].toUpperCase();
      if (l !== last) { out += '<span class="e-divider" data-l="' + l + '"><span class="e-div-tab">' + l + "</span></span>"; last = l; }
      out += stripHtml(c);
    });
    els.cards.innerHTML = out + (st.f || st.q ? "" : blank());
    $$(".e-strip", els.cards).forEach(function (b) { b.onclick = function (e) {
      var id = b.getAttribute("data-c");
      if (e.target.closest("[data-col]")) { e.stopPropagation(); collect(E.cust(id)); return; }
      if (PH) { E.openCust(id); return; } pick(id); V3.mark(b);
    }; });
    wireBlank();
    if (!PH) {
      if (!st.pick || L.map(function (c) { return c.id; }).indexOf(st.pick) < 0) st.pick = (L.filter(function (c) { return c.id === "rq"; })[0] || L[0]).id;
      var sel = $('.e-strip[data-c="' + st.pick + '"]', els.cards); if (sel) { sel.classList.add("is-pick"); V3.mark(sel); }
      drawPull(); drawAz(L);
    }
  }
  function blank() { return ADMIN ? '<button class="e-strip e-blank" data-new><span class="hand">' + icon("plus") + ' Tarjeta en blanco</span><span class="muted">Dar de alta un cliente</span></button>' : ""; }
  function wireBlank() { var b = $("[data-new]", els.cards); if (b) b.onclick = newOne; }
  function drawAz(L) {
    var have = {}; L.forEach(function (c) { have[D.norm(c.name)[0].toUpperCase()] = 1; });
    els.az.innerHTML = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".split("").map(function (l) { return '<button class="e-azl" data-az="' + l + '"' + (have[l] ? "" : " disabled") + ">" + l + "</button>"; }).join("");
    $$("[data-az]", els.az).forEach(function (b) { b.onclick = function () { var d = $('.e-divider[data-l="' + b.getAttribute("data-az") + '"]', els.cards); if (d) { var n = d.nextElementSibling; d.scrollIntoView({ block: "start", behavior: "smooth" }); if (n) { pick(n.getAttribute("data-c")); V3.mark(n); } } }; });
  }
  function turn(d) {
    var L = $$(".e-strip[data-c]", els.cards), i = L.map(function (b) { return b.getAttribute("data-c"); }).indexOf(st.pick), n = L[Math.max(0, Math.min(L.length - 1, i + d))];
    if (n) { pick(n.getAttribute("data-c")); V3.mark(n); n.scrollIntoView({ block: "nearest" }); }
  }
  function pick(id, fromKeys) {
    if (PH) return;
    st.pick = id;
    $$(".e-strip", els.cards).forEach(function (b) { b.classList.toggle("is-pick", b.getAttribute("data-c") === id); });
    drawPull(true);
  }
  function drawPull(fresh) {
    if (!els.pull) return;
    var c = st.pick && E.cust(st.pick);
    if (!c) { els.pull.innerHTML = '<div class="e-open-empty"><span class="hand">Girá el fichero</span><span>Con ↑ ↓ o la perilla, y la tarjeta sale adelante.</span></div>'; return; }
    var b = E.balanceText(c);
    var card = h('<div class="e-pullcard' + (fresh ? " e-rise" : "") + '"><div class="e-rcard e-bigcard"><span class="e-rc-notch"></span><span class="e-rc-notch r"></span>' +
      (c.inactive ? '<span class="e-gone-st">DADO DE BAJA</span>' : "") +
      '<b class="hand e-bc-name">' + esc(c.name) + "</b>" +
      '<span class="e-bc-ph">' + icon("phone") + (c.phone ? esc(c.phone) : '<span class="muted">sin teléfono</span>') + "</span>" +
      (SEE && c.doc ? '<span class="e-bc-doc">' + esc(c.doc) + (c.iva ? " · " + esc(c.iva) : "") + "</span>" : "") +
      '<div class="e-bc-bal ' + b.tone + '"><span>' + (b.tone === "debt" ? "Debe" : b.tone === "credit" ? "Tiene a favor" : "Saldo") + '</span><b class="num">' + (b.tone === "zero" ? "$ 0" : money(c.debt || c.credit)) + "</b>" +
        (offOw ? '<small class="muted">a las 8:05</small>' : "") + "</div>" +
      (c.late ? '<span class="mark e-bc-late">' + icon("clock") + "Atrasado: lo más viejo es de hace " + c.oldest + " días</span>" : "") +
      (c.account ? '<span class="e-bc-acc">' + icon("book") + "Cuenta corriente" + (c.limit ? ": le quedan " + money(Math.max(0, c.limit - c.debt)) + " de " + money(c.limit) : ", sin límite") + "</span>" : "") +
      (c.pays && c.pays.filter(function (p) { return !p.voided; })[0] ? (function (p) { return '<span class="e-bc-acc">' + icon("money") + "Último pago: " + E.dmy(p.date) + " · " + money(p.amount) + "</span>"; })(c.pays.filter(function (p) { return !p.voided; })[0]) : "") +
      (SEE && c.note ? '<span class="e-bc-note hand">«' + esc(c.note) + "»</span>" : "") +
      "</div></div>");
    var acts = h('<div class="e-open-acts e-c-acts"><button class="btn" data-open>' + icon("book") + 'Abrir la ficha <kbd>Enter</kbd></button>' + (c.debt && COLLECT ? '<button class="btn main" data-key="C" data-col>' + icon("money") + "Cobrar</button>" : "") + "</div>");
    els.pull.innerHTML = ""; els.pull.appendChild(card); els.pull.appendChild(acts);
    $("[data-open]", acts).onclick = function () { E.openCust(c.id); };
    var cb = $("[data-col]", acts); if (cb) cb.onclick = function () { collect(c); };
  }
  function collect(c) {
    if (!c) return;
    V3.openCollect({ client: c, backLabel: "Volver al fichero", onPaid: function () { draw(); } });
  }
  function newOne() {
    if (!V3.online()) { V3.note("Dar de alta un cliente desde acá necesita conexión. Sin conexión, el alta rápida está en Vender."); return; }
    V3.newCustomer({ name: C === "dup" ? "Ramon Quiroga" : "", phone: C === "dup" ? "11 5555-0142" : "",
      onSaved: function (c) { ALL = E.CUSTOMERS; st.f = null; st.q = ""; if (els.q) els.q.value = ""; st.pick = c.id; draw(); var s = $('.e-strip[data-c="' + c.id + '"]'); if (s) { s.classList.add("anim-drop"); s.scrollIntoView({ block: "nearest" }); } },
      onPick: function (c) { if (PH) E.openCust(c.id); else { st.pick = c.id; drawCards(); } },
      onUndo: function () { st.pick = null; draw(); } });
  }
})();
