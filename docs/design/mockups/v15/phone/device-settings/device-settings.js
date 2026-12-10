/* Configuración en el celular (04): las preferencias de este celular (pantalla 1), «Trabajar sin
   conexión» con la huella (R5; 15 · pantalla 3), el aviso para instalar (pantalla 2) y lo tuyo por
   dispositivo (pantalla 3). Lo de este celular se guarda en el navegador, por persona (las mismas
   llaves que lee el marco: fb-v15-prefs-<persona>); lo tuyo vive en el servidor.
   Estados: ?offopt=off|downloading|on|old|nospace|noprint|otherprint, ?install=can|iphone|installed|none,
   ?system=reduce, ?prompt=install, ?data=mobile. */
(function () {
  "use strict";
  var FB, $, $$;
  var q0 = new URLSearchParams(location.search);
  var NOW = "11:32";
  var DEFAULTS = { motion: true, hour: "24", offline: "on" };
  var P = {};
  var systemReduce = q0.get("system") === "reduce" || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var install = q0.get("install") || "can";             // can | iphone | installed | none
  var offopt = q0.get("offopt") || null;                 // off | downloading | on | old | nospace
  var print = q0.get("offopt") === "noprint" ? "none" : q0.get("offopt") === "otherprint" ? "other" : "mine";   // la huella de este celular
  var mobileData = q0.get("data") === "mobile";
  var deviceName = "", otherNamed = ["Compu del mostrador", "Compu de la caja", "Compu del depósito", "Notebook de casa", "Celu de Marcos"];
  var mineLoaded = true;
  var full = true;                                       // 04 · R12: con «Configuración completa» (se fija en fb:ready)
  /* Mis IA conectadas (19 · R3.5), los mismos datos que la computadora */
  var AI_URL = "https://ferreteria.ejemplo.com.ar/mcp";
  var MY_AI = q0.get("myai") === "none" ? [] : [
    { id: "a1", name: "Claude", since: "02/12", read: true, used: ["hoy", "10:14"], until: "01/01/2027" },
    { id: "a2", name: "Asistente del escritorio", since: "20/11", read: false, used: "05/12", until: "20/12" }];

  function key() { return "fb-v15-prefs-" + (FB ? FB.state.persona : "admin"); }
  function load() { var s = null; try { s = JSON.parse(localStorage.getItem(key()) || "null"); } catch (e) { s = null; } P = Object.assign({}, DEFAULTS, s || {}); if (offopt && ["noprint", "otherprint"].indexOf(offopt) < 0) P.offline = offopt; if (print !== "mine") P.offline = "off"; }
  function store() { try { localStorage.setItem(key(), JSON.stringify({ motion: P.motion, hour: P.hour, offline: P.offline })); } catch (e) { /* vale igual mientras esté abierta (R1.5) */ } }
  function hhmm(t) {
    if (P.hour === "24") return t.replace(/^0/, "");
    var h = +t.slice(0, 2), m = t.slice(3); var suf = h < 12 ? "a. m." : "p. m."; h = h % 12 || 12;
    return h + ":" + m + " " + suf;
  }
  function when(w) { return Array.isArray(w) ? w[0] + " " + hhmm(w[1]) : w; }
  function first() { return FB.person().name.split(" ")[0]; }

  /* ---------------- Lo tuyo (R6 a R8): este celular y los otros ---------------- */
  var DEVICES, THIS;
  function buildDevices() {
    deviceName = "Celu de " + first();
    THIS = { print: print === "mine" ? { linked: "03/03/2026", used: ["hoy", "08:05"] } : null,
      qr: [{ id: "q1", name: "Compu del depósito", browser: "Chrome en Windows", since: ["hoy", "09:12"], used: "hace 20 min" }] };
    DEVICES = [
      { id: "c0", kind: "computer", name: "Compu del mostrador", browser: "Chrome en Windows", session: { how: "Google", since: ["hoy", "08:10"], used: "hace 1 min" }, qr: [] },
      { id: "c1", kind: "computer", name: "Notebook de casa", browser: "Edge en Windows", session: { how: "Google", since: ["ayer", "21:10"], used: ["ayer", "23:40"] }, qr: [] },
      { id: "p2", kind: "phone", name: "Samsung A14", browser: "Chrome en Android", print: { linked: "12/01/2026", used: "20/11" }, qr: [] }
    ];
  }
  function sessionsCount() { var n = THIS.qr.length; DEVICES.forEach(function (d) { if (d.session) n++; n += d.qr.length; }); return n; }

  /* ---------------- El marcado ---------------- */
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="stack-lg">' +
    '<div class="card as-you"><div class="top"><span class="tile">' + '<i class="icon" data-icon="settings"></i>' + '</span><div style="flex:1;min-width:0"><div class="t-label">Así la tenés</div><div class="what"></div></div></div><div class="who"></div>' +
    '<button class="btn btn-soft block" data-act="reset"><i class="icon-s" data-icon="rotate-ccw"></i>Volver a como viene</button></div>' +
    '<div><div class="section-title" style="margin-top:0">Este celular</div><div class="list prefs"></div></div>' +
    '<div><div class="mine-head"><div class="section-title" style="margin-top:0">En otros dispositivos <button class="help-q" data-help="La sesión de este celular se cierra con «Salir», en Más." data-help-title="Lo tuyo" aria-label="Qué es">?</button></div><button class="btn sm btn-soft" data-act="close-all" data-net><i class="icon-s" data-icon="log-out"></i>Cerrar todas</button></div><div class="mine-body"></div></div>' +
    '<div class="my-ai"></div>' +
    "</div>";
  document.body.insertBefore(main, document.body.firstChild);

  /* ---------------- Las preferencias (R1 a R5, R9) ---------------- */
  function pal() { return window.FBPalette ? window.FBPalette.get() : "lavender"; }
  function palName() { return window.FBPalette ? window.FBPalette.name() : "Lavanda"; }
  function modeChosen() { return !!(window.FBTheme && window.FBTheme.source && window.FBTheme.source() === "chosen"); }
  function asViene() { return P.motion && P.hour === "24" && pal() === "lavender" && !modeChosen(); }
  function offOn() { return P.offline === "on" || P.offline === "old" || P.offline === "downloading"; }
  function summary(changed) {
    var parts = [
      ["motion", systemReduce || !P.motion ? "En el acto" : "Con movimiento"],
      ["hour", hhmm("14:30")],
      ["palette", palName()],
      ["install", install === "none" ? "Instalada" : "En el navegador"],
      ["offline", FB.can("workOffline") ? (offOn() && P.offline !== "downloading" ? "Sin conexión" : P.offline === "downloading" ? "Bajando la copia" : "Solo con conexión") : ""]
    ].filter(function (p) { return p[1]; });
    $(".as-you .what").innerHTML = parts.map(function (p) { return '<span class="' + (p[0] === changed ? "changed" : "") + '">' + p[1] + "</span>"; }).join(" ");
    $('[data-act="reset"]').hidden = asViene();
    $(".as-you .who").textContent = "Solo para " + first() + " en este celular";
  }
  // 1.5: lo que explica va al «?»; un estado («!texto») queda a la vista
  function prefRow(id, icon, name, line, ctrl, more, status) {
    var st = line && line.charAt(0) === "!";
    var help = !st && line ? ' <button class="help-q" data-help="' + FB.esc(line) + '" data-help-title="' + FB.esc(name.replace(/<[^>]+>/g, "").trim()) + '" aria-label="Qué es">?</button>' : "";
    return '<div class="pref" data-pref="' + id + '"><span class="tile">' + FB.icon(icon, "icon") + '</span><div style="min-width:0"><div class="nm">' + name + help + "</div>" + (st ? '<div class="ln">' + line.slice(1) + "</div>" : status ? '<div class="ln">' + status + "</div>" : "") + "</div>" +
      '<div class="ctrl">' + (ctrl || "") + "</div>" + (more ? '<div class="more">' + more + "</div>" : "") + "</div>";
  }
  function renderPrefs(changed) {
    var off = FB.offline(), rows = [];
    // 04 · R12.2: sin «Configuración completa», sin colores, nombre, animaciones ni formato de la hora
    if (full) {
    // Los colores: la paleta de este celular (arriba de todo, porque es lo más visual)
    rows.push(paletteRow());
    // El nombre (R9): es del celular y vive en el servidor
    rows.push(prefRow("name", "pencil", "El nombre de este celular", "Lo ven todos. Vacío: «Chrome en Android».", "",
      '<div class="name-field' + (off ? " is-offline-dim" : "") + '"><div class="input-group"><input id="ds-name" class="input" maxlength="30" value="' + FB.esc(deviceName) + '" placeholder="Chrome en Android" autocomplete="off"><span class="affix end num" data-ncount></span></div><button class="btn btn-dark" data-act="save-name" data-net hidden>Guardar</button></div><div class="name-note"></div>'));
    // Animaciones (R2)
    rows.push(prefRow("motion", "sparkles", "Animaciones",
      systemReduce ? "!El celular pide no animar" : P.motion ? "Pantallas y hojas entran con un movimiento corto." : "Todo en el acto. La espera se sigue moviendo.",
      '<button class="switch' + (P.motion ? " is-on" : "") + '" role="switch" aria-checked="' + P.motion + '" aria-label="Animaciones" data-act="motion"></button>'));
    // Formato de la hora (R3)
    rows.push(prefRow("hour", "clock", "Formato de la hora", "Cómo se escribe la hora en toda la aplicación.", "",
      '<div class="segmented" role="radiogroup" aria-label="Formato de la hora"><button role="radio" class="' + (P.hour === "24" ? "is-selected" : "") + '" aria-checked="' + (P.hour === "24") + '" data-act="hour" data-v="24">24 horas <span class="ex">14:30</span></button><button role="radio" class="' + (P.hour === "12" ? "is-selected" : "") + '" aria-checked="' + (P.hour === "12") + '" data-act="hour" data-v="12">a. m./p. m. <span class="ex">2:30 p. m.</span></button></div>'));
    }
    // Instalar (R4)
    if (install === "can") rows.push(prefRow("install", "app-window", "Instalar en este dispositivo", "Abrila desde un ícono, como otra aplicación.", '<button class="btn sm" data-act="install">' + FB.icon("download", "icon-s") + "Instalar</button>"));
    if (install === "iphone") rows.push(prefRow("install", "app-window", "Instalar en este dispositivo", "!Tocá Compartir y después Agregar a inicio"));   // 04 · R4.3
    if (install === "installed") rows.push(prefRow("install", "app-window", "Instalar en este dispositivo", "!Ya está instalada: abrila desde su ícono", '<span class="pill success">' + FB.icon("circle-check", "icon-s") + "Instalada</span>"));
    // La huella de este celular (R6.1, R6.3)
    rows.push(printRow(off));
    // Trabajar sin conexión (R5; 15 · R5, R6, R10.6): sin el permiso, no aparece
    if (FB.can("workOffline")) rows.push(offlineRow(off));
    $(".prefs").innerHTML = rows.join("");
    FB.decorate($(".prefs"));
    if (!full) return;
    paintNameCount();
    summary(changed);
    var inp = $("#ds-name");
    inp.addEventListener("input", function () { paintNameCount(); $('[data-act="save-name"]').hidden = inp.value.trim() === deviceName; $(".name-note").innerHTML = ""; });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); inp.blur(); saveName(); } });
  }
  /* Colores: una muestra que se toca por paleta; cambia en el acto y queda en este celular
     (localStorage «v15-palette», el mismo que usa el kit) */
  function paletteRow() {
    var cur = pal(), list = window.FBPalette ? window.FBPalette.list : [["lavender", "Lavanda"]];
    var sw = list.map(function (p) {
      var on = p[0] === cur;
      return '<button role="radio" class="pal-sw' + (on ? " is-selected" : "") + '" aria-checked="' + on + '" data-act="palette" data-v="' + p[0] + '">' +
        '<span class="pal-mini" aria-hidden="true" data-audit-skip><span class="pal-card"><i class="l1"></i><i class="l2"></i><span class="pal-row"><i class="pal-sel"></i><i class="pal-act"></i></span></span><span class="pal-check">' + FB.icon("check", "icon-s") + "</span></span>" +
        '<span class="pal-nm">' + p[1] + "</span></button>";
    }).join("");
    return prefRow("palette", "palette", "Colores", "Vale para este celular, para todos los que lo usan. Lo impreso no cambia.", "",
      '<div class="palette-pick" role="radiogroup" aria-label="Colores">' + sw + "</div>", "Para todos en este celular"); // 04 · R11.3: el renglón lo dice en una línea
  }
  function paintPalette() {
    var cur = pal();
    $$(".pal-sw").forEach(function (b) { var on = b.dataset.v === cur; b.classList.toggle("is-selected", on); b.setAttribute("aria-checked", on); });
    summary("palette");
  }
  function paintNameCount() { var n = $("#ds-name").value.length; var c = $("[data-ncount]"); c.textContent = n + "/30"; c.style.color = n >= 28 ? "var(--urgent-text)" : ""; }
  function saveName() {
    var v = $("#ds-name").value.trim(), note = $(".name-note");
    var dup = otherNamed.filter(function (x) { return x.toLowerCase() === v.toLowerCase(); })[0];
    var btn = $('[data-act="save-name"]');
    FB.busy(btn, 500, "", function () {
      deviceName = v; btn.hidden = true;
      note.innerHTML = dup ? '<div class="notice urgent inline fade-in">' + FB.icon("triangle-alert", "icon-s") + "Otro dispositivo ya se llama «" + FB.esc(dup) + "». Quedó igual.</div>" : "";
      FB.decorate(note);
      FB.toast(v ? "Este celular se llama «" + FB.esc(v) + "»" : "Volvió a «Chrome en Android»", { ok: true });
      if (!v) $("#ds-name").value = "";
    });
  }
  function printRow(off) {
    if (print === "other") return prefRow("print", "fingerprint", "Mi huella", "!Tiene la huella de otra persona", '<span class="pill">' + FB.icon("lock", "icon-s") + "De otra</span>");
    if (!THIS.print) return prefRow("print", "fingerprint", "Mi huella", "Para entrar sin escribir y aprobar computadoras.", "",
      '<button class="btn btn-dark block" data-act="link-print" data-net>' + FB.icon("fingerprint", "icon") + "Vincular este celular con mi huella</button>");
    return prefRow("print", "fingerprint", 'Mi huella <span class="pill outline sm">Este</span>', "!Vinculada el " + THIS.print.linked + " · usada " + when(THIS.print.used),
      '<button class="btn sm btn-soft' + (off ? " is-offline-dim" : "") + '" data-act="remove-this" data-net>Quitar</button>', thisQr());
  }
  // 04 · R1.8: las computadoras que entraron con el código de este celular, en la tarjeta «Este celular», debajo de la huella
  function thisQr() {
    if (!THIS.qr.length) return "";
    return '<div class="dev-block this-qr" data-dev="this"><div class="db-sub">Entraron con su código</div>' + THIS.qr.map(qrRow).join("") + "</div>";
  }
  function offlineRow(off) {
    var st = P.offline, on = offOn();
    var pending = off ? (FB.state.conn === "red" ? 3 : 2) : 0;
    var line = "Si se corta internet, entrás con la huella y seguís.";
    var more = "", lock = false;
    if (print === "none") { lock = true; more = '<div class="muted-why">' + FB.icon("info", "icon-s") + "Para usarla, primero vinculá tu huella en este celular.</div>"; }
    if (print === "other") { lock = true; more = '<div class="muted-why">' + FB.icon("info", "icon-s") + "Este celular tiene la huella de otra persona: solo ella puede trabajar sin conexión acá.</div>"; }
    if (st === "downloading") more = '<div class="dl"><div class="row-flex t-detail"><b style="color:var(--ink)">Bajando la copia…</b><span class="num" data-dl-text>0 de 38 MB</span></div><div class="meter"><b data-dl-bar style="transform:scaleX(0)"></b></div><div class="t-detail">Falta terminar de bajarla.' + (off ? " Sigue sola al volver internet." : "") + "</div></div>";
    if (st === "on" || st === "old") {
      more = '<div class="off-facts">' +
        '<div class="f' + (st === "old" ? " warn" : "") + '"><div class="l">' + FB.icon("database", "icon-s") + "La copia</div><div class=\"v\">" + (st === "old" ? "04/12 " + hhmm("09:15") : "Hoy " + hhmm("09:15")) + "</div></div>" +
        '<div class="f"><div class="l">' + FB.icon("hard-drive", "icon-s") + 'Ocupa</div><div class="v">41 MB</div></div>' +
        '<div class="f' + (pending ? " warn" : "") + '"><div class="l">' + FB.icon("cloud-upload", "icon-s") + 'Sin mandar</div><div class="v">' + (pending ? pending + " cosas" : "Nada") + "</div></div>" +
        '<div class="f"><div class="l">' + FB.icon("timer", "icon-s") + "Hasta</div><div class=\"v\">" + (off ? "Hoy " + hhmm("21:40") + " · 10 h" : "Mañana " + hhmm(NOW)) + "</div></div></div>" +
        (st === "old" ? '<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<div class="grow">La copia tiene más de 3 días. Se pone al día sola con Wi-Fi.<div class="actions"><button class="btn sm" data-act="refresh-copy" data-net>' + FB.icon("refresh-cw", "icon-s") + "Ponerla al día con datos · 6,2 MB</button></div></div></div>" : "");
    }
    if (st === "nospace") more = '<div class="notice error">' + FB.icon("hard-drive", "icon") + '<div class="grow">No entra la copia: faltan 120 MB libres en el celular.</div></div>';
    if (off && !on && !lock) more += '<div class="muted-why">' + FB.icon("wifi-off", "icon-s") + "Para prenderla hace falta conexión.</div>";
    return prefRow("offline", "wifi-off", "Trabajar sin conexión", line,
      '<button class="switch' + (on ? " is-on" : "") + '" role="switch" aria-checked="' + on + '" aria-label="Trabajar sin conexión" data-act="offline"' + ((off && !on) || lock ? " disabled" : "") + "></button>", more);
  }
  function download(after) {
    P.offline = "downloading"; renderPrefs("offline");
    var mb = 0, total = 38;
    var t = setInterval(function () {
      mb = Math.min(total, mb + 3.4 + Math.random() * 2.5);
      var bar = $("[data-dl-bar]"), tx = $("[data-dl-text]");
      if (!bar) { clearInterval(t); return; }
      bar.style.transform = "scaleX(" + (mb / total) + ")"; tx.textContent = (Math.round(mb * 10) / 10).toString().replace(".", ",") + " de " + total + " MB";
      if (FB.offline()) return;
      if (mb >= total) { clearInterval(t); setTimeout(function () { P.offline = "on"; store(); renderPrefs("offline"); FB.toast(after || "Listo: ya podés trabajar sin conexión", { ok: true }); }, 350); }
    }, 300);
  }
  function turnOn() {
    // Solo se prende si el servidor confirma que la huella de este celular es tuya (R5.5); con datos, pregunta (R5.6)
    var b = $('[data-act="offline"]');
    b.classList.add("is-on"); b.disabled = true;
    var go = function () { download(); };
    var note = FB.toast("Confirmando tu huella con el servidor…", { icon: "fingerprint", ms: 1100 });
    setTimeout(function () {
      if (!mobileData) { go(); return; }
      var s = FB.sheet({ icon: "wifi", tone: "urgent", title: "Estás con datos", subtitle: "No hay Wi-Fi",
        body: '<p class="t-body" style="margin:0">La copia baja 38 MB de tus datos. Con Wi-Fi no gasta.</p>',
        foot: '<button class="btn btn-plain" data-a="no">Esperar al Wi-Fi</button><button class="btn btn-primary" data-a="ok">Bajar 38 MB</button>',
        onClose: function (why) { if (why !== "ok") { P.offline = "off"; renderPrefs("offline"); } } });
      FB.$('[data-a="ok"]', s.el).addEventListener("click", function () { s.close("ok"); go(); });
      FB.$('[data-a="no"]', s.el).addEventListener("click", function () { s.close("no"); });
    }, 1200);
    return note;
  }

  /* ---------------- Lo tuyo (R6 a R8, R10) ---------------- */
  function renderMine() {
    var off = FB.offline(), box = $(".mine-body");
    var closeAll = $('[data-act="close-all"]'); closeAll.hidden = sessionsCount() < 2;
    closeAll.classList.toggle("is-offline-dim", off || !mineLoaded);
    var html = "";
    if (off || !mineLoaded) html += '<div class="mine-off fade-in">' + FB.icon("wifi-off", "icon") + '<span class="grow">Sin conexión · de las ' + hhmm(NOW) + "</span>" +
      '<button class="btn sm" data-act="retry">' + FB.icon("refresh-cw", "icon-s") + "Reintentar</button></div>";
    html += '<div class="list' + (off || !mineLoaded ? " is-offline-dim" : "") + '">';
    html += DEVICES.length ? DEVICES.map(block).join("") : "";
    if (!DEVICES.length) html += '<div class="empty" style="padding:28px 12px"><div class="badge">' + FB.icon("smartphone", "icon-xl") + '</div><div class="t-section">Solo este celular</div></div>';
    html += "</div>";

    box.innerHTML = html;
    FB.decorate(box);
  }
  /* Mis IA conectadas (19 · R3.5): con la extensión «Conectar una IA» y el permiso */
  function aiOn() { return FB.ext.installed("connect-ai") && FB.can("connectAi"); }
  function renderMyAi() {
    var box = $(".my-ai"), off = FB.offline();
    if (!aiOn()) { box.innerHTML = ""; return; }
    box.innerHTML = '<div class="section-title" style="margin-top:0">Mis IA conectadas <button class="help-q" data-help="Dale la dirección de abajo a tu IA como servidor MCP. Ella te lleva a una página de Ferrebress donde entrás con Google y la autorizás. La IA es tuya: su costo y lo que lea, también." data-help-title="Conectar una IA" aria-label="Cómo se conecta">?</button></div>' +
      '<div class="list' + (off ? " is-offline-dim" : "") + '">' + (MY_AI.length ? MY_AI.map(function (a) {
        return '<div class="ai-row" data-ai="' + a.id + '"><span class="tile">' + FB.icon("bot", "icon") + '</span><div class="main"><div class="nm">' + FB.esc(a.name) + (a.read ? ' <span class="pill pine sm">Solo leer</span>' : "") + '</div><div class="t-detail">Desde el ' + a.since + " · usada " + when(a.used) + '</div><div class="t-detail">Vence el ' + a.until + '</div></div><button class="btn sm btn-soft" data-act="ai-cut" data-net>Cortar</button></div>';
      }).join("") : '<div class="empty" style="padding:24px 12px"><div class="t-section">Ninguna IA conectada</div></div>') + "</div>" +
      '<div class="ai-url"><span class="num">' + AI_URL + '</span><button class="btn sm" data-act="ai-copy">' + FB.icon("copy", "icon-s") + "Copiar</button></div>" +
      '<a href="../ai-authorize/index.html" class="link quiet ai-try">Ver la página de autorizar ›</a>';
    FB.decorate(box);
  }
  function cutAi(id) {
    var a = MY_AI.filter(function (x) { return x.id === id; })[0]; if (!a) return;
    var d = FB.sheet({ icon: "unplug", tone: "error", title: "¿Cortar «" + FB.esc(a.name) + "»?", subtitle: "Su próximo pedido se rechaza",
      body: '<p class="t-body" style="margin:0">No se deshace: para volver, se autoriza de nuevo.</p>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger" data-a="ok">Cortar</button>' });
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () { d.close("ok"); MY_AI = MY_AI.filter(function (x) { return x !== a; }); renderMyAi(); FB.toast("Cortaste «" + FB.esc(a.name) + "»", { ok: true }); });
  }
  function cutTag() { return '<span class="pill error sm cut-tag">' + FB.icon("scissors", "icon-s") + "Se corta</span>"; }
  function qrRow(c) {
    return '<div class="db-item" data-cut data-qr="' + c.id + '"><span class="tile sm muted">' + FB.icon("monitor", "icon-s") + '</span><div class="main"><div class="nm">' + FB.esc(c.name) + '</div><div class="dt">Entró ' + when(c.since) + " · " + c.used + "</div></div>" +
      '<button class="btn sm btn-soft" data-act="close-qr" data-net>Cerrar</button>' + cutTag() + "</div>";
  }
  function block(d) {
    if (d.receipt) return '<div class="dev-block" data-dev="' + d.id + '">' + d.receipt + "</div>";
    var items = "";
    if (d.session) items += '<div class="db-item" data-cut><span class="tile sm muted">' + FB.icon("log-in", "icon-s") + '</span><div class="main"><div class="nm">Sesión abierta</div><div class="dt">' + d.session.how + " · " + when(d.session.since) + " · usada " + when(d.session.used) + "</div></div>" +
      '<button class="btn sm btn-soft" data-act="close" data-net>Cerrar</button>' + cutTag() + "</div>";
    if (d.print) items += '<div class="db-item" data-cut><span class="tile sm muted">' + FB.icon("fingerprint", "icon-s") + '</span><div class="main"><div class="nm">Huella</div><div class="dt">Vinculada el ' + d.print.linked + " · usada " + when(d.print.used) + "</div></div>" +
      '<button class="btn sm btn-soft" data-act="remove" data-net>Quitar</button>' + cutTag() + "</div>";
    if (d.qr.length) items += '<div class="db-sub">Entraron con su código</div>' + d.qr.map(qrRow).join("");
    // 04 · R8.1, R1.8: en el celular, donde no se puede apuntar, el botón dice cuánto corta
    var cuts = (d.session ? 1 : 0) + (d.print ? 1 : 0) + d.qr.length;
    var lost = d.kind === "phone" && (d.session || d.print) ? '<div class="db-lost"><button class="btn btn-danger block" data-act="lost" data-net>' + FB.icon("scissors", "icon-s") + "Se me perdió · corta " + cuts + "</button></div>" : "";
    return '<div class="dev-block" data-dev="' + d.id + '"><div class="db-head"><span class="tile">' + FB.icon(d.kind === "phone" ? "smartphone" : "laptop", "icon") + '</span><div class="main"><div class="nm">' + FB.esc(d.name) + '</div><div class="t-detail">' + d.browser + "</div></div></div>" + items + lost + "</div>";
  }
  function devOf(el) { var id = el.closest(".dev-block").dataset.dev; return id === "this" ? THIS : DEVICES.filter(function (d) { return d.id === id; })[0]; }
  function gone(d) { DEVICES = DEVICES.filter(function (x) { return x !== d; }); }
  function act(a, el) {
    var d = devOf(el);
    if (a === "close") { d.session = null; if (!d.print && !d.qr.length) gone(d); renderMine(); FB.toast("Cerraste la sesión de " + FB.esc(d.name), { ok: true }); }
    if (a === "close-qr") { var c = d.qr.filter(function (x) { return x.id === el.closest(".db-item").dataset.qr; })[0]; d.qr = d.qr.filter(function (x) { return x !== c; }); renderMine(); if (d === THIS) renderPrefs(); FB.toast("Cerraste la sesión de " + FB.esc(c.name), { ok: true }); }
    if (a === "remove") {
      var n = (d.session ? 1 : 0) + d.qr.length;
      d.print = null; d.session = null; d.qr = []; gone(d); renderMine();
      FB.toast("Quitaste la huella de " + FB.esc(d.name) + (n ? " y " + n + " sesión" + (n > 1 ? "es" : "") : ""), { ok: true });
    }
    if (a === "lost") {
      var blk = el.closest(".dev-block"); blk.classList.add("will-cut");
      setTimeout(function () {
        var lines = [];
        if (d.session) lines.push("Se cerró su sesión.");
        d.qr.forEach(function (c) { lines.push("Se cerró " + FB.esc(c.name) + ", que entró con su código."); });
        if (d.print) lines.push("Se le quitó la huella y «Trabajar sin conexión».");
        if (!full) d.receipt = '<div class="notice success inline fade-in">' + FB.icon("circle-check", "icon-s") + "Cortaste " + FB.esc(d.name) + ": " + lines.length + (lines.length === 1 ? " cosa" : " cosas") + "</div>";   // 04 · R12.1: una línea, sin el recibo
        else d.receipt = '<div class="receipt fade-in"><div class="t-section" style="font-size:16px">' + FB.icon("circle-check", "icon") + "Cortaste " + FB.esc(d.name) + '</div><ul class="cut-list">' + lines.map(function (l) { return "<li>" + FB.icon("check", "icon-s") + "<span>" + l + "</span></li>"; }).join("") + '</ul><div class="t-detail" style="color:inherit">Queda en Quién hizo qué. Si aparece, lo vinculás de nuevo.</div></div>';
        d.session = null; d.print = null; d.qr = [];
        renderMine(); FB.vibrate([10, 40, 10]);
      }, 700);
    }
  }

  /* ---------------- El aviso para instalar (pantalla 2; R4.5 a R4.7): una sola vez, después de entrar ---------------- */
  function installPrompt() {
    if (FB.state.env === "test") { FB.toast("En el ambiente de prueba el aviso no aparece", { icon: "info" }); return; }
    var s = FB.sheet({ title: "Instalá Ferrebress para abrirla desde un ícono",
      body: '<div class="inst"><img src="../../common/brand/isotype.svg" alt=""><p class="t-body" style="margin:0">Se abre como cualquier otra aplicación, sin buscarla en el navegador.</p></div>',
      foot: '<button class="btn btn-plain" data-a="later">Ahora no</button><button class="btn btn-primary" data-a="ok">' + FB.icon("download", "icon-s") + "Instalar</button>",
      onClose: function (why) { if (why !== "installed") setTimeout(function () { FB.toast("Instalar sigue en Más → Configuración", { icon: "info" }); }, 300); } });
    FB.$('[data-a="later"]', s.el).addEventListener("click", function () { s.close("later"); });
    FB.$('[data-a="ok"]', s.el).addEventListener("click", function () { s.close("browser"); setTimeout(browserInstall, 280); });
  }
  function browserInstall(fromRow) {
    // La ventana que sigue la muestra el navegador: acá, una imitación
    var d = FB.sheet({ title: "¿Instalar la aplicación?", subtitle: "La muestra Chrome",
      body: '<div class="inst"><img src="../../common/brand/isotype.svg" alt=""><div><b>' + (FB.state.env === "test" ? "Ferrebress pruebas" : "Ferrebress") + '</b><div class="t-detail">ferrebress.com.ar</div></div></div>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-dark" data-a="ok">Instalar</button>',
      onClose: function (why) { if (why !== "ok" && !fromRow) FB.toast("Instalar sigue en Más → Configuración", { icon: "info" }); } });
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () { d.close("ok"); install = "none"; renderPrefs("install"); FB.toast("Instalada: abrila desde su ícono", { ok: true }); });
  }

  /* ---------------- Conectar ---------------- */
  function applyMotion() { document.body.classList.toggle("motion-off", !P.motion && !systemReduce); }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    full = FB.ext.installed("settings-full");
    load(); buildDevices();
    if (!full) {   // 04 · R12.2: lo elegido queda guardado y no vale; los nombres, los que arma el sistema
      P.motion = true; P.hour = "24";
      $(".as-you").style.display = "none";
      DEVICES.forEach(function (d) { d.name = d.browser; d.qr.forEach(function (c) { c.name = c.browser; }); });
      THIS.qr.forEach(function (c) { c.name = c.browser; });
    }
    applyMotion();
    renderPrefs(); renderMine(); renderMyAi();
    if (q0.get("mine") === "ai" && aiOn()) setTimeout(function () { $(".my-ai").scrollIntoView({ block: "start" }); }, 60);
    if (P.offline === "downloading") download();

    document.addEventListener("click", function (e) {
      if (e.target.closest(".layer-root, .mock-states")) return;
      var b = e.target.closest("[data-act]"); if (!b || b.disabled) return;
      var a = b.dataset.act;
      if (a === "palette") { if (b.dataset.v !== pal()) FB.vibrate(8); window.FBPalette.set(b.dataset.v); }
      else if (a === "motion") { P.motion = !P.motion; store(); applyMotion(); renderPrefs("motion"); FB.vibrate(8); }
      else if (a === "hour") { P.hour = b.dataset.v; store(); renderPrefs("hour"); renderMine(); }
      else if (a === "reset") { P.motion = true; P.hour = "24"; store(); applyMotion(); if (window.FBPalette) window.FBPalette.set("lavender"); if (modeChosen()) window.FBTheme.set("device"); renderPrefs(); renderMine(); FB.toast("Volvió a como viene", { ok: true }); }
      else if (a === "install") browserInstall(true);
      else if (a === "offline") {
        if (offOn()) { P.offline = "off"; store(); renderPrefs("offline"); var pend = FB.offline() ? 2 : 0; FB.toast("Apagaste «Trabajar sin conexión»: se borró la copia" + (pend ? ". Las " + pend + " cosas sin mandar salen solas" : ""), { ok: true, ms: 5000 }); }
        else if (!FB.offline()) turnOn();
      }
      else if (a === "refresh-copy") download("La copia quedó al día");
      else if (a === "save-name") saveName();
      else if (a === "ai-cut") { if (!FB.offline()) cutAi(b.closest("[data-ai]").dataset.ai); }
      else if (a === "ai-copy") FB.toast("Copiaste la dirección: pegala en tu IA", { ok: true });
      else if (a === "link-print") {
        var D = window.PEOPLE_DATA;
        D.reauth("vincular tu huella", function () {
          var s = FB.sheet({ icon: "fingerprint", title: "Poné tu huella", subtitle: "La pide el celular", body: '<p class="t-body" style="margin:0">Desde ahora entrás con ella en este celular.</p>', foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-dark" data-a="ok">' + FB.icon("fingerprint", "icon-s") + "Ya la puse</button>" });
          FB.$('[data-a="ok"]', s.el).addEventListener("click", function () { s.close("ok"); print = "mine"; THIS.print = { linked: "08/12/2026", used: ["hoy", NOW] }; renderPrefs("offline"); FB.toast("Vinculaste tu huella en este celular", { ok: true }); });
        });
      }
      else if (a === "remove-this") {
        // El de la mano: solo deja de entrar con la huella; la sesión sigue (R6.2)
        THIS.print = null; print = "none"; P.offline = "off"; store(); renderPrefs("offline");
        FB.toast("Quitaste tu huella de este celular. La sesión sigue abierta", { ok: true, ms: 5000 });
      }
      else if (a === "close-all") {
        var n = sessionsCount();
        var d = FB.sheet({ icon: "log-out", tone: "urgent", title: "¿Cerrar tus " + n + " sesiones?", subtitle: "En tus otros dispositivos",
          body: '<p class="t-body" style="margin:0">Cada uno vuelve a la entrada. Este celular sigue abierto y tus huellas no se tocan.</p>',
          foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger" data-a="ok">Cerrar las ' + n + "</button>" });
        FB.$('[data-a="ok"]', d.el).addEventListener("click", function () { d.close("ok"); THIS.qr = []; DEVICES.forEach(function (x) { x.session = null; x.qr = []; }); DEVICES = DEVICES.filter(function (x) { return x.print || x.receipt; }); renderMine(); FB.toast("Cerraste tus " + n + " sesiones", { ok: true }); });
      }
      else if (a === "retry") { FB.busy(b, 1200, "Buscando internet…", function () { if (FB.offline()) FB.toast("Todavía no hay conexión", { icon: "wifi-off" }); else { mineLoaded = true; renderMine(); } }); }
      else if (["close", "close-qr", "remove", "lost"].indexOf(a) >= 0) { if (FB.offline() || !mineLoaded) return; act(a, b); }
    });
    // «Se me perdió»: al apoyar el dedo se marca lo que se va a cortar (R1.8)
    document.addEventListener("pointerdown", function (e) { var b = e.target.closest('[data-act="lost"]'); if (b) b.closest(".dev-block").classList.add("will-cut"); });
    document.addEventListener("pointercancel", function () { $$(".dev-block.will-cut").forEach(function (x) { x.classList.remove("will-cut"); }); });

    // La paleta cambia acá o desde el panel «Estados»: se marca la elegida sin rehacer la lista
    document.addEventListener("palettechange", paintPalette);
    // El sol y la luna: «Volver a como viene» aparece si el modo quedó elegido (R1.11)
    document.addEventListener("themechange", function () { summary(); });
    FB.on(function () { if (FB.offline()) mineLoaded = false; renderPrefs(); renderMine(); renderMyAi(); });
    if (FB.offline()) { mineLoaded = false; renderMine(); }

    FB.addState({ id: "offopt", label: "Trabajar sin conexión", value: offopt || P.offline, options: [["off", "Apagada"], ["downloading", "Recién prendida: bajando la copia"], ["on", "Prendida, con la copia de hoy"], ["old", "Prendida, con la copia vieja"], ["nospace", "No entra la copia"], ["noprint", "Sin la huella en este celular"], ["otherprint", "Con la huella de otra persona"]], onChange: function (v) { FB.reloadWith("offopt", v); } });
    FB.addState({ id: "data", label: "Al prenderla", value: mobileData ? "mobile" : "wifi", options: [["wifi", "Con Wi-Fi"], ["mobile", "Con datos: pregunta"]], onChange: function (v) { FB.reloadWith("data", v); } });
    FB.addState({ id: "install", label: "Instalar", value: install, options: [["can", "Se puede (Android)"], ["iphone", "iPhone: los pasos"], ["installed", "Instalada, abierta en el navegador"], ["none", "Abierta desde su ícono"]], onChange: function (v) { install = v; renderPrefs("install"); } });
    FB.addState({ id: "prompt", label: "El aviso para instalar", value: "", options: [["", "—"], ["install", "Mostrarlo (una vez, al entrar)"]], onChange: function (v) { if (v) { var m = $(".mock-states"); if (m) m.remove(); installPrompt(); } } });
    if (aiOn()) FB.addState({ id: "myai", label: "Mis IA conectadas", value: q0.get("myai") || "two", options: [["two", "Dos conexiones"], ["none", "Ninguna"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("myai", v); u.searchParams.set("mine", "ai"); location.href = u.toString(); } });
    FB.addState({ id: "system", label: "El sistema", value: systemReduce ? "reduce" : "normal", options: [["normal", "No pide nada"], ["reduce", "Pide reducir movimiento"]], onChange: function (v) { systemReduce = v === "reduce"; applyMotion(); renderPrefs("motion"); } });
    if (q0.get("prompt") === "install") setTimeout(installPrompt, 600);
  });
})();
