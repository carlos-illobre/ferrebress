/* Cerrar la caja en el celular (14 · pantalla 3): contar a ciegas, ver la diferencia, el fondo, los
   medios electrónicos y guardar; al guardar queda el cierre (pantalla 5) con «Enviar por WhatsApp».
   El corte es el momento en que se tocó «Cerrar la caja» (R4.1). Salir en cualquier paso no deja
   cierre. Sin conexión, solo contar, el fondo y guardar (R4.10).
   Estados: ?race=other (otra persona cierra antes, R4.8) · ?step=2&counted=116300 (para la captura) */
(function () {
  "use strict";
  var C = window.CASH, FB, $, $$;
  var q = new URLSearchParams(location.search);
  var S = { step: 1, dir: 1, counted: null, typed: "", fromHelp: false, helpOpen: false, moreOpen: false, bills: {}, recounts: [], note: "", left: null, posnet: "", bank: "", ticks: {}, saved: null };
  var CUT = C.NOW;
  var BILLS = [20000, 10000, 2000, 1000, 500, 200, 100, 50, 20, 10];
  var COINS = [10, 5, 2, 1];
  var STEPS = ["Contar", "La diferencia", "El fondo", "Medios electrónicos", "Guardar"];
  var OFF = false;
  function seq() { return OFF ? [1, 3, 5] : [1, 2, 3, 4, 5]; }
  function nextOf(n, d) { var s = seq(), i = s.indexOf(n); return s[Math.max(0, Math.min(s.length - 1, i + d))]; }
  function expected() { return C.expected(); }
  function diff() { return S.counted - expected(); }
  var M = function (n) { return FB.money(n); };

  var bar = document.createElement("template"); bar.id = "action-bar";
  bar.innerHTML = '<div class="cc-bar" data-bar></div>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div data-progress></div><div data-body></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);

  function progress() {
    if (S.step === 6) return "";
    var s = seq(), i = s.indexOf(S.step);
    return '<div class="cc-progress"><div class="r1"><span class="t-cap">Paso ' + (i + 1) + " de " + s.length + '</span><b>' + STEPS[S.step - 1] + "</b></div>" +
      '<div class="cc-segs">' + s.map(function (n, k) { return '<span class="' + (k < i ? "done" : k === i ? "now" : "") + '"></span>'; }).join("") + "</div>" +
      '<div class="cc-cut">' + FB.icon("clock", "icon-s") + "<span>Corte: hoy " + FB.time(CUT) + '</span> <button class="help-q" data-help="Lo que se cobre mientras contás va a la caja siguiente." data-help-title="El corte">?</button></div>' +
      // 14 · pantalla 3: sin conexión, el aviso se ve durante los pasos, como en la computadora
      (OFF ? '<div class="cc-cut cc-off">' + FB.icon("wifi-off", "icon-s") + "<span>Sin conexión: lo esperado y la diferencia se ven cuando vuelva.</span></div>" : "") + "</div>";
  }

  /* ---------- 1 · Contar ---------- */
  function helpTotal() { return Object.keys(S.bills).reduce(function (a, k) { return a + (+S.bills[k] || 0) * +k.slice(1); }, 0); }
  // Lo tipeado en «Más billetes y monedas» suma igual y se ve aunque esté cerrado
  function moreSum() {
    var t = BILLS.slice(5).reduce(function (a, v) { return a + (S.bills["b" + v] || 0) * v; }, 0) + COINS.reduce(function (a, v) { return a + (S.bills["c" + v] || 0) * v; }, 0);
    return t ? "Suman " + M(t) : BILLS.slice(5).map(function (v) { return "$ " + v; }).join(", ") + " y las monedas";
  }
  function billRow(v, coin) {
    var k = (coin ? "c" : "b") + v, n = S.bills[k] || 0;
    return '<div class="cc-bill" data-row="' + k + '"><span class="den num">' + M(v) + "</span>" +
      '<div class="qty"><button data-b="-1" aria-label="Uno menos">' + FB.icon("minus", "icon-s") + '</button><input class="num" inputmode="numeric" data-bill="' + k + '" value="' + (n || "") + '" placeholder="0" aria-label="Cuántos de ' + M(v) + '"><button data-b="1" aria-label="Uno más">' + FB.icon("plus", "icon-s") + "</button></div>" +
      '<span class="sub num' + (n ? " has" : "") + '">' + (n ? M(n * v) : "—") + "</span></div>";
  }
  function step1() {
    var prev = S.recounts.length ? '<div class="notice"><span class="icon">' + FB.icon("rotate-ccw", "icon") + '</span><div class="grow"><b>Volvé a contar sin mirar lo anterior</b><div>' + S.recounts.map(function (v, i) { return (i + 1) + ".º: " + M(v); }).join(" · ") + " · vale el último</div></div></div>" : "";
    var val = S.fromHelp ? FB.thousands(helpTotal()) : S.typed;
    return '<div class="stack-lg">' + prev +
      '<div class="field"><label for="cnt-total">Total contado</label><div class="input-group lg cc-total"><span class="affix">$</span><input id="cnt-total" class="input num" inputmode="numeric" placeholder="0" autocomplete="off" value="' + val + '"></div>' +
      '<div class="help" data-from-help>' + (S.fromHelp ? FB.icon("calculator", "icon-s") + " Armado con la ayuda" : "A ciegas") + '</div><div class="error-text" hidden></div></div>' +
      '<section class="card cc-help' + (S.helpOpen ? " is-open" : "") + '"><button class="cc-help-head" data-act="help" aria-expanded="' + S.helpOpen + '">' + FB.icon("calculator", "icon") + '<span class="grow"><b>Contar por billete y moneda</b><small>Opcional</small></span>' + FB.icon("chevron-down", "icon-s chev") + "</button>" +
      '<div class="cc-help-body"' + (S.helpOpen ? "" : " hidden") + '><div class="cc-group">Billetes</div>' + BILLS.slice(0, 5).map(function (v) { return billRow(v); }).join("") +
      '<button class="cc-more" data-act="more-bills" aria-expanded="' + S.moreOpen + '"><span class="grow"><b>Más billetes y monedas</b><small data-more-sum>' + moreSum() + "</small></span>" + FB.icon("chevron-down", "icon-s chev") + "</button>" +
      '<div class="cc-more-body"' + (S.moreOpen ? "" : " hidden") + ">" + BILLS.slice(5).map(function (v) { return billRow(v); }).join("") +
      '<div class="cc-group">Monedas</div>' + COINS.map(function (v) { return billRow(v, true); }).join("") + "</div>" +
      '<div class="cc-help-foot"><span>Suma</span><b class="num" data-help-total>' + M(helpTotal()) + "</b></div></div></section></div>";
  }
  function wire1(root) {
    var tot = $("#cnt-total", root), hint = $("[data-from-help]", root);
    C.formatOnType(tot);
    tot.addEventListener("input", function () { S.typed = tot.value; S.fromHelp = false; hint.textContent = "A ciegas"; C.clearErrs(root); });
    $('[data-act="help"]', root).addEventListener("click", function () {
      S.helpOpen = !S.helpOpen; var sec = this.closest(".cc-help"), b = $(".cc-help-body", sec);
      sec.classList.toggle("is-open", S.helpOpen); this.setAttribute("aria-expanded", S.helpOpen); b.hidden = !S.helpOpen;
      if (S.helpOpen) { b.classList.remove("fade-in"); void b.offsetWidth; b.classList.add("fade-in"); }
    });
    $('[data-act="more-bills"]', root).addEventListener("click", function () {
      S.moreOpen = !S.moreOpen; var b = $(".cc-more-body", root); b.hidden = !S.moreOpen; this.setAttribute("aria-expanded", S.moreOpen); this.classList.toggle("is-open", S.moreOpen);
      if (S.moreOpen) { b.classList.remove("fade-in"); void b.offsetWidth; b.classList.add("fade-in"); }
    });
    function upd(row) {
      var inp = $("input", row), k = inp.dataset.bill, v = +k.slice(1), n = S.bills[k] || 0, sub = $(".sub", row);
      inp.value = n || ""; sub.textContent = n ? M(n * v) : "—"; sub.classList.toggle("has", !!n);
      var t = helpTotal(); $("[data-help-total]", root).textContent = M(t); $("[data-more-sum]", root).textContent = moreSum();
      tot.value = t ? FB.thousands(t) : ""; S.fromHelp = !!t; S.typed = tot.value;
      hint.innerHTML = t ? FB.icon("calculator", "icon-s") + " Armado con la ayuda" : "A ciegas";
      FB.decorate(hint); C.clearErrs(root);
    }
    $$(".cc-bill", root).forEach(function (row) {
      var inp = $("input", row), k = inp.dataset.bill;
      inp.addEventListener("input", function () { S.bills[k] = +inp.value.replace(/\D/g, "") || 0; upd(row); });
      $$("[data-b]", row).forEach(function (b) { b.addEventListener("click", function () { S.bills[k] = Math.max(0, (S.bills[k] || 0) + +b.dataset.b); FB.vibrate(8); upd(row); }); });
    });
  }
  function check1(root) {
    var tot = $("#cnt-total", root), raw = tot.value.trim();
    var v = raw === "0" ? 0 : C.parseAmount(raw);
    if (v == null) { C.fieldErr(tot, raw ? "«" + FB.esc(raw) + "» no es un importe. Si está vacío, 0." : "Tipeá lo contado. Si está vacío, 0."); return false; }
    if (S.counted != null) S.recounts.push(v); else S.recounts = [v];
    S.counted = v; S.left = Math.min(C.FUND, v);
    return true;
  }

  /* ---------- 2 · La diferencia ---------- */
  function step2() {
    var d = diff(), over = Math.abs(d) > C.TOPE;
    var html = '<div class="cc-diff ' + C.diffTone(d) + '"><span class="ico">' + FB.icon(d === 0 ? "circle-check" : "triangle-alert", "icon-l") + '</span><span class="t-number">' + C.diffText(d) + "</span></div>" +
      '<div class="card cr-head3"><div class="is-reveal"><span>Contado</span><b class="num">' + M(S.counted) + '</b></div><button class="is-reveal d2" data-act="explain"><span>Debería haber</span><b class="num explain">' + M(expected()) + "</b></button></div>";
    if (over) html += '<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<div class="grow">Pasa el tope de ' + M(C.TOPE) + ": se guarda igual y queda para revisar.</div></div>";
    if (S.recounts.length > 1) html += C.block("Se contó " + S.recounts.length + " veces", C.rows(S.recounts.map(function (v, i) { return [(i + 1) + ".º" + (i === S.recounts.length - 1 ? " · vale este" : ""), M(v), "", C.diffText(v - expected())]; })));
    if (d !== 0) html += '<button class="btn block" data-act="recount">' + FB.icon("rotate-ccw", "icon-s") + "Volver a contar</button>";
    html += '<div class="field"><label for="cl-note">Nota <span class="optional">opcional</span></label><textarea id="cl-note" class="textarea" style="min-height:80px" placeholder="' + (d === 0 ? "Algo para dejar anotado" : "Ej.: revisé dos veces") + '">' + FB.esc(S.note) + "</textarea></div>";
    return '<div class="stack-lg">' + html + "</div>";
  }
  function wire2(root) {
    var ex = $('[data-act="explain"]', root); if (ex) ex.addEventListener("click", function () { FB.explain(null, C.explainExpected()); });
    var rc = $('[data-act="recount"]', root); if (rc) rc.addEventListener("click", function () { S.bills = {}; S.fromHelp = false; S.typed = ""; go(1, -1); });
    var n = $("#cl-note", root); n.addEventListener("input", function () { S.note = n.value; });
    FB.vibrate(d0() ? [10, 40, 10] : 20);
  }
  function d0() { return diff() === 0; }

  /* ---------- 3 · El fondo ---------- */
  function step3() {
    var left = S.left;
    return '<div class="stack-lg"><div class="field"><label for="cl-left">Queda en el cajón</label><div class="input-group lg"><span class="affix">$</span><input id="cl-left" class="input num" inputmode="numeric" value="' + FB.thousands(left) + '" autocomplete="off"></div>' +
      '<div class="help">' + (S.counted < C.FUND ? "No llega al fondo de " + M(C.FUND) + ": se propone todo." : "El fondo de Administración: " + M(C.FUND) + ".") + '</div><div class="error-text" hidden></div></div>' +
      '<div class="chips"><button class="chip" data-left="' + Math.min(C.FUND, S.counted) + '">Dejar ' + M(Math.min(C.FUND, S.counted)) + '</button><button class="chip" data-left="' + S.counted + '">Dejar todo</button><button class="chip" data-left="0">No dejar nada</button></div>' +
      '<div class="card cc-out"><span>Se saca al cerrar</span><b class="t-number num" data-out>' + M(S.counted - left) + '</b><small>De ' + M(S.counted) + " contados · no es un retiro</small></div></div>";
  }
  function wire3(root) {
    var inp = $("#cl-left", root), out = $("[data-out]", root);
    C.formatOnType(inp);
    function upd() { C.clearErrs(root); var v = inp.value.trim() === "0" ? 0 : C.parseAmount(inp.value); out.textContent = v != null && v <= S.counted ? M(S.counted - v) : "—"; }
    inp.addEventListener("input", upd);
    $$("[data-left]", root).forEach(function (b) { b.addEventListener("click", function () { inp.value = FB.thousands(+b.dataset.left); upd(); }); });
  }
  function check3(root) {
    var inp = $("#cl-left", root), raw = inp.value.trim(), v = raw === "0" ? 0 : C.parseAmount(raw);
    if (v == null) { C.fieldErr(inp, raw ? "«" + FB.esc(raw) + "» no es un importe. Si no queda nada, 0." : "Tipeá cuánto queda. Si nada, 0."); return false; }
    if (v > S.counted) { C.fieldErr(inp, "No puede quedar más de lo contado (" + M(S.counted) + ")."); return false; }
    S.left = v; return true;
  }

  /* ---------- 4 · Medios electrónicos ---------- */
  function cards() { return C.cardsOf(C.ELEC); }
  function transfer() { return C.transferOf(C.ELEC); }
  function cmpRes(typed, ours) {
    var v = C.parseAmount(typed); if (!v) return '<span class="t-detail">Nuestro: ' + M(ours) + "</span>";
    var d = v - ours;
    return d === 0 ? '<span class="pill success sm">' + FB.icon("circle-check", "icon-s") + "Coincide</span>" : '<span class="pill ' + (Math.abs(d) > C.TOPE ? "error" : "urgent") + ' sm">' + (d > 0 ? M(d) + " más" : M(-d) + " menos") + (Math.abs(d) > C.TOPE ? " · para revisar" : "") + "</span>";
  }
  function step4() {
    var pend = C.PENDING_REFUNDS;
    return '<div class="stack">' + C.block("Por medio", C.elecRows(C.ELEC, C.OTHER), { right: '<span class="t-detail">Desde el último cierre</span>' }) +
      C.block("Posnet y banco", '<div class="cc-cmp"><div class="field"><label for="cl-pos">Cierre del posnet</label><div class="input-group"><span class="affix">$</span><input id="cl-pos" class="input num" inputmode="numeric" placeholder="0" value="' + S.posnet + '"></div><div data-res="pos">' + cmpRes(S.posnet, cards()) + "</div></div>" +
        '<div class="field"><label for="cl-bank">Transferencia o QR</label><div class="input-group"><span class="affix">$</span><input id="cl-bank" class="input num" inputmode="numeric" placeholder="0" value="' + S.bank + '"></div><div data-res="bank">' + cmpRes(S.bank, transfer()) + "</div></div></div>" +
        '<p class="cr-foot-note">También después, desde el cierre.</p>', { right: '<span class="pill sm">Opcional</span>' }) +
      (pend.length ? C.block("Reintegros sin hacer", '<div class="cr-ticks">' + pend.map(function (p, i) {
        return '<label class="cr-tick"><span class="l"><b>' + p.what + "</b><small>" + p.medium + " · " + M(p.amount) + '</small></span><span class="row-flex"><span class="t-detail">Hecho</span><input type="checkbox" data-tick="' + i + '"' + (S.ticks[i] ? " checked" : "") + "></span></label>";
      }).join("") + '</div><p class="cr-foot-note">Los que no tildes pasan a la caja siguiente.</p>') : "") +
      C.block("Lo cobrado por persona", C.personRows(C.BY_PERSON)) + "</div>";
  }
  function wire4(root) {
    [["#cl-pos", "posnet", "pos", cards], ["#cl-bank", "bank", "bank", transfer]].forEach(function (x) {
      var inp = $(x[0], root); C.formatOnType(inp);
      inp.addEventListener("input", function () { S[x[1]] = inp.value; var r = $('[data-res="' + x[2] + '"]', root); r.innerHTML = cmpRes(inp.value, x[3]()); FB.decorate(r); });
    });
    $$("[data-tick]", root).forEach(function (c) { c.addEventListener("change", function () { S.ticks[c.dataset.tick] = c.checked; }); });
  }

  /* ---------- 5 · Guardar ---------- */
  function step5() {
    var d = diff(), pc = C.parseAmount(S.posnet), bk = C.parseAmount(S.bank);
    var pendLeft = C.PENDING_REFUNDS.filter(function (p, i) { return !S.ticks[i]; }).length;
    var note = S.note ? "«" + FB.esc(S.note.length > 28 ? S.note.slice(0, 28) + "…" : S.note) + "»" : '<span class="t-muted">Sin nota</span>';
    var rows = [["Contado", M(S.counted), "", S.recounts.length > 1 ? "Se contó " + S.recounts.length + " veces" : ""]]
      .concat(OFF ? [["Esperado y diferencia", '<span class="t-muted">Al volver</span>']] : [["Diferencia", C.diffPill(d)]])
      .concat([["Queda en el cajón", M(S.left)], ["Se saca al cerrar", M(S.counted - S.left)]])
      .concat(OFF ? [] : [["Posnet y banco", pc || bk ? "Comparado" : '<span class="t-muted">Sin comparar</span>'], ["Reintegros sin hacer", pendLeft ? pendLeft + " pasan" : "Ninguno"]])
      .concat([["Nota", note], ["Cierra", C.first(FB.person().name) + " · " + FB.time(CUT)]]);
    return '<div class="stack-lg"><section class="card cr-block">' + C.rows(rows) + "</section>" +
      (OFF ? '<div class="notice">' + FB.icon("cloud-off", "icon") + '<div class="grow">Queda «Sin mandar» y sale solo al volver la conexión.</div></div>'
        : '<p class="quiet" style="margin:0 4px;display:flex;gap:6px;align-items:center">Revisá y guardá <button class="help-q" data-help="Un cierre guardado no se cambia: si algo quedó mal contado, se corrige después con un «Ajuste de caja»." data-help-title="Guardar">?</button></p>' + (Math.abs(d) > C.TOPE ? '<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<div class="grow">Pasa el tope: queda para revisar.</div></div>' : "")) + "</div>";
  }

  /* ---------- Guardado (pantalla 5) ---------- */
  function savedHtml() {
    var c = S.saved;
    if (c.unsent) return '<div class="cc-done"><span class="badge off">' + FB.icon("cloud-off", "icon-xl") + '</span><div class="t-section">Cerraste la caja</div><span class="pill urgent">' + FB.icon("cloud-off", "icon-s") + "Sin mandar</span><p>Hoy " + FB.time(CUT) + " · cubre desde " + c.from + "</p></div>" +
      '<div class="notice" style="margin-bottom:12px">' + FB.icon("wifi-off", "icon") + '<div class="grow">Lo esperado y la diferencia se ven al volver la conexión. Si otra persona cerró antes, vale la primera que llegó.</div></div>' +
      '<section class="card cr-block">' + C.rows([["Contado", M(c.counted)], ["Queda en el cajón", M(c.left)], ["Se saca al cerrar", M(c.out)], ["Esperado", '<span class="t-muted">Al volver</span>'], ["Diferencia", '<span class="t-muted">Al volver</span>']]) + "</section>";
    return '<div class="cc-done"><span class="badge">' + FB.icon("circle-check", "icon-xl") + '</span><div class="t-section">Cerraste la caja</div><p>Hoy ' + FB.time(CUT) + " · " + C.first(c.who) + " · cubre desde " + c.from + "</p></div>" +
      C.closingHtml(c, { groups: C.groups(C.MOVS), elec: C.ELEC, other: C.OTHER, people: C.BY_PERSON, pending: C.PENDING_REFUNDS.filter(function (p, i) { return !S.ticks[i]; }), voided: C.MOVS.filter(function (x) { return x.voided; }).length });
  }
  function save(btn) {
    if (OFF) {
      FB.busy(btn, 500, null, function () {
        S.saved = { unsent: true, who: FB.person().name, from: "ayer 20:12", counted: S.counted, left: S.left, out: S.counted - S.left };
        go(6, 1); FB.toast("Guardaste el cierre: queda «Sin mandar»", { icon: "cloud-upload" });
      });
      return;
    }
    if (q.get("race") === "other") {
      FB.busy(btn, 900, "Guardando…", function () {
        var s = FB.sheet({ icon: "lock", tone: "danger", title: "La caja ya se cerró", subtitle: "Marcos Paz la cerró hoy a las " + FB.time("11:41"), dismissable: false,
          body: '<p class="t-body" style="margin:0">Tu cierre no se guardó. Lo que contaste sigue en la caja nueva, con el fondo que dejó Marcos.</p>',
          foot: '<button class="btn" data-a="open">Volver a la caja</button><button class="btn btn-dark" data-a="see">Ver su cierre</button>' });
        $('[data-a="open"]', s.el).addEventListener("click", function () { FB.go("cash-register", "pop"); });
        $('[data-a="see"]', s.el).addEventListener("click", function () { FB.go("register-closings", "fade"); });
      });
      return;
    }
    FB.busy(btn, 900, "Guardando el cierre…", function () {
      var pc = C.parseAmount(S.posnet), bk = C.parseAmount(S.bank);
      S.saved = { id: "new", date: "2026-12-08", time: CUT, who: FB.person().name, from: "ayer 20:12",
        expected: expected(), counted: S.counted, diff: diff(), note: S.note.trim(), recounts: S.recounts.length > 1 ? S.recounts.slice() : null,
        left: S.left, out: S.counted - S.left, startFund: C.START.fund, fund: S.left, late: null, adjusted: null,
        compared: pc || bk ? { posnet: pc || cards(), cards: cards(), bank: bk || transfer(), transfer: transfer() } : null };
      go(6, 1);
      FB.toast("Guardaste el cierre · " + C.diffText(S.saved.diff).toLowerCase(), { ok: true });
    });
  }

  /* ---------- Armado ---------- */
  function renderBar() {
    var el = $("[data-bar]"), html;
    if (S.step === 6) html = S.saved.unsent ? '<button class="btn lg btn-dark block" data-act="back-cash">' + FB.icon("banknote", "icon") + "Volver a la caja</button>"
      : '<button class="btn lg btn-soft" data-act="back-cash">Listo</button><button class="btn lg btn-primary" data-act="send">' + FB.icon("message-circle", "icon") + "Enviar por WhatsApp</button>";
    else {
      var back = S.step === 1 ? '<button class="btn lg btn-soft" data-act="exit">Salir</button>' : '<button class="btn lg btn-soft" data-act="prev">' + FB.icon("arrow-left", "icon") + "Volver</button>";
      var fwd = S.step === 5 ? '<button class="btn lg btn-primary grow-btn" data-act="save">' + FB.icon("lock", "icon") + "Guardar el cierre</button>"
        : '<button class="btn lg btn-primary grow-btn" data-act="next">' + (S.step === 1 ? (OFF ? "Seguir" : "Ver la diferencia") : S.step === 2 ? "Seguir con el fondo" : S.step === 3 && !OFF ? "Seguir" : "Seguir") + FB.icon("arrow-right", "icon") + "</button>";
      html = back + fwd;
    }
    el.innerHTML = html; FB.decorate(el);
    var b;
    if ((b = $('[data-act="exit"]', el))) b.addEventListener("click", exit);
    if ((b = $('[data-act="prev"]', el))) b.addEventListener("click", function () { go(nextOf(S.step, -1), -1); });
    if ((b = $('[data-act="next"]', el))) b.addEventListener("click", next);
    if ((b = $('[data-act="save"]', el))) b.addEventListener("click", function () { save(this); });
    if ((b = $('[data-act="send"]', el))) b.addEventListener("click", function () { C.sendSummary(S.saved); });
    if ((b = $('[data-act="back-cash"]', el))) b.addEventListener("click", function () { FB.go("cash-register", "pop", S.saved.unsent ? "since=unsent" : "mov=empty"); });
  }
  function render() {
    $("[data-progress]").innerHTML = progress();
    var body = $("[data-body]");
    body.innerHTML = '<div class="cc-step ' + (S.dir < 0 ? "from-left" : "from-right") + '">' + (S.step === 6 ? savedHtml() : [null, step1, step2, step3, step4, step5][S.step]()) + "</div>";
    FB.decorate($(".screen"));
    var root = $(".cc-step", body);
    if (S.step === 6) {
      if (!S.saved.unsent) {
        var ex = $('[data-act="explain-closing"]', root); if (ex) ex.addEventListener("click", function () { C.explainClosing(S.saved, C.groups(C.MOVS)); });
        C.wireCompare(root, S.saved, C.ELEC); C.wireTicks(root);
      }
    } else [null, wire1, wire2, wire3, wire4, function () {}][S.step](root);
    renderBar();
    var sc = $(".ph-scroll"); if (sc) sc.scrollTop = 0;
  }
  function go(n, dir) { S.step = n; S.dir = dir || 1; render(); }
  function next() {
    var root = $(".cc-step");
    if (S.step === 1 && !check1(root)) { FB.vibrate([20, 40, 20]); return; }
    if (S.step === 3 && !check3(root)) { FB.vibrate([20, 40, 20]); return; }
    go(nextOf(S.step, 1), 1);
  }
  function exit() {
    if (S.counted == null && !S.typed) { FB.go("cash-register", "pop"); return; }
    var s = FB.sheet({ icon: "log-out", title: "¿Salir sin cerrar?", subtitle: "No se guarda nada",
      body: '<p class="t-body" style="margin:0">La caja sigue abierta como estaba. Lo que contaste se pierde.</p>',
      foot: '<button class="btn btn-plain" data-close>Seguir contando</button><button class="btn btn-dark" data-a="exit">Salir sin cerrar</button>' });
    $('[data-a="exit"]', s.el).addEventListener("click", function () { FB.go("cash-register", "pop"); });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    C.addPermState();
    FB.addState({ id: "close-race", label: "Mientras contás", value: q.get("race") || "none", options: [["none", "Nadie más cierra"], ["other", "Otra persona cierra antes (R4.8)"]], onChange: function (v) { FB.reloadWith("race", v); } });
    FB.addState({ id: "close-step", label: "Abrir en el paso", value: q.get("step") || "1", options: [["1", "1 · Contar"], ["2", "2 · La diferencia (faltan $ 1.200)"], ["3", "3 · El fondo"], ["4", "4 · Medios electrónicos"], ["5", "5 · Guardar"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("step", v); if (v !== "1") u.searchParams.set("counted", "116300"); else u.searchParams.delete("counted"); location.href = u.toString(); } });
    if (!C.can("close")) { $(".ph-actionbar").innerHTML = ""; FB.noPermission($(".screen"), { screen: "cerrar la caja", permission: "Cerrar la caja" }); return; }
    // «‹ Caja» arriba: si ya contaste, pregunta antes de salir (R4.1)
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".ph-head .ph-back, .ph-compact .back-mini");
      if (!b || S.step === 6) return;
      e.preventDefault(); e.stopPropagation(); exit();
    }, true);
    OFF = FB.offline() && FB.state.conn !== "nowork";
    if (FB.offline() && !OFF) {
      $(".ph-actionbar").innerHTML = "";
      $(".screen").innerHTML = '<div class="card"><div class="empty"><div class="badge">' + FB.icon("wifi-off", "icon-xl") + '</div><div class="t-section">Este celular no cierra sin conexión</div><p>No tiene «Trabajar sin conexión». Cerrala cuando vuelva internet.</p><button class="btn" data-go="cash-register" data-how="pop">Volver a la caja</button></div></div>';
      FB.decorate($(".screen")); return;
    }
    if (q.get("counted")) { S.counted = +q.get("counted"); S.recounts = [S.counted]; S.left = Math.min(C.FUND, S.counted); S.typed = FB.thousands(S.counted); }
    if (q.get("step") && S.counted != null) S.step = Math.min(5, +q.get("step"));
    if (OFF && (S.step === 2 || S.step === 4)) S.step = 1;
    render();
  });
})();
