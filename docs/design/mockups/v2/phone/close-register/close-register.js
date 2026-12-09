/* Versión 2 · Cerrar la caja en el celular (14 · pantalla 3). Los mismos cinco pasos, uno por pantalla, con una
   barra de avance arriba y el botón para seguir abajo, al alcance del pulgar. Al contar, a la vista los cinco
   billetes de mayor valor con «−» y «+»; el resto, en «Más billetes y monedas» (R4.3). Sin conexión: contar, el
   fondo y guardar (R4.10). El cursor no arranca en ningún campo (00 · R2.12). */
(function () {
  "use strict";
  var C = FB2.cash, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S, parse = C.parse, fmt = C.fmtInput;
  var TOP = [20000, 10000, 2000, 1000, 500], REST = [[200], [100], [50], [20], [10], [10, 1], [5, 1], [2, 1], [1, 1]];
  var EXP = C.expected().total, POS_SYS = 108000, BANK_SYS = 234000;
  var off = FB2.offline(), canOff = off && S.ow && S.net !== "late";
  var STEPS = [["count", "Contar"], ["diff", "Diferencia"], ["fund", "Fondo"], ["elec", "Medios electrónicos"], ["save", "Guardar"]];
  if (off) STEPS = STEPS.filter(function (s) { return ["count", "fund", "save"].indexOf(s[0]) >= 0; });
  var st = { i: 0, counted: null, bills: {}, more: false, recounts: [], note: "", left: null, posnet: "", bank: "", done: {}, saved: null };
  if (S["case"] === "diff") { st.counted = 81000; st.recounts = [81000]; st.i = 1; }
  if (S["case"] === "over") { st.counted = 83000; st.recounts = [83000]; st.i = 1; }
  var F;

  FB2.screen({
    id: "close-register", part: "cash", tab: "cash-register", title: "Cerrar la caja", icon: "drawer", noTabs: true, dock: true, back: function () { exit(); },
    cases: [["diff", "Faltan $ 500"], ["over", "Sobran $ 1.500"], ["other", "Otra persona cerró"], ["saved", "Recién guardado"]],
    render: function (f) { F = f; build(); }
  });

  function build() {
    if (!C.can("Cerrar la caja")) { F.dock.remove(); FB2.noPermission(F.page, { perm: "Cerrar la caja", what: "Cerrar la caja" }); return; }
    if (off && !canOff) { F.dock.remove(); F.page.innerHTML = '<div class="empty"><div class="art">' + icon("cloud-off") + "</div><h3>Necesita conexión</h3><p>Este celular no tiene «Trabajar sin conexión».</p></div>"; FB2.iconize(F.page); return; }
    if (S["case"] === "saved") { st.counted = 81000; st.recounts = [81000]; st.left = 20000; save(true); return; }
    draw();
  }
  function exit() {
    if (st.saved) { FB2.go("cash-register"); return; }
    if (st.i > 0) { st.i--; draw(); return; }
    FB2.confirm({ title: "¿Salir sin cerrar?", icon: "warning", text: "La caja sigue abierta como estaba.", ok: "Salir", cancel: "Seguir" }).then(function (ok) { if (ok) FB2.go("cash-register"); });
  }
  function bar() { return '<div class="pk-steps">' + STEPS.map(function (s, i) { return '<i class="' + (i <= st.i ? "on" : "") + '"></i>'; }).join("") + '</div><div class="pk-stl">' + (st.i + 1) + " de " + STEPS.length + " · " + STEPS[st.i][1] + "</div>"; }
  function draw() {
    var cur = STEPS[st.i][0];
    F.page.innerHTML = bar() + ({ count: stepCount, diff: stepDiff, fund: stepFund, elec: stepElec, save: stepSave })[cur]();
    FB2.iconize(F.page);
    var nextL = { count: "Siguiente", diff: "Siguiente", fund: "Siguiente", elec: "Siguiente", save: "Guardar el cierre" }[cur];
    if (cur === "count") F.dock.innerHTML = '<div class="pk-dock"><span class="pk-t">Contado<b class="money" data-tot>' + money(st.counted || 0) + '</b></span><button class="btn primary" data-a="next">' + nextL + icon("arrow-right") + "</button></div>";
    else if (cur === "diff" && st.counted !== EXP) F.dock.innerHTML = '<div class="pk-dock"><div class="two"><button class="btn" data-a="recount">' + icon("arrow-counterclockwise") + 'Recontar</button><button class="btn primary" data-a="next">' + nextL + "</button></div></div>";
    else F.dock.innerHTML = '<div class="pk-dock"><div class="two" style="grid-template-columns:1fr"><button class="btn primary" data-a="next">' + (cur === "save" ? icon("checkmark") : "") + nextL + "</button></div></div>";
    FB2.iconize(F.dock);
    F.dock.querySelector("[data-a=next]").onclick = next;
    var rc = F.dock.querySelector("[data-a=recount]"); if (rc) rc.onclick = function () { st.i = 0; st.counted = null; st.bills = {}; draw(); };
    wire(cur);
    F.page.scrollTop = 0;
  }
  function wire(cur) {
    var P = F.page;
    if (cur === "count") {
      var tot = P.querySelector("#cc-total"); tot.oninput = function () { C.setErr(P, "cc-total"); var v = parse(tot.value); F.dock.querySelector("[data-tot]").textContent = money(v > 0 ? v : 0); };
      FB2.$$("[data-d]", P).forEach(function (inp) { inp.oninput = function () { var n = parseInt(inp.value, 10); st.bills[inp.dataset.d] = isNaN(n) || n < 0 ? 0 : n; sum(); }; });
      FB2.$$("[data-step]", P).forEach(function (b) { b.onclick = function () { var k = b.dataset.k, n = (st.bills[k] || 0) + (+b.dataset.step); st.bills[k] = Math.max(0, n); P.querySelector('[data-d="' + k + '"]').value = st.bills[k] || ""; sum(); }; });
      var mo = P.querySelector("[data-a=more]"); mo.onclick = function () { st.more = !st.more; keepTotal(); draw(); };
    }
    if (cur === "diff") { var nt = P.querySelector("#cc-note"); nt.oninput = function () { st.note = nt.value; }; P.querySelector("[data-a=acc]").onclick = function () { FB2.sheet({ title: "Debería haber", body: C.accountHtml(C.expected()) }); }; }
    if (cur === "fund") { var lf = P.querySelector("#cc-left"); lf.oninput = function () { st.left = parse(lf.value); paintFund(); }; paintFund(); }
    if (cur === "elec") { ["posnet", "bank"].forEach(function (k) { var i = P.querySelector("#cc-" + k); i.oninput = function () { st[k] = i.value; paintCompare(); }; }); paintCompare(); FB2.$$("[data-r]", P).forEach(function (c) { c.onchange = function () { st.done[c.dataset.r] = c.checked; }; }); }
  }
  function keepTotal() { var t = F.page.querySelector("#cc-total"); if (t) { var v = parse(t.value); st.counted = v == null || isNaN(v) ? null : v; } }
  function sum() {
    var t = 0; Object.keys(st.bills).forEach(function (d) { t += +d.replace("c", "") * st.bills[d]; });
    FB2.$$("[data-sub]", F.page).forEach(function (s) { var n = st.bills[s.dataset.sub] || 0; s.textContent = n ? money(+s.dataset.sub.replace("c", "") * n) : ""; });
    F.page.querySelector("#cc-total").value = t ? fmt(t) : ""; F.dock.querySelector("[data-tot]").textContent = money(t); st.counted = t;
  }
  function den(d, coin) {
    var k = (coin ? "c" : "") + d, n = st.bills[k] || "";
    return '<div class="pk-den"><span class="pk-chip ' + (coin ? "coin" : "") + '">' + money(d) + '</span><span class="pk-sub money" data-sub="' + k + '">' + (n ? money(d * n) : "") + "</span>" +
      '<button class="btn" data-step="-1" data-k="' + k + '" aria-label="Uno menos">' + icon("subtract") + '</button><input inputmode="numeric" data-d="' + k + '" value="' + n + '" placeholder="0" aria-label="Cuántos de ' + money(d) + '"><button class="btn" data-step="1" data-k="' + k + '" aria-label="Uno más">' + icon("add") + "</button></div>";
  }
  function stepCount() {
    var restN = REST.reduce(function (a, r) { return a + (st.bills[(r[1] ? "c" : "") + r[0]] || 0); }, 0);
    return '<h2 class="pk-h">¿Cuánto hay en el cajón?</h2><div class="pk-total">' + C.moneyField("cc-total", { label: "Contado", value: st.counted != null ? fmt(st.counted) : "" }) + "</div>" +
      (st.recounts.length ? '<div class="hint">Antes: ' + st.recounts.map(money).join(", ") + "</div>" : "") +
      '<div class="p-section">Por billete</div><div class="pk-dens">' + TOP.map(function (d) { return den(d); }).join("") + "</div>" +
      '<button class="pk-more" data-a="more">' + icon(st.more ? "chevron-up" : "chevron-down") + '<span class="grow">Más billetes y monedas</span>' + (restN && !st.more ? '<span class="count">' + restN + "</span>" : "") + "</button>" +
      (st.more ? '<div class="pk-dens">' + REST.map(function (r) { return den(r[0], !!r[1]); }).join("") + "</div>" : "");
  }
  function stepDiff() {
    var d = st.counted - EXP, over = Math.abs(d) > C.CONF.tope;
    return '<div class="pk-res ' + (d === 0 ? "ok" : over ? "bad" : "warn") + '"><b>' + C.diffText(d) + "</b>" + (over ? "<span>Pasa el tope: se guarda igual y queda para revisar.</span>" : "") + "</div>" +
      '<div class="pk-two"><div><span class="hint">Contaste</span><b class="money">' + money(st.counted) + '</b></div><button data-a="acc"><span class="hint">Debería haber ' + icon("info", "ic-16") + '</span><b class="money">' + money(EXP) + "</b></button></div>" +
      (st.recounts.length > 1 ? '<div class="hint">Recuentos: ' + st.recounts.map(money).join(" y ") + "</div>" : "") +
      '<div class="field"><label for="cc-note">Nota</label><div class="input touch"><input id="cc-note" value="' + esc(st.note) + '" placeholder="Si querés"></div></div>';
  }
  function stepFund() {
    if (st.left == null) st.left = Math.min(C.CONF.fondo, st.counted);
    return '<h2 class="pk-h">¿Cuánto queda en el cajón?</h2>' + C.moneyField("cc-left", { label: "Queda", value: fmt(st.left), autofocus: false }) +
      '<div class="pk-two"><div><span class="hint">Se saca</span><b class="money" data-out></b></div><div><span class="hint">Contado</span><b class="money">' + money(st.counted) + "</b></div></div>";
  }
  function paintFund() {
    var o = F.page.querySelector("[data-out]"), v = st.left;
    if (v == null || isNaN(v) || v < 0) { C.setErr(F.page, "cc-left", "Un importe de 0 o más"); o.textContent = "—"; return false; }
    if (v > st.counted) { C.setErr(F.page, "cc-left", "No hay tanto: se contaron " + money(st.counted)); o.textContent = "—"; return false; }
    C.setErr(F.page, "cc-left"); o.textContent = money(st.counted - v); return true;
  }
  function stepElec() {
    return '<div class="pk-card">' + C.ELEC.concat(C.APART).map(function (x) { return '<div class="cx-line"><span>' + esc(x.name) + ' <span class="faint">· ' + x.n + '</span></span><b class="money">' + money(x.amt) + "</b></div>"; }).join("") + "</div>" +
      '<div class="p-section">Por persona</div><div class="pk-card">' + C.BY_PERSON.map(function (p) { return '<div class="cx-line"><span>' + esc(p.name) + '</span><b class="money">' + money(p.cash + p.debit + p.credit + p.transfer) + "</b></div>"; }).join("") + "</div>" +
      '<div class="p-section">Comparar (opcional)</div>' + C.moneyField("cc-posnet", { label: "Posnet", value: st.posnet, autofocus: false }) + '<div data-cmp="posnet"></div>' + C.moneyField("cc-bank", { label: "Transferencia o QR", value: st.bank, autofocus: false }) + '<div data-cmp="bank"></div>' +
      '<div class="p-section">Reintegros sin «hecho»</div><div class="pk-card">' + C.PENDING_REFUNDS.map(function (r, i) { return '<label class="check cx-line" style="justify-content:flex-start"><input type="checkbox" data-r="' + i + '"' + (st.done[i] ? " checked" : "") + (C.can("Ver los cierres de caja") ? "" : " disabled") + '><span style="flex:1">' + esc(r.pay) + ' <span class="faint">· ' + r.from + '</span></span><b class="money">' + money(r.amt) + "</b></label>"; }).join("") + "</div>";
  }
  function paintCompare() {
    [["posnet", POS_SYS], ["bank", BANK_SYS]].forEach(function (p) {
      var box = F.page.querySelector('[data-cmp="' + p[0] + '"]'), v = parse(st[p[0]]);
      if (v == null || isNaN(v)) { box.innerHTML = ""; return; }
      var d = v - p[1]; box.innerHTML = d === 0 ? '<span class="tag ok">' + icon("checkmark-circle") + "Coincide</span>" : '<span class="tag ' + (Math.abs(d) > C.CONF.tope ? "bad" : "warn") + '">' + icon("warning") + "Difiere " + money(Math.abs(d)) + "</span>";
    });
  }
  function stepSave() {
    var rows = [["Contado", money(st.counted)]];
    if (!off) rows.push(["Diferencia", C.diffTag(st.counted - EXP)]);
    rows.push(["Queda", money(st.left)], ["Se saca", money(st.counted - st.left)]);
    return '<h2 class="pk-h">Guardar</h2><div class="pk-card">' + rows.map(function (r) { return '<div class="cx-line"><span>' + r[0] + "</span><b>" + r[1] + "</b></div>"; }).join("") + "</div>" +
      (off ? '<div class="msgbar warn">' + icon("cloud-off") + '<span class="grow">Queda «Sin mandar». La diferencia, al volver.</span></div>' : "");
  }
  function next() {
    var cur = STEPS[st.i][0];
    if (cur === "count") { keepTotal(); if (st.counted == null || st.counted < 0) { C.setErr(F.page, "cc-total", "Tipeá lo contado"); return; } st.recounts.push(st.counted); st.left = null; }
    if (cur === "fund" && !paintFund()) return;
    if (cur === "save") { save(); return; }
    st.i++; draw();
  }
  function save(direct) {
    function finish() {
      if (S["case"] === "other") {
        F.page.innerHTML = '<div class="empty"><div class="art" style="background:var(--warn-bg);color:var(--warn)">' + icon("warning") + "</div><h3>Marcos Paz ya cerró a las 12:52</h3><p>Tu cierre no quedó.</p></div>";
        F.dock.innerHTML = '<div class="pk-dock"><div class="two" style="grid-template-columns:1fr"><button class="btn" data-a="back">Volver a la caja</button></div></div>';
        FB2.iconize(F.page); F.dock.querySelector("[data-a=back]").onclick = function () { FB2.go("cash-register"); }; return;
      }
      var c = { id: "c-0812", day: "Mar 8/12", at: "12:41", by: C.me, from: C.open.sinceShort, counted: st.counted, expected: EXP, account: C.expected(), diff: st.counted - EXP, recounts: st.recounts, note: st.note, left: st.left, marks: [], adjusts: [],
        posnet: st.posnet || st.bank ? { posnet: parse(st.posnet) || POS_SYS, bank: parse(st.bank) || BANK_SYS, okP: (parse(st.posnet) || POS_SYS) === POS_SYS, diffP: (parse(st.posnet) || POS_SYS) - POS_SYS, okB: (parse(st.bank) || BANK_SYS) === BANK_SYS } : null, pendingSend: off };
      st.saved = c;
      F.page.innerHTML = '<div class="msgbar ' + (off ? "warn" : "ok") + '">' + icon(off ? "cloud-off" : "checkmark-circle") + '<span class="grow"><b>' + (off ? "Guardado, sin mandar" : "Caja cerrada · 12:41") + "</b></span></div><div data-view></div>";
      var v = F.page.querySelector("[data-view]"), paint = function () { v.innerHTML = FB2.closingView(c); FB2.iconize(v); FB2.wireClosing(v, c, paint); };
      paint(); FB2.iconize(F.page);
      F.dock.innerHTML = '<div class="pk-dock"><div class="two"><button class="btn" data-a="back">Listo</button><button class="btn primary" data-a="wa" data-net' + (off ? " disabled" : "") + ">" + icon("chat") + "WhatsApp</button></div></div>";
      FB2.iconize(F.dock);
      F.dock.querySelector("[data-a=back]").onclick = function () { FB2.go("cash-register"); };
      F.dock.querySelector("[data-a=wa]").onclick = function () { FB2.sendClosing(c); };
    }
    if (direct) { finish(); return; }
    FB2.busy(F.dock.querySelector("[data-a=next]"), { label: "Guardando…", ms: 900 }).then(finish);
  }
})();
