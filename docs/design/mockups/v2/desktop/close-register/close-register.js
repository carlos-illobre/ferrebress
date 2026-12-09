/* Versión 2 · Cerrar la caja en la computadora (14 · pantalla 3). Un recorrido de cinco pasos con la lista de pasos a
   la izquierda: contar (a ciegas, con la ayuda por billete y moneda, R4.2, R4.3), ver la diferencia (R4.4 a R4.7), el
   fondo (R5), los medios electrónicos con la comparación opcional (R6) y guardar. Al guardar queda el cierre
   (pantalla 5) con «Enviar por WhatsApp». Sin conexión: solo contar, el fondo y guardar (R4.10).
   Teclado: Enter pasa al paso siguiente y, en el último, guarda; Esc vuelve al anterior y, en el primero, sale;
   Tab recorre los billetes de la ayuda. V vuelve a contar; W manda el resumen. */
(function () {
  "use strict";
  var C = FB2.cash, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S, parse = C.parse, fmt = C.fmtInput;
  var BILLS = [20000, 10000, 2000, 1000, 500, 200, 100, 50, 20, 10], COINS = [10, 5, 2, 1];
  var EXP = C.expected().total, POS_SYS = 108000, BANK_SYS = 234000;
  var off = FB2.offline(), canOff = off && S.ow && S.net !== "late";
  var STEPS = [["count", "Contar", "Lo que hay en el cajón"], ["diff", "La diferencia", "Contra lo que debería haber"], ["fund", "El fondo", "Lo que queda para el cambio"], ["elec", "Medios electrónicos", "Débito, crédito, transferencias"], ["save", "Guardar", "Revisar y cerrar"]];
  if (off) STEPS = STEPS.filter(function (s) { return ["count", "fund", "save"].indexOf(s[0]) >= 0; });
  var st = { i: 0, counted: null, bills: {}, recounts: [], note: "", left: null, posnet: "", bank: "", done: {}, saved: null };
  if (S["case"] === "diff") { st.counted = 81000; st.recounts = [81000]; st.i = 1; }
  if (S["case"] === "over") { st.counted = 83000; st.recounts = [83000]; st.i = 1; }
  var F;
  var COACH = {
    count: ["Se cuenta a ciegas", "Tipeá el total o usá la ayuda: escribí cuántos billetes hay de cada uno y el total se arma solo. Lo que debería haber aparece en el paso siguiente."],
    diff: ["Si no da", "Podés volver a contar las veces que haga falta: queda lo que dio cada recuento y vale el último. La nota es opcional."],
    fund: ["El fondo para el cambio", "Lo que queda en el cajón es con lo que arranca la caja siguiente. Lo que se saca no es un retiro: es parte de este cierre."],
    elec: ["Comparar es opcional", "Si tenés a mano el cierre del posnet o el resumen del banco, tipealos y se comparan solos. Si no, se puede hacer después desde el cierre."],
    save: ["Al guardar", "Queda el cierre con su resumen, para mandarlo por WhatsApp. Un cierre guardado no se cambia: lo mal contado se corrige con un «Ajuste de caja»."]
  };

  FB2.screen({
    id: "close-register", part: "cash", tab: "cash-register", title: "Cerrar la caja", icon: "drawer", noTabs: true, crumb: "Caja › Cerrar la caja",
    sub: "Contá el efectivo del cajón. Lo que debería haber aparece recién después de contar: así la cuenta no se acomoda.",
    cases: [["diff", "Faltan $ 500"], ["over", "Sobran $ 1.500 (pasa el tope)"], ["other", "Otra persona cerró mientras tanto"], ["saved", "Recién guardado"]],
    onKey: onKey,
    render: function (f) { F = f; build(); }
  });

  function build() {
    if (!C.can("Cerrar la caja")) { FB2.noPermission(F.page, { perm: "Cerrar la caja", what: "cerrar la caja" }); return; }
    var x = FB2.h('<button class="btn" data-a="exit">' + icon("dismiss") + 'Salir sin cerrar <span class="kbd">Esc</span></button>');
    F.actions.appendChild(x); x.onclick = exit;
    F.page.classList.add("noscroll");
    if (off && !canOff) { F.page.innerHTML = '<div class="card"><div class="empty"><div class="art">' + icon("cloud-off") + "</div><h3>Cerrar la caja necesita conexión en esta computadora</h3><p>" + (S.net === "late" ? "Hace más de 24 horas que hay algo sin mandar: buscá internet." : "Esta computadora no tiene «Trabajar sin conexión». Se puede cerrar desde un dispositivo que lo tenga, o cuando vuelva la conexión.") + '</p><button class="btn" data-a="back">Volver a la caja</button></div></div>'; FB2.iconize(F.page); F.page.querySelector("[data-a=back]").onclick = function () { FB2.go("cash-register"); }; return; }
    if (S["case"] === "saved") { st.counted = 81000; st.recounts = [81000]; st.left = 20000; save(true); return; }
    F.page.innerHTML = '<div class="cc"><aside class="cc-steps"><ol class="card cc-ol"></ol><div class="coach cc-coach"></div></aside><section class="card cc-main"><div class="cc-body scroll-thin"></div><footer class="cc-foot"></footer></section></div>';
    draw();
  }
  function exit() {
    if (st.saved) { FB2.go("cash-register"); return; }
    FB2.confirm({ title: "¿Salir sin cerrar?", icon: "warning", text: "No queda ningún cierre: la caja sigue abierta como estaba y lo contado se pierde.", ok: "Salir sin cerrar", cancel: "Seguir contando" }).then(function (ok) { if (ok) FB2.go("cash-register"); });
  }
  function onKey(e) {
    if (FB2.topLayer()) return false;
    if (e.key === "Enter" && !e.altKey && !(e.target && e.target.tagName === "TEXTAREA")) { var b = F.page.querySelector("[data-a=next]"); if (b) { b.click(); return true; } }
    if (e.key === "Escape") { if (st.saved) return false; if (st.i === 0) exit(); else { st.i--; draw(); } return true; }
    return false;
  }
  function draw() {
    var cur = STEPS[st.i][0];
    F.page.querySelector(".cc-ol").innerHTML = STEPS.map(function (s, i) {
      var state = i < st.i ? "done" : i === st.i ? "cur" : "";
      return '<li class="cc-st ' + state + '"><span class="cc-n">' + (i < st.i ? icon("checkmark", "ic-16") : i + 1) + '</span><span class="cc-t"><b>' + s[1] + "</b><span>" + s[2] + "</span></span></li>";
    }).join("") + (off ? '<li class="cc-off">' + icon("cloud-off", "ic-16") + "Sin conexión: la diferencia y los medios electrónicos se ven cuando vuelva.</li>" : "");
    var co = COACH[cur]; F.page.querySelector(".cc-coach").innerHTML = icon("lightbulb") + "<b>" + co[0] + "</b><p>" + co[1] + "</p>";
    var body = F.page.querySelector(".cc-body"), foot = F.page.querySelector(".cc-foot");
    body.innerHTML = ({ count: stepCount, diff: stepDiff, fund: stepFund, elec: stepElec, save: stepSave })[cur]();
    var nextLabel = { count: off ? "Siguiente: el fondo" : "Listo, ver la diferencia", diff: "Siguiente: el fondo", fund: off ? "Siguiente: guardar" : "Siguiente: medios electrónicos", elec: "Siguiente: guardar", save: "Guardar el cierre" }[cur];
    foot.innerHTML = (st.i ? '<button class="btn lg" data-a="prev">' + icon("arrow-left") + "Atrás</button>" : "") + '<span class="grow"></span>' +
      (cur === "diff" && st.counted !== EXP ? '<button class="btn lg" data-a="recount" data-key="V">' + icon("arrow-counterclockwise") + "Volver a contar</button>" : "") +
      '<button class="btn primary lg" data-a="next">' + (cur === "save" ? icon("checkmark") : "") + nextLabel + ' <span class="kbd on-brand">Enter</span></button>';
    FB2.iconize(F.page);
    wire(cur);
  }
  function wire(cur) {
    var body = F.page.querySelector(".cc-body");
    F.page.querySelector("[data-a=next]").onclick = next;
    var p = F.page.querySelector("[data-a=prev]"); if (p) p.onclick = function () { st.i--; draw(); };
    var rc = F.page.querySelector("[data-a=recount]"); if (rc) rc.onclick = function () { st.i = 0; st.counted = null; st.bills = {}; draw(); };
    if (cur === "count") {
      var tot = body.querySelector("#cc-total");
      tot.oninput = function () { C.setErr(body, "cc-total"); };
      FB2.$$("[data-d]", body).forEach(function (inp) { inp.oninput = function () { var n = parseInt(inp.value, 10); st.bills[inp.dataset.d] = isNaN(n) || n < 0 ? 0 : n; sumBills(); }; });
      setTimeout(function () { tot.focus(); tot.select(); }, 40);
    }
    if (cur === "diff") { var nt = body.querySelector("#cc-note"); nt.oninput = function () { st.note = nt.value; }; var ac = body.querySelector("[data-a=acc]"); ac.onclick = function () { var a = body.querySelector(".cc-acc"); a.hidden = !a.hidden; ac.querySelector("span").textContent = a.hidden ? "Ver cómo se calcula" : "Ocultar la cuenta"; }; }
    if (cur === "fund") { var lf = body.querySelector("#cc-left"); lf.oninput = function () { st.left = parse(lf.value); paintFund(); }; setTimeout(function () { lf.focus(); lf.select(); }, 40); paintFund(); }
    if (cur === "elec") {
      ["posnet", "bank"].forEach(function (k) { var i = body.querySelector("#cc-" + k); i.oninput = function () { st[k] = i.value; paintCompare(); }; }); paintCompare();
      FB2.$$("[data-r]", body).forEach(function (c) { c.onchange = function () { st.done[c.dataset.r] = c.checked; }; });
    }
  }
  function sumBills() {
    var t = 0; Object.keys(st.bills).forEach(function (d) { t += +d.replace("c", "") * st.bills[d]; });
    var body = F.page.querySelector(".cc-body");
    FB2.$$("[data-sub]", body).forEach(function (s) { var n = st.bills[s.dataset.sub] || 0; s.textContent = n ? money(+s.dataset.sub.replace("c", "") * n) : ""; });
    body.querySelector("#cc-total").value = t ? fmt(t) : "";
    body.querySelector("[data-helpsum]").textContent = money(t);
    C.setErr(body, "cc-total");
  }

  /* ---------- 1. Contar ---------- */
  function den(d, coin) {
    var key = (coin ? "c" : "") + d, n = st.bills[key] || "";
    return '<label class="cc-den"><span class="cc-chip ' + (coin ? "coin" : "") + '">' + money(d) + '</span><span class="cc-x">×</span><input inputmode="numeric" data-d="' + key + '" value="' + n + '" aria-label="Cuántos ' + (coin ? "monedas" : "billetes") + " de " + money(d) + '"><span class="cc-sub money" data-sub="' + key + '">' + (n ? money(d * n) : "") + "</span></label>";
  }
  function stepCount() {
    return '<div class="cc-h"><h2>¿Cuánto efectivo hay en el cajón?</h2><p class="muted">Contá todo: billetes, monedas y lo que esté apartado para el cambio.' + (st.recounts.length ? " Es el recuento " + (st.recounts.length + 1) + "." : "") + "</p></div>" +
      '<div class="cc-count"><div class="cc-total">' + C.moneyField("cc-total", { label: "Lo contado", value: st.counted != null ? fmt(st.counted) : "", hint: "Tipealo, o armalo con la ayuda de al lado." }) +
      (st.recounts.length ? '<div class="cc-prev">' + icon("history", "ic-16") + "Antes dio " + st.recounts.map(money).join(", ") + "</div>" : "") + "</div>" +
      '<div class="cc-help"><div class="cc-help-h"><b>Ayuda: por billete y moneda</b><span class="faint">opcional</span></div><div class="cc-dens"><div><span class="cc-cap">Billetes</span>' + BILLS.slice(0, 7).map(function (d) { return den(d); }).join("") + "</div>" +
      '<div><span class="cc-cap">&nbsp;</span>' + BILLS.slice(7).map(function (d) { return den(d); }).join("") + '<span class="cc-cap">Monedas</span>' + COINS.map(function (d) { return den(d, true); }).join("") + "</div></div>" +
      '<div class="cc-help-f"><span>Suma de la ayuda</span><b class="money" data-helpsum>' + money(0) + "</b></div></div></div>";
  }
  /* ---------- 2. La diferencia ---------- */
  function stepDiff() {
    var d = st.counted - EXP, over = Math.abs(d) > C.CONF.tope;
    var big = '<div class="cc-res ' + (d === 0 ? "ok" : over ? "bad" : "warn") + '">' + icon(d === 0 ? "checkmark-circle" : "warning", "ic-32") + "<div><b>" + C.diffText(d) + "</b><span>" + (d === 0 ? "Lo contado coincide con lo que debería haber." : d < 0 ? "Hay menos efectivo que lo que debería haber." : "Hay más efectivo que lo que debería haber.") + "</span></div></div>";
    return '<div class="cc-h"><h2>La diferencia</h2><p class="muted">Recién ahora se ve lo que debería haber, con su cuenta.</p></div>' + big +
      '<div class="cc-three"><div><span class="hint">Contaste</span><b class="money">' + money(st.counted) + '</b></div><div><span class="hint">Debería haber</span><b class="money">' + money(EXP) + '</b><button class="link" data-a="acc">' + icon("calculator", "ic-16") + "<span>Ver cómo se calcula</span></button></div><div><span class=\"hint\">Diferencia</span><b class=\"money\">" + (d === 0 ? "$ 0" : (d > 0 ? "+ " : "− ") + money(Math.abs(d))) + "</b></div></div>" +
      '<div class="cc-acc" hidden>' + C.accountHtml(C.expected()) + "</div>" +
      (over ? '<div class="msgbar warn">' + icon("warning") + '<span class="grow">Pasa el tope de ' + money(C.CONF.tope) + " que fija Administración. <b>Se guarda igual</b> y queda en Anomalías para revisarla.</span></div>" : "") +
      (st.recounts.length > 1 ? '<div class="cc-prev">' + icon("history", "ic-16") + "Se contó " + st.recounts.length + " veces: " + st.recounts.map(money).join(" y ") + ". Vale el último.</div>" : "") +
      '<div class="field"><label for="cc-note">Nota <span class="faint">(si querés)</span></label><div class="input" style="height:auto;padding:6px 10px"><textarea id="cc-note" rows="2" style="border:0;outline:0;width:100%;resize:none;background:transparent" placeholder="Por ejemplo: un vuelto mal dado a la mañana">' + esc(st.note) + "</textarea></div></div>";
  }
  /* ---------- 3. El fondo ---------- */
  function stepFund() {
    if (st.left == null) st.left = Math.min(C.CONF.fondo, st.counted);
    return '<div class="cc-h"><h2>¿Cuánto queda en el cajón?</h2><p class="muted">Lo que queda es el fondo con que arranca la caja siguiente. Lo demás se saca.</p></div>' +
      '<div class="cc-fund"><div>' + C.moneyField("cc-left", { label: "Queda en el cajón", value: fmt(st.left), hint: st.counted < C.CONF.fondo ? "Lo contado no llega al fondo de " + money(C.CONF.fondo) + ": se propone dejar todo." : "Propuesto: el fondo de " + money(C.CONF.fondo) + " que fija Administración." }) + "</div>" +
      '<div class="cc-out"><span class="hint">Se saca</span><b class="money" data-out></b><span class="hint">de ' + money(st.counted) + " contados</span></div></div>";
  }
  function paintFund() {
    var body = F.page.querySelector(".cc-body"), v = st.left, o = body.querySelector("[data-out]");
    if (v == null || isNaN(v) || v < 0) { C.setErr(body, "cc-left", "Va un importe de 0 o más"); o.textContent = "—"; return false; }
    if (v > st.counted) { C.setErr(body, "cc-left", "No hay tanto: se contaron " + money(st.counted)); o.textContent = "—"; return false; }
    C.setErr(body, "cc-left"); o.textContent = money(st.counted - v); return true;
  }
  /* ---------- 4. Los medios electrónicos ---------- */
  function stepElec() {
    var canTick = C.can("Ver los cierres de caja");
    return '<div class="cc-h"><h2>Medios electrónicos</h2><p class="muted">No entran en el efectivo. Se informan para comparar con el posnet y el banco.</p></div>' +
      '<div class="cc-elec"><div><div class="cc-tbl"><div class="cc-tr h"><span>Medio</span><span class="r">Operaciones</span><span class="r">Total</span></div>' +
      C.ELEC.map(function (x) { return '<div class="cc-tr"><span>' + icon(x.icon, "ic-16") + esc(x.name) + '</span><span class="r num">' + x.n + '</span><span class="r money">' + money(x.amt) + "</span></div>"; }).join("") +
      C.APART.map(function (x) { return '<div class="cc-tr soft"><span>' + icon(x.icon, "ic-16") + esc(x.name) + '</span><span class="r num">' + x.n + '</span><span class="r money">' + money(x.amt) + "</span></div>"; }).join("") + "</div>" +
      '<div class="cc-tbl" style="margin-top:12px"><div class="cc-tr h"><span>Cobró</span><span class="r">Efectivo</span><span class="r">Electrónico</span></div>' + C.BY_PERSON.map(function (p) { return '<div class="cc-tr"><span>' + esc(p.name) + '</span><span class="r money">' + money(p.cash) + '</span><span class="r money">' + money(p.debit + p.credit + p.transfer) + "</span></div>"; }).join("") + "</div></div>" +
      '<div class="cc-cmp"><b>Comparar <span class="faint">(opcional)</span></b>' + C.moneyField("cc-posnet", { label: "Total del cierre del posnet", value: st.posnet, autofocus: false, hint: "Contra débito más crédito: " + money(POS_SYS) }) + '<div data-cmp="posnet"></div>' +
      C.moneyField("cc-bank", { label: "Entró por transferencia o QR", value: st.bank, autofocus: false, hint: "Contra " + money(BANK_SYS) }) + '<div data-cmp="bank"></div>' +
      '<b style="margin-top:6px">Reintegros electrónicos sin «hecho»</b>' + C.PENDING_REFUNDS.map(function (r, i) { return '<label class="check cc-ref"><input type="checkbox" data-r="' + i + '"' + (st.done[i] ? " checked" : "") + (canTick ? "" : " disabled") + "><span><b>" + money(r.amt) + "</b> · " + esc(r.pay) + '<br><span class="faint">' + esc(r.what) + "</span></span></label>"; }).join("") +
      '<span class="hint">Los que quedan sin tildar pasan a la caja siguiente.</span></div></div>';
  }
  function paintCompare() {
    var body = F.page.querySelector(".cc-body");
    [["posnet", POS_SYS], ["bank", BANK_SYS]].forEach(function (p) {
      var box = body.querySelector('[data-cmp="' + p[0] + '"]'), v = parse(st[p[0]]);
      if (v == null || isNaN(v)) { box.innerHTML = ""; return; }
      var d = v - p[1];
      box.innerHTML = d === 0 ? '<span class="tag ok">' + FB2.icon("checkmark-circle") + "Coincide</span>" : '<span class="tag ' + (Math.abs(d) > C.CONF.tope ? "bad" : "warn") + '">' + FB2.icon("warning") + "Difiere " + money(Math.abs(d)) + (Math.abs(d) > C.CONF.tope ? ": queda para revisar" : "") + "</span>";
    });
  }
  /* ---------- 5. Guardar ---------- */
  function stepSave() {
    var d = st.counted - EXP;
    var rows = [["Contaste", money(st.counted) + (st.recounts.length > 1 ? " · " + st.recounts.length + " recuentos" : "")]];
    if (!off) rows.push(["Diferencia", C.diffTag(d)]);
    rows.push(["Queda en el cajón", money(st.left)], ["Se saca", money(st.counted - st.left)]);
    if (!off) rows.push(["Con el posnet y el banco", st.posnet || st.bank ? "comparado" : "sin comparar"]);
    if (st.note) rows.push(["Nota", "«" + esc(st.note) + "»"]);
    return '<div class="cc-h"><h2>Revisá y guardá</h2><p class="muted">Un cierre guardado no se cambia.</p></div>' +
      '<dl class="cc-sum">' + rows.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + r[1] + "</dd>"; }).join("") + "</dl>" +
      (off ? '<div class="msgbar warn">' + icon("cloud-off") + '<span class="grow"><b>Sin conexión:</b> el cierre se guarda en esta computadora como «Sin mandar» y sale solo al volver. Lo que debería haber y la diferencia se ven entonces.</span></div>' : "");
  }
  function next() {
    var cur = STEPS[st.i][0], body = F.page.querySelector(".cc-body");
    if (cur === "count") {
      var v = parse(body.querySelector("#cc-total").value);
      if (v == null || isNaN(v) || v < 0) { C.setErr(body, "cc-total", "Tipeá lo contado: un importe de 0 o más"); return; }
      st.counted = v; st.recounts.push(v); st.left = null;
    }
    if (cur === "fund" && !paintFund()) return;
    if (cur === "save") { save(); return; }
    st.i++; draw();
  }
  function save(direct) {
    var finish = function () {
      if (S["case"] === "other") {
        F.page.innerHTML = '<div class="card cc-other"><div class="empty"><div class="art" style="background:var(--warn-bg);color:var(--warn)">' + icon("warning") + "</div><h3>Marcos Paz ya cerró la caja a las 12:52</h3><p>Se guarda un solo cierre: el tuyo no quedó. Lo que se cobró desde entonces es de la caja nueva. Si querés, mirá su cierre en Cierres.</p>" +
          '<div style="display:flex;gap:8px;justify-content:center;margin-top:8px"><button class="btn" data-a="back">Volver a la caja</button><button class="btn primary" data-a="see">Ver su cierre</button></div></div></div>';
        FB2.iconize(F.page); F.page.querySelector("[data-a=back]").onclick = function () { FB2.go("cash-register"); }; F.page.querySelector("[data-a=see]").onclick = function () { FB2.go("register-closings"); }; return;
      }
      var c = { id: "c-0812", day: "Mar 8/12", at: "12:41", by: C.me, from: C.open.sinceShort, counted: st.counted, expected: EXP, account: C.expected(), diff: st.counted - EXP, recounts: st.recounts, note: st.note, left: st.left, marks: [], adjusts: [],
        posnet: st.posnet || st.bank ? { posnet: parse(st.posnet) || POS_SYS, bank: parse(st.bank) || BANK_SYS, okP: (parse(st.posnet) || POS_SYS) === POS_SYS, diffP: (parse(st.posnet) || POS_SYS) - POS_SYS, okB: (parse(st.bank) || BANK_SYS) === BANK_SYS } : null, pendingSend: off };
      st.saved = c;
      F.actions.querySelector("[data-a=exit]").innerHTML = icon("arrow-left") + "Volver a la caja";
      F.page.classList.remove("noscroll");
      F.page.innerHTML = '<div class="cc-done"><div class="msgbar ' + (off ? "warn" : "ok") + '">' + icon(off ? "cloud-off" : "checkmark-circle") + '<span class="grow"><b>' + (off ? "Cierre guardado sin mandar." : "Caja cerrada a las 12:41.") + "</b> " + (off ? "Sale solo cuando vuelva la conexión." : "Lo que se cobre desde ahora va a la caja nueva, que arranca con " + money(st.left) + ".") + "</span>" +
        (off ? "" : '<button class="btn primary" data-a="wa" data-key="W" data-net>' + icon("chat") + "Enviar por WhatsApp</button>") + '</div><section class="card cc-view"><div class="card-h"><h2>El cierre del martes 8/12, 12:41</h2></div><div class="card-b" data-view></div></section></div>';
      FB2.iconize(F.page);
      var v = F.page.querySelector("[data-view]");
      var paint = function () { v.innerHTML = FB2.closingView(c, { canCompare: true, wide: true }); FB2.iconize(v); FB2.wireClosing(v, c, paint); };
      paint();
      var wa = F.page.querySelector("[data-a=wa]"); if (wa) wa.onclick = function () { FB2.sendClosing(c); };
    };
    if (direct) { finish(); return; }
    FB2.busy(F.page.querySelector("[data-a=next]"), { label: "Guardando el cierre…", ms: 900 }).then(finish);
  }
})();
