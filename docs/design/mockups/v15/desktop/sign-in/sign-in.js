/* Entrar · computadora · versión 1.5. Funciona con datos inventados: los estados, el QR que se renueva,
   el lugar de Google mientras carga, la ventana de Google, Entrando y el teclado. Sin servidor.
   Al entrar, va a Vender (../sale/index.html). */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var wait = function (ms) { return reduced.matches ? Math.min(ms, 300) : ms; };
  var icon = function (n, c) { return window.iconSvg(n, c || "icon"); };
  var params = new URLSearchParams(location.search);

  var G_SVG = '<svg viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  $$(".g-logo").forEach(function (el) { el.innerHTML = G_SVG; });

  // ---------------- Los estados ----------------
  var STATES = [
    ["normal", "Normal"],
    ["no-autorizada", "Cuenta no autorizada"],
    ["sin-conexion", "Sin conexión"],
    ["intentos", "Demasiados intentos"],
    ["sesion-vencida", "Sesión vencida"],
    ["sesion-cerrada", "Sesión cerrada desde otro dispositivo"],
    ["google-vencido", "Pasó mucho tiempo (Google vencido)"],
    ["qr-leido", "El celular leyó el QR"],
    ["entrando-google", "Entrando con Google"],
    ["entrando-celular", "Entrando con el celular"]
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
  var state = "normal", googleMode = params.get("google") || "live";
  var limitTimer = null;

  function notice(kind, iconName, html, helpId) {
    var n = $("#notice");
    n.className = "notice " + kind;
    n.innerHTML = icon(iconName) + "<p>" + html + "</p>" + (helpId ? '<button type="button" class="help-q sm" data-help="#' + helpId + '" aria-label="Más información">?</button>' : "");
    n.hidden = false;
  }
  function fmt(sec) { return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0"); }

  function setState(id) {
    if (!STATES.some(function (s) { return s[0] === id; })) id = "normal";
    closeAll(true); closeHelp();
    clearInterval(limitTimer);
    clearTimeout(readTimer);
    state = id;
    document.body.dataset.state = id;
    $("#notice").hidden = true;
    $("#qr").classList.remove("read");
    showView("sign-in");

    var ended = $("#notice-ended");
    ended.hidden = !(id === "sesion-vencida" || id === "sesion-cerrada");
    $("#notice-ended-title").textContent = id === "sesion-cerrada" ? "Tu sesión se cerró desde otro dispositivo" : "Tu sesión venció";

    if (id === "no-autorizada") notice("error", "ban", "Esta cuenta (" + DENIED_EMAIL + ") no está autorizada. Pedile a un Administrador que agregue tu correo.");
    if (id === "sin-conexion") notice("warn", "wifi-off", "<strong>Para entrar hace falta internet</strong>", "help-offline");
    if (id === "google-vencido") notice("warn", "clock", "Pasó mucho tiempo desde que se abrió la entrada: tocá «Continuar con Google» otra vez.");
    if (id === "intentos") {
      var left = 45;
      var paint = function () { notice("warn", "clock", "<strong>Demasiados intentos</strong><span>Probá de nuevo en <b>" + fmt(left) + "</b></span>", "help-limit"); };
      paint();
      limitTimer = setInterval(function () { left -= 1; if (left <= 0) setState("normal"); else { var b = $("#notice b"); if (b) b.textContent = fmt(left); } }, 1000);
    }

    var offline = id === "sin-conexion";
    document.body.dataset.net = offline ? "offline" : "online";
    $("#net-text").textContent = offline ? "Sin conexión" : "En línea";
    $("#google").classList.toggle("off", id === "intentos");
    $("#google").disabled = id === "intentos";
    $$("[data-manual]").forEach(function (b) { b.disabled = offline; });
    if (offline) { stopGoogle(); slot("offline"); clearInterval(qrTimer); }
    else { restartQr(); if ($("#g-slot").dataset.g === "offline" || $("#g-slot").dataset.g === "idle") runGoogle(); }

    var url = new URL(location.href);
    if (id === "normal") url.searchParams.delete("estado"); else url.searchParams.set("estado", id);
    history.replaceState(null, "", url);

    if (id === "qr-leido") $("#qr").classList.add("read");
    if (id === "entrando-google") showEntering("google");
    if (id === "entrando-celular") showEntering("celular");
    syncPanel();
  }

  // ---------------- El QR: cambia cada 60 s y sirve una vez (R2.5) ----------------
  var QR_N = 29, QR_SECONDS = 60, qrLeft = QR_SECONDS, qrTimer = null;
  function drawQr() {
    var seed = Math.floor(Math.random() * 1e9);
    var rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    var m = [], r, c, x, y;
    for (r = 0; r < QR_N; r++) { m.push([]); for (c = 0; c < QR_N; c++) m[r].push(null); }
    function finder(r0, c0) {
      for (y = -1; y <= 7; y++) for (x = -1; x <= 7; x++) {
        var rr = r0 + y, cc = c0 + x;
        if (rr < 0 || cc < 0 || rr >= QR_N || cc >= QR_N) continue;
        var ring = Math.max(Math.abs(y - 3), Math.abs(x - 3));
        m[rr][cc] = y >= 0 && y <= 6 && x >= 0 && x <= 6 && ring !== 2;
      }
    }
    finder(0, 0); finder(0, QR_N - 7); finder(QR_N - 7, 0);
    for (var i = 8; i < QR_N - 8; i++) { m[6][i] = i % 2 === 0; m[i][6] = i % 2 === 0; }
    for (y = -2; y <= 2; y++) for (x = -2; x <= 2; x++) m[22 + y][22 + x] = Math.max(Math.abs(y), Math.abs(x)) !== 1;
    for (y = 11; y <= 17; y++) for (x = 11; x <= 17; x++) m[y][x] = false; // el lugar de la F
    var d = "";
    for (r = 0; r < QR_N; r++) for (c = 0; c < QR_N; c++) {
      if (m[r][c] === null) m[r][c] = rnd() < 0.5;
      if (m[r][c]) d += "M" + c + " " + r + "h1v1h-1z";
    }
    $("#qr-svg").innerHTML = '<path style="fill: var(--qr-ink)" d="' + d + '"/>';
  }
  function paintCount() {
    $("#qr-time").textContent = fmt(qrLeft);
    $("#qr-bar").style.transform = "scaleX(" + (qrLeft / QR_SECONDS) + ")";
  }
  function restartQr() {
    qrLeft = QR_SECONDS; paintCount();
    clearInterval(qrTimer);
    qrTimer = setInterval(function () {
      qrLeft -= 1;
      if (qrLeft <= 0) {
        qrLeft = QR_SECONDS;
        var svg = $("#qr-svg"); svg.classList.add("swap");
        setTimeout(function () { drawQr(); svg.classList.remove("swap"); }, wait(260));
      }
      paintCount();
    }, 1000);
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
    later(function () { slot("thread"); }, 300);      // nada antes de 300 ms
    later(function () { slot("slow"); }, 1000);       // pasado 1 s, el texto
    if (arrive) later(function () { slot("ready"); }, arrive);
    else later(function () { slot("failed"); }, 8000); // a los 8 s, no responde
  }
  $("#g-retry").addEventListener("click", function () { runGoogle("live"); });

  // ---------------- Google: elegir la cuenta (simulada) ----------------
  $("#google").addEventListener("click", function () { open($("#picker")); });
  $$("[data-account]").forEach(function (b) {
    b.addEventListener("click", function () {
      var ok = b.dataset.account === "ok";
      close($("#picker"));
      if (!ok) { setTimeout(function () { setState("no-autorizada"); }, wait(240)); return; }
      setTimeout(function () { enter("google"); }, wait(240));
    });
  });

  // ---------------- Entrando (1b) y, al terminar, Vender ----------------
  var WAYS = {
    google: { from: '<span class="g-logo">' + G_SVG + "</span>", title: "Conectando tu cuenta de Google", step: "Cuenta de Google verificada" },
    celular: { from: icon("smartphone", "icon-l"), title: "Entrando con tu celular", step: "Huella confirmada en el celular" }
  };
  function showView(v) {
    $("#view-sign-in").hidden = v !== "sign-in";
    $("#view-entering").hidden = v !== "entering";
  }
  function showEntering(way) {
    var w = WAYS[way];
    $("#entering-from").innerHTML = w.from;
    $("#entering-title").textContent = w.title;
    $("#entering-step").textContent = w.step;
    showView("entering");
  }
  var enterTimer = null;
  function enter(way) {
    showEntering(way);
    clearTimeout(enterTimer);
    enterTimer = setTimeout(openSession, wait(2600));
  }
  function openSession() {
    clearTimeout(enterTimer);
    $("#card").classList.add("leaving");
    setTimeout(function () { location.href = "../sale/index.html"; }, wait(320));
  }

  // El celular lee el QR (simulado): «Leído · Esperando la huella» y entra sola.
  var readTimer = null;
  function simulateRead() {
    if (document.body.dataset.net === "offline") return;
    setState("normal");
    $("#qr").classList.add("read");
    readTimer = setTimeout(function () { enter("celular"); }, wait(1800));
  }

  // ---------------- «Ver el manual» (R7.2): abre el manual ----------------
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
    var label = dark ? "Modo claro" : "Modo oscuro";
    themeBtn.setAttribute("aria-pressed", String(dark));
    themeBtn.setAttribute("aria-label", label); themeBtn.title = label + " (Alt O)";
  }
  themeBtn.addEventListener("click", function () { window.FBTheme.toggle(); });
  document.addEventListener("themechange", function () { paintThemeBtn(); syncPanel(); });

  // ---------------- La ayuda «?» ----------------
  var help = null;
  function closeHelp() {
    if (!help) return;
    var h = help; help = null;
    h.anchor.classList.remove("is-open"); h.anchor.setAttribute("aria-expanded", "false");
    h.el.classList.remove("is-in");
    setTimeout(function () { h.el.remove(); }, wait(200));
  }
  document.addEventListener("click", function (e) {
    var q = e.target.closest(".help-q");
    if (q) {
      var same = help && help.anchor === q;
      closeHelp();
      if (same) return;
      var src = q.dataset.help, html = src.charAt(0) === "#" ? $(src).innerHTML : "<p class=\"help-body\">" + src + "</p>";
      var el = document.createElement("div");
      el.className = "help-pop"; el.setAttribute("role", "dialog"); el.innerHTML = html;
      document.body.appendChild(el);
      window.paintIcons(el);
      var r = q.getBoundingClientRect(), w = 320;
      var left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left + r.width / 2 - w / 2));
      var top = r.bottom + 10;
      if (top + el.offsetHeight > window.innerHeight - 12) { top = r.top - el.offsetHeight - 10; el.style.transformOrigin = "bottom center"; }
      el.style.left = left + "px"; el.style.top = top + "px";
      q.classList.add("is-open"); q.setAttribute("aria-expanded", "true");
      help = { anchor: q, el: el };
      requestAnimationFrame(function () { el.classList.add("is-in"); });
      return;
    }
    if (help && !e.target.closest(".help-pop")) closeHelp();
  });
  // La entrada es una portada que se desplaza: la ayuda abierta se cierra al desplazar
  window.addEventListener("scroll", function () { if (help) closeHelp(); }, { passive: true });

  // ---------------- Lo que se abre encima ----------------
  var stack = [];
  var scrim = $("#scrim");
  function open(el) {
    if (stack.indexOf(el) >= 0) return;
    stack.push(el);
    scrim.hidden = false; void scrim.offsetWidth; scrim.classList.add("open");
    el.hidden = false; void el.offsetWidth; el.classList.add("open");
    var first = $("[data-mark]", el);
    if (first) setTimeout(function () { mark(first); }, 30);
  }
  function close(el, instant) {
    var i = stack.indexOf(el);
    if (i < 0) return;
    stack.splice(i, 1);
    el.classList.remove("open");
    scrim.classList.remove("open");
    var done = function () { el.hidden = true; if (!stack.length) scrim.hidden = true; };
    if (instant) done(); else setTimeout(done, wait(220));
    clearMark();
    $("#google").focus({ preventScroll: true });
  }
  function closeAll(instant) { stack.slice().reverse().forEach(function (l) { close(l, instant); }); }
  scrim.addEventListener("click", function () { var t = stack[stack.length - 1]; if (t) close(t); });
  $$("[data-close]").forEach(function (b) { b.addEventListener("click", function () { close(b.closest(".layer")); }); });

  // ---------------- Teclado: la marca, las flechas, Enter, Esc y Alt (00 · R2) ----------------
  var marked = null;
  function scope() { return stack[stack.length - 1] || document; }
  function visible(el) { return el.getClientRects().length > 0 && !el.disabled && !el.closest("[hidden]"); }
  function clearMark() { if (marked) marked.classList.remove("marked"); marked = null; }
  function mark(el) { clearMark(); marked = el; el.classList.add("marked"); el.focus({ preventScroll: true }); }
  document.addEventListener("keydown", function (e) {
    if (e.target.closest && e.target.closest(".mock-states")) return;
    if (e.key === "Alt") { document.body.classList.add("show-keys"); e.preventDefault(); return; }
    var layer = stack[stack.length - 1];
    if (e.altKey && /^(Key|Digit)/.test(e.code)) {
      var k = e.code.replace(/^(Key|Digit)/, "").toLowerCase();
      var b = $$('[data-key="' + k + '"]', scope()).filter(visible)[0];
      if (b) { e.preventDefault(); b.click(); }
      else if (k === "o" && window.FBTheme) { e.preventDefault(); window.FBTheme.toggle(); } // Alt O vale en toda la entrada (00 · R11.2)
      return;
    }
    if (layer && /^(Key|Digit)/.test(e.code) && !e.ctrlKey && !e.metaKey) {
      var k2 = e.code.replace(/^(Key|Digit)/, "").toLowerCase();
      var b2 = $$('[data-key="' + k2 + '"]', layer).filter(visible)[0];
      if (b2) { e.preventDefault(); b2.click(); return; }
    }
    if (e.key === "Escape") { if (help) closeHelp(); else if (layer) close(layer); else clearMark(); return; }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      var items = $$("[data-mark]", scope()).filter(visible);
      if (!items.length) return;
      e.preventDefault();
      var i = items.indexOf(marked);
      i = i < 0 ? 0 : (i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      mark(items[i]);
      return;
    }
    if (e.key === "Enter" && marked && visible(marked)) { e.preventDefault(); marked.click(); }
  });
  document.addEventListener("keyup", function (e) { if (e.key === "Alt") { document.body.classList.remove("show-keys"); e.preventDefault(); } });
  window.addEventListener("blur", function () { document.body.classList.remove("show-keys"); });
  document.addEventListener("mousedown", function (e) { if (!e.target.closest("[data-mark]")) clearMark(); });

  // ---------------- La maqueta: el panel «Estados» ----------------
  var env = params.get("env") === "test" ? "test" : "prod";
  function applyEnv() {
    var f = $(".test-frame");
    if (env === "test" && !f) { f = document.createElement("div"); f.className = "test-frame"; f.innerHTML = "<span>Ambiente de prueba · nada de esto es real</span>"; document.body.appendChild(f); }
    if (env !== "test" && f) f.remove();
  }
  var deviceName = params.get("nombre") === "1";
  function applyName() { $("#device-name").textContent = deviceName ? "Compu del mostrador" : "Esta computadora"; }
  function syncPanel() {
    var p = $(".mock-states"); if (!p) return;
    $('[data-g="estado"]', p).value = state;
    $('[data-g="theme"]', p).value = window.FBTheme.source() === "device" ? "device" : window.FBTheme.get();
  }
  function statesPanel() {
    var tab = document.createElement("button");
    tab.className = "mock-states-tab"; tab.title = "Estados de la maqueta"; tab.textContent = "Estados";
    document.body.appendChild(tab);
    tab.addEventListener("click", function () {
      var old = $(".mock-states"); if (old) { old.remove(); return; }
      var groups = [
        { id: "estado", label: "La entrada", options: STATES, value: state },
        { id: "google", label: "El botón de Google", options: GOOGLE, value: googleMode },
        { id: "theme", label: "Modo", options: [["device", "Como el dispositivo"], ["light", "Claro"], ["dark", "Oscuro"]], value: window.FBTheme.source() === "device" ? "device" : window.FBTheme.get() },
        { id: "palette", label: "Paleta", options: window.FBPalette.list, value: window.FBPalette.get() },
        { id: "nombre", label: "La computadora", options: [["0", "Sin nombre · «Esta computadora»"], ["1", "Con nombre · «Compu del mostrador»"]], value: deviceName ? "1" : "0" },
        { id: "env", label: "Ambiente", options: [["prod", "Producción"], ["test", "Ambiente de prueba"]], value: env }
      ];
      var p = document.createElement("div");
      p.className = "mock-states";
      p.innerHTML = '<h4>Estados de la maqueta <button type="button" aria-label="Cerrar">×</button></h4>' + groups.map(function (g) {
        return "<label>" + g.label + '</label><select data-g="' + g.id + '">' + g.options.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === g.value ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>";
      }).join("") + '<div class="acts"><button type="button" data-act="read">El celular lee el QR</button><button type="button" data-act="open">Abrir la sesión</button><button type="button" data-act="google">Repetir Google</button></div><p>No es parte del diseño: sirve para ver cada estado sin servidor.</p>';
      document.body.appendChild(p);
      $("h4 button", p).addEventListener("click", function () { p.remove(); });
      $$("select", p).forEach(function (s) {
        s.addEventListener("change", function () {
          var g = s.dataset.g, v = s.value;
          if (g === "estado") setState(v);
          if (g === "google") { googleMode = v; runGoogle(); }
          if (g === "theme") window.FBTheme.set(v);
          if (g === "palette") window.FBPalette.set(v);
          if (g === "nombre") { deviceName = v === "1"; applyName(); }
          if (g === "env") { env = v; applyEnv(); }
        });
      });
      $$(".acts button", p).forEach(function (b) {
        b.addEventListener("click", function () {
          if (b.dataset.act === "read") simulateRead();
          if (b.dataset.act === "open") { if (!$("#view-entering").hidden) openSession(); else enter("google"); }
          if (b.dataset.act === "google") runGoogle();
        });
      });
    });
  }

  // ---------------- Al abrir ----------------
  drawQr();
  paintThemeBtn();
  applyEnv(); applyName();
  statesPanel();
  runGoogle();
  setState(params.get("estado") || "normal");
})();
