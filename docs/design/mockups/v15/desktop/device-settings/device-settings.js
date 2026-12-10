/* Configuración (04): las preferencias de esta computadora (pantalla 1), «Trabajar sin conexión»
   (15 · pantalla 3) y lo tuyo en otros dispositivos (pantalla 3). Lo de este dispositivo se guarda en
   el navegador, por persona; lo tuyo vive en el servidor. */
(function () {
  "use strict";
  var FB, $, $$;
  var q0 = new URLSearchParams(location.search);
  var NOW = "11:32";
  var DEFAULTS = { motion: true, hour: "24", offline: "on" };
  var P = {};          // preferencias de esta persona en esta computadora
  var systemReduce = q0.get("system") === "reduce" || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var install = q0.get("install") || "can";          // can | installed | none
  var offopt = q0.get("offopt") || null;              // off | downloading | on | old | nospace (manda sobre lo guardado)
  var deviceName = "Compu del mostrador", otherNamed = ["Compu de la caja", "Compu del depósito", "Notebook de casa"];
  var mineLoaded = true;
  var full = true;                                     // 04 · R12: con «Configuración completa» (se fija en fb:ready)
  var mineView = q0.get("mine") === "ai" ? "ai" : "devices";
  /* Mis IA conectadas (19 · R3.5): con la extensión «Conectar una IA» y el permiso. Datos inventados. */
  var AI_URL = "https://ferreteria.ejemplo.com.ar/mcp";
  var MY_AI = q0.get("myai") === "none" ? [] : [
    { id: "a1", name: "Claude", since: "02/12", read: true, used: ["hoy", "10:14"], until: "01/01/2027" },
    { id: "a2", name: "Asistente del escritorio", since: "20/11", read: false, used: "05/12", until: "20/12" }];

  /* ---------------- Lo guardado (R1.3, R1.5): si no se puede guardar, vale mientras esté abierta ---------------- */
  function key() { return "fb-v15-prefs-" + (FB ? FB.state.persona : "admin"); }
  function load() { var s = null; try { s = JSON.parse(localStorage.getItem(key()) || "null"); } catch (e) { s = null; } P = Object.assign({}, DEFAULTS, s || {}); if (offopt) P.offline = offopt; }
  function store() { try { localStorage.setItem(key(), JSON.stringify({ motion: P.motion, hour: P.hour, offline: P.offline })); } catch (e) { /* sin almacenamiento: vale igual */ } }

  /* La hora, como la eligió (R3): «14:30» o «2:30 p. m.» */
  function hhmm(t) {
    if (P.hour === "24") return t.replace(/^0/, "");
    var h = +t.slice(0, 2), m = t.slice(3); var suf = h < 12 ? "a. m." : "p. m."; h = h % 12 || 12;
    return h + ":" + m + " " + suf;
  }
  function when(w) { return Array.isArray(w) ? w[0] + " " + hhmm(w[1]) : w; }

  /* ---------------- Lo tuyo (R6 a R8) ---------------- */
  var DEVICES;
  function buildDevices() {
    var first = FB.person().name.split(" ")[0];
    DEVICES = [
      { id: "p1", kind: "phone", name: "Celu de " + first, browser: "Chrome en Android",
        session: { how: "la huella", since: ["hoy", "08:05"], used: "hace 3 min" }, print: { linked: "03/03/2026", used: ["hoy", "08:05"] },
        qr: [{ id: "q1", name: "Compu del depósito", browser: "Chrome en Windows", since: ["hoy", "09:12"], used: "hace 20 min" }] },
      { id: "c1", kind: "computer", name: "Notebook de casa", browser: "Edge en Windows", session: { how: "Google", since: ["ayer", "21:10"], used: ["ayer", "23:40"] }, qr: [] },
      { id: "p2", kind: "phone", name: "Samsung A14", browser: "Chrome en Android", print: { linked: "12/01/2026", used: "20/11" }, qr: [] }
    ];
  }
  function sessionsCount() { var n = 0; DEVICES.forEach(function (d) { if (d.session) n++; n += d.qr.length; }); return n; }

  /* ---------------- El marcado ---------------- */
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML =
    '<div class="ds">' +
    '  <div class="card as-you-have"><span class="tile">' + '<i class="icon" data-icon="settings"></i>' + '</span><div class="grow"><div class="t-label" style="margin-bottom:2px">Así la tenés · <span class="who"></span></div><div class="what"></div></div>' +
    '    <button class="help-q" data-who-help data-help-title="Así la tenés" aria-label="Cómo vale">?</button><button class="btn sm btn-plain" data-act="reset" data-key="V"><i class="icon-s" data-icon="rotate-ccw"></i>Volver a como viene</button></div>' +
    '  <div class="ds-cols">' +
    '    <section class="card ds-card"><div class="card-head"><span class="tile">' + '<i class="icon" data-icon="laptop"></i>' + '</span><div style="flex:1;min-width:0"><div class="t-section">Esta computadora</div><div class="quieter">Chrome en Windows</div></div></div>' +
    '      <div class="ds-body prefs"></div></section>' +
    '    <section class="card ds-card mine"><div class="card-head"><span class="tile">' + '<i class="icon" data-icon="user-round"></i>' + '</span><div style="flex:1;min-width:0"><div class="t-section">Lo tuyo en otros dispositivos <button class="help-q" data-help="La sesión de esta computadora no figura: se cierra con «Salir». Lo que cortes queda en Quién hizo qué." data-help-title="Lo tuyo" aria-label="Qué es">?</button></div><div class="quieter" data-mine-sub></div></div>' +
    '      <button class="btn sm btn-soft" data-act="close-all" data-key="X"><i class="icon-s" data-icon="log-out"></i>Cerrar todas</button></div>' +
    '      <div class="ds-body mine-body"></div></section>' +
    "  </div>" +
    "</div>";
  document.body.insertBefore(main, document.body.firstChild);

  /* ---------------- Las preferencias (R1 a R5, R9) ---------------- */
  function pal() { return window.FBPalette ? window.FBPalette.get() : "lavender"; }
  function palName() { return window.FBPalette ? window.FBPalette.name() : "Lavanda"; }
  function modeChosen() { return !!(window.FBTheme && window.FBTheme.source && window.FBTheme.source() === "chosen"); }
  function asViene() { return P.motion && P.hour === "24" && pal() === "lavender" && !modeChosen(); }
  function summary(changed) {
    var parts = [
      ["motion", systemReduce || !P.motion ? "En el acto" : "Con movimiento"],
      ["hour", hhmm("14:30")],
      ["palette", palName()],
      ["install", install === "can" ? "En el navegador" : install === "installed" ? "Instalada, abierta en el navegador" : ""],
      ["offline", FB.can("workOffline") ? (P.offline === "off" || P.offline === "nospace" ? "Sin «Trabajar sin conexión»" : P.offline === "downloading" ? "Bajando la copia" : "Trabaja sin conexión") : ""]
    ].filter(function (p) { return p[1]; });
    $(".as-you-have .what").innerHTML = parts.map(function (p) { return '<span class="' + (p[0] === changed ? "changed" : "") + '">' + p[1] + "</span>"; }).join("");
    $('[data-act="reset"]').hidden = asViene();
    // 04 · R1.2: arriba dice a quién vale lo elegido, como en el celular; el «?» explica el resto
    $(".as-you-have .who").textContent = "Solo para " + FB.person().name.split(" ")[0] + " en esta computadora";
    $("[data-who-help]").dataset.help = "Cada cambio vale en el momento, sin recargar. Los colores, para cualquiera que use esta computadora.";
  }
  // 1.5: la línea que explica va al «?»; lo que es un estado («!texto») queda a la vista, corto
  function prefRow(id, icon, name, line, ctrl, more, key, status) {
    return '<div class="pref" data-pref="' + id + '"><span class="tile">' + FB.icon(icon, "icon") + '</span><div style="min-width:0"><div class="nm">' + name + ' <button class="help-q" data-help="' + FB.esc(line) + '" data-help-title="' + name + '" aria-label="Qué es">?</button></div>' + (status ? '<div class="ds-line quiet">' + status + "</div>" : "") + "</div>" +
      '<div class="ctrl">' + ctrl + "</div>" + (more ? '<div class="more">' + more + "</div>" : "") + "</div>";
  }
  function renderPrefs(changed) {
    var off = FB.offline();
    var rows = [];
    // 04 · R12.2: sin «Configuración completa», solo «Instalar» y «Trabajar sin conexión»: Lavanda, con
    // movimiento, 24 horas y el nombre que arma el sistema, sin verse ni cambiarse
    if (full) {
    // Los colores: la paleta de este dispositivo (arriba de todo, porque es lo más visual)
    rows.push(paletteRow());
    // El nombre del dispositivo (R9): es de la computadora y vive en el servidor
    rows.push('<div class="pref" data-pref="name"><span class="tile">' + FB.icon("pencil", "icon") + '</span><div style="min-width:0;grid-column:2/4"><label class="nm" for="ds-name">El nombre de esta computadora</label>' +
      ' <button class="help-q" data-help="Es de la computadora: lo ven todos los que la usan, en las sesiones, el vínculo y Quién hizo qué. Vacío, se llama «Chrome en Windows»." data-help-title="El nombre" aria-label="Qué es">?</button><div style="height:8px"></div>' +
      '<div class="name-field' + (off ? " is-offline-dim" : "") + '"><input id="ds-name" class="input" data-key="N" maxlength="30" value="' + FB.esc(deviceName) + '" placeholder="Chrome en Windows" autocomplete="off"><span class="counter" data-ncount></span><button class="btn sm btn-dark" data-act="save-name" hidden>Guardar <span class="hint">Enter</span></button></div>' +
      '<div class="name-note" style="margin-top:8px"></div></div></div>');
    // Animaciones (R2)
    rows.push(prefRow("motion", "sparkles", "Animaciones",
      systemReduce ? "Este dispositivo ya pide no animar: todo aparece en el acto, elijas lo que elijas. Lo que elijas vale el día que deje de pedirlo." : P.motion ? "Las pantallas, las hojas y los avisos entran y salen con un movimiento corto." : "Todo aparece y desaparece en el acto. La marca de espera y la barra de avance se siguen moviendo.",
      '<button class="switch' + (P.motion ? " is-on" : "") + '" role="switch" aria-checked="' + P.motion + '" aria-label="Animaciones" data-act="motion" data-key="A"></button>', "", "", systemReduce ? "Este dispositivo pide no animar" : ""));
    }
    // Formato de la hora (R3)
    if (full) rows.push(prefRow("hour", "clock", "Formato de la hora", "Cambia cómo se escribe la hora en toda la aplicación. La hora es la del negocio; lo que se imprime no cambia.", "",
      '<div class="segmented" role="radiogroup" aria-label="Formato de la hora" data-act="hour-toggle" data-key="H"><button role="radio" class="' + (P.hour === "24" ? "is-selected" : "") + '" aria-checked="' + (P.hour === "24") + '" data-act="hour" data-v="24">24 horas <span class="ex">14:30</span></button><button role="radio" class="' + (P.hour === "12" ? "is-selected" : "") + '" aria-checked="' + (P.hour === "12") + '" data-act="hour" data-v="12">a. m./p. m. <span class="ex">2:30 p. m.</span></button></div>'));
    // Instalar (R4)
    if (install === "can") rows.push(prefRow("install", "app-window", "Instalar en este dispositivo", "La abrís desde su ícono, como cualquier otra aplicación. Se desinstala desde el sistema.",
      '<button class="btn sm" data-act="install" data-key="I"><i class="icon-s" data-icon="download"></i>Instalar</button>'));
    if (install === "installed") rows.push(prefRow("install", "app-window", "Instalar en este dispositivo", "Ya está instalada: abrila desde su ícono. Se desinstala desde el sistema.", '<span class="pill success">' + FB.icon("circle-check", "icon-s") + "Instalada</span>"));
    // Trabajar sin conexión (R5; 15 · R5, R6, R10.6): sin el permiso, no aparece
    if (FB.can("workOffline")) rows.push(offlineRow(off));
    // Zócalo 13 · R5.1: con «Atajos de teclado», haya o no «Configuración completa»; solo en la computadora
    if (FB.ext.installed("shortcuts")) rows.push(prefRow("keys", "keyboard", "Atajos de teclado", "La tecla de cada acción: la cambiás a tu gusto y vale en todas tus computadoras. Ahí está también el mapa de atajos, para imprimir.",
      '<a class="btn sm" href="../keyboard-shortcuts/index.html" data-go="keyboard-shortcuts">' + FB.icon("keyboard", "icon-s") + "Ver y cambiar</a>"));
    $(".prefs").innerHTML = rows.join("");
    FB.decorate($(".prefs"));
    if (!full) return;
    paintNameCount();
    summary(changed);
    var inp = $("#ds-name");
    inp.addEventListener("input", function () { paintNameCount(); $('[data-act="save-name"]').hidden = inp.value.trim() === deviceName; $(".name-note").innerHTML = ""; });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); saveName(); } if (e.key === "Escape" && inp.value !== deviceName) { e.stopPropagation(); inp.value = deviceName; paintNameCount(); $('[data-act="save-name"]').hidden = true; } });
  }
  /* Colores: una muestra que se toca por paleta; cambia en el acto y queda en este dispositivo
     (localStorage «v15-palette», el mismo que usa el kit) */
  function paletteRow() {
    var cur = pal(), list = window.FBPalette ? window.FBPalette.list : [["lavender", "Lavanda"]];
    var sw = list.map(function (p) {
      var on = p[0] === cur;
      return '<button role="radio" class="pal-sw' + (on ? " is-selected" : "") + '" aria-checked="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-act="palette" data-v="' + p[0] + '">' +
        '<span class="pal-mini" aria-hidden="true" data-audit-skip><span class="pal-card"><i class="l1"></i><i class="l2"></i><span class="pal-row"><i class="pal-sel"></i><i class="pal-act"></i></span></span><span class="pal-check">' + FB.icon("check", "icon-s") + "</span></span>" +
        '<span class="pal-nm">' + p[1] + "</span></button>";
    }).join("");
    return prefRow("palette", "palette", "Colores", "Vale para esta computadora, para todos los que la usan. Lo impreso no cambia: tickets, presupuestos y etiquetas salen igual.", "",
      '<div class="palette-pick" role="radiogroup" aria-label="Colores" data-act="palette-next" data-key="C">' + sw + "</div>", null, "Para todos en esta computadora"); // 04 · R11.3: el renglón lo dice en una línea
  }
  function paintPalette() {
    var cur = pal();
    $$(".pal-sw").forEach(function (b) { var on = b.dataset.v === cur; b.classList.toggle("is-selected", on); b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; });
    summary("palette");
  }
  function paintNameCount() { var n = $("#ds-name").value.length; var c = $("[data-ncount]"); c.textContent = n + "/30"; c.style.color = n >= 28 ? "var(--urgent-text)" : ""; }
  function saveName() {
    var v = $("#ds-name").value.trim(), note = $(".name-note");
    if (v.length > 30) return; // el campo no deja pasar de 30 (E53)
    var dup = otherNamed.filter(function (x) { return x.toLowerCase() === v.toLowerCase(); })[0];
    var btn = $('[data-act="save-name"]');
    FB.busy(btn, 500, "", function () {
      deviceName = v; btn.hidden = true;
      note.innerHTML = dup ? '<div class="notice urgent inline fade-in">' + FB.icon("triangle-alert", "icon-s") + "Otro dispositivo de la ferretería ya se llama «" + FB.esc(dup) + "». Lo guardamos igual.</div>" : "";
      FB.toast(v ? "Esta computadora ahora se llama «" + FB.esc(v) + "»" : "Volvió a llamarse «Chrome en Windows»", { ok: true });
      if (!v) $("#ds-name").value = "";
    });
  }

  function offlineRow(off) {
    var st = P.offline, on = st === "on" || st === "old" || st === "downloading";
    var pending = off ? (FB.state.conn === "red" ? 3 : 2) : 0;
    var line = "Si se corta internet, seguís trabajando con la sesión que ya estaba abierta. En la computadora no pide huella; para entrar sin conexión hace falta el celular.";
    var more = "";
    if (st === "downloading") more = '<div class="dl"><div style="display:flex;justify-content:space-between" class="t-detail"><b style="color:var(--ink)">Bajando la copia…</b><span class="num" data-dl-text>0 de 38 MB</span></div><div class="meter"><b data-dl-bar></b></div><div class="quiet">Todavía no se puede trabajar sin conexión.' + (off ? " Sigue sola cuando vuelva internet." : "") + "</div></div>";
    if (st === "on" || st === "old") {
      more = '<div class="offline-facts">' +
        '<div class="f' + (st === "old" ? " warn" : "") + '"><div class="l">' + FB.icon("database", "icon-s") + "La copia</div><div class=\"v\">" + (st === "old" ? "De hace 4 días · 04/12 " + hhmm("09:15") : "De hoy " + hhmm("09:15")) + "</div></div>" +
        '<div class="f"><div class="l">' + FB.icon("hard-drive", "icon-s") + 'Ocupa</div><div class="v">41 MB en esta computadora</div></div>' +
        '<div class="f' + (pending ? " warn" : "") + '"><div class="l">' + FB.icon("cloud-upload", "icon-s") + 'Sin mandar</div><div class="v">' + (pending ? pending + " cosas: salen solas al volver internet" : "Nada: todo llegó") + "</div></div>" +
        '<div class="f"><div class="l">' + FB.icon("timer", "icon-s") + "Sin conexión, hasta</div><div class=\"v\">" + (off ? "Hoy " + hhmm("21:40") + " · quedan 10 h" : "Mañana " + hhmm(NOW) + ", si se corta ahora") + "</div></div></div>" +
        (st === "old" ? '<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<div class="grow">La copia tiene más de 3 días <button class="help-q" data-help="Los precios pueden haber cambiado. Se pone al día sola por Wi-Fi; si no hay, podés bajarla ahora con datos." data-help-title="La copia vieja" aria-label="Por qué">?</button><div class="actions"><button class="btn sm" data-act="refresh-copy" data-key="P"' + (off ? " disabled" : "") + ">" + FB.icon("refresh-cw", "icon-s") + "Ponerla al día con datos · baja 6,2 MB</button></div></div></div>" : "");
    }
    if (st === "nospace") more = '<div class="notice error">' + FB.icon("hard-drive", "icon") + '<div class="grow">No entra: faltan 120 MB libres <button class="help-q" data-help="La copia no entra en esta computadora. Liberá lugar y probá de nuevo." data-help-title="No se pudo prender" aria-label="Qué hago">?</button></div></div>';
    if (off && !on) more += '<div class="notice">' + FB.icon("wifi-off", "icon") + '<span class="grow">Para prenderla hace falta conexión.</span></div>';
    return prefRow("offline", "wifi-off", "Trabajar sin conexión", line,
      '<button class="switch' + (on ? " is-on" : "") + '" role="switch" aria-checked="' + on + '" aria-label="Trabajar sin conexión" data-act="offline" data-key="T"' + (off && !on ? " disabled" : "") + "></button>", more);
  }
  function download(after) {
    P.offline = "downloading"; renderPrefs("offline");
    var mb = 0, total = 38;
    var t = setInterval(function () {
      mb = Math.min(total, mb + 3.4 + Math.random() * 2.5);
      var bar = $("[data-dl-bar]"), tx = $("[data-dl-text]");
      if (!bar) { clearInterval(t); return; }
      bar.style.transform = "scaleX(" + (mb / total) + ")"; tx.textContent = (Math.round(mb * 10) / 10).toString().replace(".", ",") + " de " + total + " MB";
      if (FB.offline()) return; // se cortó: queda «Bajando la copia» (E34)
      if (mb >= total) { clearInterval(t); setTimeout(function () { P.offline = "on"; store(); renderPrefs("offline"); FB.toast(after || "Listo: ya podés trabajar sin conexión en esta computadora", { ok: true }); }, 350); }
    }, 300);
  }

  /* ---------------- Lo tuyo (R6 a R8, R10) ---------------- */
  function aiOn() { return FB.ext.installed("connect-ai") && FB.can("connectAi"); }
  function renderMine() {
    var off = FB.offline(), box = $(".mine-body");
    paintMineHead();
    if (mineView === "ai" && aiOn()) { renderMyAi(box, off); return; }
    $("[data-mine-sub]").textContent = sessionsCount() ? sessionsCount() + " sesiones abiertas · " + DEVICES.filter(function (d) { return d.print; }).length + " celulares con huella" : "Sin sesiones abiertas en otros dispositivos";
    var closeAll = $('[data-act="close-all"]'); closeAll.hidden = sessionsCount() < 2;
    closeAll.classList.toggle("is-offline-dim", off || !mineLoaded);
    var html = "";
    if (off || !mineLoaded) html += '<div class="mine-offline fade-in">' + FB.icon("wifi-off", "icon") + '<span class="grow">Sin conexión · es de las ' + hhmm(NOW) + ' <button class="help-q" data-help="Esto vive en el servidor: lo que ves no se puede cambiar hasta que vuelva la conexión." data-help-title="Sin conexión" aria-label="Por qué">?</button></span>' +
      '<button class="btn sm" data-act="retry" data-key="R">' + FB.icon("refresh-cw", "icon-s") + "Reintentar</button></div>";
    html += '<div class="' + (off || !mineLoaded ? "is-offline-dim" : "") + '">';
    html += DEVICES.length ? DEVICES.map(block).join("") : '<div class="empty" style="padding:32px 12px"><div class="badge">' + FB.icon("smartphone", "icon-xl") + '</div><div class="t-section">Solo esta computadora</div></div>';
    html += "</div>";
    box.innerHTML = html;
    FB.decorate(box);
    $$("[data-act=lost]", box).forEach(function (b) {
      var blk = b.closest(".dev-block");
      ["mouseenter", "focus"].forEach(function (ev) { b.addEventListener(ev, function () { blk.classList.add("will-cut"); }); });
      ["mouseleave", "blur"].forEach(function (ev) { b.addEventListener(ev, function () { blk.classList.remove("will-cut"); }); });
    });
  }
  /* La cabecera de «Lo tuyo»: con «Conectar una IA», el interruptor Dispositivos · IA conectadas */
  function paintMineHead() {
    var seg = $(".mine-seg");
    if (!aiOn()) { if (seg) seg.parentNode.removeChild(seg); mineView = "devices"; return; }
    if (!seg) {
      seg = FB.h('<div class="segmented mine-seg" role="tablist" aria-label="Lo tuyo"><button role="tab" data-act="mine-view" data-v="devices">Dispositivos</button><button role="tab" data-act="mine-view" data-v="ai">IA conectadas <span class="n"></span></button></div>');
      $(".mine .card-head").insertBefore(seg, $('.mine [data-act="close-all"]'));
    }
    $$("button", seg).forEach(function (b) { var on = b.dataset.v === mineView; b.classList.toggle("is-selected", on); b.setAttribute("aria-selected", on); });
    $(".n", seg).textContent = MY_AI.length || "";
    $(".mine .t-section").firstChild.textContent = "Lo tuyo ";
    if (mineView === "ai") { $("[data-mine-sub]").textContent = MY_AI.length ? MY_AI.length + (MY_AI.length === 1 ? " IA conectada" : " IA conectadas") : "Ninguna IA conectada"; $('[data-act="close-all"]').hidden = true; }
  }
  /* Mis IA conectadas (19 · R3.5): cada conexión, «Cortar» y la dirección para conectar una nueva */
  function renderMyAi(box, off) {
    var rows = MY_AI.map(function (a) {
      return '<div class="dev-block ai-conn" data-ai="' + a.id + '"><div class="db-head"><span class="tile">' + FB.icon("bot", "icon") + '</span><div style="min-width:0"><div class="nm">' + FB.esc(a.name) + (a.read ? ' <span class="pill pine sm">Solo leer</span>' : "") + '</div><div class="dt">Desde el ' + a.since + " · último uso " + when(a.used) + " · vence el " + a.until + "</div></div>" +
        '<button class="btn sm btn-soft" data-act="ai-cut" data-row>' + FB.icon("unplug", "icon-s") + "Cortar</button></div></div>";
    }).join("");
    box.innerHTML = (off ? '<div class="mine-offline fade-in">' + FB.icon("wifi-off", "icon") + '<span class="grow">Sin conexión</span></div>' : "") +
      '<div class="' + (off ? "is-offline-dim" : "") + '">' + (rows || '<div class="empty" style="padding:28px 12px"><div class="badge">' + FB.icon("bot", "icon-xl") + '</div><div class="t-section">Ninguna IA conectada</div></div>') +
      '<div class="ai-new"><div class="group-head">Conectar una IA nueva <button class="help-q" data-help="Dale esta dirección a tu IA como servidor MCP. Ella te lleva a una página de Ferrebress donde entrás con Google y la autorizás. La IA es tuya: su costo y lo que lea, también." data-help-title="Conectar una IA" aria-label="Cómo se conecta">?</button></div>' +
      '<div class="ai-url"><span class="num">' + AI_URL + '</span><button class="btn sm" data-act="ai-copy">' + FB.icon("copy", "icon-s") + "Copiar</button></div>" +
      '<a href="../ai-authorize/index.html" class="link quiet">Ver la página de autorizar ›</a></div></div>';
    FB.decorate(box);
  }
  function cutAi(id) {
    var a = MY_AI.filter(function (x) { return x.id === id; })[0]; if (!a) return;
    var d = FB.dialog({ size: "sm", icon: "unplug", tone: "error", title: "¿Cortar «" + FB.esc(a.name) + "»?", subtitle: "Su próximo pedido se rechaza",
      body: '<p class="t-body" style="margin:0">No se deshace: para volver, se autoriza de nuevo.</p>',
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger strong" data-a="ok" data-key="C">Cortar</button>' });
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () { d.close(); MY_AI = MY_AI.filter(function (x) { return x !== a; }); renderMine(); FB.toast("Cortaste «" + FB.esc(a.name) + "»", { ok: true }); });
  }
  function cutTag() { return '<span class="pill error sm cut-tag">' + FB.icon("scissors", "icon-s") + "Se corta</span>"; }
  function block(d) {
    if (d.receipt) return '<div class="dev-block" data-dev="' + d.id + '">' + d.receipt + "</div>";
    var items = "";
    if (d.session) items += '<div class="db-item" data-row data-cut data-kind="session"><span class="tile sm muted">' + FB.icon("log-in", "icon-s") + '</span><div style="min-width:0"><div class="nm">Sesión abierta</div><div class="dt">Entró con ' + d.session.how + " " + when(d.session.since) + " · último uso " + when(d.session.used) + "</div></div>" +
      '<button class="btn sm btn-soft" data-act="close" tabindex="-1">Cerrar</button>' + cutTag() + "</div>";
    if (d.print) items += '<div class="db-item" data-row data-cut data-kind="print"><span class="tile sm muted">' + FB.icon("fingerprint", "icon-s") + '</span><div style="min-width:0"><div class="nm">Huella</div><div class="dt">Vinculada el ' + d.print.linked + " · último uso " + when(d.print.used) + "</div></div>" +
      '<button class="btn sm btn-soft" data-act="remove" tabindex="-1">Quitar</button>' + cutTag() + "</div>";
    if (d.qr.length) items += '<div class="db-sub">Entraron con su código</div>' + d.qr.map(function (c) {
      return '<div class="db-item sub" data-row data-cut data-kind="qr" data-qr="' + c.id + '"><span class="tile sm muted">' + FB.icon("monitor", "icon-s") + '</span><div style="min-width:0"><div class="nm">' + FB.esc(c.name) + (c.browser ? ' <small class="t-detail">· ' + c.browser + "</small>" : "") + '</div><div class="dt">Entró ' + when(c.since) + " · último uso " + when(c.used) + "</div></div>" +
        '<button class="btn sm btn-soft" data-act="close-qr" tabindex="-1">Cerrar</button>' + cutTag() + "</div>";
    }).join("");
    var lostBtn = d.kind === "phone" && (d.session || d.print) ? '<button class="btn sm btn-danger" data-act="lost" data-row>' + FB.icon("scissors", "icon-s") + "Se me perdió</button>" : "";
    return '<div class="dev-block" data-dev="' + d.id + '"><div class="db-head"><span class="tile">' + FB.icon(d.kind === "phone" ? "smartphone" : "laptop", "icon") + '</span><div style="min-width:0"><div class="nm">' + FB.esc(d.name) + (d.browser ? " <small>· " + d.browser + "</small>" : "") + '</div><div class="dt">' + (d.kind === "phone" ? (d.print ? "Celular con huella" : "Celular") : "Computadora") + "</div></div>" + lostBtn + "</div>" + items + "</div>";
  }
  function dev(el) { var id = el.closest(".dev-block").dataset.dev; return DEVICES.filter(function (d) { return d.id === id; })[0]; }
  function gone(d) { DEVICES = DEVICES.filter(function (x) { return x !== d; }); }
  function act(a, el) {
    var d = dev(el);
    if (a === "close") { d.session = null; if (!d.print && !d.qr.length) gone(d); renderMine(); FB.toast("Cerraste la sesión de " + FB.esc(d.name) + ": vuelve a la entrada con su próximo pedido", { ok: true }); }
    if (a === "close-qr") { var c = d.qr.filter(function (x) { return x.id === el.closest(".db-item").dataset.qr; })[0]; d.qr = d.qr.filter(function (x) { return x !== c; }); renderMine(); FB.toast("Cerraste la sesión de " + FB.esc(c.name), { ok: true }); }
    if (a === "remove") {
      var n = (d.session ? 1 : 0) + d.qr.length;
      d.print = null; d.session = null; d.qr = []; gone(d); renderMine();
      FB.toast("Quitaste la huella de " + FB.esc(d.name) + (n ? ": también se cerr" + (n > 1 ? "aron " + n + " sesiones" : "ó su sesión") : ""), { ok: true });
    }
    if (a === "lost") {
      var lines = [];
      if (d.session) lines.push("Se cerró su sesión: vuelve a la entrada.");
      d.qr.forEach(function (c) { lines.push("Se cerró la sesión de " + FB.esc(c.name) + ", que entró con su código."); });
      if (d.print) lines.push("Se le quitó la huella y, con ella, «Trabajar sin conexión».");
      if (!full) d.receipt = '<div class="notice success inline fade-in">' + FB.icon("circle-check", "icon-s") + "Cortaste " + FB.esc(d.name) + ": " + lines.length + (lines.length === 1 ? " cosa" : " cosas") + "</div>";   // 04 · R12.1: una línea, sin el recibo
      else d.receipt = '<div class="receipt fade-in"><div class="t-section" style="font-size:16px">' + FB.icon("circle-check", "icon") + "Cortaste " + FB.esc(d.name) + '</div><ul class="cut-list">' + lines.map(function (l) { return "<li>" + FB.icon("check", "icon-s") + "<span>" + l + "</span></li>"; }).join("") + '</ul><div class="t-detail">Queda en Quién hizo qué. Si aparece, lo vinculás de nuevo desde ese celular.</div></div>';
      d.session = null; d.print = null; d.qr = [];
      renderMine();
    }
  }

  /* ---------------- Conectar ---------------- */
  function applyMotion() { document.body.classList.toggle("motion-off", !P.motion && !systemReduce); }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    if (window.PEOPLE_DATA) window.PEOPLE_DATA.quietDialogs();
    full = FB.ext.installed("settings-full");
    load(); buildDevices();
    if (!full) {   // 04 · R12.2: lo elegido queda guardado y no vale; los nombres, los que arma el sistema
      P.motion = true; P.hour = "24";
      $(".as-you-have").style.display = "none"; $(".ds").style.gridTemplateRows = "minmax(0, 1fr)";
      DEVICES.forEach(function (d) { d.name = d.browser; d.browser = ""; d.qr.forEach(function (c) { c.name = c.browser; c.browser = ""; }); });
    }
    applyMotion();
    renderPrefs(); renderMine();
    if (P.offline === "downloading") download();
    var mineList = FB.list($(".mine-body"), { rows: ".db-item, [data-act=lost]", onEnter: function (el) { if (el.matches("[data-act=lost]")) el.click(); else { var b = FB.$(".btn", el); if (b) b.click(); } } });
    FB.onMark = (function (prev) { return function (el, ctx) { if (prev) prev(el, ctx); $$(".dev-block.will-cut").forEach(function (b) { b.classList.remove("will-cut"); }); if (el && el.matches && el.matches("[data-act=lost]")) el.closest(".dev-block").classList.add("will-cut"); }; })(FB.onMark);

    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]"); if (!b || b.closest(".dialog,.popover")) return;
      var a = b.dataset.act;
      if (a === "palette") { window.FBPalette.set(b.dataset.v); b.focus(); }
      else if (a === "palette-next") { var L = window.FBPalette.list, i = L.map(function (x) { return x[0]; }).indexOf(pal()); window.FBPalette.set(L[(i + 1) % L.length][0]); }
      else if (a === "motion") { P.motion = !P.motion; store(); applyMotion(); renderPrefs("motion"); $('[data-act="motion"]').focus(); }
      else if (a === "hour-toggle") { P.hour = P.hour === "24" ? "12" : "24"; store(); renderPrefs("hour"); renderMine(); }
      else if (a === "hour") { P.hour = b.dataset.v; store(); renderPrefs("hour"); renderMine(); $('[data-act="hour"][data-v="' + P.hour + '"]').focus(); }
      else if (a === "reset") { P.motion = true; P.hour = "24"; store(); applyMotion(); if (window.FBPalette) window.FBPalette.set("lavender"); if (modeChosen()) window.FBTheme.set("device"); renderPrefs(); renderMine(); FB.toast("Volvió a como viene: con movimiento, 24 horas y Lavanda", { ok: true }); }
      else if (a === "install") {
        var dd = FB.dialog({ size: "sm", icon: "app-window", title: "¿Instalar Ferrebress?", subtitle: "Esta ventana la muestra el navegador",
          body: '<div style="display:flex;gap:12px;align-items:center"><img src="../../common/brand/isotype.svg" alt="" style="width:40px;height:40px"><div><b>Ferrebress</b><div class="t-detail">' + (FB.state.env === "test" ? "Ferrebress pruebas · " : "") + "ferrebress.com.ar</div></div></div>",
          foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-dark" data-a="ok">Instalar</button>' });
        FB.$('[data-a="ok"]', dd.el).addEventListener("click", function () { dd.close(); install = "none"; renderPrefs("install"); FB.toast("Instalada: abrila desde su ícono" + (FB.state.env === "test" ? ", «Ferrebress pruebas»" : ""), { ok: true }); });
      }
      else if (a === "offline") {
        var on = P.offline === "on" || P.offline === "old" || P.offline === "downloading";
        if (on) { P.offline = "off"; store(); renderPrefs("offline"); var pend = FB.offline() ? 2 : 0; FB.toast("Apagaste «Trabajar sin conexión»: se borró la copia de esta computadora" + (pend ? ". Las " + pend + " cosas sin mandar quedan guardadas y salen solas" : ""), { ok: true, ms: 5000 }); }
        else if (!FB.offline()) download();
        $('[data-act="offline"]').focus();
      }
      else if (a === "refresh-copy") download("La copia quedó al día");
      else if (a === "save-name") saveName();
      else if (a === "mine-view") { mineView = b.dataset.v; renderMine(); }
      else if (a === "ai-cut") { if (!FB.offline()) cutAi(b.closest("[data-ai]").dataset.ai); }
      else if (a === "ai-copy") FB.toast("Copiaste la dirección: pegala en tu IA", { ok: true });
      else if (a === "close-all") {
        var n = sessionsCount();
        var d = FB.dialog({ size: "sm", icon: "log-out", tone: "urgent", title: "¿Cerrar tus " + n + " sesiones?", subtitle: "En tus otros dispositivos",
          body: '<p class="t-body" style="margin:0">Cada uno vuelve a la entrada con su próximo pedido. Esta computadora sigue abierta, y tus huellas no se tocan.</p>',
          foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger strong" data-a="ok" data-key="C">Cerrar las ' + n + "</button>" });
        FB.$('[data-a="ok"]', d.el).addEventListener("click", function () { d.close(); DEVICES.forEach(function (x) { x.session = null; x.qr = []; }); DEVICES = DEVICES.filter(function (x) { return x.print || x.receipt; }); renderMine(); FB.toast("Cerraste tus " + n + " sesiones en otros dispositivos", { ok: true }); });
      }
      else if (a === "retry") { var btn = b; FB.busy(btn, 1200, "Buscando internet…", function () { if (FB.offline()) FB.toast("Todavía no hay conexión", { icon: "wifi-off" }); else { mineLoaded = true; renderMine(); } }); }
      else if (["close", "close-qr", "remove", "lost"].indexOf(a) >= 0) { if (FB.offline()) return; act(a, b); }
    });

    // La paleta cambia acá o desde el panel «Estados»: se marca la elegida sin rehacer la lista
    document.addEventListener("palettechange", paintPalette);
    // El sol y la luna: «Volver a como viene» aparece si el modo quedó elegido (R1.11)
    document.addEventListener("themechange", function () { summary(); });
    // Las flechas mueven la elección dentro de «Colores», como en cualquier grupo de opciones
    document.addEventListener("keydown", function (e) {
      var b = e.target.closest && e.target.closest(".pal-sw"); if (!b) return;
      var d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0; if (!d) return;
      e.preventDefault(); e.stopPropagation();
      var all = $$(".pal-sw"), n = all[(all.indexOf(b) + d + all.length) % all.length];
      window.FBPalette.set(n.dataset.v); n.focus();
    }, true);
    // Al cambiar la conexión: lo tuyo queda gris y no vuelve solo, hasta «Reintentar» (R10.1)
    FB.on(function () { if (FB.offline()) mineLoaded = false; renderPrefs(); renderMine(); });
    if (FB.offline()) { mineLoaded = false; renderMine(); }

    FB.addState({ id: "offopt", label: "Trabajar sin conexión", value: P.offline, options: [["off", "Apagada"], ["downloading", "Recién prendida: bajando la copia"], ["on", "Prendida, con la copia de hoy"], ["old", "Prendida, con la copia vieja"], ["nospace", "No entra la copia"]],
      onChange: function (v) { P.offline = v; store(); renderPrefs("offline"); if (v === "downloading") { P.offline = "off"; download(); } } });
    FB.addState({ id: "install", label: "Instalar", value: install, options: [["can", "Se puede instalar"], ["installed", "Instalada, abierta en el navegador"], ["none", "Abierta desde su ícono (o el navegador no sabe)"]],
      onChange: function (v) { install = v; renderPrefs("install"); } });
    if (aiOn()) FB.addState({ id: "myai", label: "Mis IA conectadas", value: q0.get("myai") || "two", options: [["two", "Dos conexiones"], ["none", "Ninguna"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("myai", v); u.searchParams.set("mine", "ai"); location.href = u.toString(); } });
    FB.addState({ id: "system", label: "El sistema", value: systemReduce ? "reduce" : "normal", options: [["normal", "No pide nada"], ["reduce", "Pide reducir movimiento"]],
      onChange: function (v) { systemReduce = v === "reduce"; applyMotion(); renderPrefs("motion"); } });
  });
})();
