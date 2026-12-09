/* Versión 2 · Administración → IA en el celular (06 · pantalla 4, R13). Arriba, «Usar la IA» y lo gastado contra el
   tope; abajo, un renglón por uso con su interruptor; al tocar el nombre, el modelo. Después, el tope, los intentos
   y la clave (solo la cambia el Superadministrador). Se guarda al tocar, con «Deshacer». */
(function () {
  "use strict";
  var A = FB2.adm, AI = A.AI, icon = FB2.icon, esc = FB2.esc;
  var F;
  var edit = function () { return FB2.can("Cambiar los ajustes") && FB2.netOk(false); };
  var keyEdit = function () { return FB2.can("Cambiar la clave de la IA") && FB2.netOk(false); };

  FB2.screen({
    id: "ai-settings", part: "more", tab: "ai-settings", tabs: A.tabs(), title: "La IA", phoneTitle: "IA", icon: "sparkle",
    cases: [["warn80", "Pasó el 80 % del tope"], ["cap", "Se alcanzó el tope"], ["off", "La IA apagada"], ["partial", "Un uso apagado"], ["nokey", "Falta la clave"], ["super", "Entró el Superadministrador"], ["keybad", "La clave no vale (al probar)"]],
    render: function (f) { F = f; draw(); }
  });

  function banner() {
    var pct = AI.spent() / AI.cap;
    if (!AI.key) return '<div class="msgbar warn">' + icon("key") + '<span class="grow">Falta la clave: no se usa la IA.</span></div>';
    if (pct >= 1) return '<div class="msgbar bad">' + icon("error-circle") + '<span class="grow">Tope alcanzado: sin IA hasta el 1/1.</span></div>';
    if (pct >= 0.8) return '<div class="msgbar warn">' + icon("warning") + '<span class="grow">Ya va el ' + Math.round(pct * 100) + " % del tope.</span></div>";
    return "";
  }
  function draw() {
    var dis = edit() ? "" : " disabled", sp = AI.spent(), pct = sp / AI.cap, tone = pct >= 1 ? "bad" : pct >= 0.8 ? "warn" : "";
    var html = '<div class="pai' + (FB2.offline() ? " net-gray" : "") + '">' + A.permNote("Cambiar los ajustes", true) +
      '<section class="pai-hero' + (AI.on ? "" : " off") + '"><div class="pai-top"><span class="pai-orb">' + icon(AI.on ? "sparkle-f" : "sparkle") + '</span><span class="grow"><b>Usar la IA</b><span class="pai-st">' + (AI.on ? "Prendida" : "Apagada: la aplicación anda igual") + '</span></span><label class="switch pai-big"><input type="checkbox" data-all' + (AI.on ? " checked" : "") + dis + ' aria-label="Usar la IA"></label></div>' +
      '<div class="pai-sp"><b class="num">' + A.usd(sp) + "</b><span>de US$ " + AI.cap + ' · diciembre</span></div><div class="bb-meter"><i class="' + tone + '" style="width:' + Math.min(100, pct * 100) + '%"></i></div></section>' + banner() +
      '<div class="p-section">Usos</div><div class="p-list">' + AI.features.map(function (f) {
        var active = AI.on && f.on;
        return '<div class="p-row pai-f' + (AI.on ? "" : " dim") + '"><span class="pai-ic' + (active ? " on" : "") + '">' + icon(f.icon) + '</span><button class="grow pai-fb" data-m="' + f.id + '"' + dis + '><span class="t1">' + esc(f.name) + '</span><span class="t2">' + (active ? esc(f.model.replace("Claude ", "")) + " · " + A.usd(f.spent) : '<span class="pai-off">' + esc(f.off) + "</span>") + '</span></button><label class="switch"><input type="checkbox" data-sw="' + f.id + '"' + (f.on ? " checked" : "") + (dis || (AI.on ? "" : " disabled")) + ' aria-label="' + esc(f.name) + '"></label></div>';
      }).join("") + "</div>" +
      '<div class="p-section">Límites</div><div class="p-list"><div class="pa-row" data-id="aiCap"><div class="pa-t"><span class="t1">Tope del mes</span><span class="t2">De 1 a 500 dólares</span></div><div class="st-ctl">' + A.control(A.AI_CAP) + "</div></div>" +
      '<div class="pa-row" data-id="aiTries"><div class="pa-t"><span class="t1">Intentos por lector</span><span class="t2">De 1 a 10</span></div><div class="st-ctl">' + A.control(A.AI_TRIES) + "</div></div></div>" +
      '<div class="p-section">Clave</div><div class="p-list"><div class="p-row"><span class="pai-ic on">' + icon("key") + '</span><span class="grow"><span class="t1 pai-dots">' + (AI.key ? "•••• " + esc(AI.key.slice(-4)) : "Falta cargarla") + '</span><span class="t2">' + (keyEdit() ? (AI.key ? "Cargada por " + esc(AI.keyBy) : "Sin clave no se gasta nada") : "Solo el Superadministrador") + "</span></span>" +
      (keyEdit() ? '<button class="btn icon touch subtle" data-kmenu aria-label="Opciones de la clave">' + icon("more-horizontal") + "</button>" : icon("lock-closed", "ic-16")) + "</div></div></div>";
    F.page.innerHTML = html; FB2.iconize(F.page);
    F.page.querySelector("[data-all]").onchange = function () { A.aiAct.toggleAll(draw); };
    FB2.$$("[data-sw]", F.page).forEach(function (s) { s.onchange = function () { A.aiAct.toggle(feat(s.dataset.sw), draw); }; });
    FB2.$$("[data-m]", F.page).forEach(function (b) {
      b.onclick = function () {
        var f = feat(b.dataset.m);
        FB2.menu(b, [{ head: f.name + ": modelo" }].concat(A.MODELS.map(function (m) { return { label: m, icon: m === f.model ? "checkmark" : "sparkle", net: true, act: function () { A.aiAct.model(f, m, draw); } }; })), { alignLeft: true });
      };
    });
    var km = F.page.querySelector("[data-kmenu]");
    if (km) km.onclick = function () {
      FB2.menu(km, AI.key ? [{ label: "Cambiar", icon: "edit", act: function () { A.aiAct.key("change", km, draw); } }, { label: "Probar", icon: "flash", act: function () { A.aiAct.key("test", km, draw); } }, { label: "Quitar", icon: "delete", danger: true, act: function () { A.aiAct.key("remove", km, draw); } }]
        : [{ label: "Cargar la clave", icon: "key", act: function () { A.aiAct.key("change", km, draw); } }]);
    };
    [["aiCap", A.AI_CAP], ["aiTries", A.AI_TRIES]].forEach(function (x) { A.wire(F.page.querySelector('[data-id="' + x[0] + '"]'), x[1], { redraw: draw, onSaved: function () { AI.cap = A.AI_CAP.value; AI.tries = A.AI_TRIES.value; draw(); } }); });
  }
  function feat(id) { return AI.features.filter(function (f) { return f.id === id; })[0]; }
})();
