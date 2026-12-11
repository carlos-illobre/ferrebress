/* Entrar · celular · versión 1.5. Funciona con datos inventados: los estados, el lugar de Google, la
   ventana de Google, la huella, escanear, las hojas de la huella y del código, la cámara y Entrando.
   Sin servidor. Al entrar, va a Vender (../sale/index.html). */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var wait = function (ms) { return reduced.matches ? Math.min(ms, 300) : ms; };
  var icon = function (n, c) { return window.iconSvg(n, c || "icon"); };
  var params = new URLSearchParams(location.search);
  var ph = $("#ph");

  var G_SVG = '<svg viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  $$(".g-logo").forEach(function (el) { el.innerHTML = G_SVG; });

  // ---------------- Los estados ----------------
  var STATES = [
    ["normal", "Normal"],
    ["no-autorizada", "Cuenta no autorizada"],
    ["sin-conexion", "Sin conexión"],
    ["sin-conexion-huella", "Sin conexión, con la huella (15)"],
    ["intentos", "Demasiados intentos"],
    ["sesion-vencida", "Sesión vencida"],
    ["sesion-cerrada", "Sesión cerrada desde otro dispositivo"],
    ["no-confirmada", "No se pudo confirmar (15)"],
    ["google-vencido", "Pasó mucho tiempo (Google vencido)"],
    ["ofrecer-huella", "Hoja · ¿la huella la próxima vez?"],
    ["camara", "Escaneando el código"],
    ["camara-error", "La cámara no abre"],
    ["leer-codigo", "Hoja · leyó el QR de una computadora"],
    ["otra-red", "Hoja · leyó el QR desde otra red"],
    ["codigo-vencido", "Hoja · el código ya no sirve"],
    ["leer-sin-huella", "Hoja · leyó el QR sin huella vinculada"],
    ["no-vinculo", "Hoja · no vinculó la huella"],
    ["aprobar-no-autorizada", "Hoja · al aprobar, cuenta no autorizada"],
    ["aprobar-intentos", "Hoja · al aprobar, demasiados intentos"],
    ["entrando-google", "Entrando con Google"],
    ["entrando-huella", "Entrando con la huella"]
  ];
  var GOOGLE = [
    ["live", "En vivo · llega en 1,2 s"],
    ["live-slow", "En vivo · tarda 3 s"],
    ["live-fail", "En vivo · no carga (8 s)"],
    ["fixed-thread", "Fijo · cargando"],
    ["fixed-slow", "Fijo · «Conectando con Google…»"],
    ["fixed-failed", "Fijo · no respondió"],
    ["fixed-ready", "Fijo · el botón"]
  ];
  var DENIED_EMAIL = "cuenta.prueba@gmail.com";
  var OFFLINE_UNTIL = "el martes 9:40";
  var state = "normal", googleMode = params.get("google") || "live";
  var limitTimer = null, sheetLimitTimer = null;

  function notice(kind, iconName, html, helpId) {
    var n = $("#notice");
    n.className = "notice " + kind;
    n.innerHTML = icon(iconName) + "<p>" + html + "</p>" + (helpId ? '<button type="button" class="help-q" data-help="#' + helpId + '" aria-label="Más información">?</button>' : "");
    n.hidden = false;
  }
  function fmt(sec) { return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0"); }
  function isOffline(id) { return id === "sin-conexion" || id === "sin-conexion-huella"; }

  function setState(id) {
    if (!STATES.some(function (s) { return s[0] === id; })) id = "normal";
    closeAll(true);
    clearInterval(limitTimer); clearInterval(sheetLimitTimer); clearTimeout(camTimer);
    state = id;
    document.body.dataset.state = id;
    $("#notice").hidden = true;

    var ended = $("#notice-ended");
    ended.hidden = !(id === "sesion-vencida" || id === "sesion-cerrada" || id === "no-confirmada");
    $("#notice-ended-title").textContent = id === "sesion-cerrada" ? "Tu sesión se cerró desde otro dispositivo"
      : id === "no-confirmada" ? "No se pudo confirmar tu entrada sin conexión" : "Tu sesión venció";

    if (id === "no-autorizada") notice("error", "ban", "Esta cuenta (" + DENIED_EMAIL + ") no está autorizada. Pedile a un Administrador que agregue tu correo.");
    if (id === "sin-conexion") notice("warn", "wifi-off", "<strong>Para entrar hace falta internet</strong>", "help-offline");
    if (id === "sin-conexion-huella") notice("info", "wifi-off", "Sin conexión: podés entrar con la huella hasta <b>" + OFFLINE_UNTIL + "</b>", "help-offline-finger");
    if (id === "google-vencido") notice("warn", "clock", "Pasó mucho tiempo desde que se abrió la entrada: tocá «Continuar con Google» otra vez.");
    if (id === "intentos") {
      var left = 45;
      notice("warn", "clock", "<strong>Demasiados intentos</strong><span>Probá de nuevo en <b>" + fmt(left) + "</b></span>", "help-limit");
      limitTimer = setInterval(function () { left -= 1; if (left <= 0) setState("normal"); else { var b = $("#notice b"); if (b) b.textContent = fmt(left); } }, 1000);
    }

    // Lo apagado: sin conexión, todo (o todo menos la huella, 15 · R2.1); con demasiados intentos, Google y la huella.
    var tokens = id === "sin-conexion" ? ["offline"] : id === "sin-conexion-huella" ? ["offline-finger"] : id === "intentos" ? ["limit"] : [];
    $$("[data-off-when]").forEach(function (b) {
      var off = b.getAttribute("data-off-when").split(" ").some(function (t) { return tokens.indexOf(t) >= 0; });
      b.classList.toggle("off", off); b.disabled = off;
    });
    $("#google").classList.toggle("off", id === "intentos"); $("#google").disabled = id === "intentos";

    var offline = isOffline(id);
    $$("[data-manual]").forEach(function (b) { b.disabled = offline; }); // el manual, gris sin conexión (00 · R4.4)
    document.body.dataset.net = offline ? "offline" : "online";
    if (offline) { stopGoogle(); slot("offline"); }
    else if ($("#g-slot").dataset.g === "offline" || $("#g-slot").dataset.g === "idle") runGoogle();

    var url = new URL(location.href);
    if (id === "normal") url.searchParams.delete("estado"); else url.searchParams.set("estado", id);
    history.replaceState(null, "", url);

    if (id === "ofrecer-huella") openSheet("#sheet-offer", "ask");
    if (id === "leer-sin-huella") openSheet("#sheet-offer", "ask-pc");
    if (id === "no-vinculo") openSheet("#sheet-offer", "no-link");
    if (id === "leer-codigo") openSheet("#sheet-qr", "ask");
    if (id === "otra-red") openSheet("#sheet-qr", "other-network");
    if (id === "codigo-vencido") openSheet("#sheet-qr", "expired");
    if (id === "aprobar-no-autorizada") openSheet("#sheet-qr", "denied");
    if (id === "aprobar-intentos") {
      var sl = 45; $("#sheet-limit").textContent = fmt(sl);
      openSheet("#sheet-qr", "limit");
      sheetLimitTimer = setInterval(function () { sl = Math.max(0, sl - 1); $("#sheet-limit").textContent = fmt(sl); }, 1000);
    }
    if (id === "camara") openCamera(false, true);
    if (id === "camara-error") openCamera(true, true);
    if (id === "entrando-google") showEntering("google");
    if (id === "entrando-huella") showEntering("huella");
    syncPanel();
  }
  function quietReset() {
    // Al cerrar una hoja abierta desde el panel, la entrada vuelve a «Normal» sin tocar los avisos.
    if (/^(ofrecer-huella|leer-|otra-red|codigo-vencido|no-vinculo|aprobar-|camara)/.test(state)) {
      state = "normal"; var u = new URL(location.href); u.searchParams.delete("estado"); history.replaceState(null, "", u); syncPanel();
    }
  }

  // ---------------- El lugar de Google (R2.1, 00 · R7) ----------------
  var gTimers = [];
  function slot(v) { $("#g-slot").dataset.g = v; }
  function stopGoogle() { gTimers.forEach(clearTimeout); gTimers = []; }
  function later(fn, ms) { gTimers.push(setTimeout(fn, ms)); }
  function runGoogle(mode) {
    mode = mode || googleMode;
    stopGoogle();
    if (document.body.dataset.net === "offline") { slot("offline"); return; }
    if (mode.indexOf("fixed-") === 0) { slot(mode.slice(6)); return; }
    slot("idle");
    var arrive = mode === "live-slow" ? 3000 : mode === "live-fail" ? null : 1200;
    later(function () { slot("thread"); }, 300);
    later(function () { slot("slow"); }, 1000);
    if (arrive) later(function () { slot("ready"); }, arrive);
    else later(function () { slot("failed"); }, 8000);
  }
  $("#g-retry").addEventListener("click", function () { runGoogle("live"); });

  // ---------------- Lo que se abre encima ----------------
  var stack = [];
  var scrim = $("#scrim");
  function open(el, noScrim) {
    if (stack.indexOf(el) >= 0) return;
    stack.push(el);
    if (!noScrim) { scrim.hidden = false; void scrim.offsetWidth; scrim.classList.add("open"); }
    el.hidden = false; void el.offsetWidth; el.classList.add("open");
  }
  function close(el, instant) {
    var i = stack.indexOf(el);
    if (i < 0) return;
    stack.splice(i, 1);
    el.classList.remove("open");
    var needScrim = stack.some(function (l) { return !l.classList.contains("camera") && !l.classList.contains("entering"); });
    if (!needScrim) scrim.classList.remove("open");
    var done = function () { el.hidden = true; if (!needScrim) scrim.hidden = true; };
    if (instant) done(); else setTimeout(done, wait(300));
  }
  function closeAll(instant) { stack.slice().reverse().forEach(function (l) { close(l, instant); }); }
  scrim.addEventListener("click", function () { var t = stack[stack.length - 1]; if (t) { close(t); quietReset(); } });
  $$("[data-close]").forEach(function (b) { b.addEventListener("click", function () { close(b.closest(".layer")); quietReset(); }); });
  function step(layer, name) { $$("[data-step]", layer).forEach(function (s) { s.classList.toggle("on", s.dataset.step === name); }); }
  function openSheet(sel, name) { var s = $(sel); step(s, name); open(s); }
  $$("[data-step-go]").forEach(function (b) { b.addEventListener("click", function () { step(b.closest(".layer"), b.dataset.stepGo); }); });

  // La huella: el botón abre directo el lector del sistema (no se simula su dibujo, R2.11).
  function reader(btn, after) {
    btn.classList.add("reading");
    setTimeout(function () { btn.classList.remove("reading"); after(); }, wait(700));
  }

  // ---------------- La ayuda «?»: una hoja con «Entendido» ----------------
  document.addEventListener("click", function (e) {
    var q = e.target.closest(".help-q"); if (!q) return;
    $("#help-content").innerHTML = $(q.dataset.help).innerHTML;
    window.paintIcons($("#help-content"));
    open($("#help-sheet"));
  });

  // ---------------- Google ----------------
  $("#google").addEventListener("click", function () { open($("#picker")); });
  $$("[data-account]").forEach(function (b) {
    b.addEventListener("click", function () {
      var ok = b.dataset.account === "ok";
      close($("#picker"));
      if (!ok) { setTimeout(function () { setState("no-autorizada"); }, wait(260)); return; }
      // La primera vez con Google en este celular: entra y se ofrece la huella, una sola vez (R2.2).
      setTimeout(function () { enter("google", function () { hideEntering(); setTimeout(function () { openSheet("#sheet-offer", "ask"); afterOffer = goSale; }, wait(260)); }); }, wait(260));
    });
  });
  var afterOffer = null;
  $$("#sheet-offer [data-touch]").forEach(function (b) {
    b.addEventListener("click", function () {
      reader(b, function () {
        var pc = $('#sheet-offer [data-step="ask-pc"]').classList.contains("on");
        close($("#sheet-offer"));
        if (pc) setTimeout(function () { enter("huella"); }, wait(260)); // con esa huella entran los dos (R2.7)
        else if (afterOffer) { var f = afterOffer; afterOffer = null; setTimeout(f, wait(300)); }
        else quietReset();
      });
    });
  });
  $('#sheet-offer [data-step="ask"] [data-close]').addEventListener("click", function () { if (afterOffer) { var f = afterOffer; afterOffer = null; setTimeout(f, wait(300)); } });

  // ---------------- La huella ----------------
  $("#finger").addEventListener("click", function () { var b = this; reader(b, function () { enter("huella"); }); });

  // ---------------- Escanear el código de la computadora ----------------
  var camTimer = null;
  function openCamera(failed, still) {
    var cam = $("#camera");
    cam.classList.toggle("failed", !!failed);
    open(cam, true);
    if (failed || still) return;
    camTimer = setTimeout(function () {
      if (stack.indexOf(cam) < 0) return;
      close(cam);
      openSheet("#sheet-qr", "ask");
    }, wait(1800));
  }
  $("#scan").addEventListener("click", function () { openCamera(false); });
  $("[data-rescan]").addEventListener("click", function () { close($("#sheet-qr")); setTimeout(function () { openCamera(false); }, wait(200)); });
  $$("#sheet-qr [data-touch]").forEach(function (b) {
    b.addEventListener("click", function () {
      // Con la huella vinculada, una sola huella hace entrar al celular y a la computadora (R2.7).
      reader(b, function () { close($("#sheet-qr")); setTimeout(function () { enter("huella"); }, wait(260)); });
    });
  });
  // El botón atrás del celular cierra la cámara o la hoja de arriba (R2.5).
  window.addEventListener("keydown", function (e) { if (e.key === "Escape" || e.key === "BrowserBack") { var t = stack[stack.length - 1]; if (t && !t.classList.contains("entering")) { close(t); quietReset(); } } });

  // ---------------- Entrando (1b) y, al terminar, Vender ----------------
  var WAYS = {
    google: { from: '<span class="g-logo">' + G_SVG + "</span>", title: "Conectando tu cuenta de Google", step: "Cuenta de Google verificada" },
    huella: { from: icon("fingerprint", "icon-l"), title: "Entrando con tu huella", step: "Huella confirmada" }
  };
  var enterTimer = null;
  function showEntering(way) {
    var w = WAYS[way];
    $("#entering-from").innerHTML = w.from;
    $("#entering-title").textContent = w.title;
    $("#entering-step").textContent = w.step;
    open($("#entering"), true);
  }
  function hideEntering() { close($("#entering")); }
  function enter(way, then) {
    showEntering(way);
    clearTimeout(enterTimer);
    enterTimer = setTimeout(then || goSale, wait(2600));
  }
  function goSale() {
    var en = $("#entering");
    if (!en.hidden) en.classList.add("leaving");
    setTimeout(function () { location.href = "../sale/index.html"; }, wait(300));
  }

  // ---------------- «Ver el manual» (en la portada): abre el manual ----------------
  var toastTimer = null;
  function toast(text) {
    var t = $("#toast"); t.textContent = text; t.hidden = false;
    requestAnimationFrame(function () { t.classList.add("is-in"); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("is-in"); setTimeout(function () { t.hidden = true; }, 220); }, 2400);
  }
  $$("[data-manual]").forEach(function (b) { b.addEventListener("click", function () { location.href = "../manual/index.html?from=entrance"; }); });

  // ---------------- El modo: sol/luna ----------------
  var themeBtn = $("#theme-btn");
  function paintThemeBtn() {
    var dark = window.FBTheme.get() === "dark";
    themeBtn.setAttribute("aria-pressed", String(dark));
    themeBtn.setAttribute("aria-label", dark ? "Modo claro" : "Modo oscuro");
  }
  themeBtn.addEventListener("click", function () { window.FBTheme.toggle(); });
  document.addEventListener("themechange", function () { paintThemeBtn(); syncPanel(); });

  // ---------------- La maqueta: el panel «Estados» ----------------
  var env = params.get("env") === "test" ? "test" : "prod";
  function applyEnv() {
    var f = $(".test-frame");
    if (env === "test" && !f) { f = document.createElement("div"); f.className = "test-frame"; f.innerHTML = "<span>Ambiente de prueba · nada de esto es real</span>"; ph.appendChild(f); }
    if (env !== "test" && f) f.remove();
  }
  function syncPanel() {
    var p = $(".mock-states"); if (!p) return;
    $('[data-g="estado"]', p).value = state;
    $('[data-g="theme"]', p).value = window.FBTheme.source() === "device" ? "device" : window.FBTheme.get();
  }
  function statesPanel() {
    var tab = document.createElement("button");
    tab.className = "mock-states-tab"; tab.textContent = "Estados";
    ph.appendChild(tab);
    tab.addEventListener("click", function () {
      var old = $(".mock-states"); if (old) { old.remove(); return; }
      var groups = [
        { id: "estado", label: "La entrada", options: STATES, value: state },
        { id: "google", label: "El botón de Google", options: GOOGLE, value: googleMode },
        { id: "theme", label: "Modo", options: [["device", "Como el dispositivo"], ["light", "Claro"], ["dark", "Oscuro"]], value: window.FBTheme.source() === "device" ? "device" : window.FBTheme.get() },
        { id: "palette", label: "Paleta", options: window.FBPalette.list, value: window.FBPalette.get() },
        { id: "env", label: "Ambiente", options: [["prod", "Producción"], ["test", "Ambiente de prueba"]], value: env }
      ];
      var p = document.createElement("div");
      p.className = "mock-states";
      p.innerHTML = '<h4>Estados de la maqueta <button type="button" aria-label="Cerrar">×</button></h4>' + groups.map(function (g) {
        return "<label>" + g.label + '</label><select data-g="' + g.id + '">' + g.options.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === g.value ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>";
      }).join("") + "<p>No es parte del diseño: sirve para ver cada estado sin servidor.</p>";
      ph.appendChild(p);
      $("h4 button", p).addEventListener("click", function () { p.remove(); });
      $$("select", p).forEach(function (s) {
        s.addEventListener("change", function () {
          var g = s.dataset.g, v = s.value;
          if (g === "estado") { p.remove(); setState(v); }
          if (g === "google") { googleMode = v; runGoogle(); }
          if (g === "theme") window.FBTheme.set(v);
          if (g === "palette") window.FBPalette.set(v);
          if (g === "env") { env = v; applyEnv(); }
        });
      });
    });
  }

  // ---------------- Al abrir ----------------
  paintThemeBtn();
  applyEnv();
  statesPanel();
  runGoogle();
  setState(params.get("estado") || "normal");
})();
