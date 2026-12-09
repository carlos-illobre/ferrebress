/* Negocio → Caja → Cerrar la caja (14 · pantalla 3): contar a ciegas, ver la diferencia, el fondo,
   los medios electrónicos y guardar. Al guardar queda el resumen del cierre (pantalla 5).
   El corte es el momento en que se tocó «Cerrar la caja» (R4.1): lo que se cobre mientras se cuenta
   ya es de la caja siguiente. Salir sin guardar no deja cierre. */
(function () {
  "use strict";
  var C = window.CASH;
  var q = new URLSearchParams(location.search);
  var S = { step: 1, counted: null, fromHelp: false, bills: {}, recounts: [], note: "", left: null, posnet: "", bank: "", ticks: {}, saved: null };
  var CUT = "11:32";
  var BILLS = [20000, 10000, 2000, 1000, 500, 200, 100, 50, 20, 10];
  var COINS = [10, 5, 2, 1];
  var STEPS = [["Contar", "Lo que hay en el cajón"], ["Ver la diferencia", "Contra lo esperado"], ["El fondo", "Lo que queda para el cambio"], ["Medios electrónicos", "Tarjetas, transferencias y más"], ["Guardar", "Y queda el resumen"]];
  // Sin conexión (14 · R4.10, pantalla 3): solo contar, el fondo y guardar. Lo esperado, la diferencia y los
  // medios dependen de lo que cobraron los demás: se ven cuando el cierre llega al servidor.
  var OFF = false;
  function seq() { return OFF ? [1, 3, 5] : [1, 2, 3, 4, 5]; }
  function nextOf(n, d) { var s = seq(), i = s.indexOf(n); return s[Math.max(0, Math.min(s.length - 1, i + d))]; }

  function expected() { return C.expected(); }
  function diff() { return S.counted - expected(); }
  function M(n) { return FB.money(n); }

  function stepper() {
    return '<ol class="steps">' + seq().map(function (n, i) {
      var s = STEPS[n - 1], cls = n < S.step ? "is-done" : n === S.step ? "is-current" : "";
      return '<li class="' + cls + '" data-step="' + n + '"><span class="n">' + (n < S.step ? FB.icon("check", "icon-s") : i + 1) + '</span><span class="tx">' + s[0] + "<small>" + (OFF && n === 5 ? "Queda «Sin mandar»" : s[1]) + "</small></span></li>";
    }).join("") + '<li class="cut" style="display:block">' + FB.icon("clock", "icon-s") + " Corte: hoy, " + CUT + ' <button class="help-q" data-help="Lo que se cobre mientras contás ya es de la caja siguiente." data-help-title="El corte">?</button>' +
      (OFF ? '<span class="cut-off">' + FB.icon("wifi-off", "icon-s") + "<span>Sin conexión: lo esperado y la diferencia se ven cuando vuelva.</span></span>" : "") + "</li></ol>";
  }

  /* ---------- 1 · Contar ---------- */
  function billRow(v, coin) {
    var k = (coin ? "c" : "b") + v, n = S.bills[k] || "";
    return '<div class="bill"><span class="den num">' + M(v) + "</span>" +
      '<input class="input num" inputmode="numeric" data-bill="' + k + '" data-val="' + v + '" value="' + n + '" aria-label="Cantidad de ' + (coin ? "monedas" : "billetes") + " de " + M(v) + '" placeholder="0">' +
      '<span class="sub num' + (n ? " has" : "") + '">' + (n ? M(n * v) : "—") + "</span></div>";
  }
  function helpTotal() { return Object.keys(S.bills).reduce(function (a, k) { return a + (+S.bills[k] || 0) * +k.slice(1); }, 0); }
  function step1() {
    var prev = S.recounts.length ? '<div class="prev-counts"><span class="t-label" style="color:var(--ink)">Lo que dio cada recuento</span>' +
      S.recounts.map(function (v, i) { return "<div>" + (i + 1) + ".º recuento: <b class=\"num\">" + M(v) + "</b></div>"; }).join("") + '<span class="quieter">Vale el último.</span></div>' : "";
    return "<h2>" + (S.recounts.length ? "Volvé a contar" : "Contá lo que hay en el cajón") + "</h2>" +
      '<p class="lead">Tipeá el total del efectivo. <button class="help-q" data-help="Se cuenta a ciegas: lo esperado y la diferencia aparecen recién en el paso siguiente. Si querés, contá por billete y moneda y el total se arma solo." data-help-title="Contar">?</button></p>' +
      '<div class="count-grid"><div class="count-total"><div class="field"><label for="cnt-total">Total contado</label><div class="input-group lg"><span class="affix">$</span><input id="cnt-total" class="input num" inputmode="numeric" placeholder="0" autocomplete="off" value="' + (S.counted != null && !S.recounts.length ? FB.thousands(S.counted) : S.fromHelp ? FB.thousands(helpTotal()) : "") + '"></div>' +
      '<div class="error-text" hidden></div>' + (S.fromHelp ? '<div class="from-help">' + FB.icon("calculator", "icon-s") + "Armado con la ayuda</div>" : "") + "</div>" + prev + "</div>" +
      '<details class="disclosure bills-wrap"' + (S.fromHelp || helpTotal() ? " open" : "") + '><summary>Contar por billete y moneda</summary><div class="disclosure-body"><div class="bills"><div class="bills-cols"><div><div class="bills-group">Billetes</div>' +
      BILLS.slice(0, 7).map(function (v) { return billRow(v); }).join("") + '</div><div><div class="bills-group">Billetes chicos</div>' + BILLS.slice(7).map(function (v) { return billRow(v); }).join("") +
      '<div class="bills-group">Monedas</div>' + COINS.map(function (v) { return billRow(v, true); }).join("") + "</div></div>" +
      '<div class="bills-foot"><span>Suma</span><span class="num" data-help-total>' + M(helpTotal()) + "</span></div></div></div></details></div>";
  }
  function wire1(root) {
    var tot = FB.$("#cnt-total", root);
    C.formatOnType(tot);
    tot.addEventListener("input", function () { S.fromHelp = false; var fh = FB.$(".from-help", root); if (fh) fh.remove(); clearErr(root); });
    FB.$$("[data-bill]", root).forEach(function (inp) {
      inp.addEventListener("input", function () {
        var v = inp.value.replace(/\D/g, ""); inp.value = v; S.bills[inp.dataset.bill] = v ? +v : 0;
        var sub = inp.nextElementSibling; sub.textContent = v ? M(+v * +inp.dataset.val) : "—"; sub.classList.toggle("has", !!+v);
        var t = helpTotal(); FB.$("[data-help-total]", root).textContent = M(t);
        tot.value = t ? FB.thousands(t) : ""; S.fromHelp = !!t; clearErr(root);
        if (!FB.$(".from-help", root) && t) tot.closest(".field").insertAdjacentHTML("beforeend", '<div class="from-help">' + FB.icon("calculator", "icon-s") + "Armado con la ayuda</div>");
      });
    });
    setTimeout(function () { tot.focus(); }, 30);
  }
  function check1(root) {
    var tot = FB.$("#cnt-total", root), raw = tot.value.trim();
    var v = raw === "0" ? 0 : C.parseAmount(raw);
    if (v == null) { err(tot, raw ? "«" + FB.esc(raw) + "» no es un importe: tipeá el total, por ejemplo 116.300. Si el cajón está vacío, 0." : "Tipeá el total que contaste. Si el cajón está vacío, 0."); return false; }
    if (S.recounts.length || S.counted != null) S.recounts.push(v); else S.recounts = [v];
    S.counted = v;
    S.left = Math.min(C.FUND, v);
    return true;
  }

  /* ---------- 2 · La diferencia ---------- */
  function step2() {
    var d = diff(), over = Math.abs(d) > C.TOPE;
    var html = "<h2>" + C.diffText(d) + "</h2>" +
      (d === 0 ? "" : '<p class="lead">Podés volver a contar. <button class="help-q" data-help="Antes de guardar, las veces que haga falta. Vale el último recuento." data-help-title="Volver a contar">?</button></p>') +
      '<div class="diff-big"><div class="is-reveal"><span>Contado</span><b class="num">' + M(S.counted) + '</b></div><div class="is-reveal"><span>Debería haber</span><b class="num explain" data-act="explain">' + M(expected()) + '</b></div><div class="is-reveal d2"><span>Diferencia</span>' + C.diffPill(d) + "</div></div>";
    if (over) html += '<div class="notice urgent" style="margin-bottom:14px">' + FB.icon("triangle-alert", "icon") + '<span class="grow">La diferencia pasa el tope de ' + M(C.TOPE) + ". Se guarda igual y queda para revisar en Anomalías.</span></div>";
    if (S.recounts.length > 1) html += '<div class="prev-counts" style="margin:0 0 14px;max-width:520px"><span class="t-label" style="color:var(--ink)">Se contó ' + S.recounts.length + " veces</span>" +
      S.recounts.map(function (v, i) { return "<div>" + (i + 1) + ".º recuento: <b class=\"num\">" + M(v) + "</b> · " + C.diffText(v - expected()) + (i === S.recounts.length - 1 ? " · <b>vale este</b>" : "") + "</div>"; }).join("") + "</div>";
    if (d !== 0) html += '<button class="btn" data-act="recount" data-key="V" style="margin-bottom:16px">' + FB.icon("rotate-ccw", "icon-s") + "Volver a contar</button>";
    html += '<div class="field" style="max-width:640px"><label for="cl-note">Nota ' + (d === 0 ? "" : "de la diferencia ") + '<span class="optional">si querés</span></label><textarea id="cl-note" class="textarea" style="min-height:72px" placeholder="' + (d === 0 ? "Algo para dejar anotado del cierre" : "Por ejemplo: revisé dos veces y faltan " + FB.thousands(Math.abs(d)) + ".") + '">' + FB.esc(S.note) + "</textarea></div>";
    return html;
  }
  function wire2(root) {
    var ex = FB.$('[data-act="explain"]', root); if (ex) ex.addEventListener("click", function () { FB.explain(ex, C.explainExpected()); });
    var rc = FB.$('[data-act="recount"]', root); if (rc) rc.addEventListener("click", function () { S.bills = {}; S.fromHelp = false; go(1); });
    var n = FB.$("#cl-note", root); n.addEventListener("input", function () { S.note = n.value; });
  }

  /* ---------- 3 · El fondo ---------- */
  function step3() {
    var left = S.left;
    return "<h2>¿Cuánto queda en el cajón?</h2>" +
      '<p class="lead">Lo que queda para el cambio. <button class="help-q" data-help="Es el fondo para el cambio y el punto de partida de la caja siguiente. Lo que se saca se calcula solo: es parte del cierre, no es un retiro y no lleva motivo." data-help-title="El fondo">?</button></p>' +
      '<div class="fund-grid"><div class="field"><label for="cl-left">Queda en el cajón</label><div class="input-group lg"><span class="affix">$</span><input id="cl-left" class="input num" inputmode="numeric" value="' + FB.thousands(left) + '" autocomplete="off"></div><div class="error-text" hidden></div>' +
      '<div class="help">' + (S.counted < C.FUND ? "Lo contado no llega al fondo de " + M(C.FUND) + ": se propone dejar todo." : "Se propone el fondo que fijó Administración: " + M(C.FUND) + ".") + "</div>" +
      '<div class="quick"><button class="btn sm" data-left="' + Math.min(C.FUND, S.counted) + '">Dejar ' + M(Math.min(C.FUND, S.counted)) + '</button><button class="btn sm" data-left="' + S.counted + '">Dejar todo</button><button class="btn sm" data-left="0">No dejar nada</button></div></div>' +
      '<div class="fund-out"><span>Se saca al cerrar</span><b class="num" data-out>' + M(S.counted - left) + '</b><div class="t-detail" style="margin-top:4px">De ' + M(S.counted) + " contados</div></div></div>";
  }
  function wire3(root) {
    var inp = FB.$("#cl-left", root), out = FB.$("[data-out]", root);
    C.formatOnType(inp);
    function upd() { clearErr(root); var v = inp.value.trim() === "0" ? 0 : C.parseAmount(inp.value); out.textContent = v != null && v <= S.counted ? M(S.counted - v) : "—"; }
    inp.addEventListener("input", upd);
    FB.$$("[data-left]", root).forEach(function (b) { b.addEventListener("click", function () { inp.value = FB.thousands(+b.dataset.left); upd(); inp.focus(); }); });
    setTimeout(function () { inp.focus(); inp.select(); }, 30);
  }
  function check3(root) {
    var inp = FB.$("#cl-left", root), raw = inp.value.trim(), v = raw === "0" ? 0 : C.parseAmount(raw);
    if (v == null) { err(inp, raw ? "«" + FB.esc(raw) + "» no es un importe. Si no queda nada, 0." : "Tipeá cuánto queda. Si no queda nada, 0."); return false; }
    if (v > S.counted) { err(inp, "No puede quedar más de lo contado (" + M(S.counted) + ")."); return false; }
    S.left = v; return true;
  }

  /* ---------- 4 · Medios electrónicos ---------- */
  function cards() { return C.ELEC.slice(0, 3).reduce(function (a, e) { return a + e.sales + e.collects; }, 0); }
  function transfer() { var t = C.ELEC[3]; return t.sales + t.collects; }
  function cmpRes(typed, ours) {
    var v = C.parseAmount(typed); if (!v) return "";
    var d = v - ours;
    return d === 0 ? '<span class="pill success">' + FB.icon("circle-check", "icon-s") + "Coincide</span>" : '<span class="pill ' + (Math.abs(d) > C.TOPE ? "error" : "urgent") + '">' + (d > 0 ? "Hay " + M(d) + " más" : "Hay " + M(-d) + " menos") + (Math.abs(d) > C.TOPE ? " · queda para revisar" : "") + "</span>";
  }
  function step4() {
    var pend = C.PENDING_REFUNDS;
    return "<h2>Los medios electrónicos</h2>" +
      '<p class="lead">Lo cobrado sin efectivo. <button class="help-q" data-help="Lo que se cobró sin efectivo desde el último cierre. No entra en la diferencia de la caja." data-help-title="Medios electrónicos">?</button></p>' +
      '<div class="closing"><div class="block"><div class="block-head"><h4>Por medio</h4></div>' + C.elecTable(C.ELEC, C.OTHER) + "</div>" +
      '<div class="elec-grid"><div class="block"><div class="block-head"><h4>Comparar con el posnet y el banco</h4><span class="pill">Opcional</span></div>' +
      '<div class="cmp-row"><label for="cl-pos"><b style="font-weight:700">Cierre del posnet</b><span class="t-detail" style="display:block">Contra Débito más Crédito: ' + M(cards()) + '</span></label><div class="input-group"><span class="affix">$</span><input id="cl-pos" class="input num" inputmode="numeric" placeholder="0" value="' + S.posnet + '"></div><div class="res" data-res="pos">' + cmpRes(S.posnet, cards()) + "</div></div>" +
      '<div class="cmp-row"><label for="cl-bank"><b style="font-weight:700">Entró por transferencia o QR</b><span class="t-detail" style="display:block">Contra ese medio: ' + M(transfer()) + '</span></label><div class="input-group"><span class="affix">$</span><input id="cl-bank" class="input num" inputmode="numeric" placeholder="0" value="' + S.bank + '"></div><div class="res" data-res="bank">' + cmpRes(S.bank, transfer()) + "</div></div>" +
      '<div class="quieter" style="padding:0 14px 12px">Opcional: también después, desde el cierre.</div></div>' +
      (pend.length ? '<div class="block"><div class="block-head"><h4>Reintegros electrónicos sin hacer</h4></div><div class="figs">' +
        pend.map(function (p, i) { return '<div class="fig"><span>' + p.what + '<span class="t-detail" style="display:block">' + p.medium + " · " + p.since + '</span></span><span class="v num" style="display:flex;align-items:center;gap:12px">' + M(p.amount) + '<label class="check" style="font-size:14px"><input type="checkbox" data-tick="' + i + '"' + (S.ticks[i] ? " checked" : "") + "> Hecho</label></span></div>"; }).join("") +
        '<div class="quieter" style="padding:2px 0 8px">Tildá los hechos; los otros pasan a la caja siguiente.</div></div></div>' : "") + "</div>" +
      '<div class="block"><div class="block-head"><h4>Lo cobrado por cada persona</h4></div>' + C.personTable(C.BY_PERSON) + "</div></div>";
  }
  function wire4(root) {
    [["#cl-pos", "posnet", "pos", cards], ["#cl-bank", "bank", "bank", transfer]].forEach(function (x) {
      var inp = FB.$(x[0], root); C.formatOnType(inp);
      inp.addEventListener("input", function () { S[x[1]] = inp.value; FB.$('[data-res="' + x[2] + '"]', root).innerHTML = cmpRes(inp.value, x[3]()); });
    });
    FB.$$("[data-tick]", root).forEach(function (c) { c.addEventListener("change", function () { S.ticks[c.dataset.tick] = c.checked; }); });
  }

  /* ---------- 5 · Guardar ---------- */
  function step5() {
    var d = diff(), pc = C.parseAmount(S.posnet), bk = C.parseAmount(S.bank);
    var pendLeft = C.PENDING_REFUNDS.filter(function (p, i) { return !S.ticks[i]; }).length;
    var f = function (l, v) { return '<div class="fig"><span>' + l + '</span><span class="v">' + v + "</span></div>"; };
    if (OFF) return "<h2>Guardar el cierre</h2>" +
      '<p class="lead">Revisá y guardá. <button class="help-q" data-help="Sin conexión, el cierre queda «Sin mandar» y sale solo cuando vuelva internet." data-help-title="Guardar">?</button></p>' +
      '<div class="figs save-list" style="padding:0">' +
      f("Contado", '<span class="num">' + M(S.counted) + "</span>") +
      f("Lo esperado y la diferencia", '<span class="t-muted">Se ven al volver la conexión</span>') +
      f("Queda en el cajón", '<span class="num">' + M(S.left) + "</span>") +
      f("Se saca al cerrar", '<span class="num">' + M(S.counted - S.left) + "</span>") +
      f("Nota", S.note ? "«" + FB.esc(S.note.length > 40 ? S.note.slice(0, 40) + "…" : S.note) + "»" : '<span class="t-muted">Sin nota</span>') +
      f("Cierra", FB.person().name + " · hoy " + CUT) + "</div>" +
      '<div class="notice" style="margin-top:16px;max-width:760px">' + FB.icon("cloud-off", "icon") + '<span class="grow">Al llegar, se calculan lo esperado y la diferencia, y te avisa con el resumen. Mientras está «Sin mandar», la caja no figura como «no se cerró».</span></div>';
    return "<h2>Guardar el cierre</h2>" +
      '<p class="lead">Revisá y guardá. <button class="help-q" data-help="Un cierre guardado no se cambia: si algo quedó mal contado, se corrige después con un «Ajuste de caja»." data-help-title="Guardar">?</button></p>' +
      '<div class="figs save-list" style="padding:0">' +
      f("Contado", '<span class="num">' + M(S.counted) + "</span>" + (S.recounts.length > 1 ? ' <span class="t-detail" style="display:inline">· se contó ' + S.recounts.length + " veces</span>" : "")) +
      f("Diferencia", C.diffPill(d, true)) +
      f("Queda en el cajón", '<span class="num">' + M(S.left) + "</span>") +
      f("Se saca al cerrar", '<span class="num">' + M(S.counted - S.left) + "</span>") +
      f("Posnet y banco", pc || bk ? "Comparado" : '<span class="t-muted">Sin comparar</span>') +
      f("Reintegros sin hacer", pendLeft ? pendLeft + " pasan a la caja siguiente" : "Ninguno") +
      f("Nota", S.note ? "«" + FB.esc(S.note.length > 40 ? S.note.slice(0, 40) + "…" : S.note) + "»" : '<span class="t-muted">Sin nota</span>') +
      f("Cierra", FB.person().name + " · hoy " + CUT) + "</div>" +
      (Math.abs(d) > C.TOPE ? '<div class="notice urgent" style="margin-top:16px;max-width:760px">' + FB.icon("triangle-alert", "icon") + '<span class="grow">La diferencia pasa el tope: se guarda igual y queda para revisar en Anomalías.</span></div>' : "");
  }

  /* ---------- Guardado: el resumen (pantalla 5) ---------- */
  function savedOffline() {
    var c = S.saved;
    var f = function (l, v) { return '<div class="fig"><span>' + l + '</span><span class="v">' + v + "</span></div>"; };
    return '<div class="saved-head"><span class="badge">' + FB.icon("cloud-off", "icon-l") + '</span><div><h2>Cerraste la caja · <span class="pill urgent">' + FB.icon("cloud-off", "icon-s") + 'Sin mandar</span></h2><p>Hoy, martes 8, ' + CUT + " · cerró " + c.who + " · cubre desde " + c.from + '</p></div><span class="spacer"></span>' +
      '<button class="btn btn-dark" data-act="back" data-key="C">' + FB.icon("banknote", "icon-s") + "Volver a la caja</button></div>" +
      '<div class="notice" style="margin:16px 0;max-width:760px">' + FB.icon("wifi-off", "icon") + '<span class="grow"><b>Lo esperado y la diferencia se ven cuando vuelva la conexión.</b> El cierre sale solo; al llegar queda su resumen y te avisa. Si otra persona cerró esta caja antes, vale la primera que llegó.</span></div>' +
      '<div class="card" style="max-width:560px"><div class="card-body figs save-list">' +
      f("Contado", '<span class="num">' + M(c.counted) + "</span>") +
      f("Queda en el cajón", '<span class="num">' + M(c.left) + "</span>") +
      f("Se saca al cerrar", '<span class="num">' + M(c.out) + "</span>") +
      f("Lo esperado", '<span class="t-muted">Al volver la conexión</span>') +
      f("La diferencia", '<span class="t-muted">Al volver la conexión</span>') + "</div></div>";
  }
  function saved() {
    var c = S.saved;
    if (c.unsent) return savedOffline();
    var people = C.BY_PERSON;
    return '<div class="saved-head"><span class="badge">' + FB.icon("circle-check", "icon-l") + '</span><div><h2>Cerraste la caja</h2><p>Hoy, martes 8, ' + CUT + " · cerró " + c.who + " · cubre desde " + c.from + '</p></div><span class="spacer"></span>' +
      '<button class="btn" data-act="send" data-key="W">' + FB.icon("message-circle", "icon-s") + 'Enviar por WhatsApp</button><button class="btn btn-dark" data-act="back" data-key="C">' + FB.icon("banknote", "icon-s") + "Volver a la caja</button></div>" +
      C.closingHtml(c, { groups: C.groups(C.MOVS), elec: C.ELEC, other: C.OTHER, people: people, pending: C.PENDING_REFUNDS.filter(function (p, i) { return !S.ticks[i]; }), voided: C.MOVS.filter(function (x) { return x.voided; }).length, layout: "page" });
  }
  function save(btn) {
    if (OFF) {
      FB.busy(btn, 500, "Guardando en este dispositivo…", function () {
        S.saved = { id: "new", unsent: true, date: "2026-12-08", time: CUT, who: FB.person().name, from: C.dayLabel(C.START.day) + ", " + C.START.time, counted: S.counted, note: S.note.trim(), left: S.left, out: S.counted - S.left };
        S.step = 6; render();
        FB.toast("Guardaste el cierre · queda «Sin mandar» hasta que vuelva la conexión", { ok: true });
      });
      return;
    }
    if (q.get("race") === "other") {
      FB.busy(btn, 900, "Guardando…", function () {
        var d = FB.dialog({ size: "sm", icon: "lock", tone: "urgent", title: "La caja ya se cerró", subtitle: "Marcos Paz la cerró hoy a las 11:41",
          body: '<p class="t-body" style="margin:0">Se guarda un solo cierre: el tuyo no se guardó. Lo que contaste sigue en la caja nueva, que arrancó con el fondo que dejó Marcos.</p>',
          foot: '<span class="spacer"></span><button class="btn btn-plain" data-a="open">Volver a la caja</button><button class="btn btn-primary" data-a="see">Ver su cierre <span class="hint">Enter</span></button>' });
        FB.$('[data-a="open"]', d.el).addEventListener("click", function () { FB.go("cash-register"); });
        FB.$('[data-a="see"]', d.el).addEventListener("click", function () { FB.go("register-closings"); });
        d.el.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); FB.go("register-closings"); } });
      });
      return;
    }
    FB.busy(btn, 900, "Guardando el cierre…", function () {
      var pc = C.parseAmount(S.posnet), bk = C.parseAmount(S.bank);
      S.saved = { id: "new", date: "2026-12-08", time: CUT, who: FB.person().name, from: C.dayLabel(C.START.day) + ", " + C.START.time,
        expected: expected(), counted: S.counted, diff: diff(), note: S.note.trim(), recounts: S.recounts.length > 1 ? S.recounts.slice() : null,
        left: S.left, out: S.counted - S.left, startFund: C.START.fund, fund: S.left, late: null, adjusted: null,
        compared: pc || bk ? { posnet: pc || cards(), cards: cards(), bank: bk || transfer(), transfer: transfer() } : null };
      S.step = 6; render();
      FB.toast("Guardaste el cierre · " + C.diffText(S.saved.diff).toLowerCase(), { ok: true });
    });
  }

  /* ---------- Armado ---------- */
  function err(input, text) { var f = input.closest(".field") || input.parentNode, t = FB.$(".error-text", f); (input.closest(".input-group") || input).classList.add("is-invalid"); t.innerHTML = FB.icon("circle-alert", "icon-s") + text; t.hidden = false; input.focus(); }
  function clearErr(root) { FB.$$(".is-invalid", root).forEach(function (x) { x.classList.remove("is-invalid"); }); FB.$$(".error-text", root).forEach(function (x) { x.hidden = true; }); }
  function foot() {
    if (S.step === 6) return "";
    var back = S.step === 1 ? '<button class="btn btn-plain" data-act="exit">Salir sin cerrar <span class="hint">Esc</span></button>' : '<button class="btn btn-plain" data-act="prev">' + FB.icon("arrow-left", "icon-s") + 'Volver <span class="hint">Esc</span></button>';
    var next = S.step === 5 ? '<button class="btn btn-primary lg" data-act="save">' + FB.icon("lock", "icon") + 'Guardar el cierre <span class="hint">Enter</span></button>'
      : '<button class="btn btn-primary" data-act="next">' + (S.step === 1 ? (OFF ? "Seguir con el fondo" : "Ver la diferencia") : S.step === 2 ? "Seguir con el fondo" : S.step === 3 && !OFF ? "Seguir con los medios" : "Seguir") + ' <span class="hint">Enter</span></button>';
    return '<div class="close-foot">' + back + '<span class="t-detail" style="flex:1;text-align:center">Paso ' + (seq().indexOf(S.step) + 1) + " de " + seq().length + "</span>" + next + "</div>";
  }
  function render() {
    var section = FB.$(".screen");
    if (S.step === 6) {
      section.innerHTML = '<div class="step-in">' + saved() + "</div>";
      FB.decorate(section);
      if (S.saved.unsent) { FB.$('[data-act="back"]', section).addEventListener("click", function () { location.href = "../cash-register/index.html?since=unsent"; }); return; }
      FB.$('[data-act="send"]', section).addEventListener("click", function () { C.sendSummary(S.saved); });
      FB.$('[data-act="back"]', section).addEventListener("click", function () { FB.go("cash-register"); });
      var ex = FB.$('[data-act="explain-closing"]', section); if (ex) ex.addEventListener("click", function () { C.explainClosing(ex, S.saved, C.groups(C.MOVS)); });
      C.wireCompare(section, S.saved);
      return;
    }
    var body = [null, step1, step2, step3, step4, step5][S.step]();
    section.innerHTML = '<div class="close-flow">' + stepper() + '<div class="card close-main"><div class="close-body step-in">' + body + "</div>" + foot() + "</div></div>";
    FB.decorate(section);
    var root = FB.$(".close-body", section);
    [null, wire1, wire2, wire3, wire4, function () {}][S.step](root);
    FB.$$(".steps li.is-done", section).forEach(function (li) { li.addEventListener("click", function () { go(+li.dataset.step); }); });
    var b;
    if ((b = FB.$('[data-act="exit"]', section))) b.addEventListener("click", exit);
    if ((b = FB.$('[data-act="prev"]', section))) b.addEventListener("click", function () { go(nextOf(S.step, -1)); });
    if ((b = FB.$('[data-act="next"]', section))) b.addEventListener("click", next);
    if ((b = FB.$('[data-act="save"]', section))) { b.addEventListener("click", function () { save(b); }); setTimeout(function () { b.focus(); }, 30); }
  }
  function go(n) { S.step = n; render(); }
  function next() {
    var root = FB.$(".close-body");
    if (S.step === 1 && !check1(root)) return;
    if (S.step === 3 && !check3(root)) return;
    go(nextOf(S.step, 1));
  }
  function exit() {
    if (S.counted == null) { FB.go("cash-register"); return; }
    var d = FB.dialog({ size: "sm", icon: "log-out", title: "¿Salir sin cerrar?", subtitle: "No se guarda nada",
      body: '<p class="t-body" style="margin:0">No hubo cierre: la caja sigue abierta como estaba y lo que contaste se pierde.</p>',
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Seguir contando <span class="hint">Esc</span></button><button class="btn btn-primary" data-a="exit">Salir sin cerrar <span class="hint">Enter</span></button>' });
    FB.$('[data-a="exit"]', d.el).addEventListener("click", function () { FB.go("cash-register"); });
    d.el.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); FB.go("cash-register"); } });
  }

  document.addEventListener("fb:ready", function () {
    C.addPermState();
    FB.addState({ id: "close-offline", label: "Cerrar sin conexión", value: FB.offline() ? "1" : "0", options: [["0", "Con conexión: los cinco pasos"], ["1", "Sin conexión: contar, el fondo y guardar (R4.10)"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("conn", v === "1" ? "offline" : "online"); location.href = u.toString(); } });
    FB.addState({ id: "close-race", label: "Mientras contás", value: q.get("race") || "none", options: [["none", "Nadie más cierra"], ["other", "Otra persona cierra antes (R4.8)"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("race", v); location.href = u.toString(); } });
    if (FB.person().perms !== "*") { FB.noPermission(FB.$(".screen"), { screen: "Cerrar la caja", permission: "Cerrar la caja" }); return; }
    if (!C.can("close")) { FB.noPermission(FB.$(".screen"), { screen: "Cerrar la caja", permission: "Cerrar la caja" }); return; }
    OFF = FB.offline() && FB.state.conn !== "nowork";
    if (FB.offline() && !OFF) { FB.$(".screen").innerHTML = '<div class="empty"><div class="badge">' + FB.icon("wifi-off", "icon-xl") + '</div><div class="t-section">Este dispositivo no cierra sin conexión</div><p>No tiene «Trabajar sin conexión». Cuando vuelva internet, cerrala desde la caja. Mientras tanto se sigue vendiendo.</p><button class="btn" data-go="cash-register">Volver a la caja</button></div>'; return; }
    // Para la captura: ?step=2&counted=116300 abre directo un paso
    if (q.get("counted")) { S.counted = +q.get("counted"); S.recounts = [S.counted]; S.left = Math.min(C.FUND, S.counted); }
    if (q.get("step") && S.counted != null) S.step = +q.get("step");
    render();
    FB.onKey = function (e) {
      if (FB.top() || e.altKey || e.ctrlKey || e.metaKey) return false;
      var ae = document.activeElement;
      if (S.step === 6) return false;
      if (e.key === "Enter") {
        if (ae && (ae.tagName === "TEXTAREA" || (ae.tagName === "BUTTON" && !ae.closest(".close-foot")) || ae.type === "checkbox")) return false;
        if (S.step === 5) { save(FB.$('[data-act="save"]')); return true; }
        next(); return true;
      }
      if (e.key === "Escape") { if (S.step === 1) exit(); else go(nextOf(S.step, -1)); return true; }
      // Tab recorre los billetes de la ayuda: es el orden natural de los campos
      return false;
    };
  });
})();
