/* 19 · Conectar una IA, pantalla 4: Más → Administración → IA conectadas. Arriba, el interruptor «Conectar una IA»
   (R5.1), que se guarda al tocarlo, con «Deshacer», y va a Quién hizo qué; apagado, ninguna IA anda pero las
   conexiones siguen. Abajo, las conexiones de todas las personas, de quién es cada una, con lo mismo que «Mis IA
   conectadas» (R3.5) y, con «Cambiar los ajustes», «Cortar» (R3.6). La comparten la computadora y el celular.
   Estados (?): conns=some|none; switch=on|off; edit=1|0 (sin «Cambiar los ajustes»). */
(function () {
  "use strict";
  var FB, $, root;
  var q = new URLSearchParams(location.search);
  var S = {
    on: q.get("switch") !== "off",
    edit: q.get("edit") !== "0",
    conns: q.get("conns") === "none" ? [] : [
      { id: "c1", who: "Lucía Ferreyra", initials: "LF", ai: "Claude", read: true, since: "02/12", used: "hoy 10:14", until: "01/01/2027" },
      { id: "c2", who: "Lucía Ferreyra", initials: "LF", ai: "Asistente del escritorio", read: false, since: "20/11", used: "05/12", until: "20/12" },
      { id: "c3", who: "Héctor Medina", initials: "HM", ai: "Claude", read: true, since: "28/11", used: "ayer 19:02", until: "28/12" }
    ]
  };
  function esc(s) { return FB.esc(s); }
  function canEdit() { return S.edit && FB.can("changeSettings"); }
  function switchHtml() {
    return '<section class="card ac-switch"><button class="switch' + (S.on ? " is-on" : "") + '" role="switch" aria-checked="' + S.on + '" aria-label="Conectar una IA" data-a="switch" data-key="G"' + (canEdit() ? "" : " disabled") + "></button>" +
      '<div class="grow"><div class="t-section">Conectar una IA <button class="help-q" data-help="Prendido, cada uno puede conectar su propia IA y usarla. Apagado, toda IA conectada recibe que Ferrebress no acepta IA ahora; las conexiones no se cortan y vuelven a andar al prenderlo. Cada cambio va a Quién hizo qué." data-help-title="Conectar una IA" aria-label="Qué hace">?</button></div>' +
      '<div class="quieter">' + (S.on ? "Prendido" : "Apagado · ninguna IA anda; las conexiones siguen") + "</div></div>" +
      (canEdit() ? "" : '<span class="pill sm">' + FB.icon("lock", "icon-s") + "Lo cambia quien tiene «Cambiar los ajustes»</span>") + "</section>";
  }
  function rowHtml(c) {
    return '<div class="ac-row' + (S.on ? "" : " is-held") + '" data-row data-c="' + c.id + '"><span class="av">' + esc(c.initials) + '</span>' +
      '<div class="ac-who"><b>' + esc(c.who) + '</b><span class="ac-ai">' + FB.icon("bot", "icon-s") + esc(c.ai) + (c.read ? ' <span class="pill pine sm">Solo leer</span>' : "") + "</span></div>" +
      '<div class="ac-dt"><span><small>Desde</small>' + c.since + '</span><span><small>Último uso</small>' + c.used + '</span><span><small>Vence</small>' + c.until + "</span></div>" +
      (canEdit() ? '<button class="btn sm btn-soft" data-a="cut" data-key="C">' + FB.icon("unplug", "icon-s") + "Cortar</button>" : "<span></span>") + "</div>";
  }
  function paint() {
    var n = S.conns.length;
    root.innerHTML = switchHtml() +
      '<div class="group-head ac-head">' + (n ? n + (n === 1 ? " conexión" : " conexiones") : "Conexiones") + ' <button class="help-q" data-help="Las IA que conectó cada persona, con sus permisos. Cortada, el próximo pedido de esa IA se rechaza; no se deshace: se autoriza de nuevo. Cada uno ve y corta las suyas en Configuración → Lo tuyo." data-help-title="Las conexiones" aria-label="Qué son">?</button></div>' +
      (n ? '<div class="ac-list" role="list">' + S.conns.map(rowHtml).join("") + "</div>" :
        '<div class="empty"><div class="badge">' + FB.icon("plug", "icon-xl") + '</div><div class="t-section">Nadie conectó una IA todavía</div></div>');
    FB.decorate(root);
    if (FB.list && $(".ac-list")) FB.list($(".ac-list"), { rows: ".ac-row" });
  }
  function cut(id) {
    var c = S.conns.filter(function (x) { return x.id === id; })[0]; if (!c) return;
    var d = FB.dialog({ size: "sm", icon: "unplug", tone: "error", title: "¿Cortar «" + esc(c.ai) + "» de " + esc(c.who) + "?", subtitle: "Su próximo pedido se rechaza",
      body: '<p class="t-body" style="margin:0">No se deshace: para volver, ' + esc(c.who.split(" ")[0]) + " la autoriza de nuevo.</p>",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger strong" data-ok>Cortar</button>' });
    FB.$("[data-ok]", d.el).addEventListener("click", function () { d.close(); S.conns = S.conns.filter(function (x) { return x !== c; }); paint(); FB.toast("Cortaste «" + esc(c.ai) + "» de " + esc(c.who), { ok: true }); });
  }
  function setSwitch(on, quiet) {
    S.on = on; paint();
    if (!quiet) FB.toast(on ? "Prendiste «Conectar una IA»: las conexiones vuelven a andar" : "Apagaste «Conectar una IA»: ninguna IA anda; las conexiones siguen", { undo: function () { setSwitch(!on, true); } });
  }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; root = $(".ac");
    function rl(k, v) { var u = new URL(location.href); u.searchParams.set(k, v); location.href = u.toString(); }
    FB.addState({ id: "ac-conns", label: "Las conexiones", value: S.conns.length ? "some" : "none", options: [["some", "Tres, de dos personas"], ["none", "Ninguna"]], onChange: function (v) { rl("conns", v); } });
    FB.addState({ id: "ac-switch", label: "El interruptor", value: S.on ? "on" : "off", options: [["on", "Prendido"], ["off", "Apagado"]], onChange: function (v) { rl("switch", v); } });
    FB.addState({ id: "ac-edit", label: "«Cambiar los ajustes»", value: S.edit ? "1" : "0", options: [["1", "Lo tiene"], ["0", "No lo tiene: solo mira"]], onChange: function (v) { rl("edit", v); } });
    paint();
    root.addEventListener("click", function (ev) {
      var t = ev.target.closest("[data-a]"); if (!t || t.disabled) return;
      if (t.dataset.a === "switch") setSwitch(!S.on);
      else if (t.dataset.a === "cut") cut(t.closest("[data-c]").dataset.c);
    });
  });
})();
