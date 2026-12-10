/* Más → Administración → IA (06 · R13; 08 · R11): el interruptor general «Usar la IA» con lo
   gastado frente al tope, un renglón por cada una de las cinco funcionalidades (interruptor, gasto
   del mes y modelo), la clave (solo sus últimos 4, y la tocan solo los del Superadministrador), el
   tope y los intentos. Todo se guarda al tocarlo, con «Deshacer», y va a Quién hizo qué. */
(function () {
  "use strict";
  var FB, $, $$, esc;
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
  function spent() { return S.feats.reduce(function (s, f) { return s + f.spent; }, 0); }
  // 06 · R13.4: quien tiene «IA» y no «Cambiar los ajustes» ve los topes sin poder cambiarlos (estado «Permisos de quien entró»)
  function canEdit() { return FB.can("changeSettings") && q0.get("perm") !== "ai"; }
  function blocked() {
    if (!S.general) return null;
    if (!S.key) return "Falta cargar la clave de la IA";
    if (S.keyBad) return "Claude rechazó la clave: la IA no anda";
    if (spent() >= S.cap) return "Se alcanzó el tope de la IA";
    return null;
  }

  function generalHtml() {
    var sp = spent(), pct = Math.min(100, sp / S.cap * 100);
    return '<div class="panel ai-general"><button class="switch' + (S.general ? " is-on" : "") + '" role="switch" aria-checked="' + S.general + '" aria-label="Usar la IA" data-act="general" data-key="G"' + (canEdit() ? "" : " disabled") + "></button>" +
      '<div class="usage"><div class="usage-line" style="flex-direction:column;align-items:flex-start;gap:0"><span class="t-section" style="white-space:nowrap">Usar la IA <button class="help-q" data-help="' + (S.general ? "Prendida: cada funcionalidad usa la IA si también está prendida la suya." : "Apagada: ninguna funcionalidad le pide nada a Claude.") + ' La aplicación anda entera sin IA." data-help-title="Usar la IA" aria-label="Qué hace">?</button></span></div>' +
      '<div class="meter' + (pct >= 100 ? " full" : pct >= 80 ? " warn" : "") + '"><b style="width:' + pct + '%"></b></div>' +
      '<div class="quieter">Gastado en diciembre ' + '<button class="help-q" data-help="Entre las cinco funcionalidades. El mes se cuenta en la zona del negocio y vuelve a cero el 1.º" data-help-title="El gasto del mes" aria-label="Más">?</button>' + '</div></div>' +
      '<div style="text-align:right"><div class="big num">' + usd(sp) + '</div><div class="t-detail">de ' + usd(S.cap) + " este mes</div></div></div>";
  }
  function noticeHtml() {
    var sp = spent(), b = blocked();
    if (!S.general) return '<div class="notice">' + FB.icon("power", "icon") + '<span class="grow"><b>La IA está apagada</b></span><button class="help-q" data-help="Cada funcionalidad sigue por su camino sin IA, sin que sea un error. Los interruptores de abajo quedan como estaban y vuelven a valer al prenderla." data-help-title="La IA apagada" aria-label="Más">?</button></div>';
    if (b === "Falta cargar la clave de la IA") return '<div class="notice urgent">' + FB.icon("key-round", "icon") + '<span class="grow"><b>Falta cargar la clave de la IA</b></span><button class="help-q" data-help="Hasta que el Superadministrador la cargue, cada lugar que usa IA lo dice y sigue por su camino sin IA. Al cargarla, las cinco andan sin tocar ningún interruptor." data-help-title="Falta la clave" aria-label="Más">?</button></div>';
    if (S.keyBad) return '<div class="notice error">' + FB.icon("shield-x", "icon") + '<span class="grow"><b>Claude rechazó la clave</b></span><button class="help-q" data-help="Lo que usa IA sigue sin IA y quedó una anomalía. La cambia el Superadministrador." data-help-title="Clave rechazada" aria-label="Más">?</button></div>';
    if (b) return '<div class="notice error">' + FB.icon("ban", "icon") + "<span class=\"grow\"><b>Se alcanzó el tope de " + usd(S.cap) + '</b></span><button class="help-q" data-help="Lo que usa IA dejó de usarla hasta el 1.º de enero o hasta que se suba el tope. Nada del mostrador se frena." data-help-title="El tope" aria-label="Más">?</button></div>';
    if (sp >= S.cap * 0.8) return '<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + "<span class=\"grow\"><b>Ya se gastó el " + Math.round(sp / S.cap * 100) + ' % del tope</b></span><button class="help-q" data-help="Al llegar a ' + usd(S.cap) + ' lo que usa IA deja de usarla hasta el mes que viene. Hay una anomalía con este aviso." data-help-title="El 80 %" aria-label="Más">?</button></div>';
    return "";
  }
  function featState(f) {
    if (!S.general) return ['off', "power", "Apagada porque la IA está apagada"];
    if (!f.on) return ["off", "power", "Apagada", f.without];
    var b = blocked();
    if (b) return ["warn", "triangle-alert", b];
    return ["on", "check", "Prendida"];
  }
  function featsHtml() {
    var ed = canEdit() && S.general;
    return '<div class="panel" style="padding:0"><div class="panel-title" style="padding:14px 18px 6px">Las funcionalidades que usan IA</div>' +
      '<table class="feat-table' + (S.general ? "" : " is-held") + '"><thead><tr><th style="width:56px"></th><th>Funcionalidad</th><th style="width:110px;text-align:right">En el mes</th><th style="width:196px">Modelo</th></tr></thead><tbody>' +
      S.feats.map(function (f) {
        var st = featState(f);
        return '<tr data-feat="' + f.id + '"><td><button class="switch' + (f.on ? " is-on" : "") + '" role="switch" aria-checked="' + f.on + '" aria-label="' + esc(f.name) + '" data-act="feat" data-id="' + f.id + '"' + (ed ? "" : " disabled") + (S.general ? "" : ' title="Se ve como estaba: se cambia con la IA prendida"') + "></button></td>" +
          '<td><span class="f-name">' + esc(f.name) + ' <button class="help-q" data-help="' + esc(f.what + " Sin ella: " + f.without) + '" data-help-title="' + esc(f.name) + '" aria-label="Qué hace">?</button></span><span class="f-state ' + st[0] + '">' + FB.icon(st[1], "icon-s") + esc(st[2]) + "</span></td>" +
          '<td style="text-align:right"><span class="spent">' + usd(f.spent) + "</span></td>" +
          '<td><select class="select" data-model="' + f.id + '" aria-label="Modelo de ' + esc(f.name) + '"' + (canEdit() ? "" : " disabled") + ">" + MODELS.map(function (m) { return "<option" + (m === f.model ? " selected" : "") + ">" + m + "</option>"; }).join("") + "</select></td></tr>";
      }).join("") + "</tbody></table></div>";
  }
  function keyHtml() {
    var res = keyResult ? '<div class="key-result ' + keyResult[0] + '">' + FB.icon(keyResult[0] === "ok" ? "circle-check" : "circle-x", "icon-s") + esc(keyResult[1]) + "</div>" : "";
    return '<div class="panel" style="padding:16px 18px"><div class="panel-title" style="padding:0 0 10px">La clave de Claude <button class="help-q" data-help="No se vuelve a mostrar nunca: se ven sus últimos 4 caracteres. ' + (isSuper ? "La cambiás, la quitás y la probás vos, como Superadministrador." : "La pone, la cambia, la quita y la prueba solo el Superadministrador.") + '" data-help-title="La clave" aria-label="Más">?</button></div>' +
      (S.key ? '<div class="key-box">' + FB.icon("key-round", "icon") + '<code>•••• •••• ' + esc(S.key) + '</code><span class="grow"></span><span class="pill ' + (S.keyBad ? "error" : "success") + '">' + (S.keyBad ? "Rechazada" : "Cargada") + "</span></div>"
        : '<div class="key-box">' + FB.icon("key-round", "icon") + '<span class="t-detail grow">No hay ninguna clave cargada</span><span class="pill urgent">Falta</span></div>') +
      (isSuper ? '<div class="key-actions"><button class="btn sm btn-soft" data-act="key-set" data-key="C">' + FB.icon("square-pen", "icon-s") + (S.key ? "Cambiar" : "Cargar la clave") + "</button>" + (S.key ? '<button class="btn sm btn-soft" data-act="key-test" data-key="P">' + FB.icon("plug-zap", "icon-s") + 'Probar</button><button class="btn sm btn-plain" data-act="key-del">' + FB.icon("trash-2", "icon-s") + "Quitar</button>" : "") + "</div>" : "") + res + "</div>";
  }
  function limitsHtml() {
    var ro = canEdit() ? "" : " readonly";
    return '<div class="panel side-panel" style="padding:0"><div class="panel-title" style="padding:14px 18px 2px">Topes e intentos</div>' +
      '<div class="setting" data-setting="cap"><div class="s-name">Tope por mes <button class="help-q" data-help="Para las cinco juntas. Al 80 % avisa; alcanzado, lo que usa IA deja de usarla." data-help-title="Tope por mes" aria-label="Más">?</button></div>' +
      '<div class="s-ctl" style="grid-row:auto;grid-column:1"><div class="input-group"><span class="affix">US$</span><input class="input num" data-num="cap" value="' + S.cap + '" aria-label="Tope por mes en dólares"' + ro + '></div><span class="s-range">Entero de 1 a 500</span></div><div class="s-msg"></div></div>' +
      '<div class="setting" data-setting="perDay"><div class="s-name">Tope por persona y por día <button class="help-q" data-help="Para todos los usos de cada persona juntos. Quien lo alcanza deja de usar la IA hasta mañana; los demás siguen. Lo que la IA hace sola no cuenta para nadie." data-help-title="Tope por persona y por día" aria-label="Más">?</button></div>' +
      '<div class="s-ctl" style="grid-row:auto;grid-column:1"><div class="input-group"><span class="affix">US$</span><input class="input num" data-num="perDay" value="' + S.perDay + '" aria-label="Tope por persona y por día en dólares"' + ro + '></div><span class="s-range">Entero de 1 a 100</span></div><div class="s-msg"></div></div>' +
      '<div class="setting" data-setting="tries"><div class="s-name">Intentos para corregir un lector <button class="help-q" data-help="Cuántas veces la IA corrige un lector que no pasa la comprobación antes de rendirse." data-help-title="Intentos" aria-label="Más">?</button></div>' +
      '<div class="s-ctl" style="grid-row:auto;grid-column:1"><div class="input-group" style="width:110px"><input class="input num" data-num="tries" value="' + S.tries + '" aria-label="Intentos para corregir un lector"' + ro + '><span class="affix end">veces</span></div><span class="s-range">De 1 a 10</span></div><div class="s-msg"></div></div></div>';
  }
  var keyResult = null;
  function render() {
    var keep = document.activeElement && document.activeElement.dataset && (document.activeElement.dataset.id || document.activeElement.dataset.act);
    $(".ai").innerHTML = '<div class="col">' + generalHtml() + noticeHtml() + featsHtml() +
      (canEdit() ? '<div class="quieter" style="display:flex;align-items:center;gap:6px">Se guarda al tocarlo <button class="help-q" data-help="Cada cambio se guarda al tocarlo, con «Deshacer», y va a Quién hizo qué.{{ Con el teclado: ↑ ↓ recorren, Espacio prende o apaga el marcado y Alt G la IA entera.}}" data-help-title="Cómo se cambia" aria-label="Más">?</button></div>'
        : '<div class="notice">' + FB.icon("eye", "icon") + "<span>Solo para ver: falta «Cambiar los ajustes»</span></div>") +
      '</div><div class="col">' + keyHtml() + limitsHtml() + "</div>";
    FB.list($(".feat-table tbody"), { rows: "tr[data-feat]", onEnter: function (tr) { var s = $(".switch", tr); if (s && !s.disabled) s.click(); } });
    if (keep) { var el = $('[data-id="' + keep + '"]') || $('[data-act="' + keep + '"]'); if (el) el.focus({ preventScroll: true }); }
  }

  function setFeat(id, on, quiet) {
    var f = S.feats.filter(function (x) { return x.id === id; })[0]; var was = f.on; f.on = on; render();
    if (!quiet) FB.toast((on ? "Prendiste" : "Apagaste") + " «" + esc(f.name) + "». Vale desde el próximo pedido; lo gastado se sigue viendo", { undo: function () { setFeat(id, was, true); } });
  }
  function setGeneral(on, quiet) {
    S.general = on; render();
    if (!quiet) FB.toast(on ? "Prendiste la IA: cada funcionalidad vuelve a como estaba" : "Apagaste la IA: ninguna funcionalidad le pide nada a Claude desde el próximo pedido", { undo: function () { setGeneral(!on, true); } });
  }
  function saveNum(input) {
    var id = input.dataset.num, min = 1, max = { cap: 500, perDay: 100 }[id] || 10, raw = input.value.trim(), v = Number(raw), set = input.closest(".setting"), msg = $(".s-msg", set);
    var ok = /^\d+$/.test(raw) && v >= min && v <= max;
    input.parentNode.classList.toggle("is-invalid", !ok);
    if (!ok) { msg.innerHTML = '<span class="error-text">' + FB.icon("circle-alert", "icon-s") + ({ cap: "El tope va en dólares enteros, de 1 a 500", perDay: "El tope por persona va en dólares enteros, de 1 a 100" }[id] || "Los intentos van de 1 a 10") + "</span>"; return; }
    msg.innerHTML = "";
    var was = S[id]; if (was === v) return;
    S[id] = v; render();
    var s2 = $('[data-setting="' + id + '"]'); if (s2) { s2.classList.remove("saved-flash"); void s2.offsetWidth; s2.classList.add("saved-flash"); }
    FB.toast((id === "cap" ? "El tope quedó en " + usd(v) : id === "perDay" ? "El tope por persona y por día quedó en " + usd(v) : "Los intentos quedaron en " + v) + ", antes " + (id === "tries" ? was : usd(was)), { undo: function () { S[id] = was; render(); } });
  }
  function keyDialog() {
    var d = FB.dialog({ title: S.key ? "Cambiar la clave de Claude" : "Cargar la clave de Claude", subtitle: "Se guarda cifrada en el servidor y no se vuelve a mostrar", icon: "key-round", size: "sm",
      body: '<div class="field"><label for="k-new">La clave nueva</label><input class="input" id="k-new" type="password" autocomplete="off" placeholder="sk-ant-…"><span class="hint">Se pega desde la consola de Claude. En Quién hizo qué queda el cambio, sin la clave.</span></div><div class="k-err"></div>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-act="k-save">Guardar la clave</button>', focus: "#k-new" });
    $('[data-act="k-save"]', d.el).addEventListener("click", function () {
      var v = $("#k-new", d.el).value.trim();
      if (v.length < 20) { $("#k-new", d.el).classList.add("is-invalid"); $(".k-err", d.el).innerHTML = '<span class="error-text">' + FB.icon("circle-alert", "icon-s") + "No parece una clave de Claude: es más larga y empieza con «sk-ant-»</span>"; return; }
      S.key = v.slice(-4); S.keyBad = false; keyResult = null; d.close(); render(); FB.toast("Guardaste la clave nueva, terminada en " + esc(S.key) + ". Las funcionalidades prendidas ya la usan", { ok: true });
    });
  }
  function keyTest(btn) {
    var res = (q0.get("test") || (S.keyBad ? "bad" : "ok"));
    FB.busy(btn, 1300, "Probando…", function () {
      keyResult = { ok: ["ok", "La clave anda"], bad: ["bad", "La clave no vale"], credit: ["bad", "La cuenta no tiene crédito"], net: ["bad", "No se pudo llegar a Claude"] }[res];
      render();
    });
  }
  function keyDel() {
    var d = FB.dialog({ title: "Quitar la clave de Claude", subtitle: "Sin clave, lo que usa IA sigue por su camino sin IA y lo dice", icon: "trash-2", tone: "error", size: "sm",
      body: '<p>Las cinco funcionalidades quedan como están, pero sin clave no le piden nada a Claude. Para volver a usar la IA hay que cargar una clave nueva: esta no se puede recuperar.</p>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger" data-act="k-del-ok">Quitar la clave</button>' });
    $('[data-act="k-del-ok"]', d.el).addEventListener("click", function () { S.key = null; keyResult = null; d.close(); render(); FB.toast("Quitaste la clave de Claude", { icon: "key-round" }); });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$; esc = FB.esc;
    render();
    var root = $(".ai");
    root.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]"); if (!b || b.disabled) return;
      var a = b.dataset.act;
      if (a === "general") setGeneral(!S.general);
      if (a === "feat") setFeat(b.dataset.id, !b.classList.contains("is-on"));
      if (a === "key-set") keyDialog();
      if (a === "key-test") keyTest(b);
      if (a === "key-del") keyDel();
    });
    root.addEventListener("change", function (e) {
      var s = e.target.closest("[data-model]");
      if (s) { var f = S.feats.filter(function (x) { return x.id === s.dataset.model; })[0], was = f.model; f.model = s.value; FB.toast("«" + esc(f.name) + "» usa " + esc(s.value) + " desde el próximo pedido", { undo: function () { f.model = was; render(); } }); }
      var n = e.target.closest("[data-num]"); if (n) saveNum(n);
    });
    root.addEventListener("keydown", function (e) {
      if (e.target.matches("[data-num]") && e.key === "Enter") { e.preventDefault(); saveNum(e.target); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== " " || e.altKey || e.ctrlKey || FB.top()) return;
      if (/INPUT|SELECT|TEXTAREA|BUTTON/.test(document.activeElement.tagName)) return;
      var m = FB.marked(); if (!m || !m.dataset || !m.dataset.feat) return;
      e.preventDefault(); var s = $(".switch", m); if (s && !s.disabled) s.click();
    });
    function reload(k, v) { var u = new URL(location.href); u.searchParams.set(k, v); location.href = u.toString(); }
    FB.addState({ id: "ai", label: "La IA", value: mode, options: [["normal", "En uso: US$ 6,40 de US$ 20"], ["warn", "Pasó el 80 % del tope"], ["cap", "Se alcanzó el tope"], ["off", "Apagada entera"], ["nokey", "Instalación nueva: sin clave"], ["badkey", "Claude rechazó la clave"]], onChange: function (v) { reload("ai", v); } });
    FB.addState({ id: "perm", label: "Permisos de quien entró", value: q0.get("perm") || "all", options: [["all", "Con «Cambiar los ajustes»"], ["ai", "Solo «IA»: ve los topes sin cambiarlos"]], onChange: function (v) { reload("perm", v); } });
    FB.addState({ id: "super", label: "Superadministrador", value: isSuper ? "1" : "0", options: [["0", "No: ve solo los 4 últimos"], ["1", "Sí: Cambiar, Quitar y Probar"]], onChange: function (v) { reload("super", v); } });
    FB.addState({ id: "test", label: "Resultado de «Probar»", value: q0.get("test") || "ok", options: [["ok", "La clave anda"], ["bad", "La clave no vale"], ["credit", "La cuenta no tiene crédito"], ["net", "No se pudo llegar a Claude"]], onChange: function (v) { reload("test", v); } });
  });
})();
