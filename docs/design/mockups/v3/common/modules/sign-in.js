/* Ferrebress · Versión 3 · La entrada (01 · Entrar): la persiana del local
   Afuera de la ferretería, con la persiana baja y el candado puesto. Para entrar se abre el candado: en la computadora,
   con el celular que lee la calcomanía con el código (o con Google, en la chapa del costado); en el celular, con la
   huella (el candado), con Google o leyendo el código de la computadora. Abierto el candado, la persiana sube y se entra
   al local: adentro está Vender. Los avisos son papeles pegados; la conexión, las luces del cartel (el farol, de noche).
   Los casos salen de la dirección (?case=, ?net=off, ?ow=1, ?g=, ?env=test) y los cambia el panel «Estados».
   Al entrar, lleva a ../sale/index.html. Sin servidor ni lógica de verdad. */
(function () {
  "use strict";
  var V3 = window.V3, h = V3.h, $ = V3.$, $$ = V3.$$, icon = V3.icon, esc = V3.esc;
  var PH = V3.device === "phone";
  var Q = new URLSearchParams(location.search);
  var st = { net: Q.get("net") === "off" ? "off" : "on", ow: Q.get("ow") === "1", env: Q.get("env") === "test" ? "test" : "", g: Q.get("g") || "", c: Q.get("case") || "" };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function wait(ms) { return reduced ? Math.min(ms, 200) : ms; }
  var offline = function () { return st.net === "off"; };

  /* ---------------- Los casos de la maqueta ---------------- */
  var CASES = [
    ["", "Normal", "both"],
    ["denied", "Cuenta no autorizada", "both"],
    ["limit", "Demasiados intentos", "both"],
    ["expired", "Sesión vencida", "both"],
    ["closed", "Sesión cerrada desde otro dispositivo", "both"],
    ["not-confirmed", "No se pudo confirmar la entrada sin conexión", "phone"],
    ["qr-read", "El celular leyó el código: esperando la huella", "desktop"],
    ["entering-phone", "Entrando con el celular", "desktop"],
    ["entering-google", "Entrando con Google", "both"],
    ["entering-finger", "Entrando con la huella", "phone"],
    ["offer-finger", "¿Entrar con la huella la próxima vez? (sobre Vender)", "phone"],
    ["camera", "La cámara, leyendo el código", "phone"],
    ["camera-failed", "No se pudo abrir la cámara", "phone"],
    ["qr-ask", "Leyó el código: ¿Entrar en Chrome en Windows?", "phone"],
    ["qr-other-network", "Leyó el código desde otra red", "phone"],
    ["qr-denied", "Aprobó, pero la cuenta no puede entrar", "phone"],
    ["qr-limit", "Aprobó, pero hay demasiados intentos", "phone"],
    ["qr-link", "Leyó el código sin huella vinculada", "phone"],
    ["qr-cannot-link", "No vinculó la huella: la computadora no entra", "phone"]
  ].filter(function (c) { return c[2] === "both" || c[2] === (PH ? "phone" : "desktop"); });
  if (!CASES.some(function (c) { return c[0] === st.c; })) st.c = "";

  /* ---------------- Los dibujos de la entrada ---------------- */
  var INK = "#2a2119";
  var G_SVG = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  var FINGER = '<path d="M7.5 6.2A7.5 7.5 0 0 1 19.5 12v1.5"/><path d="M4.5 10.5A7.5 7.5 0 0 1 5.6 8"/><path d="M4.5 14.5v-2.5"/><path d="M8 19.5c.9-1.6 1.5-3.6 1.5-5.8V12a2.5 2.5 0 0 1 5 0v1.5"/><path d="M12 12v1.8c0 3-.8 5.6-2.2 7.7"/><path d="M14.5 16.5c-.2 1.7-.7 3.3-1.4 4.8"/><path d="M19 17c-.2 1.3-.5 2.5-.9 3.6"/><path d="M7 16.5c.2-.9.4-1.8.5-2.8V12a4.5 4.5 0 0 1 9 0v2"/>';
  function finger(cls) { return '<svg class="i ' + (cls || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + FINGER + "</svg>"; }
  function wifiOff() { return '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1" fill="currentColor"/><path d="M3 3l18 18"/></svg>'; }

  var lockN = 0;
  /* El candado: con cerradura (computadora, que no tiene huella) o con la huella grabada (celular) */
  function lockSvg(withFinger) {
    var id = "br" + (++lockN);
    var face = withFinger
      ? '<g transform="translate(24 52) scale(1.5)" fill="none" stroke="#6b4f14" stroke-width="1.7" stroke-linecap="round">' + FINGER + "</g>"
      : '<circle cx="42" cy="68" r="7" fill="' + INK + '"/><path d="M38.5 71h7l2.5 15h-12z" fill="' + INK + '"/>';
    return '<svg viewBox="0 0 84 104" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0d58a"/><stop offset=".5" stop-color="#c9a14a"/><stop offset="1" stop-color="#9a7428"/></linearGradient></defs>' +
      '<g class="shackle"><path d="M22 50V30a20 20 0 0 1 40 0v20" fill="none" stroke="#5d656b" stroke-width="11"/><path d="M22 50V30a20 20 0 0 1 40 0v20" fill="none" stroke="#d9dde0" stroke-width="4"/></g>' +
      '<rect x="5" y="44" width="74" height="56" rx="10" fill="url(#' + id + ')" stroke="' + INK + '" stroke-width="2.5"/><rect x="9" y="47" width="66" height="7" rx="3.5" fill="#fbe7a8" opacity=".7"/>' + face + "</svg>";
  }
  function lampSvg() {
    return '<svg viewBox="0 0 70 40" aria-hidden="true"><defs><linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2a8" stop-opacity=".75"/><stop offset="1" stop-color="#fff2a8" stop-opacity="0"/></linearGradient></defs>' +
      '<polygon class="cone" points="24,26 46,26 80,90 -10,90" fill="url(#cone)" opacity=".55"/>' +
      '<path d="M35 0v6c0 6-6 8-6 12" fill="none" stroke="#3b2412" stroke-width="3"/><path d="M14 26c2-9 10-12 21-12s19 3 21 12z" fill="#1d4f91" stroke="' + INK + '" stroke-width="1.5"/><ellipse class="glass" cx="35" cy="26" rx="12" ry="3.5" fill="#fff6c8"/></svg>';
  }
  function farolSvg() {
    return '<svg viewBox="0 0 60 100" aria-hidden="true"><defs><radialGradient id="halo"><stop offset="0" stop-color="#ffd27a" stop-opacity=".65"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs>' +
      '<circle class="halo" cx="30" cy="52" r="62" fill="url(#halo)"/>' +
      '<path d="M60 14H30v10" fill="none" stroke="#151515" stroke-width="3"/><path d="M60 26c-10 0-16-4-18-12" fill="none" stroke="#151515" stroke-width="2"/>' +
      '<path d="M16 34h28l-6-10H22z" fill="#1c1c1c"/><rect class="glass" x="19" y="34" width="22" height="34" fill="#ffd27a"/><path d="M19 34h22v34H19zM30 34v34" fill="none" stroke="#1c1c1c" stroke-width="2.4"/>' +
      '<path d="M15 68h30l-4 7H19z" fill="#1c1c1c"/></svg>';
  }
  function visorSvg() {
    return '<svg viewBox="0 0 50 50" aria-hidden="true" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"><path d="M4 14V4h10M36 4h10v10M46 36v10H36M14 46H4V36"/>' +
      '<g fill="#fff" stroke="none"><rect x="13" y="13" width="9" height="9"/><rect x="28" y="13" width="9" height="9"/><rect x="13" y="28" width="9" height="9"/><rect x="29" y="29" width="3.5" height="3.5"/><rect x="33.5" y="33.5" width="3.5" height="3.5"/><rect x="29" y="34" width="3" height="3"/></g>' +
      '<path d="M8 25h34" stroke="#ff7a5c" stroke-width="2"/></svg>';
  }
  function clockSvg() {
    var ticks = ""; for (var i = 0; i < 12; i++) ticks += '<path d="M35 7v6" stroke="' + INK + '" stroke-width="' + (i % 3 ? 1.5 : 3) + '" transform="rotate(' + i * 30 + ' 35 35)"/>';
    return '<svg class="clockface" viewBox="0 0 70 70" aria-hidden="true"><circle cx="35" cy="35" r="32" fill="#d4ad7b" stroke="' + INK + '" stroke-width="2.5"/><circle cx="35" cy="35" r="26" fill="#fffbf2"/>' + ticks +
      '<g class="hand"><path d="M35 35V12" stroke="#c23b22" stroke-width="3.5" stroke-linecap="round"/></g><circle cx="35" cy="35" r="3.5" fill="' + INK + '"/></svg>';
  }
  function monitorSvg(cross) {
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="8" y="14" width="84" height="56" rx="5" fill="#2f363c" stroke="' + INK + '" stroke-width="2.5"/><rect x="14" y="20" width="72" height="44" rx="2" fill="#efe4cc"/>' +
      '<path d="M40 70h20l4 14H36z" fill="#6d757c" stroke="' + INK + '" stroke-width="2"/><rect x="28" y="84" width="44" height="6" rx="3" fill="#5d656b"/>' +
      '<g fill="' + INK + '"><rect x="38" y="27" width="8" height="8"/><rect x="54" y="27" width="8" height="8"/><rect x="38" y="44" width="8" height="8"/><rect x="50" y="40" width="4" height="4"/><rect x="56" y="47" width="6" height="5"/></g>' +
      (cross ? '<path d="M70 4l24 24M94 4L70 28" stroke="#c23b22" stroke-width="6" stroke-linecap="round"/>' : "") + "</svg>";
  }
  function wifiArt() {
    return '<svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke-linecap="round"><path d="M14 44a52 52 0 0 1 72 0M26 57a34 34 0 0 1 48 0M38 70a17 17 0 0 1 24 0" stroke="#1d4f91" stroke-width="8"/><circle cx="50" cy="82" r="6" fill="#1d4f91"/></svg>';
  }

  /* ---------------- El código QR (inventado): cambia cada 60 s y sirve una vez (R2.5) ---------------- */
  function qrPath() {
    var N = 29, seed = Math.floor(Math.random() * 1e9), m = [], r, c, x, y;
    var rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    for (r = 0; r < N; r++) { m.push([]); for (c = 0; c < N; c++) m[r].push(null); }
    function finder(r0, c0) {
      for (y = -1; y <= 7; y++) for (x = -1; x <= 7; x++) {
        var rr = r0 + y, cc = c0 + x; if (rr < 0 || cc < 0 || rr >= N || cc >= N) continue;
        var ring = Math.max(Math.abs(y - 3), Math.abs(x - 3)); m[rr][cc] = y >= 0 && y <= 6 && x >= 0 && x <= 6 && ring !== 2;
      }
    }
    finder(0, 0); finder(0, N - 7); finder(N - 7, 0);
    for (var i = 8; i < N - 8; i++) { m[6][i] = i % 2 === 0; m[i][6] = i % 2 === 0; }
    for (y = 11; y <= 17; y++) for (x = 11; x <= 17; x++) m[y][x] = false;   // el centro, para la F
    var d = "";
    for (r = 0; r < N; r++) for (c = 0; c < N; c++) { if (m[r][c] === null) m[r][c] = rnd() < 0.5; if (m[r][c]) d += "M" + c + " " + r + "h1v1h-1z"; }
    return '<svg viewBox="-1 -1 31 31" shape-rendering="crispEdges" aria-hidden="true"><path fill="' + INK + '" d="' + d + '"/></svg>';
  }

  /* ================================================================ El escenario */
  document.body.classList.add("si");
  if (offline()) document.body.classList.add("offline");
  var inside = h('<div class="si-inside" aria-hidden="true"></div>');
  var world = h('<div class="si-world"><div class="si-wall"></div><main class="si-stage" id="main"></main></div>');
  document.body.appendChild(inside); document.body.appendChild(world);
  var stage = $(".si-stage", world), wall = $(".si-wall", world);
  document.title = "Entrar · Ferrebress v3";

  var gSlot =
    '<div class="g-slot" id="g-slot" data-g="empty">' +
      '<div class="g-rod"><span class="fill"></span></div><span class="g-nut"></span>' +
      '<span class="g-msg" aria-live="polite">Conectando con Google…</span>' +
      '<span class="g-fail">Google no responde · <button type="button" class="g-retry" data-key="R">Reintentar</button></span>' +
      '<span class="g-off">Sin internet, Google no carga</span>' +
      '<button type="button" class="g-btn" id="si-google"><span class="g">' + G_SVG + "</span>Continuar con Google</button>" +
    "</div>";

  if (!PH) {
    stage.innerHTML =
      '<div class="si-sign"><i></i><i></i><i></i><i></i><b>Ferrebress</b><small>Ferretería</small></div>' +
      '<div class="si-lamp l">' + lampSvg() + '</div><div class="si-lamp r">' + lampSvg() + "</div>" +
      '<div class="si-plaque" role="status"><span id="si-bulb"></span><span><b>Esta computadora</b><small id="si-net">En línea</small></span></div>' +
      '<section class="si-window" aria-label="Lo que hace Ferrebress"><div class="si-glass">' +
        '<p class="gold">Precios al día, ventas y stock de la ferretería.<span>Se usa desde la computadora y desde el celular, con los mismos datos.</span></p>' +
        '<div class="si-shelf"><img src="../../common/photos/hammer.webp" alt=""><img src="../../common/photos/paint.webp" alt=""><img src="../../common/photos/lamp.webp" alt=""></div>' +
        '<button type="button" class="si-manual" id="si-manual" data-key="M" data-mark>' + icon("book") + '<b>Ver el manual</b><span class="pronto">Pronto</span></button>' +
      "</div></section>" +
      '<div class="si-box"></div><div class="si-rail l"></div><div class="si-rail r"></div>' +
      '<div class="si-door"><div class="si-shutter" id="si-shutter">' +
        '<p class="si-paint">Entrá con tu celular</p>' +
        '<div class="si-sticker" id="si-sticker"><div class="si-qr" role="img" aria-label="Código para entrar con el celular">' + qrPath() + '<span class="f">F</span></div>' +
          '<div class="si-fuse" id="si-fuse"><span class="burnt"></span><span class="cord"></span><span class="spark"></span></div>' +
          '<p class="si-count"><span>Cambia en <b id="si-time">1:00</b></span><span>y sirve una vez</span></p>' +
          '<div class="si-read">' + V3.bigStamp("LEÍDO", "green", "lg") + '<small><span class="spin-nut"></span>Esperando la huella en el celular</small></div>' +
        "</div>" +
        '<svg class="si-arrow" viewBox="0 0 90 60" aria-hidden="true"><path d="M84 8C62 2 40 14 18 40"/><path d="M18 40l3-15M18 40l14-5"/></svg>' +
        '<div class="si-cardboard"><ol>' +
          '<li><span class="n">1</span><span><b>Apuntá el celular al código</b><small>Con la cámara o con «Escanear» en Ferrebress.</small></span></li>' +
          '<li><span class="n">2</span><span><b>Poné la huella en el celular</b><small>La persiana sube sola. Si el celular no tiene la sesión abierta, entrás ahí con Google o con la huella.</small></span></li>' +
        "</ol></div>" +
        '<button type="button" class="si-lock" id="si-lock" aria-label="El candado: se abre con el celular">' + lockSvg(false) + "</button>" +
        '<div class="si-bar"></div>' +
      "</div></div>" +
      '<section class="si-side" aria-label="Entrar con Google"><h2>¿Sin el celular?</h2><div class="si-plate"><i></i><i></i><i></i><i></i>' + gSlot + "</div>" +
        '<p class="si-who">' + icon("a-shield") + "<span>Solo entran las personas que autorizó un Administrador.</span></p>" +
        '<div class="si-notes" id="si-notes" role="alert"></div></section>';
  } else {
    stage.innerHTML =
      '<div class="si-farol">' + farolSvg() + "</div>" +
      '<div class="si-sign"><i></i><i></i><i></i><i></i><b>Ferrebress</b><small>Ferretería</small></div>' +
      '<p class="si-motto">Tu ferretería, siempre en orden</p>' +
      '<span class="si-offtag" role="status">Sin conexión</span>' +
      '<div class="si-box"></div><div class="si-rail l"></div><div class="si-rail r"></div>' +
      '<div class="si-door"><div class="si-shutter" id="si-shutter"><div class="si-shutter-in">' +
        '<h1 class="si-title">Iniciá sesión</h1>' +
        '<p class="si-sub">Accedé a tu cuenta para gestionar precios, ventas y stock desde cualquier lugar.</p>' +
        '<div class="si-notes" id="si-notes" role="alert"></div>' + gSlot +
        '<div class="si-or" aria-hidden="true">o</div>' +
        '<div class="si-ways">' +
          '<button type="button" class="si-way" id="si-finger"><span class="obj"><span class="si-lock" id="si-lock">' + lockSvg(true) + "</span></span><strong>Ingresar con huella</strong><small>Rápido y seguro</small></button>" +
          '<button type="button" class="si-way" id="si-scan"><span class="obj"><span class="si-visor">' + visorSvg() + "</span></span><strong>Escanear código QR</strong><small>Entrá en la computadora con su código</small></button>" +
        "</div>" +
      '</div><div class="si-bar"></div></div></div>' +
      '<p class="si-foot">¿No tenés cuenta? Contactá a tu administrador.</p>';
  }
  var shutter = $("#si-shutter"), lock = $("#si-lock"), notesEl = $("#si-notes"), slot = $("#g-slot");

  /* El escenario se escala a la ventana; la pared y la vereda la llenan entera */
  var W = PH ? 390 : 1366, H = PH ? 844 : 768, FLOOR = PH ? 772 : 700;
  function layout() {
    var s = Math.min(window.innerWidth / W, window.innerHeight / H);
    var ox = (window.innerWidth - W * s) / 2, oy = (window.innerHeight - H * s) / 2;
    stage.style.transform = "translate(" + ox + "px," + oy + "px) scale(" + s + ")";
    wall.style.setProperty("--floor", (oy + FLOOR * s) + "px");
  }
  layout(); window.addEventListener("resize", layout);

  /* ================================================================ La luz: la conexión */
  function paintNet() {
    document.body.classList.toggle("offline", offline());
    if (!PH) { $("#si-bulb").innerHTML = V3.art.bulb(offline() ? "off" : "on"); $("#si-net").textContent = offline() ? "Sin conexión" : "En línea"; }
  }
  paintNet();

  /* ================================================================ El lugar de Google (R2.1) */
  var gT = [];
  function gSet(v) { slot.setAttribute("data-g", v); }
  function gLoad(mode) {
    gT.forEach(clearTimeout); gT = [];
    if (offline()) { gSet("off"); return; }
    if (mode === "hold-thread") { gSet("thread"); return; }
    if (mode === "hold-text") { gSet("text"); return; }
    if (mode === "hold-failed") { gSet("failed"); return; }
    var arrive = mode === "slow" ? 3000 : mode === "quick" ? 200 : mode === "fail" ? null : 1200;
    gSet("empty");
    gT.push(setTimeout(function () { if (slot.getAttribute("data-g") === "empty") gSet("thread"); }, 300));
    gT.push(setTimeout(function () { if (slot.getAttribute("data-g") === "thread") gSet("text"); }, 1000));
    if (arrive == null) gT.push(setTimeout(function () { gSet("failed"); }, 8000));
    else gT.push(setTimeout(function () {
      if (arrive < 300) { gSet("button"); return; }
      gSet("arrive"); gT.push(setTimeout(function () { gSet("button"); }, wait(330)));
    }, arrive));
  }
  $(".g-retry", slot).addEventListener("click", function () { gLoad(""); });

  /* ================================================================ Los papeles pegados (los avisos) */
  var limitTimer = null;
  function fmt(sec) { return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0"); }
  function noteHtml(kind) {
    if (kind === "denied") return '<div class="si-note red"><b>Esta cuenta (cuenta.prueba@gmail.com) no está autorizada.</b><p>Pedile a un Administrador que agregue tu correo.</p></div>';
    if (kind === "limit") return '<div class="si-note clock">' + clockSvg() + '<div><b>Demasiados intentos seguidos</b><p>Podés volver a probar en <span class="when">0:45</span>.</p></div></div>';
    if (kind === "expired") return '<div class="si-note"><b>Tu sesión venció</b><p>Entrá de nuevo para seguir donde estabas.</p></div>';
    if (kind === "closed") return '<div class="si-note"><b>Tu sesión se cerró desde otro dispositivo</b><p>Entrá de nuevo para seguir donde estabas.</p></div>';
    if (kind === "not-confirmed") return '<div class="si-note"><b>No se pudo confirmar tu entrada sin conexión</b><p>Entrá de nuevo para seguir donde estabas.</p></div>';
    if (kind === "offline") return '<div class="si-note"><b>Para entrar hace falta internet</b><p>Cuando vuelva la conexión, los botones se prenden solos.</p></div>';
    if (kind === "offline-finger") return '<div class="si-note green"><b>Sin conexión</b><p>Podés entrar con la huella hasta <strong>el martes 9:40</strong>.</p></div>';
    return "";
  }
  /* La cuenta regresiva de los intentos: la aguja del reloj de cartón «Vuelvo en…» va bajando */
  function runLimit(root, seconds, onEnd) {
    var left = seconds, when = $(".when", root), hand = $(".hand", root);
    function paint() { when.textContent = fmt(left); hand.style.transform = "rotate(" + (left / 60 * 360) + "deg)"; }
    paint(); clearInterval(limitTimer);
    limitTimer = setInterval(function () { left -= 1; if (left <= 0) { clearInterval(limitTimer); onEnd(); } else paint(); }, 1000);
  }

  /* ================================================================ El estado de la entrada */
  var kind = "";
  function setKind(k, onLoad) {
    kind = k; clearInterval(limitTimer);
    var showNote = offline() ? (PH ? (st.ow ? "offline-finger" : "offline") : "") : k;
    if (["denied", "limit", "expired", "closed", "not-confirmed"].indexOf(k) >= 0 && !offline()) showNote = k;
    notesEl.innerHTML = noteHtml(showNote);
    document.body.classList.toggle("has-note", !!notesEl.innerHTML);
    if (showNote === "limit") runLimit(notesEl, 45, function () { setKind(""); });
    // Lo apagado: sin conexión, todo (en el celular con «Trabajar sin conexión», menos la huella); con demasiados intentos, Google y la huella
    var gBtn = $("#si-google");
    gBtn.classList.toggle("off", k === "limit" && !offline());
    if (PH) {
      $("#si-finger").classList.toggle("off", (offline() && !st.ow) || (k === "limit" && !offline()));
      $("#si-scan").classList.toggle("off", offline());
    }
    if (onLoad) return;
    var u = new URL(location.href); if (k && !/^(entering|qr|camera|offer)/.test(k)) u.searchParams.set("case", k); else if (!k) u.searchParams.delete("case");
    history.replaceState(null, "", u);
  }

  /* ================================================================ La calcomanía (computadora) */
  var qrLeft = 60, qrTimer = null, reading = false;
  function paintQr() {
    var f = $("#si-fuse"); f.style.setProperty("--left", String(qrLeft / 60));
    $("#si-time").textContent = fmt(qrLeft);
  }
  function newSticker() {
    var s = $("#si-sticker");
    if (reduced) { $(".si-qr svg", s).outerHTML = qrPath(); return; }
    s.classList.add("tear");
    setTimeout(function () { $(".si-qr svg", s).outerHTML = qrPath(); s.classList.remove("tear"); s.classList.add("fresh"); setTimeout(function () { s.classList.remove("fresh"); }, 400); }, 460);
  }
  function startQr() {
    var f = $("#si-fuse"); f.classList.remove("ticking"); qrLeft = 60; paintQr();
    requestAnimationFrame(function () { f.classList.add("ticking"); });
    clearInterval(qrTimer);
    qrTimer = setInterval(function () {
      if (offline() || reading) return;
      qrLeft -= 1;
      if (qrLeft <= 0) { f.classList.remove("ticking"); qrLeft = 60; paintQr(); newSticker(); requestAnimationFrame(function () { requestAnimationFrame(function () { f.classList.add("ticking"); }); }); return; }
      paintQr();
    }, 1000);
  }
  if (!PH) {
    if (offline()) {
      paintQr();
      shutter.appendChild(h('<div class="si-hang" role="status"><span class="cords"></span><div class="board"><b>Sin conexión</b><span>Para entrar hace falta internet. Cuando vuelva la conexión, todo se prende solo.</span></div></div>'));
    } else startQr();
    // El candado no se abre con la mano: dice cómo se abre
    lock.addEventListener("click", function () {
      lock.classList.remove("nope"); void lock.offsetWidth; lock.classList.add("nope");
      V3.note(offline() ? "Para entrar hace falta internet." : "Se abre con tu celular: apuntalo al código y poné la huella.");
    });
    $("#si-manual").addEventListener("click", function () {
      var m = $("#si-manual"); m.classList.remove("nope"); void m.offsetWidth; m.classList.add("nope");
      V3.note("Manual · pronto. Todavía no está.");
    });
  }

  /* ================================================================ Adentro: Vender, detrás de la persiana */
  var who = "admin", afterNet = "";
  function saleUrl() {
    var p = new URLSearchParams();
    if (who === "seller") p.set("who", "seller");
    if (afterNet === "off") { p.set("net", "off"); p.set("ow", "1"); }
    if (st.env) p.set("env", st.env);
    var s = p.toString(); return "../sale/index.html" + (s ? "?" + s : "");
  }
  function ensureInside() {
    if ($("iframe", inside)) return;
    var f = document.createElement("iframe"); f.setAttribute("tabindex", "-1"); f.setAttribute("title", "Vender"); f.src = saleUrl();
    inside.appendChild(f);
  }
  /* La pared con el hueco de la puerta: lo que hay atrás se ve cuando sube la persiana */
  function openHole() {
    var r = $(".si-door").getBoundingClientRect(), Wd = window.innerWidth, Hd = window.innerHeight;
    var L = r.left + 2, T = r.top, R = r.right - 2, B = r.bottom;
    wall.style.clipPath = "polygon(evenodd, 0 0, " + Wd + "px 0, " + Wd + "px " + Hd + "px, 0 " + Hd + "px, 0 0, " + L + "px " + T + "px, " + L + "px " + B + "px, " + R + "px " + B + "px, " + R + "px " + T + "px, " + L + "px " + T + "px)";
    world.style.setProperty("--ox", (r.left + r.width / 2) + "px"); world.style.setProperty("--oy", (r.top + r.height * 0.6) + "px");
  }
  function go() { location.replace(saleUrl()); }

  /* ================================================================ Entrar: se abre el candado y sube la persiana */
  var WAYS = {
    google: { from: G_SVG, title: "Conectando tu cuenta de Google", sub: "Google confirmó tu cuenta. Ahora Ferrebress abre tu sesión; tarda unos segundos.", step: "Cuenta de Google verificada", stepSub: "Google confirmó que sos vos." },
    finger: { from: finger(), title: "Entrando con tu huella", sub: "Tu celular confirmó tu huella. Ahora Ferrebress abre tu sesión; tarda unos segundos.", step: "Huella confirmada", stepSub: "Tu celular confirmó que sos vos." },
    phone: { from: icon("phone"), title: "Entrando con tu celular", sub: "Tu celular confirmó tu huella. Ahora Ferrebress abre tu sesión en esta computadora.", step: "Huella confirmada en el celular", stepSub: "Tu celular confirmó que sos vos." }
  };
  var entering = null;
  function enteringCard(way) {
    var w = WAYS[way];
    return h('<section class="si-entering" role="status" aria-live="polite"><h2>' + esc(w.title) + "</h2><p>" + esc(w.sub) + "</p>" +
      '<div class="si-path" aria-hidden="true"><span class="ball">' + w.from + '</span><span class="seg done"></span><span class="ball lock">' + lockSvg(way !== "phone" && PH) + '</span><span class="seg"><i class="walker"></i></span><span class="ball shop">' + icon("store") + "</span></div>" +
      '<ol class="si-steps"><li><span class="mk done">' + icon("check") + "</span><span><b>" + esc(w.step) + "</b><small>" + esc(w.stepSub) + '</small></span></li>' +
      '<li class="now"><span class="mk now"><span class="spin-nut"></span></span><span><b>Abriendo tu sesión</b><small>Ferrebress revisa que tu cuenta esté autorizada…</small></span></li></ol></section>');
  }
  function enter(way, o) {
    o = o || {};
    if (entering) return;
    entering = { way: way, o: o };
    clearInterval(limitTimer);
    who = o.who || who; afterNet = o.net || "";
    ensureInside(); openHole();
    notesEl.innerHTML = ""; document.body.classList.remove("has-note");
    lock.classList.add("open");
    setTimeout(function () { lock.classList.add("drop"); }, wait(320));
    // Sin conexión, con la huella: se llega directo al marco con la luz apagada (15 · R2.6), sin la espera
    if (o.direct) { setTimeout(function () { raise(); }, wait(700)); return; }
    setTimeout(function () {
      var card = enteringCard(way);
      var cardLock = $(".ball.lock .shackle", card); if (cardLock) cardLock.style.transform = "translateY(-16px)";
      shutter.appendChild(card);
      shutter.classList.add("lift", "peek");
      if (!reduced) setTimeout(function () { shutter.classList.add("rattle"); }, 900);
    }, wait(520));
    if (o.hold) return;
    setTimeout(raise, wait(3200));
  }
  /* La sesión ya está abierta: la persiana sube del todo, se entra al local y aparece Vender */
  function raise() {
    var now = $(".si-steps li.now");
    if (now) { $(".mk", now).className = "mk done"; $(".mk", now).innerHTML = icon("check"); }
    var seg = $(".si-path .seg:not(.done)"); if (seg) { seg.classList.add("done"); seg.innerHTML = ""; }
    setTimeout(function () {
      shutter.classList.remove("rattle"); shutter.classList.add("lift", "up");
      setTimeout(function () { world.classList.add("zoom"); }, wait(900));
      setTimeout(function () {
        if (entering && entering.o.offer) { world.style.visibility = "hidden"; offerFinger(); return; }
        go();
      }, wait(1700));
    }, wait(350));
  }

  /* ================================================================ Google: la ventana para elegir la cuenta (simulada) */
  var ACCOUNTS = [
    { id: "admin", name: "Lucía Ferreyra", mail: "lucia.ferreyra@gmail.com", av: "LF", col: "#1d4f91", ok: true },
    { id: "seller", name: "Marcos Paz", mail: "marcos.paz@gmail.com", av: "MP", col: "#3f9a4f", ok: true },
    { id: "test", name: "Cuenta de prueba", mail: "cuenta.prueba@gmail.com", av: "CP", col: "#8e7c69", ok: false }
  ];
  function openPicker() {
    var s = V3.sheet({ title: "Elegí una cuenta", cls: "g-picker", width: 440, foot: false,
      body: '<div class="gp-bar"><i></i><i></i><i></i><b>accounts.google.com</b></div><div class="gp-in"><p class="gp-brand">' + G_SVG + 'Acceder con Google</p><h3>Elegí una cuenta</h3><p class="to">para ir a <b>Ferrebress</b></p><ul class="gp-acc">' +
        ACCOUNTS.map(function (a, i) { return '<li><button type="button" data-acc="' + a.id + '" data-key="' + (i + 1) + '"><span class="av" style="background:' + a.col + '">' + a.av + "</span><span><b>" + esc(a.name) + "</b><small>" + esc(a.mail) + "</small></span></button></li>"; }).join("") +
        '</ul><p class="gp-sim">Ventana de Google simulada · las dos primeras cuentas están autorizadas; la tercera, no.</p><button type="button" class="gp-cancel" data-cancel data-key="C">Cancelar</button></div>' });
    if (!PH) { V3.markList($(".gp-acc", s.el), "[data-acc]"); V3.mark($("[data-acc]", s.el)); }
    $$("[data-acc]", s.el).forEach(function (b) {
      b.addEventListener("click", function () {
        var a = ACCOUNTS.filter(function (x) { return x.id === b.getAttribute("data-acc"); })[0];
        s.close("pick");
        if (!a.ok) { setTimeout(function () { setKind("denied"); }, wait(250)); return; }
        // En el celular, la primera vez con Google se ofrece la huella, una sola vez, ya adentro (R2.2)
        setTimeout(function () { enter("google", { who: a.id, offer: PH }); }, wait(250));
      });
    });
    $("[data-cancel]", s.el).addEventListener("click", function () { s.close("cancel"); });
  }
  $("#si-google").addEventListener("click", function () { if (!entering) openPicker(); });

  /* ================================================================ El celular: la huella, el código de la computadora */
  function fingerReader(btn, then) {
    // El lector lo dibuja el celular (Android o iOS): Ferrebress no suma nada antes ni después (R2.11)
    V3.busy(btn, wait(800)).then(then);
  }
  function offerFinger(forComputer) {
    var s = V3.sheet({ title: "¿Entrar con la huella la próxima vez?",
      body: '<div class="si-ask"><span class="art"><span class="padlock-mini">' + lockSvg(true) + "</span></span><p>" +
        (forComputer ? "Con tu huella entra también la computadora (<b>Chrome en Windows</b>). Este celular queda vinculado a tu cuenta."
          : "Este celular queda vinculado a <b>tu cuenta</b> y la próxima vez entrás sin Google.") + "</p></div>",
      foot: '<button type="button" class="btn" data-no>Ahora no</button><button type="button" class="btn main" data-yes>' + finger() + "Sí, usar la huella</button>",
      onClose: function (why) {
        if (forComputer) { if (why !== "yes") setTimeout(cannotLink, wait(260)); return; }
        go();
      } });
    $("[data-no]", s.el).addEventListener("click", function () { s.close("no"); });
    $("[data-yes]", s.el).addEventListener("click", function () {
      var b = this;
      fingerReader(b, function () { s.close("yes"); if (forComputer) setTimeout(function () { enter("finger"); }, wait(260)); });
    });
    return s;
  }
  function cannotLink() {
    var s = V3.sheet({ title: "La computadora no entró",
      body: '<div class="si-ask"><span class="art">' + monitorSvg(true) + "</span><p>Sin la huella de este celular, la computadora no puede entrar con él. En la computadora podés entrar con Google.</p></div>",
      foot: '<button type="button" class="btn main" data-ok>Entendido</button>' });
    $("[data-ok]", s.el).addEventListener("click", function () { s.close("ok"); });
  }
  /* Leyó el código de una computadora (R2.5): qué computadora pide entrar, y la huella como confirmación */
  function qrAsk(result) {
    var s = V3.sheet({ title: "¿Entrar en Chrome en Windows?",
      body: '<div class="si-ask"><span class="art">' + monitorSvg(false) + "</span><p>Una computadora pide entrar con tu usuario. Si no la tenés adelante, no pongas la huella.</p></div>",
      foot: '<button type="button" class="btn" data-no>No soy yo, cancelar</button><button type="button" class="btn main" data-yes>' + finger() + "Sí, entrar con la huella</button>" });
    $("[data-no]", s.el).addEventListener("click", function () { s.close("no"); });
    function outcome(r) {
      if (r === "ok") { s.close("yes"); setTimeout(function () { enter("finger"); }, wait(260)); return; }
      // La misma hoja dice por qué no se pudo: la cuenta que no puede entrar o los intentos de más (R2.5)
      $(".si-ask", s.el).innerHTML = '<span class="art">' + monitorSvg(true) + "</span>" + noteHtml(r === "denied" ? "denied" : "limit");
      $(".sheet-head h2", s.el).textContent = "La computadora no entró";
      s.foot.innerHTML = '<button type="button" class="btn main" data-ok>Entendido</button>';
      $("[data-ok]", s.el).addEventListener("click", function () { clearInterval(limitTimer); s.close("ok"); });
      if (r === "limit") runLimit($(".si-ask", s.el), 45, function () { s.close("ok"); });
    }
    $("[data-yes]", s.el).addEventListener("click", function () { fingerReader(this, function () { outcome(result || "ok"); }); });
    if (result && result !== "ok" && st.c === "qr-" + result) outcome(result);
    return s;
  }
  function otherNetwork() {
    var s = V3.sheet({ title: "Para entrar a la computadora, conectá este celular al mismo Wi-Fi",
      body: '<div class="si-ask"><span class="art">' + wifiArt() + "</span></div>",
      foot: '<button type="button" class="btn main" data-ok>Entendido</button>' });
    $("[data-ok]", s.el).addEventListener("click", function () { s.close("ok"); });
  }
  function cameraFailed() {
    var s = V3.sheet({ title: "No se pudo abrir la cámara",
      body: '<div class="si-ask"><span class="art">' + '<svg viewBox="0 0 24 24" fill="none" stroke="#5f4f40" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/><path d="M3 3l18 18" stroke="#c23b22" stroke-width="2"/></svg>' + "</span><p>Podés leer el código con la cámara del celular.</p></div>",
      foot: '<button type="button" class="btn main" data-ok>Entendido</button>' });
    $("[data-ok]", s.el).addEventListener("click", function () { s.close("ok"); });
  }
  /* La cámara: el visor lee el código. Un código que no es de Ferrebress no hace nada; atrás vuelve a la entrada */
  var cam = null;
  function openCamera(then) {
    cam = h('<div class="si-cam" role="dialog" aria-label="Escanear el código"><button type="button" class="close" aria-label="Cerrar la cámara">' + icon("x") + '</button><p>Apuntá al código de la computadora</p><div class="frame"><i></i><i></i><i></i><i></i><span class="beam"></span><span class="ghost">' + qrPath() + "</span></div></div>");
    document.body.appendChild(cam);
    var mine = cam;
    $(".close", cam).addEventListener("click", function () { mine.remove(); cam = null; });
    setTimeout(function () { if (cam !== mine) return; mine.remove(); cam = null; (then || function () { qrAsk("ok"); })(); }, wait(1900));
  }
  if (PH) {
    $("#si-finger").addEventListener("click", function () {
      if (entering) return;
      var b = this;
      lock.classList.add("open");
      setTimeout(function () {
        if (offline() && st.ow) enter("finger", { net: "off", direct: true });
        else enter("finger");
      }, wait(500));
      b.blur();
    });
    $("#si-scan").addEventListener("click", function () { if (!entering) openCamera(); });
  }

  /* ================================================================ El teclado (computadora): Alt + letra, ↑ ↓ y Enter */
  if (!PH) V3.markList(stage, "[data-mark]");

  /* ================================================================ El panel «Estados» de la maqueta */
  function panel() {
    var tab = h('<button type="button" class="mock-tab">' + icon("grid") + "Maqueta · Estados</button>");
    if (!PH) { tab.style.left = "8px"; tab.style.top = "6px"; }
    document.body.appendChild(tab);
    tab.addEventListener("click", function () {
      var ex = $(".mock-panel"); if (ex) { ex.remove(); return; }
      var groups = [
        ["Cómo está la entrada", "case", CASES.map(function (c) { return [c[0], c[1]]; })],
        ["La conexión (" + (PH ? "el farol" : "las luces del cartel") + ")", "net", [["", "En línea"], ["off", "Sin conexión"]]]
      ];
      if (PH) groups.push(["Trabajar sin conexión", "ow", [["", "No"], ["1", "Sí: entra con la huella"]], "Con «Sí» y sin conexión, la huella sigue andando hasta el tope (15)."]);
      groups.push(["Google (el lugar del botón)", "g", [["", "Llega en 1,2 s"], ["slow", "Tarda 3 s"], ["quick", "Llega enseguida"], ["fail", "No carga (8 s)"], ["hold-thread", "Quieto: la tuerca"], ["hold-text", "Quieto: «Conectando…»"], ["hold-failed", "Quieto: no responde"]]]);
      groups.push(["El ambiente", "env", [["", "Producción"], ["test", "Pruebas: la cinta de obra"]]]);
      var val = { "case": st.c, net: st.net === "off" ? "off" : "", ow: st.ow ? "1" : "", g: st.g, env: st.env };
      var acts = '<button type="button" class="opt" data-act="replay">Repetir Google</button>' +
        (!PH ? '<button type="button" class="opt" data-act="read">El celular lee el código</button>' : "") +
        (entering && entering.o.hold ? '<button type="button" class="opt" data-act="open">Abrir la sesión: sube la persiana</button>' : "");
      var p = h('<div class="mock-panel" role="dialog"><h3>Estados de la maqueta</h3><div class="sub">No es parte de la aplicación: sirve para ver cada caso.</div>' + groups.map(function (g) {
        return "<fieldset><legend>" + g[0] + '</legend><div class="opts">' + g[2].map(function (op) { return '<button type="button" class="opt' + (String(val[g[1]] || "") === op[0] ? " on" : "") + '" data-k="' + g[1] + '" data-v="' + op[0] + '">' + esc(op[1]) + "</button>"; }).join("") + "</div>" + (g[3] ? '<div class="why">' + esc(g[3]) + "</div>" : "") + "</fieldset>";
      }).join("") + '<fieldset><legend>Probar</legend><div class="opts">' + acts + "</div></fieldset></div>");
      document.body.appendChild(p);
      if (PH) { p.style.left = "8px"; p.style.right = "8px"; p.style.width = "auto"; p.style.top = "44px"; } else { p.style.left = "8px"; p.style.top = "40px"; }
      $$("[data-k]", p).forEach(function (b) {
        b.addEventListener("click", function () {
          var q = new URLSearchParams(location.search), k = b.getAttribute("data-k"), v = b.getAttribute("data-v");
          if (v) q.set(k, v); else q.delete(k);
          var s = q.toString(); location.search = s ? "?" + s : "";
        });
      });
      $$("[data-act]", p).forEach(function (b) {
        b.addEventListener("click", function () {
          var a = b.getAttribute("data-act"); p.remove();
          if (a === "replay") gLoad(st.g.indexOf("hold") === 0 ? "" : st.g);
          if (a === "read") simulateRead(false);
          if (a === "open" && entering) raise();
        });
      });
    });
  }
  /* Computadora: el celular leyó la calcomanía; la persiana sube sola cuando se pone la huella */
  function simulateRead(hold) {
    if (offline() || entering || reading) return;
    reading = true;
    $("#si-sticker").classList.add("read");
    if (hold === "read") return;
    setTimeout(function () { enter("phone", { hold: hold }); }, hold ? 0 : wait(1900));
  }

  /* La cinta de obra del ambiente de pruebas (00 · R10) */
  if (st.env === "test") {
    document.body.appendChild(h('<div class="test-tape" aria-hidden="true"><i class="t"></i><i class="r"></i><i class="b"></i><i class="l"></i></div>'));
    document.body.appendChild(h('<div class="test-sign" role="note">Ambiente de prueba · nada de esto es real</div>'));
  }

  /* ================================================================ Al abrir */
  panel();
  setKind(["denied", "limit", "expired", "closed", "not-confirmed"].indexOf(st.c) >= 0 ? st.c : "", true);
  var heldG = /^(entering|qr|offer|camera)/.test(st.c);
  gLoad(heldG ? "quick" : st.g);
  var c = st.c;
  if (c === "qr-read") simulateRead("read");
  if (c === "entering-phone") { reading = true; $("#si-sticker").classList.add("read"); enter("phone", { hold: true }); }
  if (c === "entering-google") enter("google", { hold: true });
  if (c === "entering-finger") { lock.classList.add("open"); enter("finger", { hold: true }); }
  if (c === "offer-finger") { ensureInside(); world.style.visibility = "hidden"; offerFinger(); }
  if (c === "camera") openCamera();
  if (c === "camera-failed") cameraFailed();
  if (c === "qr-ask") qrAsk("ok");
  if (c === "qr-other-network") otherNetwork();
  if (c === "qr-denied") qrAsk("denied");
  if (c === "qr-limit") qrAsk("limit");
  if (c === "qr-link") offerFinger(true);
  if (c === "qr-cannot-link") cannotLink();
})();
