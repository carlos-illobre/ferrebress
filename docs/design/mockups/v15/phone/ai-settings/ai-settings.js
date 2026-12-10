/* Más → Administración → IA en el celular (06 · R13; 08 · R11): el interruptor general con lo
   gastado frente al tope, una tarjeta por funcionalidad (interruptor, gasto del mes y modelo), la
   clave (solo sus últimos 4; la tocan solo los del Superadministrador), el tope y los intentos. Los
   mismos datos que la computadora. Estados: ?ai=normal|warn|cap|off|nokey|badkey, ?super=1, ?test=. */
(function () {
  "use strict";
  var FB, $, $$, esc;
  var main = document.createElement("main"); main.id = "screen"; main.innerHTML = '<div class="ai stack-lg"></div>';
  document.body.insertBefore(main, document.body.firstChild);
  var q0 = new URLSearchParams(location.search);
  var mode = q0.get("ai") || "normal";          // normal | nokey | warn | cap | off | badkey
  var isSuper = q0.get("super") === "1";
  var MODELS = ["Claude Haiku", "Claude Sonnet", "Claude Opus"];
  var S = {
    general: mode !== "off",
    key: mode === "nokey" ? null : "x7Qf",
    keyBad: mode === "badkey",
    cap: 20, perDay: 2, tries: 3,   // 06 · R13.4: el tope por persona y por día, de arranque US$ 2
    feats: [
      { id: "readers", name: "Lectores de listas", what: "Escribe el lector de una planilla o de un PDF que ningún lector reconoce.", without: "Las listas se leen con los lectores que ya hay y con el automático; la que ninguno lee espera un lector de una versión nueva.", on: true, spent: 3.10, model: "Claude Sonnet" },
      { id: "chat", name: "Chat con la IA", what: "Pregunta sus dudas al escribir un lector y recibe lo que se le pide corregir.", without: "No se chatea: la lista «Con una pregunta» espera.", on: true, spent: 1.25, model: "Claude Sonnet" },
      { id: "dups", name: "Duplicados", what: "Compara las descripciones parecidas del catálogo.", without: "Los duplicados se sugieren solo con reglas.", on: mode !== "off" ? false : false, spent: 0.85, model: "Claude Haiku" },
      { id: "photo", name: "Buscar con una foto", what: "Describe la pieza de la foto, en Catálogo y en Vender.", without: "Se busca tipeando.", on: true, spent: 0.40, model: "Claude Haiku" },
      { id: "receipts", name: "Comprobantes de compra", what: "Lee la foto o el PDF de un remito o de una factura.", without: "El comprobante se carga a mano.", on: true, spent: 0.80, model: "Claude Haiku" }
    ]
  };
  // De arranque todos prendidos (R13.7); en el ejemplo, Duplicados lo apagó alguien (E84).
  if (mode === "nokey") S.feats.forEach(function (f) { f.on = true; f.spent = 0; });
  if (mode === "warn") { S.feats[0].spent = 9.60; S.feats[1].spent = 3.15; S.feats[4].spent = 2.25; }
  if (mode === "cap") { S.feats[0].spent = 12.45; S.feats[1].spent = 4.10; S.feats[2].spent = 0.85; S.feats[3].spent = 0.40; S.feats[4].spent = 2.20; }

  function usd(n) { var p = (Math.round(n * 100) / 100).toFixed(2).split("."); return "US$ " + FB.thousands(+p[0]) + (p[1] === "00" && n >= 1 && n === Math.round(n) ? "" : "," + p[1]); }
  function usd(n) { var p = (Math.round(n * 100) / 100).toFixed(2).split("."); return "US$ " + FB.thousands(+p[0]) + (p[1] === "00" && n >= 1 && n === Math.round(n) ? "" : "," + p[1]); }
  function spent() { return S.feats.reduce(function (s, f) { return s + f.spent; }, 0); }
  // 06 · R13.4: quien tiene «IA» y no «Cambiar los ajustes» ve los topes sin poder cambiarlos (estado «Permisos de quien entró»)
  function canEdit() { return FB.can("settings") && q0.get("perm") !== "ai"; }
  function blocked() {
    if (!S.general) return null;
    if (!S.key) return "Falta cargar la clave de la IA";
    if (S.keyBad) return "Claude rechazó la clave: la IA no anda";
    if (spent() >= S.cap) return "Se alcanzó el tope de la IA";
    return null;
  }

  function generalHtml() {
    var sp = spent(), pct = Math.min(100, sp / S.cap * 100);
    var tone = pct >= 100 ? "var(--error)" : pct >= 80 ? "var(--urgent)" : "var(--pine)";
    return '<div class="card ai-general"><div class="ai-row"><div class="main"><div class="nm">Usar la IA <button class="help-q" data-help="' + (S.general ? "Prendida: cada una la usa si también está prendida la suya." : "Apagada: ninguna le pide nada a Claude.") + ' Lo gastado es entre las cinco y vuelve a cero el 1.º" data-help-title="Usar la IA" aria-label="Qué hace">?</button></div></div>' +
      '<button class="switch' + (S.general ? " is-on" : "") + '" role="switch" aria-checked="' + S.general + '" aria-label="Usar la IA" data-act="general"' + (canEdit() ? "" : " disabled") + "></button></div>" +
      '<div class="ai-spent"><div class="row-flex" style="gap:8px;align-items:baseline"><b class="num">' + usd(sp) + '</b><span class="t-detail">de ' + usd(S.cap) + ' en diciembre</span></div><div class="meter"><b style="transform:scaleX(' + (pct / 100) + ");background:" + tone + '"></b></div></div></div>';
  }
  function noticeHtml() {
    var sp = spent(), b = blocked();
    if (!S.general) return '<div class="notice">' + FB.icon("power", "icon") + '<span class="grow"><b>La IA está apagada</b></span><button class="help-q" data-help="Cada una sigue sin IA, sin que sea un error. Los interruptores quedan como estaban." data-help-title="La IA está apagada" aria-label="Más">?</button></div>';
    if (b === "Falta cargar la clave de la IA") return '<div class="notice urgent">' + FB.icon("key-round", "icon") + '<span class="grow"><b>Falta cargar la clave</b></span><button class="help-q" data-help="Hasta que el Superadministrador la cargue, lo que usa IA sigue sin IA." data-help-title="Falta cargar la clave" aria-label="Más">?</button></div>';
    if (S.keyBad) return '<div class="notice error">' + FB.icon("shield-x", "icon") + '<span class="grow"><b>Claude rechazó la clave</b></span><button class="help-q" data-help="Lo que usa IA sigue sin IA. La cambia el Superadministrador." data-help-title="Claude rechazó la clave" aria-label="Más">?</button></div>';
    if (b) return '<div class="notice error">' + FB.icon("ban", "icon") + '<span class="grow"><b>Se alcanzó el tope de ' + usd(S.cap) + '</b></span><button class="help-q" data-help="Lo que usa IA deja de usarla hasta el 1.º de enero o hasta subir el tope." data-help-title="El tope" aria-label="Más">?</button></div>';
    if (sp >= S.cap * 0.8) return '<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<span class="grow"><b>Ya se gastó el ' + Math.round(sp / S.cap * 100) + ' % del tope</b></span><button class="help-q" data-help="Al llegar a ' + usd(S.cap) + ' deja de usarse hasta el mes que viene." data-help-title="El 80 %" aria-label="Más">?</button></div>';
    return "";
  }
  function featState(f) {
    if (!S.general) return ["off", "power", "Apagada porque la IA está apagada"];
    if (!f.on) return ["off", "power", "Apagada"];
    var b = blocked();
    if (b) return ["warn", "triangle-alert", b];
    return ["on", "check", "Prendida"];
  }
  function featsHtml() {
    var ed = canEdit() && S.general;
    return '<div><div class="section-title" style="margin-top:0">Las que usan IA</div><div class="list' + (S.general ? "" : " is-held") + '">' + S.feats.map(function (f) {
      var st = featState(f);
      return '<div class="ai-feat" data-feat="' + f.id + '"><div class="ai-row"><div class="main"><div class="nm">' + esc(f.name) + ' <button class="help-q" data-help="' + esc(f.what + " Sin ella: " + f.without) + '" data-help-title="' + esc(f.name) + '" aria-label="Qué hace">?</button></div></div>' +
        '<button class="switch' + (f.on ? " is-on" : "") + '" role="switch" aria-checked="' + f.on + '" aria-label="' + esc(f.name) + '" data-act="feat" data-id="' + f.id + '"' + (ed ? "" : " disabled") + "></button></div>" +
        '<div class="f-state ' + st[0] + '">' + FB.icon(st[1], "icon-s") + "<span>" + esc(st[2]) + "</span></div>" +
        '<div class="ai-foot"><span class="t-detail">Este mes <b class="num">' + usd(f.spent) + "</b></span>" +
        '<button class="pick-btn sm" data-act="model" data-id="' + f.id + '"' + (canEdit() ? "" : " disabled") + ">" + FB.icon("bot", "icon-s") + "<span>" + esc(f.model) + "</span>" + (canEdit() ? FB.icon("chevron-down", "icon-s") : "") + "</button></div></div>";
    }).join("") + "</div>" + (S.general ? "" : '<p class="quieter" style="margin:8px 4px 0">Se cambian con la IA prendida.</p>') + "</div>";
  }
  var keyResult = null;
  function keyHtml() {
    var res = keyResult ? '<div class="notice ' + (keyResult[0] === "ok" ? "success" : "error") + ' fade-in">' + FB.icon(keyResult[0] === "ok" ? "circle-check" : "circle-x", "icon") + '<span class="grow">' + esc(keyResult[1]) + "</span></div>" : "";
    var isSup = isSuper || FB.can("aiKey");
    return '<div><div class="section-title" style="margin-top:0">La clave de Claude <button class="help-q" data-help="No se vuelve a mostrar: se ven sus últimos 4. ' + (isSup ? "La cambiás, la quitás y la probás vos." : "La toca solo el Superadministrador.") + '" data-help-title="La clave" aria-label="Más">?</button></div><div class="card card-body stack">' +
      (S.key ? '<div class="key-box">' + FB.icon("key-round", "icon") + '<code>•••• •••• ' + esc(S.key) + '</code><span class="grow"></span><span class="pill ' + (S.keyBad ? "error" : "success") + '">' + (S.keyBad ? "Rechazada" : "Cargada") + "</span></div>"
        : '<div class="key-box">' + FB.icon("key-round", "icon") + '<span class="t-detail grow">No hay ninguna clave cargada</span><span class="pill urgent">Falta</span></div>') +
      (isSup ? '<div class="row-flex" style="gap:8px;flex-wrap:wrap"><button class="btn btn-soft sm" data-act="key-set" data-net>' + FB.icon("square-pen", "icon-s") + (S.key ? "Cambiar" : "Cargar la clave") + "</button>" + (S.key ? '<button class="btn btn-soft sm" data-act="key-test" data-net>' + FB.icon("plug-zap", "icon-s") + 'Probar</button><button class="btn btn-plain sm" data-act="key-del" data-net>' + FB.icon("trash-2", "icon-s") + "Quitar</button>" : "") + "</div>" : "") + res + "</div></div>";
  }
  function limitsHtml() {
    var ro = canEdit() ? "" : " readonly";
    return '<div><div class="section-title" style="margin-top:0">Topes e intentos</div><div class="card">' +
      '<div class="set" data-setting="cap"><div class="nm">Tope por mes <button class="help-q" data-help="Para las cinco juntas. Al 80 % avisa; alcanzado, deja de usarse." data-help-title="Tope por mes" aria-label="Más">?</button></div><div class="ctl"><div class="input-group"><span class="affix">US$</span><input class="input" data-num="cap" value="' + S.cap + '" inputmode="numeric" enterkeyhint="done" aria-label="Tope por mes en dólares"' + ro + '></div><span class="rng">Entero de 1 a 500</span></div><div class="msg"></div></div>' +
      '<div class="set" data-setting="perDay"><div class="nm">Tope por persona y por día <button class="help-q" data-help="Para todos los usos de cada persona juntos. Quien lo alcanza deja de usar la IA hasta mañana; los demás siguen. Lo que la IA hace sola no cuenta." data-help-title="Tope por persona" aria-label="Más">?</button></div><div class="ctl"><div class="input-group"><span class="affix">US$</span><input class="input" data-num="perDay" value="' + S.perDay + '" inputmode="numeric" enterkeyhint="done" aria-label="Tope por persona y por día en dólares"' + ro + '></div><span class="rng">Entero de 1 a 100</span></div><div class="msg"></div></div>' +
      '<div class="set" data-setting="tries"><div class="nm">Intentos para corregir un lector <button class="help-q" data-help="Cuántas veces la IA corrige un lector que no pasa la comprobación." data-help-title="Intentos" aria-label="Más">?</button></div><div class="ctl"><div class="input-group"><input class="input" data-num="tries" value="' + S.tries + '" inputmode="numeric" enterkeyhint="done" aria-label="Intentos para corregir un lector"' + ro + '><span class="affix end">veces</span></div><span class="rng">De 1 a 10</span></div><div class="msg"></div></div></div></div>';
  }
  function render() {
    $(".ai").innerHTML = generalHtml() + noticeHtml() + featsHtml() + keyHtml() + limitsHtml() +
      (canEdit() ? '<p class="quieter" style="margin:0 4px;text-align:center">Se guarda al tocarlo</p>' : '<div class="notice">' + FB.icon("eye", "icon") + '<span class="grow">Ves cómo está. Para cambiarlo falta «Cambiar los ajustes».</span></div>');
    FB.decorate(main);
  }
  function setFeat(id, on, quiet) {
    var f = S.feats.filter(function (x) { return x.id === id; })[0]; var was = f.on; f.on = on; render();
    if (!quiet) FB.toast((on ? "Prendiste" : "Apagaste") + " «" + esc(f.name) + "»", { undo: function () { setFeat(id, was, true); } });
  }
  function setGeneral(on, quiet) {
    S.general = on; render();
    if (!quiet) FB.toast(on ? "Prendiste la IA: cada una vuelve a como estaba" : "Apagaste la IA: ninguna le pide nada a Claude", { undo: function () { setGeneral(!on, true); } });
  }
  function pickModel(id) {
    var f = S.feats.filter(function (x) { return x.id === id; })[0];
    FB.choose({ title: "Modelo de «" + esc(f.name) + "»", subtitle: "Vale desde el próximo pedido", current: f.model,
      options: MODELS.map(function (m) { return { value: m, label: m, sub: { "Claude Haiku": "El más barato y rápido", "Claude Sonnet": "Equilibrado", "Claude Opus": "El más capaz, el más caro" }[m] }; }),
      onPick: function (m) { var was = f.model; f.model = m; render(); FB.toast("«" + esc(f.name) + "» usa " + m, { undo: function () { f.model = was; render(); } }); } });
  }
  function saveNum(input) {
    var id = input.dataset.num, max = { cap: 500, perDay: 100 }[id] || 10, raw = input.value.trim(), v = Number(raw), set = input.closest(".set"), msg = $(".msg", set);
    var ok = /^\d+$/.test(raw) && v >= 1 && v <= max;
    input.parentNode.classList.toggle("is-invalid", !ok);
    if (!ok) { msg.innerHTML = '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + "<span>No se guardó: " + ({ cap: "el tope va en dólares enteros, de 1 a 500.", perDay: "el tope por persona va en dólares enteros, de 1 a 100." }[id] || "los intentos van de 1 a 10.") + "</span></div>"; return; }
    msg.innerHTML = "";
    var was = S[id]; if (was === v) return;
    S[id] = v; render();
    var s2 = $('[data-setting="' + id + '"]'); if (s2) s2.classList.add("saved");
    FB.toast((id === "cap" ? "Tope: " + usd(was) + " → <b>" + usd(v) + "</b>" : id === "perDay" ? "Tope por persona: " + usd(was) + " → <b>" + usd(v) + "</b>" : "Intentos: " + was + " → <b>" + v + "</b>"), { ok: true, undo: function () { S[id] = was; render(); } });
  }
  function keySheet() {
    var d = FB.sheet({ title: S.key ? "Cambiar la clave" : "Cargar la clave", subtitle: "Se guarda cifrada y no se vuelve a mostrar", icon: "key-round",
      body: '<div class="stack"><div class="field"><label for="k-new">La clave nueva</label><input class="input" id="k-new" type="password" autocomplete="off" placeholder="sk-ant-…"><span class="help">Se pega desde la consola de Claude.</span></div><div class="k-err"></div></div>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-ok>Guardar la clave</button>' });
    $("[data-ok]", d.el).addEventListener("click", function () {
      var v = $("#k-new", d.el).value.trim();
      if (v.length < 20) { $("#k-new", d.el).classList.add("is-invalid"); $(".k-err", d.el).innerHTML = '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + "<span>No parece una clave de Claude: es más larga y empieza con «sk-ant-».</span></div>"; return; }
      S.key = v.slice(-4); S.keyBad = false; keyResult = null; d.close(); render(); FB.toast("Guardaste la clave, terminada en " + esc(S.key), { ok: true });
    });
  }
  function keyTest(btn) {
    var res = q0.get("test") || (S.keyBad ? "bad" : "ok");
    FB.busy(btn, 1300, "Probando…", function () {
      keyResult = { ok: ["ok", "La clave anda"], bad: ["bad", "La clave no vale"], credit: ["bad", "La cuenta no tiene crédito"], net: ["bad", "No se pudo llegar a Claude"] }[res];
      render();
    });
  }
  function keyDel() {
    var d = FB.sheet({ title: "Quitar la clave", subtitle: "Esta no se puede recuperar", icon: "trash-2", tone: "error",
      body: '<p class="t-body" style="margin:0">Las cinco quedan como están, pero sin clave no le piden nada a Claude. Para volver a usar la IA hay que cargar una clave nueva.</p>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger" data-ok>Quitar la clave</button>' });
    $("[data-ok]", d.el).addEventListener("click", function () { S.key = null; keyResult = null; d.close(); render(); FB.toast("Quitaste la clave de Claude", { icon: "key-round" }); });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$; esc = FB.esc; main = $(".screen") || main;
    render();
    main.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]"); if (!b || b.disabled) return;
      var a = b.dataset.act;
      if (a === "general") setGeneral(!S.general);
      if (a === "feat") setFeat(b.dataset.id, !b.classList.contains("is-on"));
      if (a === "model") pickModel(b.dataset.id);
      if (a === "key-set") keySheet();
      if (a === "key-test") keyTest(b);
      if (a === "key-del") keyDel();
    });
    main.addEventListener("change", function (e) { var n = e.target.closest("[data-num]"); if (n) saveNum(n); });
    main.addEventListener("keydown", function (e) { if (e.target.matches("[data-num]") && e.key === "Enter") { e.preventDefault(); e.target.blur(); } });
    FB.addState({ id: "ai", label: "La IA", value: mode, options: [["normal", "En uso: US$ 6,40 de US$ 20"], ["warn", "Pasó el 80 % del tope"], ["cap", "Se alcanzó el tope"], ["off", "Apagada entera"], ["nokey", "Instalación nueva: sin clave"], ["badkey", "Claude rechazó la clave"]], onChange: function (v) { FB.reloadWith("ai", v); } });
    FB.addState({ id: "perm", label: "Permisos de quien entró", value: q0.get("perm") || "all", options: [["all", "Con «Cambiar los ajustes»"], ["ai", "Solo «IA»: ve los topes sin cambiarlos"]], onChange: function (v) { FB.reloadWith("perm", v); } });
    FB.addState({ id: "super", label: "Superadministrador", value: isSuper ? "1" : "0", options: [["0", "No: ve solo los 4 últimos"], ["1", "Sí: Cambiar, Quitar y Probar"]], onChange: function (v) { FB.reloadWith("super", v); } });
    FB.addState({ id: "test", label: "Resultado de «Probar»", value: q0.get("test") || "ok", options: [["ok", "La clave anda"], ["bad", "La clave no vale"], ["credit", "La cuenta no tiene crédito"], ["net", "No se pudo llegar a Claude"]], onChange: function (v) { FB.reloadWith("test", v); } });
  });
})();
