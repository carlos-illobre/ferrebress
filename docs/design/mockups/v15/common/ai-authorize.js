/* 19 · Conectar una IA, pantalla 1: autorizar una IA. Es la página a la que lleva la IA, sin el marco de la
   aplicación (R3.2): primero se entra con Google en ese momento (R11.3), después la tarjeta con qué IA pide
   conectarse, que actúa con los permisos de la persona, que lo que lea sale hacia esa IA y que el costo es suyo;
   «Solo leer» (R2.3), «No autorizar» y «Autorizar». Sin «Conectar una IA», dice qué permiso falta y no deja.
   La comparten la computadora y el celular; cambia solo el tamaño (ai-authorize.css).
   Estados (?step=): google | card | done | declined; ?ai=claude|desk; quién entró y la extensión, del panel. */
(function () {
  "use strict";
  var FB, $, root;
  var q = new URLSearchParams(location.search);
  var S = { step: q.get("step") || "google", ai: q.get("ai") || "claude", readOnly: true };
  var AIS = {
    claude: { name: "Claude", by: "de Anthropic", icon: "sparkles" },
    desk: { name: "Asistente del escritorio", by: "un programa en esta computadora", icon: "bot" }
  };
  function esc(s) { return FB.esc(s); }
  function ic(n, c) { return FB.icon(n, c || "icon"); }
  function brand() {
    return '<div class="aa-brand"><img class="logo logo-light" src="../../common/brand/logo-on-light.svg" alt="Ferrebress" width="135" height="48"><img class="logo logo-dark" src="../../common/brand/logo-on-dark.svg" alt="Ferrebress" width="135" height="48"></div>';
  }
  function ai() { return AIS[S.ai] || AIS.claude; }
  function aiHead(sub) {
    var a = ai();
    return '<div class="aa-ai"><span class="aa-ai-ico">' + ic(a.icon, "icon-l") + '</span><span class="aa-plug">' + ic("plug", "icon-s") + '</span><span class="aa-ai-ico mine"><img class="logo-light" src="../../common/brand/isotype.svg" alt="Ferrebress" width="40" height="40"><img class="logo-dark" src="../../common/brand/isotype-dark.svg" alt="" width="40" height="40"></span></div>' +
      '<h1 class="aa-title">' + esc(a.name) + " quiere conectarse</h1>" + (sub ? '<p class="aa-sub">' + sub + "</p>" : "");
  }
  function stepGoogle() {
    return aiHead("a tu Ferrebress · " + esc(ai().by)) +
      '<button class="btn btn-primary lg aa-main" data-a="google"><span class="g-mark" aria-hidden="true">G</span>Entrar con Google</button>' +
      '<p class="aa-note">Hay que entrar de nuevo, aunque ya estés adentro <button class="help-q" data-help="Así nadie puede conectar una IA desde una sesión que dejaste abierta. Usá la misma cuenta con la que entrás a Ferrebress." aria-label="Por qué hay que entrar">?</button></p>';
  }
  function who() {
    var p = FB.person();
    return '<div class="aa-who"><span class="av">' + esc(p.initials) + '</span><span><b>' + esc(p.name) + '</b><small>' + esc(p.roles.join(", ")) + "</small></span></div>";
  }
  function stepCard() {
    if (!FB.ext.installed("connect-ai")) {
      return aiHead() + '<div class="notice"><span>' + ic("puzzle", "icon") + '</span><span>Esta ferretería no tiene instalada «Conectar una IA»</span><button class="help-q" data-help="La instala quien tiene «Instalar extensiones», en Más → Extensiones. Hasta entonces, ninguna IA se puede conectar." aria-label="Cómo se instala">?</button></div>' +
        '<button class="btn btn-soft lg aa-main" data-a="decline">Volver a ' + esc(ai().name) + "</button>";
    }
    if (!FB.can("connectAi")) {
      return aiHead() + who() + '<div class="notice error"><span>' + ic("lock", "icon") + '</span><span>Te falta el permiso «Conectar una IA»</span><button class="help-q" data-help="Lo da el administrador, en Usuarios → Roles. Con él, cada uno conecta su propia IA." aria-label="Quién lo da">?</button></div>' +
        '<div class="aa-foot"><button class="btn btn-plain" data-a="decline">Volver</button><button class="btn btn-primary" disabled>Autorizar</button></div>';
    }
    return aiHead() + who() +
      '<ul class="aa-facts">' +
      "<li>" + ic("user-check", "icon") + '<span>Actúa con tus permisos</span><button class="help-q" data-help="Ve y hace solo lo que vos podés, con tus permisos de cada momento. Si perdés uno, la IA también." aria-label="Qué puede">?</button></li>' +
      "<li>" + ic("send", "icon") + '<span>Lo que lea sale hacia ' + esc(ai().name) + '</span><button class="help-q" data-help="Productos, precios, stock, ventas, deudas y anomalías. Nunca sale el teléfono, el DNI, el domicilio ni el correo de los clientes, ni claves ni sesiones." aria-label="Qué sale">?</button></li>' +
      "<li>" + ic("wallet", "icon") + '<span>El costo de la IA es tuyo</span><button class="help-q" data-help="Lo cobra la empresa de la IA, en tu cuenta. Ferrebress no cobra nada por conectarla." aria-label="Quién paga">?</button></li>' +
      "</ul>" +
      '<button class="aa-switch" role="switch" aria-checked="' + S.readOnly + '" data-a="ro"><span class="grow"><b>Solo leer</b><small>' + (S.readOnly ? "Nunca va a poder pedir cambios" : "Va a poder pedir cambios, que confirmás vos") + '</small></span><span class="switch' + (S.readOnly ? " is-on" : "") + '"></span></button>' +
      '<div class="aa-foot"><button class="btn btn-plain" data-a="decline" data-key="Esc">No autorizar</button><button class="btn btn-primary lg" data-a="ok">Autorizar</button></div>';
  }
  function stepDone() {
    return '<div class="aa-big ok">' + ic("circle-check", "icon-xl") + '</div><h1 class="aa-title">' + esc(ai().name) + " quedó conectada</h1>" +
      '<p class="aa-sub">' + (S.readOnly ? "Solo leer · " : "") + "vence en 30 días. Ya podés volver a " + esc(ai().name) + ".</p>" +
      '<a class="btn btn-soft" href="../device-settings/index.html?mine=ai">' + ic("plug", "icon-s") + "Mis IA conectadas</a>";
  }
  function stepDeclined() {
    return '<div class="aa-big">' + ic("circle-x", "icon-xl") + '</div><h1 class="aa-title">No la autorizaste</h1><p class="aa-sub">' + esc(ai().name) + " no se conectó. Podés cerrar esta pestaña.</p>";
  }
  function paint() {
    var html = S.step === "done" ? stepDone() : S.step === "declined" ? stepDeclined() : S.step === "card" ? stepCard() : stepGoogle();
    root.innerHTML = brand() + '<section class="card raised aa-card fade-in" aria-live="polite">' + html + "</section>" +
      '<p class="aa-legal">ferreteria.ejemplo.com.ar · conexión segura</p>';
    FB.decorate(root);
  }
  function go(step) { S.step = step; paint(); }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; root = $("#screen");
    FB.addState({ id: "aa-step", label: "El paso", value: S.step, options: [["google", "Entrar con Google"], ["card", "Lo que pide (la tarjeta)"], ["done", "Autorizada"], ["declined", "No autorizada"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("step", v); location.href = u.toString(); } });
    FB.addState({ id: "aa-ai", label: "Qué IA", value: S.ai, options: [["claude", "Claude"], ["desk", "Asistente del escritorio"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("ai", v); location.href = u.toString(); } });
    paint();
    root.addEventListener("click", function (ev) {
      var t = ev.target.closest("[data-a]"); if (!t || t.disabled) return;
      var a = t.dataset.a;
      if (a === "google") FB.busy(t, 900, "Entrando…", function () { go("card"); });
      else if (a === "ro") { S.readOnly = !S.readOnly; paint(); }
      else if (a === "ok") FB.busy(t, 700, "Autorizando…", function () { go("done"); });
      else if (a === "decline") go("declined");
    });
    document.addEventListener("keydown", function (ev) {
      if (S.step !== "card" || document.querySelector(".layer-root > *")) return;
      if (ev.key === "Escape") go("declined");
    });
  });
})();
