/* Versión 2 · Administración → IA en la computadora (06 · pantalla 4, R13; 08 · R11).
   A la izquierda, el interruptor general «Usar la IA» con lo gastado en el mes frente al tope, y un renglón por cada
   funcionalidad: qué hace, qué pasa apagada, lo gastado, el modelo y su interruptor (↑ ↓ los recorren, Enter prende
   o apaga). A la derecha, la clave (solo del Superadministrador), el tope y los intentos. Se guarda al tocar, con
   «Deshacer». Alt + U prende o apaga toda la IA. */
(function () {
  "use strict";
  var A = FB2.adm, AI = A.AI, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var F;
  var edit = function () { return FB2.can("Cambiar los ajustes") && FB2.netOk(false); };
  var keyEdit = function () { return FB2.can("Cambiar la clave de la IA") && FB2.netOk(false); };

  FB2.screen({
    id: "ai-settings", part: "more", tab: "ai-settings", tabs: A.tabs(), title: "La IA", icon: "sparkle",
    sub: "La aplicación anda entera sin IA. Acá se prende y se apaga, entera o por uso, y se ve cuánto se gastó.",
    cases: [["warn80", "Pasó el 80 % del tope"], ["cap", "Se alcanzó el tope"], ["off", "La IA apagada"], ["partial", "Un uso apagado"], ["nokey", "Falta la clave"], ["super", "Entró el Superadministrador"], ["keybad", "La clave no vale (al probar)"]],
    onKey: onKey,
    render: function (f) { F = f; draw(); }
  });

  function spentBar() {
    var sp = AI.spent(), pct = sp / AI.cap, tone = pct >= 1 ? "bad" : pct >= 0.8 ? "warn" : "";
    return '<div class="ai-meter"><div class="ai-mt"><span><b class="ai-sp">' + A.usd(sp) + "</b> de US$ " + AI.cap + ' este mes</span><span class="hint">Diciembre · se reinicia el 1/1</span></div>' +
      '<div class="bb-meter">' + AI.features.map(function (f) { return '<i class="' + tone + '" style="width:' + Math.min(100, f.spent / AI.cap * 100) + '%;opacity:' + (0.55 + 0.45 * (f.spent / Math.max(sp, 0.01))) + '" title="' + esc(f.name) + ": " + A.usd(f.spent) + '"></i>'; }).join("") + "</div></div>";
  }
  function banner() {
    var sp = AI.spent(), pct = sp / AI.cap;
    if (!AI.key) return '<div class="msgbar warn">' + icon("key") + '<span class="grow"><b>Falta cargar la clave de la IA.</b> Hasta que se cargue, lo que usa IA sigue por su camino sin IA y no gasta nada.</span></div>';
    if (pct >= 1) return '<div class="msgbar bad">' + icon("error-circle") + '<span class="grow"><b>Se alcanzó el tope del mes.</b> Hasta el 1/1, o hasta que se suba el tope, lo que usa IA deja de usarla. Nada del mostrador se frena.</span></div>';
    if (pct >= 0.8) return '<div class="msgbar warn">' + icon("warning") + '<span class="grow"><b>Ya se gastó el ' + Math.round(pct * 100) + " % del tope.</b> Al llegar a US$ " + AI.cap + ", lo que usa IA deja de usarla hasta el mes que viene.</span></div>";
    return "";
  }
  function draw() {
    F.page.classList.add("noscroll");
    var dis = edit() ? "" : " disabled";
    var html = '<div class="ai' + (FB2.offline() ? " net-gray" : "") + '"><section class="card ai-main">' +
      '<div class="ai-hero' + (AI.on ? "" : " off") + '"><span class="ai-orb">' + icon(AI.on ? "sparkle-f" : "sparkle", "ic-28") + '</span><div class="ai-ht"><h2>Usar la IA</h2><p class="muted">' + (AI.on ? "Prendida: cada uso de abajo la usa si está prendido." : "Apagada: ningún uso la usa. Cada uno quedó como estaba, para cuando se prenda.") + "</p>" + spentBar() + "</div>" +
      '<label class="switch ai-big" data-key="U"><input type="checkbox" data-all' + (AI.on ? " checked" : "") + dis + ' aria-label="Usar la IA"></label></div>' + banner() +
      '<div class="grid-h ai-row"><span></span><span>Uso</span><span class="r">Este mes</span><span>Modelo</span><span>Prendido</span></div><div class="ai-rows">' +
      AI.features.map(function (f) {
        var active = AI.on && f.on;
        return '<div class="row ai-row' + (AI.on ? "" : " dim") + '" data-row data-f="' + f.id + '"><span class="ai-ic' + (active ? " on" : "") + '">' + icon(f.icon) + '</span><div class="ai-ft"><b>' + esc(f.name) + '</b><span class="hint">' + esc(f.what) + "</span>" +
          (active ? "" : '<span class="ai-offt">' + icon("info", "ic-16") + (AI.on ? "Apagada: " : "La IA está apagada: ") + esc(f.off.charAt(0).toLowerCase() + f.off.slice(1)) + "</span>") + '</div><b class="r num">' + A.usd(f.spent) + "</b>" +
          '<span class="input ai-model"><select data-model="' + f.id + '"' + dis + ">" + A.MODELS.map(function (m) { return "<option" + (m === f.model ? " selected" : "") + ">" + m + "</option>"; }).join("") + "</select></span>" +
          '<label class="switch"><input type="checkbox" data-sw="' + f.id + '"' + (f.on ? " checked" : "") + (dis || (AI.on ? "" : " disabled")) + ' aria-label="' + esc(f.name) + '"></label></div>';
      }).join("") + "</div></section>" +
      '<aside class="ai-aside scroll-thin">' + keyCard() +
      '<div class="card ai-card"><div class="ai-set" data-id="aiCap"><div class="st-t"><b>' + A.AI_CAP.name + '</b><span class="hint">' + esc(A.AI_CAP.desc) + '</span><span class="hint">Entre 1 y 500 dólares · de arranque, 20</span></div><div class="st-ctl" data-key="T">' + A.control(A.AI_CAP) + "</div></div>" +
      '<div class="ai-set" data-id="aiTries"><div class="st-t"><b>' + A.AI_TRIES.name + '</b><span class="hint">' + esc(A.AI_TRIES.desc) + '</span><span class="hint">Entre 1 y 10 · de arranque, 3</span></div><div class="st-ctl" data-key="I">' + A.control(A.AI_TRIES) + "</div></div></div>" +
      (edit() ? "" : '<div class="msgbar warn">' + icon("lock-closed") + '<span class="grow">Para cambiar algo hace falta «Cambiar los ajustes». Lo tienen ' + esc(A.HOLDERS["Cambiar los ajustes"]) + ".</span></div>") +
      '<div class="coach">' + icon("lightbulb") + "<b>¿Qué modelo conviene?</b><p>El más barato que alcance para cada uso. Los más caros entienden mejor las planillas raras, pero gastan más del tope por cada lista.</p></div></aside></div>";
    F.page.innerHTML = html; FB2.iconize(F.page);
    var all = F.page.querySelector("[data-all]"); all.onchange = function () { A.aiAct.toggleAll(draw); };
    FB2.$$("[data-sw]", F.page).forEach(function (s) { s.onchange = function () { A.aiAct.toggle(feat(s.dataset.sw), draw); }; });
    FB2.$$("[data-model]", F.page).forEach(function (s) { s.onchange = function () { A.aiAct.model(feat(s.dataset.model), s.value, draw); }; });
    FB2.$$("[data-kact]", F.page).forEach(function (b) { b.onclick = function () { A.aiAct.key(b.dataset.kact, b, draw); }; });
    [["aiCap", A.AI_CAP], ["aiTries", A.AI_TRIES]].forEach(function (x) { var r = F.page.querySelector('[data-id="' + x[0] + '"]'); A.wire(r, x[1], { redraw: draw, onSaved: function () { AI.cap = A.AI_CAP.value; AI.tries = A.AI_TRIES.value; draw(); } }); });
  }
  function keyCard() {
    var k = keyEdit();
    return '<div class="card ai-card ai-key"><h3>' + icon("key", "ic-16") + "La clave de la IA</h3>" +
      (AI.key ? '<div class="ai-kv"><span class="ai-dots">•••• •••• ' + esc(AI.key.slice(-4)) + '</span><span class="tag ok">' + icon("checkmark-circle") + 'Cargada</span></div><span class="hint">Cargada por ' + esc(AI.keyBy) + ". No se vuelve a mostrar.</span>"
        : '<div class="ai-kv"><span class="ai-dots none">Falta cargarla</span></div><span class="hint">Sin clave, lo que usa IA sigue sin IA y no gasta nada.</span>') +
      (k ? '<div class="ai-kb">' + (AI.key ? '<button class="btn" data-kact="change" data-key="C">' + icon("edit") + 'Cambiar</button><button class="btn" data-kact="test" data-key="P">' + icon("flash") + 'Probar</button><button class="btn subtle danger" data-kact="remove">Quitar</button>'
        : '<button class="btn primary" data-kact="change" data-key="C">' + icon("key") + "Cargar la clave</button>") + "</div>"
        : '<span class="hint ai-lock">' + icon("lock-closed", "ic-16") + " La cambia, la quita y la prueba " + esc(A.HOLDERS["Cambiar la clave de la IA"]) + ".</span>") + "</div>";
  }
  function feat(id) { return AI.features.filter(function (f) { return f.id === id; })[0]; }
  function onKey(e) {
    var m = FB2.marked();
    if (e.key === "Enter" && m && m.dataset.f && edit() && AI.on) { A.aiAct.toggle(feat(m.dataset.f), function () { draw(); FB2.setMark(F.page.querySelector('[data-f="' + m.dataset.f + '"]')); }); return true; }
    return false;
  }
})();
