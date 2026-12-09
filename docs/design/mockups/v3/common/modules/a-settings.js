/* device-settings · Más → Configuración (04 · pantallas 1 y 3; 15 · pantalla 3) e install-prompt (04 · pantalla 2)
   El tablero eléctrico de este dispositivo: la puerta gris con la cinta de papel donde se escribe su nombre; la
   etiqueta de la rotuladora que dice «Así la tenés» y el botón «T» de prueba del disyuntor, que lo vuelve a como
   viene. Adentro, una térmica por preferencia: las animaciones (la palanca arriba, prendidas), la hora (una perilla
   de dos posiciones con su relojito) e instalar (el enchufe que entra en el tomacorriente).
   Trabajar sin conexión es el tanque de reserva: cuando se corta internet, se sigue con el agua del tanque. La llave de
   paso lo prende y lo apaga; al prenderlo, el tanque se llena (la copia bajando); colgada, la etiqueta con de cuándo es
   la copia, cuánto ocupa, cuánto hay sin mandar y hasta cuándo alcanza.
   Lo tuyo en otros dispositivos (my-devices): cada celular o computadora donde dejaste tu sesión o tu huella, con lo
   que cuelga de él; «Se me perdió» marca con tijera punteada lo que va a cortar y deja un recibo.
   install-prompt (solo celular): el imán de heladera de la ferretería, para pegarlo en la pantalla de inicio. */
(function () {
  "use strict";
  var V3 = window.V3, A = window.V3A, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, D = A.D, S = V3.S;
  var C = S["case"] || "";
  var SCREEN = document.body.getAttribute("data-screen");
  function get(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ventana privada: vale mientras esté abierta */ } }
  var BROWSER = D ? "Chrome en Windows" : "Chrome en Android";
  var P = {
    motion: get("v3a-motion", "on") === "on", hour12: get("v3a-hour", "24") === "12", name: A.THIS_DEVICE,
    sysReduce: C === "sys-reduce" || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches),
    install: C === "installed" ? "installed" : C === "iphone" ? "iphone" : "can"
  };
  var O = {
    perm: V3.can("Trabajar sin conexión"),
    finger: D ? "na" : C === "nofinger" ? "none" : C === "otherfinger" ? "other" : "mine",
    cipher: C !== "nocipher",
    on: /^(offline-on|old-copy|unsent)$/.test(C) || S.ow, copying: false, pct: 0,
    noSpace: C === "no-space", mobile: C === "mobile-data",
    copy: C === "old-copy" ? "Hace 4 días, 18:02" : "Hoy 8:14", size: "38 MB", need: "36 MB", free: C === "no-space" ? "12 MB" : "2,1 GB",
    unsent: C === "unsent" ? 3 : 0, until: C === "old-copy" ? "Hoy 18:02" : "Mañana 8:14", old: C === "old-copy"
  };
  var OTHER_NAMES = ["Notebook del depósito", "Compu de la caja", "Moto G54 del mostrador", "Compu del mostrador", "Samsung A15 de Marcos"].filter(function (n) { return n !== A.THIS_DEVICE; });
  function applyMotion() { document.body.classList.toggle("a-nomotion", !P.motion); }
  applyMotion();
  var main, receipt = null;

  if (SCREEN === "install-prompt") { installScreen(); return; }

  V3.screen({
    id: "device-settings", title: "Configuración",
    cases: [["sys-reduce", "El sistema pide no animar"], ["installed", "Ya instalada, abierta en el navegador"], ["iphone", "En un iPhone"], ["offline-on", "Sin conexión prendida"], ["old-copy", "Con la copia vieja"], ["unsent", "Con cosas sin mandar"], ["mobile-data", "Con datos móviles"], ["no-space", "Sin lugar para la copia"]]
      .concat(D ? [] : [["nofinger", "Sin huella en este celular"], ["otherfinger", "Con la huella de otra persona"], ["nocipher", "Un celular que no cifra"]]).concat([["lost-receipt", "Después de «Se me perdió»"]]),
    render: function (m) {
      main = m; m.classList.add("a-settings");
      m.innerHTML = '<div class="as-dymo-row" data-sum></div><div class="as-grid"><section class="as-panel" data-panel></section>' + (O.perm ? '<section class="as-tankcol" data-tank></section>' : "") + '<section class="as-mine" data-mine></section></div>';
      drawSum(); drawPanel(); drawTank(); drawMine();
      if (C === "lost-receipt") { var d = myDevices().others.filter(function (x) { return x.kind === "phone"; })[0]; if (d) { lostDo(d); } }
    }
  });

  function now() { return P.hour12 ? "2:30 p. m." : "14:30"; }
  function isDefault() { return P.motion && !P.hour12; }
  /* «Así la tenés» (R1.10): la cinta de la rotuladora, letras en relieve; y la «T» del disyuntor, «Volver a como viene» */
  function drawSum() {
    var parts = [P.sysReduce || !P.motion ? "En el acto" : "Con movimiento", now(), P.install === "installed" ? "Instalada" : "En el navegador"];
    var el = $("[data-sum]", main);
    el.innerHTML = '<span class="as-sum-lbl">Así la tenés</span><span class="as-dymo">' + parts.map(esc).join(" · ") + "</span>" +
      (isDefault() ? '<span class="as-asis">' + icon("check") + "Como viene</span>" : '<button class="as-tbtn" data-reset title="Volver a como viene"><span class="t">T</span><span>Volver a como viene</span></button>');
    var r = $("[data-reset]", el); if (r) r.onclick = function () { r.classList.add("pressed"); setTimeout(function () { P.motion = true; P.hour12 = false; put("v3a-motion", "on"); put("v3a-hour", "24"); applyMotion(); drawSum(); drawPanel(); V3.note("Volvió a como viene: con movimiento y 24 horas."); }, 180); };
  }

  /* El tablero: la cinta con el nombre y las tres térmicas */
  function drawPanel() {
    var el = $("[data-panel]", main), n = P.name.length, dup = OTHER_NAMES.some(function (x) { return x.toLowerCase() === P.name.trim().toLowerCase(); });
    el.innerHTML = '<div class="as-box"><div class="as-door-top"><span class="as-screw"></span><label class="as-tape" data-key="N"><input data-name maxlength="40" value="' + esc(P.name) + '" placeholder="' + esc(BROWSER) + '" aria-label="El nombre de ' + (D ? "esta computadora" : "este celular") + '"></label><span class="as-screw"></span></div>' +
      '<p class="as-note' + (dup ? " warn" : n > 30 ? " bad" : "") + '" data-nnote>' + nameNote(P.name) + "</p>" +
      '<div class="as-rail"><span class="as-din"></span>' +
      breaker("motion", "Animaciones", P.motion, P.motion ? "Prendidas" : "Apagadas", D ? "Si las apagás, todo aparece en el acto. La espera y la barra de avance se mueven igual." : "Si las apagás, todo aparece en el acto.", "M") +
      '<div class="as-cell as-hourcell"><button class="as-knob' + (P.hour12 ? " r" : "") + '" data-hour data-key="H" aria-label="Formato de la hora: ' + (P.hour12 ? "a. m./p. m." : "24 horas") + '"><span class="as-knob-cap"><i></i></span></button>' +
      '<div class="as-hours"><button class="as-hopt' + (P.hour12 ? "" : " on") + '" data-h="24"><b>24 horas</b><span class="as-flip">14:30</span></button><button class="as-hopt' + (P.hour12 ? " on" : "") + '" data-h="12"><b>a. m./p. m.</b><span class="as-flip">2:30 p. m.</span></button></div>' +
      '<b class="as-cell-name">La hora</b>' + (D ? '<small>Cómo se escribe la hora en toda la aplicación. Lo que se imprime no cambia.</small>' : "") + "</div>" +
      installCell() + "</div>" +
      (P.sysReduce ? '<p class="as-note info">' + icon("info") + (D ? "Este dispositivo ya pide no animar: manda el sistema. Lo que elijas vale el día que deje de pedirlo." : "El sistema pide no animar: manda el sistema.") + "</p>" : "") + "</div>";
    var inp = $("[data-name]", el);
    inp.oninput = function () { var note = $("[data-nnote]", el), v = inp.value, dd = OTHER_NAMES.some(function (x) { return x.toLowerCase() === v.trim().toLowerCase(); }); note.className = "as-note" + (v.length > 30 ? " bad" : dd ? " warn" : ""); note.innerHTML = nameNote(v); };
    inp.onchange = function () { var v = inp.value.trim(); if (v.length > 30 || v === P.name) return; var before = P.name; P.name = v || BROWSER; V3.done("Ahora se llama «" + esc(P.name) + "». En Quién hizo qué queda con el nombre de antes («" + esc(before) + "»).", function () { P.name = before; drawPanel(); }); };
    inp.onkeydown = function (e) { if (e.key === "Enter") inp.blur(); };
    $("[data-motion]", el).onclick = function () { P.motion = !P.motion; put("v3a-motion", P.motion ? "on" : "off"); applyMotion(); drawSum(); drawPanel(); };
    $("[data-hour]", el).onclick = function () { setHour(!P.hour12); };
    $$("[data-h]", el).forEach(function (b) { b.onclick = function () { setHour(b.getAttribute("data-h") === "12"); }; });
    var ins = $("[data-install]", el); if (ins) ins.onclick = function () { plugIn(ins); };
  }
  function setHour(h12) { P.hour12 = h12; put("v3a-hour", h12 ? "12" : "24"); drawSum(); drawPanel(); }
  function nameNote(v) {
    var n = v.length, dd = OTHER_NAMES.some(function (x) { return x.toLowerCase() === v.trim().toLowerCase(); });
    if (n > 30) return icon("warning") + "Hasta 30 letras: sobran " + (n - 30) + ".";
    if (dd) return icon("warning") + "Ya hay otro con ese nombre: se puede, pero confunde.";
    return n + " de 30 letras · " + (D ? "así se ve en las sesiones, en el vínculo y en Quién hizo qué. Lo ven todos los que la usan." : "lo ven todos los que lo usan.");
  }
  function breaker(k, name, on, state, line, key) {
    return '<div class="as-cell"><button class="as-brk' + (on ? " on" : "") + '" data-' + k + ' data-key="' + key + '" role="switch" aria-checked="' + on + '" aria-label="' + esc(name) + '"><span class="as-brk-body"><span class="as-lever"></span></span><span class="as-led"></span></button>' +
      '<b class="as-cell-name">' + esc(name) + '</b><span class="as-state">' + esc(state) + "</span>" + (line ? "<small>" + esc(line) + "</small>" : "") + "</div>";
  }
  function installCell() {
    var inst = P.install === "installed";
    var body = P.install === "iphone" ? '<small>En el iPhone: tocá <b>Compartir</b> ' + icon("a-upload") + ' y después <b>Agregar a inicio</b>.</small>' :
      inst ? "<small>" + (D ? "Ya está instalada: abrila desde su ícono, en el escritorio o en el menú de inicio." : "Ya está: abrila desde su ícono.") + "</small>" : "<small>" + (D ? "Queda con su ícono, como cualquier programa, y se abre en su propia ventana." : "Queda con su ícono en la pantalla de inicio.") + "</small>";
    return '<div class="as-cell as-plugcell"><button class="as-socket' + (inst ? " in" : "") + '" ' + (inst || P.install === "iphone" ? "disabled" : 'data-install data-key="I"') + ' aria-label="Instalar"><span class="as-plug"><i></i><i></i></span><span class="as-holes"><i></i><i></i></span></button>' +
      '<b class="as-cell-name">Instalar</b><span class="as-state">' + (inst ? "Instalada" : P.install === "iphone" ? "Desde Safari" : "Enchufala") + "</span>" + body + "</div>";
  }
  function plugIn(btn) {
    browserInstall(function (ok) { if (!ok) return; btn.classList.add("in"); setTimeout(function () { P.install = "installed"; drawSum(); drawPanel(); V3.note(D ? "Instalada: ya tenés el ícono de Ferrebress en el escritorio." : "Instalada: ya está en tu pantalla de inicio."); }, 500); });
  }
  /* La ventana de instalar la muestra el navegador; esta es una imitación */
  function browserInstall(done) {
    var w = h('<div class="as-bwrap" role="dialog" aria-label="Instalar aplicación"><div class="as-browser"><div class="as-bh"><span class="as-bi">F</span><div><b>¿Instalar la aplicación?</b><span>Ferrebress · ferrebress.com.ar</span></div></div><div class="as-bb"><button data-b="no">Cancelar</button><button data-b="ok" class="ok">Instalar</button></div><p class="as-fake">Imitación de la ventana del navegador</p></div></div>');
    document.body.appendChild(w);
    $$("[data-b]", w).forEach(function (b) { b.onclick = function () { w.remove(); done(b.getAttribute("data-b") === "ok"); }; });
  }

  /* ---------------- El tanque de reserva: Trabajar sin conexión (R5; 15 · R1, R5, R6, R10.6) ---------------- */
  function whyNot() {
    if (O.finger === "none") return "Para usarla, primero vinculá tu huella en este celular.";
    if (O.finger === "other") return "Este celular tiene la huella de otra persona: solo ella puede trabajar sin conexión acá.";
    if (!O.cipher) return "Este celular no puede guardar la copia cifrada con la huella: así no se puede.";
    if (O.noSpace) return "No hay lugar en este dispositivo: la copia necesita " + O.need + " y quedan " + O.free + ". Liberá espacio y probá de nuevo.";
    return "";
  }
  function drawTank() {
    var el = $("[data-tank]", main); if (!el) return;
    var why = whyNot(), lvl = O.copying ? O.pct : O.on ? (O.old ? .55 : .92) : 0;
    el.innerHTML = '<div class="as-tank-h"><b class="hand">Trabajar sin conexión</b><small>' + (D ? "Si se corta internet, seguís con la sesión abierta y con una copia de lo necesario. En la computadora no deja entrar sin conexión." : "Si se corta internet, seguís con la copia.") + "</small></div>" +
      '<div class="as-tankwrap"><div class="as-tank' + (O.old ? " old" : "") + '"><span class="as-water" style="--l:' + lvl + '"></span><span class="as-gauge"></span><span class="as-lid"></span>' +
      (O.copying ? '<span class="as-pct">' + Math.round(O.pct * 36) + " de 36 MB</span>" : "") + "</div>" +
      '<span class="as-pipe"></span><button class="as-valve' + (O.on || O.copying ? " open" : "") + '" data-valve data-key="S" role="switch" aria-checked="' + !!(O.on || O.copying) + '" aria-label="Trabajar sin conexión"' + ((why && !O.on) || O.copying ? " disabled" : "") + '><span class="as-wheel"></span></button>' +
      '<span class="as-valve-lbl">' + (O.copying ? "Bajando…" : O.on ? "Prendida" : "Apagada") + "</span></div>" +
      (O.on && !O.copying ? '<div class="as-hangtag"><span class="as-string"></span><dl>' +
        "<dt>" + icon("a-history") + "La copia es de</dt><dd" + (O.old ? ' class="bad"' : "") + ">" + esc(A.tx(O.copy)) + "</dd><dt>" + icon("a-database") + "Ocupa</dt><dd>" + O.size + "</dd>" +
        "<dt>" + icon("a-upload") + "Sin mandar</dt><dd" + (O.unsent ? ' class="warn"' : "") + ">" + (O.unsent ? O.unsent + " cosas" : "Nada") + "</dd><dt>" + icon("a-timer") + "Sin conexión, hasta</dt><dd>" + esc(A.tx(O.until)) + "</dd></dl></div>" : "") +
      (!O.on && !O.copying && !why ? '<p class="as-note hand-hint">' + icon("a-tank") + (D ? "Girá la llave: el tanque se llena con una copia de lo necesario (" + O.need + ")." : "Girá la llave para llenar el tanque (" + O.need + ").") + "</p>" : "") +
      (O.copying ? '<p class="as-note">' + icon("info") + "Podés seguir trabajando mientras se llena.</p>" : "") +
      (O.old && O.on ? '<div class="as-old">' + icon("warning") + '<span>La copia tiene más de 3 días: los precios y el stock pueden estar viejos.</span><button class="btn sm" data-refresh data-needs-net>' + icon("refresh") + "Ponerla al día con datos · 4,2 MB</button></div>" : "") +
      (O.unsent && O.on ? '<p class="as-note warn">' + icon("a-upload") + "Hay 3 cosas sin mandar: salen solas en cuanto vuelve internet.</p>" : "") +
      (why && !O.on ? '<p class="as-note bad">' + icon("warning") + esc(why) + "</p>" : "");
    var v = $("[data-valve]", el); if (v) v.onclick = function () { if (O.on) turnOff(); else turnOn(); };
    var r = $("[data-refresh]", el); if (r) r.onclick = function () { O.copying = true; O.pct = .55; drawTank(); setTimeout(function () { O.copying = false; O.old = false; O.copy = "Hoy 12:14"; O.until = "Mañana 12:14"; drawTank(); V3.note("Copia al día: bajaron 4,2 MB."); }, 1400); };
  }
  function turnOn() {
    if (!V3.online()) { V3.note("Para prenderla hace falta conexión."); return; }
    var go = function () {
      O.copying = true; O.pct = 0; drawTank();
      var t = setInterval(function () {
        O.pct = Math.min(1, O.pct + .1); drawTank();
        if (O.pct >= 1) { clearInterval(t); O.copying = false; O.on = true; O.copy = "Hoy 12:14"; O.until = "Mañana 12:14"; drawTank(); V3.note(D ? "Lista: si se corta internet, seguís trabajando con la copia." : "Lista para trabajar sin conexión."); }
      }, 280);
    };
    if (O.mobile) A.confirm({ title: "¿Llenar el tanque con datos móviles?", art: '<span class="a-big-ico">' + icon("a-tank") + "</span>", text: "No estás con Wi-Fi. La copia pesa " + O.need + (D ? " y se baja una sola vez; después solo se actualiza lo que cambia." : "."), ok: "Bajar " + O.need, no: "Esperar al Wi-Fi" }).then(function (ok) { if (ok) go(); });
    else if (!D) A.reauth(go); else go();
  }
  function turnOff() {
    A.confirm({ title: "¿Dejar de trabajar sin conexión?", art: '<span class="a-big-ico">' + icon("a-tank") + "</span>", text: "Se vacía el tanque: se borra la copia de este dispositivo (" + O.size + ")." + (O.unsent ? " Las " + O.unsent + " cosas sin mandar no se borran: se mandan primero." : ""), ok: "Apagarla", danger: true })
      .then(function (ok) { if (ok) { O.on = false; drawTank(); V3.note("Apagada: se borró la copia."); } });
  }

  /* ---------------- Lo tuyo en otros dispositivos (R6 a R8, R1.8) ---------------- */
  function myDevices() {
    var me = A.ME, map = {}, list = [];
    function dev(name, kind, browser) { if (!map[name]) { map[name] = { name: name, kind: kind, browser: browser, session: null, finger: null, kids: [] }; list.push(map[name]); } return map[name]; }
    (A.PHONES[me] || []).forEach(function (f) { dev(f.device, "phone", f.browser).finger = f; });
    (A.SESSIONS[me] || []).forEach(function (s) { if (!s.via) dev(s.device, s.kind, s.browser).session = s; });
    (A.SESSIONS[me] || []).forEach(function (s) { if (s.via) dev(s.via, "phone", "Chrome en Android").kids.push(s); });
    return { here: map[A.THIS_DEVICE] || { name: A.THIS_DEVICE, kind: D ? "desktop" : "phone", browser: BROWSER, kids: [] }, others: list.filter(function (d) { return d.name !== A.THIS_DEVICE; }) };
  }
  function lostDo(d) { var cut = A.cutList(A.ME, d.name); A.doCut(A.ME, d.name); receipt = A.receipt("Vos", d.name, cut); drawMine(); }
  function drawMine() {
    var el = $("[data-mine]", main), M = myDevices(), off = !V3.online();
    var html = '<div class="as-mine-h"><b class="hand">Lo tuyo en otros dispositivos</b>' + (M.others.some(function (d) { return d.session || d.kids.length; }) && !off ? '<button class="btn sm" data-all>' + icon("a-signout") + "Cerrar todas</button>" : "") + "</div>";
    if (off) html += '<div class="as-offmine">' + icon("a-cloudoff") + '<div><b>Sin conexión</b><small>Lo tuyo está en el servidor: se pide de nuevo cuando toques «Reintentar».</small></div><button class="btn sm" data-retry>' + icon("refresh") + "Reintentar</button></div>";
    html += '<div class="' + (off ? "net-gray" : "") + '">';
    html += '<div class="as-here"><span class="as-devart ' + M.here.kind + '">' + icon(M.here.kind === "phone" ? "phone" : "computer") + '</span><div><b>' + esc(P.name) + ' <span class="as-este">' + (D ? "Esta" : "Este") + "</span></b><small>" + esc(BROWSER) + " · se cierra con «Salir»</small></div></div>";
    if (!D && M.here.kids.length) html += '<div class="as-kids here"><small>Entraron con el código de este celular:</small>' + M.here.kids.map(function (k, j) { return kidLine(k, "here", j); }).join("") + "</div>";
    if (receipt) html += receipt + '<button class="btn sm" data-recok>' + icon("check") + "Listo</button>";
    if (!M.others.length && !(M.here.kids || []).length) html += '<div class="empty-hint"><span class="hand">No dejaste nada abierto en otro lado</span><span>Acá aparecen tus sesiones y tus celulares con huella.</span></div>';
    html += M.others.map(function (d, i) {
      var cut = d.kind === "phone" ? A.cutList(A.ME, d.name) : [];
      return '<article class="as-dev" data-i="' + i + '"><header><span class="as-devart ' + d.kind + '">' + icon(d.kind === "phone" ? "phone" : "computer") + '</span><div class="grow"><b>' + esc(d.name) + "</b><small>" + esc(d.browser) + "</small></div>" +
        (d.kind === "phone" && cut.length ? '<button class="as-lost" data-lost="' + i + '" data-needs-net>' + icon("a-scissors") + "<span>Se me perdió" + (D ? "" : " · corta " + cut.length) + "</span></button>" : "") + "</header>" +
        (d.session ? '<div class="a-line" data-cut="' + (d.kind === "phone" ? 1 : "") + '">' + icon("key") + '<span class="grow">Sesión abierta ' + esc(A.how(d.session.how)) + "<small>desde " + esc(A.lc(d.session.since)) + " · último uso " + esc(A.lc(d.session.used)) + '</small></span><button class="btn sm" data-close="' + i + '" data-needs-net>Cerrar</button></div>' : "") +
        (d.finger ? '<div class="a-line" data-cut="1">' + icon("a-finger") + '<span class="grow">Entra con tu huella<small>vinculada el ' + esc(d.finger.linked) + '</small></span><button class="btn sm" data-unf="' + i + '" data-needs-net>Quitar</button></div>' : "") +
        (d.kids.length ? '<div class="as-kids"><small>Hizo entrar con su código:</small>' + d.kids.map(function (k, j) { return kidLine(k, i, j); }).join("") + "</div>" : "") + "</article>";
    }).join("") + "</div>";
    el.innerHTML = html;
    function dv(b) { return M.others[+b.getAttribute(b.hasAttribute("data-close") ? "data-close" : b.hasAttribute("data-unf") ? "data-unf" : "data-lost")]; }
    $$("[data-close]", el).forEach(function (b) { b.onclick = function () { var d = dv(b); A.SESSIONS[A.ME] = A.SESSIONS[A.ME].filter(function (s) { return s !== d.session; }); drawMine(); V3.note("Cerraste la sesión de " + esc(d.name) + "."); }; });
    $$("[data-unf]", el).forEach(function (b) { b.onclick = function () { var d = dv(b); A.doCut(A.ME, d.name); drawMine(); V3.note("Quitaste tu huella de " + esc(d.name) + ": también se cerró lo que había entrado con ella."); }; });
    $$("[data-kid]", el).forEach(function (b) { b.onclick = function () { var k = b._k || null; var ids = b.getAttribute("data-kid").split(","); var d = ids[0] === "here" ? M.here : M.others[+ids[0]]; var s = d.kids[+ids[1]]; A.SESSIONS[A.ME] = A.SESSIONS[A.ME].filter(function (x) { return x !== s; }); drawMine(); V3.note("Cerraste la sesión de " + esc(s.device) + "."); }; });
    $$("[data-lost]", el).forEach(function (b) {
      var art = b.closest(".as-dev");
      b.onmouseenter = b.onfocus = function () { art.classList.add("will-cut"); };
      b.onmouseleave = b.onblur = function () { art.classList.remove("will-cut"); };
      b.onclick = function () { art.classList.add("cutting"); setTimeout(function () { lostDo(dv(b)); }, 450); };
    });
    var all = $("[data-all]", el); if (all) all.onclick = function () {
      A.confirm({ title: "¿Cerrar todas tus sesiones?", text: "Se cierran tus sesiones en los otros dispositivos. Esta sigue abierta.", ok: "Cerrar todas", danger: true, okIcon: "a-signout" })
        .then(function (ok) { if (!ok) return; A.SESSIONS[A.ME] = A.SESSIONS[A.ME].filter(function (s) { return s.device === A.THIS_DEVICE && !s.via; }); drawMine(); V3.note("Se cerraron todas tus otras sesiones."); });
    };
    var rt = $("[data-retry]", el); if (rt) rt.onclick = function () { V3.busy(rt, 900, "Probando…").then(function () { if (!V3.online()) V3.note("Sigue sin conexión. Probá cuando vuelva el foco."); else drawMine(); }); };
    var ok = $("[data-recok]", el); if (ok) ok.onclick = function () { receipt = null; drawMine(); };
  }
  function kidLine(k, i, j) { return '<div class="a-line" data-cut="1">' + icon("computer") + '<span class="grow"><b>' + esc(k.device) + "</b><small>" + esc(k.browser) + " · desde " + esc(A.lc(k.since)) + '</small></span><button class="btn sm" data-kid="' + i + "," + j + '" data-needs-net>Cerrar</button></div>'; }

  /* ---------------- install-prompt: el imán de heladera (04 · pantalla 2, R4) ---------------- */
  function installScreen() {
    V3.screen({
      id: "install-prompt", drawer: "sale", title: "Vender",
      cases: [["iphone", "En un iPhone"]],
      render: function (m) {
        m.classList.add("as-ipbg");
        m.innerHTML = '<div class="empty-hint"><span class="hand">El mostrador</span><span>Recién entraste. El aviso para instalar sale una sola vez, después de la huella.</span></div>';
        setTimeout(openMagnet, 350);
      }
    });
  }
  function openMagnet() {
    var ios = C === "iphone";
    var s = V3.sheet({ title: "Tenela a mano", cls: "as-magnet-sheet", foot: false, body:
      '<div class="as-fridge"><div class="as-home"><span class="as-slot"></span>' + ["#c23b22", "#3f9a4f", "#1d4f91", "#e7a235", "#7b4bb0", "#1b8a8a", "#8e7c69"].map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("") + "</div>" +
      '<button class="as-magnet" data-magnet aria-label="Instalar"><span class="as-mg-in"><b>F</b><small>Ferrebress</small></span></button>' +
      '<p class="as-mg-hint">' + (ios ? "En el iPhone: tocá <b>Compartir</b> " + icon("a-upload") + " y después <b>Agregar a inicio</b>." : "Pegala en tu pantalla de inicio: queda con su ícono, como cualquier aplicación. Arrastrá el imán para arriba o tocá «Instalar».") + "</p></div>" +
      '<div class="as-mg-btns"><button class="btn" data-no>Ahora no</button>' + (ios ? '<button class="btn main" data-ok>' + icon("check") + "Entendido</button>" : '<button class="btn main" data-yes>' + icon("a-magnet") + "Instalar</button>") + "</div>" });
    var mg = $("[data-magnet]", s.el), slot = $(".as-slot", s.el);
    function stick() { mg.classList.add("stuck"); setTimeout(function () { browserInstall(function (ok) { if (ok) { s.close(); V3.note("Instalada: ya está en tu pantalla de inicio."); } else mg.classList.remove("stuck"); }); }, 450); }
    $("[data-no]", s.el).onclick = function () { s.close(); V3.note("No se vuelve a mostrar. Si querés, instalala desde Más → Configuración."); };
    var y = $("[data-yes]", s.el); if (y) y.onclick = stick;
    var o = $("[data-ok]", s.el); if (o) o.onclick = function () { s.close(); };
    if (ios) return;
    var sy = null;
    mg.addEventListener("pointerdown", function (e) { sy = e.clientY; mg.setPointerCapture(e.pointerId); });
    mg.addEventListener("pointermove", function (e) { if (sy == null) return; var dy = Math.min(0, e.clientY - sy); mg.style.transform = "translateY(" + dy + "px) rotate(" + dy / 20 + "deg)"; });
    mg.addEventListener("pointerup", function (e) { if (sy == null) return; var dy = e.clientY - sy; sy = null; mg.style.transform = ""; if (dy < -60) stick(); else if (Math.abs(dy) < 6) stick(); });
  }
})();
