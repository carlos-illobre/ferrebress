/* Versión 2 · Subir una lista (08 · pantalla 2, R4; con lo de las etapas b y c: PDF, la IA que escribe el lector).
   Se elige el archivo en un diálogo (en la computadora, también se suelta sobre la pantalla) y lo que se sube queda a
   la vista en «la bandeja», abajo a la derecha (en el celular, arriba del menú): cada lista con su avance, de quién es,
   si es completa o de solo cambios, y al terminar «Ver qué cambia», sin sacar a la persona de lo que estaba haciendo.
     FB2.openUpload({ sid })            el diálogo para elegir el archivo (sid: desde la pantalla de un proveedor)
     FB2.uploadDropped(nombre)          lo que hace soltar un archivo sobre la pantalla
     FB2.newSupplier({ name, onDone })  dar de alta un proveedor con solo su nombre (R2.2), también desde Listas
   La maqueta no lee archivos de verdad: cada archivo de ejemplo recorre uno de los caminos de la regla. */
(function () {
  "use strict";
  var PL = window.PL, C = PL.C, icon = FB2.icon, esc = FB2.esc, S = FB2.S, DESK = FB2.device === "desktop";

  var SAMPLES = [
    { id: "bul", file: "Bulonera Centro - Lista 09-12-2026.xlsx", size: "412 KB", rows: 1240, who: "reader", sid: "bul", result: "4 nuevos, 31 costos, 2 bajas", list: "bul-1205", hint: "La reconoce su lector" },
    { id: "san", file: "LISTA SANITARIOS DEL PARQUE.xlsx", size: "186 KB", rows: 640, who: "name", sid: "san", result: "640 productos nuevos", list: "bul-1205", hint: "Se deduce por el nombre" },
    { id: "unk", file: "precios_diciembre.xlsx", size: "98 KB", rows: 310, who: "none", result: "12 nuevos, 40 costos", list: "bul-1205", hint: "No se sabe de quién es" },
    { id: "ai", file: "Electrica Moreno - formato nuevo.xlsx", size: "240 KB", rows: 1210, who: "name", sid: "ele", ai: true, list: "her-1207", hint: "La IA escribe el lector y pregunta" },
    { id: "big", file: "Aceros Litoral completa 2027.xlsx", size: "28,7 MB", rows: 52400, who: "reader", sid: "ace", big: true, result: "18 nuevos, 1.204 costos, 6 bajas", list: "bul-1205", hint: "Una planilla muy grande" },
    { id: "fail", file: "norte_dic_2.pdf", size: "1,2 MB", rows: 0, who: "name", sid: "dis", fail: "Ningún lector la entiende y la IA alcanzó el tope de este mes", hint: "No se puede leer" },
    { id: "scan", file: "lista-norte-escaneada.pdf", size: "3,4 MB", reject: "Este PDF es una imagen escaneada: pedile al proveedor la lista en Excel o en PDF con texto.", hint: "PDF escaneado" },
    { id: "mixed", file: "Delta USD diciembre.pdf", size: "2,1 MB", reject: "Las páginas 3 y 4 de este PDF son imágenes escaneadas, así que no se lee: leer solo una parte daría de baja lo que está en esas páginas. Pedile al proveedor la lista en Excel o en PDF con texto.", hint: "PDF escaneado en parte" },
    { id: "zip", file: "fotos-catalogo.zip", size: "8 MB", reject: "No es una lista: se suben planillas de Excel (.xlsx o .xls), CSV o PDF con texto.", hint: "Otro formato" },
    { id: "huge", file: "Catálogo Norte con fotos.xlsx", size: "64 MB", reject: "Pesa 64 MB y el máximo es 30 MB (lo fija Administración). Pedile al proveedor la lista sin fotos.", hint: "Más que el máximo" }
  ];
  var jobs = [], tray = null, open = !DESK ? false : true, seq = 0;

  /* ======================= El diálogo para elegir el archivo ======================= */
  function openUpload(o) {
    o = o || {};
    if (FB2.offline()) { FB2.toast("Subir una lista necesita conexión.", { kind: "warn", icon: "wifi-off" }); return; }
    var fixed = o.sid ? C.SUP[o.sid] : null;
    var samples = SAMPLES.filter(function (x) { return !fixed || !x.who || x.id === "bul" || x.id === "big" || x.reject; });
    var body = '<div class="up-pick">' +
      (DESK ? '<div class="up-drop" tabindex="0">' + icon("arrow-upload", "ic-32") + "<b>Soltá el archivo acá</b><span class=\"hint\">o</span>" + '<button class="btn primary" data-a="choose">' + icon("document-table") + "Elegir un archivo</button>" +
        '<span class="hint">Excel (.xlsx o .xls), CSV o PDF con texto · hasta 30 MB</span></div>'
        : '<button class="btn touch primary up-choose" data-a="choose">' + icon("document-table") + "Elegir un archivo</button><span class=\"hint\" style=\"text-align:center\">Excel, CSV o PDF con texto · hasta 30 MB</span>") +
      '<div class="up-err"></div>' +
      (DESK ? '<div class="coach">' + icon("lightbulb") + "<b>" + (fixed ? "Se lee como lista de " + esc(fixed.name) : "No hace falta decir de quién es") + "</b><p>" + (fixed ? "No se pregunta de quién es. Mientras sube y se lee, podés seguir trabajando: la lista queda a la vista abajo a la derecha y, al terminar, te avisa." : "El sistema la reconoce por su formato o por su nombre y, si duda, te pregunta. Podés subir varias a la vez, de proveedores distintos, y seguir trabajando mientras se leen.") + "</p></div>" : "") +
      '<div class="up-demo"><span class="hint">Maqueta: elegí uno para simular el archivo</span><div class="up-samples">' +
      samples.map(function (x) { return '<button class="up-sample" data-s="' + x.id + '">' + icon(/\.pdf$/.test(x.file) ? "document-pdf" : /\.zip$/.test(x.file) ? "document-text" : "document-table") + '<span class="grow"><b>' + esc(x.file) + '</b><span class="hint">' + x.size + " · " + x.hint + "</span></span></button>"; }).join("") + "</div></div></div>";
    var l = DESK ? FB2.dialog({ title: fixed ? "Subir una lista de " + fixed.name : "Subir una lista", icon: "arrow-upload", body: body, foot: '<button class="btn" data-close>Cerrar</button>' })
      : FB2.sheet({ title: fixed ? "Lista de " + fixed.name : "Subir una lista", body: body });
    if (DESK) l.el.style.width = "560px";
    var err = l.el.querySelector(".up-err");
    l.el.querySelector("[data-a=choose]").onclick = function () { l.el.querySelector(".up-demo").classList.add("flash"); setTimeout(function () { l.el.querySelector(".up-demo").classList.remove("flash"); }, 700); };
    FB2.$$("[data-s]", l.el).forEach(function (b) {
      b.onclick = function () {
        var x = SAMPLES.filter(function (s) { return s.id === b.dataset.s; })[0];
        if (x.reject) { err.innerHTML = '<div class="msgbar bad">' + icon("error-circle") + '<span class="grow"><b>' + esc(x.file) + "</b> no se subió. " + esc(x.reject) + "</span></div>"; FB2.iconize(err); return; }
        l.close(); start(x, o.sid);
      };
    });
    var drop = l.el.querySelector(".up-drop");
    if (drop) { drop.addEventListener("dragover", function (e) { e.preventDefault(); drop.classList.add("over"); }); drop.addEventListener("dragleave", function () { drop.classList.remove("over"); });
      drop.addEventListener("drop", function (e) { e.preventDefault(); l.close(); var f = e.dataTransfer.files[0]; uploadDropped(f ? f.name : "lista.xlsx", o.sid); }); }
    return l;
  }
  function uploadDropped(name, sid) {
    if (!/\.(xlsx|xls|csv|pdf)$/i.test(name)) { FB2.toast("«" + esc(name) + "» no es una lista: se suben Excel, CSV o PDF con texto.", { kind: "bad" }); return; }
    var hit = C.SUPPLIERS.filter(function (s) { return !s.own && C.norm(name).indexOf(C.norm(s.name.split(" ")[0])) >= 0; })[0];
    start({ id: "drop", file: name, size: "—", rows: 860, who: sid ? "fixed" : hit ? "name" : "none", sid: sid || (hit && hit.id), result: "6 nuevos, 22 costos", list: "bul-1205" }, sid);
  }

  /* ======================= Una lista que se sube ======================= */
  function start(x, sid) {
    var j = { n: ++seq, x: x, sid: sid || (x.who === "reader" ? x.sid : null), ask: !sid && x.who === "name" ? x.sid : null, kind: "full", phase: x.big ? "big" : "up", p: 0, read: 0, att: 1, rowsSeen: [] };
    if (sid) j.who = "fixed"; else j.who = x.who;
    jobs.unshift(j); open = true; drawTray(); tick(j);
  }
  function tick(j) {
    clearInterval(j.iv);
    if (j.phase === "big") return;
    j.iv = setInterval(function () {
      if (j.gone) { clearInterval(j.iv); return; }
      if (j.phase === "up") { j.p = Math.min(1, j.p + 0.25); if (j.p >= 1) { j.phase = j.x.ai ? "ai" : j.x.fail ? "fail0" : "read"; j.p = 0; } }
      else if (j.phase === "read") { j.read = Math.min(j.x.rows, j.read + Math.ceil(j.x.rows / 9)); j.rowsSeen.push(sampleRow(j)); if (j.read >= j.x.rows) { if (!j.sid && j.who !== "fixed") { j.phase = "waitwho"; } else finish(j); } }
      else if (j.phase === "ai") { j.p += 1; if (j.p === 4) j.att = 2; if (j.p >= 6) { j.phase = "question"; clearInterval(j.iv); FB2.toast("La IA tiene una pregunta sobre «" + esc(j.x.file) + "».", { kind: "warn", icon: "chat", action: ["Contestar", function () { chat(j); }] }); } }
      else if (j.phase === "fail0") { j.p += 1; if (j.p >= 3) { j.phase = "fail"; clearInterval(j.iv); } }
      else if (j.phase === "waitwho") { if (j.sid) finish(j); }
      drawTray();
    }, 520);
  }
  function finish(j) { j.phase = "done"; clearInterval(j.iv); drawTray(); var name = C.SUP[j.sid] ? C.SUP[j.sid].name : ""; FB2.toast("La lista de " + esc(name) + " está lista: " + esc(j.x.result) + ".", { action: ["Ver qué cambia", function () { review(j); }], ms: 7000 }); }
  var ROWS = [["BU-1040", "Bulón cab. hex. 1/4 × 1\"", "Fixser", "446,00"], ["AR-0516", "Arandela plana 5/16\"", "Bulonfer", "2.240,00"], ["TA-F10", "Tarugo S10 × 50", "Fischer", "5.480,00"], ["TU-0380", "Tuerca hex. 3/8\" × 100", "Bulonfer", "4.150,00"], ["CL-PP2", "Clavos p. París 2\"", "Acindar", "3.150,00"], ["TO-T6", "Tornillo madera 6 × 1½\"", "Fixser", "4.990,00"], ["PE-0614", "Perno anclaje 3/8 × 3\"", "Fischer", "1.530,00"], ["RE-0410", "Remache pop 4 × 10", "Aluminio Sur", "2.960,00"], ["GR-0050", "Grampa sujetacable 5 mm", "Tacsa", "1.380,00"]];
  function sampleRow(j) { return ROWS[j.rowsSeen.length % ROWS.length]; }
  function review(j) { FB2.go("price-list-review", { list: j.x.list }); }
  function chat(j) { if (FB2.openReaderChat) FB2.openReaderChat({ listId: "her-1207", file: j.x.file, sid: j.sid || j.ask, onAnswered: function () { j.phase = "read"; j.read = 0; j.sid = j.sid || j.ask; j.who = "known"; tick(j); } }); }
  function cancel(j) {
    var was = j.phase; j.gone = true; clearInterval(j.iv); jobs.splice(jobs.indexOf(j), 1); drawTray();
    FB2.toast(was === "up" || was === "big" ? "Se canceló: no quedó nada." : "Se canceló: la lista quedó descartada y su archivo, guardado.", { kind: "info" });
  }

  /* ======================= La bandeja ======================= */
  function whoHtml(j) {
    var name = j.sid && C.SUP[j.sid] ? C.SUP[j.sid].name : null;
    if (j.who === "fixed") return '<div class="up-who">' + PL.badge(name) + '<span class="up-t"><b>' + esc(name) + '</b><span class="hint">Subida desde su pantalla</span></span></div>';
    if (j.sid) return '<div class="up-who">' + PL.badge(name) + '<span class="up-t"><b>' + esc(name) + '</b><span class="hint">' + (j.who === "reader" ? "La reconoció su lector" : "Elegido") + '</span></span><button class="link" data-a="change">Cambiar</button></div>';
    if (j.ask) return '<div class="up-q">' + icon("question-circle") + '<span class="up-t">¿Es de <b>' + esc(C.SUP[j.ask].name) + '</b>?</span><button class="btn" data-a="yes">Sí</button><button class="btn subtle" data-a="no">No, es de otro</button></div>';
    return '<div class="up-q warn">' + icon("question-circle") + '<span class="up-t"><b>¿De quién es?</b>' + (j.phase === "waitwho" ? " Ya se leyó: falta elegirlo." : " Se sigue leyendo mientras tanto.") + '</span><button class="btn primary" data-a="pick">Elegir</button></div>';
  }
  function progHtml(j) {
    var x = j.x;
    if (j.phase === "big") return '<div class="msgbar warn">' + icon("warning") + '<span class="grow">Tiene <b>' + PL.thousands(x.rows) + " filas</b>, más que las 20.000 que fija Administración: puede tardar unos minutos.</span></div>" + '<div class="up-btns"><button class="btn primary" data-a="go">Leer igual</button><button class="btn" data-a="cancel2">Cancelar</button></div>';
    if (j.phase === "up") return '<div class="up-st"><span>Subiendo…</span><b>' + Math.round(j.p * 100) + ' %</b></div><div class="progress"><i style="--p:' + j.p + '"></i></div>';
    if (j.phase === "read" || j.phase === "waitwho") return '<div class="up-st"><span>' + (j.phase === "waitwho" ? "Leída" : "Leyendo la planilla…") + "</span><b>" + PL.thousands(j.read) + " de " + PL.thousands(x.rows) + ' filas</b></div><div class="progress"><i style="--p:' + (j.read / x.rows) + '"></i></div>' + sheetHtml(j);
    if (j.phase === "ai") return '<div class="up-ai">' + icon("sparkle") + '<span class="grow"><b>La IA está escribiendo el lector</b><span class="hint">Ningún lector conoce este formato · intento ' + j.att + ' de 3 · puede tardar unos minutos</span></span></div><div class="progress indet"><i></i></div>';
    if (j.phase === "question") return '<div class="msgbar warn">' + icon("chat") + '<span class="grow"><b>La IA tiene una pregunta.</b> ' + (FB2.can("Chatear con la IA") ? "" : "La contesta quien tenga «Chatear con la IA».") + "</span>" + (FB2.can("Chatear con la IA") ? '<button class="btn primary" data-a="chat">Contestar</button>' : '<button class="btn" data-a="chat">Ver</button>') + "</div>";
    if (j.phase === "fail0") return '<div class="up-st"><span>Buscando un lector…</span></div><div class="progress indet"><i></i></div>';
    if (j.phase === "fail") return '<div class="msgbar bad">' + icon("error-circle") + '<span class="grow"><b>No se pudo leer.</b> ' + esc(x.fail) + ". La lista quedó guardada y hay una anomalía para que alguien la mire.</span></div>";
    if (j.phase === "done") return '<div class="msgbar ok">' + icon("checkmark-circle") + '<span class="grow"><b>Lista leída:</b> ' + esc(x.result) + '. Nada cambió todavía.</span><button class="btn primary" data-a="review">Ver qué cambia</button></div>';
    return "";
  }
  function sheetHtml(j) {
    var rs = j.rowsSeen.slice(-3);
    return '<div class="up-sheet" aria-hidden="true"><div class="up-sr h"><span>Código</span><span>Descripción</span><span>Marca</span><span>Precio</span></div>' +
      rs.map(function (r, i) { return '<div class="up-sr' + (i === rs.length - 1 && j.phase === "read" ? " new" : "") + '"><span>' + esc(r[0]) + "</span><span>" + esc(r[1]) + "</span><span>" + esc(r[2]) + "</span><span>" + r[3] + "</span></div>"; }).join("") + "</div>";
  }
  function jobHtml(j) {
    var x = j.x, live = ["up", "read", "ai", "fail0", "big", "waitwho"].indexOf(j.phase) >= 0;
    var replaces = j.sid && C.pendingOf(j.sid) && C.pendingOf(j.sid).status !== "unreadable";
    return '<article class="up-job" data-j="' + j.n + '"><header>' + icon(/\.pdf$/i.test(x.file) ? "document-pdf" : "document-table", "ic-24") + '<span class="grow"><b>' + esc(x.file) + '</b><span class="hint">' + x.size + (x.rows ? " · " + PL.thousands(x.rows) + " filas" : "") + "</span></span>" +
      (live || j.phase === "question" ? '<button class="btn subtle" data-a="cancel">Cancelar</button>' : '<button class="btn subtle icon" data-a="x" aria-label="Quitar de la bandeja">' + icon("dismiss") + "</button>") + "</header>" +
      (j.phase === "fail" ? "" : whoHtml(j)) +
      (j.phase === "fail" || j.phase === "done" ? "" : '<div class="up-kind"><div class="seg" role="radiogroup"><button role="radio" data-k="full" aria-checked="' + (j.kind === "full") + '">Lista completa</button><button role="radio" data-k="changes" aria-checked="' + (j.kind === "changes") + '">Solo cambios</button></div>' +
        '<span class="hint">' + (j.kind === "changes" ? "No da de baja nada" : "Lo que no traiga se da de baja") + "</span></div>") +
      (replaces && j.phase !== "done" && j.phase !== "fail" ? '<p class="up-note">' + icon("info", "ic-16") + "Reemplaza la lista en espera del " + C.short(C.pendingOf(j.sid).date) + "</p>" : "") +
      progHtml(j) + "</article>";
  }
  function drawTray() {
    if (!jobs.length) { if (tray) { tray.remove(); tray = null; } return; }
    if (!tray) { tray = document.createElement("aside"); tray.className = "up-tray"; tray.setAttribute("aria-label", "Listas que se suben"); document.body.appendChild(tray); }
    var live = jobs.filter(function (j) { return j.phase !== "done" && j.phase !== "fail"; }).length, need = jobs.filter(function (j) { return j.phase === "question" || j.phase === "big" || (j.phase !== "done" && !j.sid && j.who !== "fixed"); }).length;
    var first = jobs[0], pct = first.phase === "read" ? Math.round(first.read / first.x.rows * 100) + " %" : first.phase === "up" ? Math.round(first.p * 100) + " %" : "";
    tray.classList.toggle("closed", !open);
    tray.innerHTML = '<button class="up-head" data-a="toggle" aria-expanded="' + open + '">' + icon("arrow-upload") + '<span class="grow"><b>' + (live ? (jobs.length === 1 ? "Subiendo una lista" : "Subiendo " + jobs.length + " listas") : jobs.length === 1 ? "Una lista subida" : jobs.length + " listas subidas") + "</b>" +
      (!open ? '<span class="hint">' + esc(first.x.file) + (pct ? " · " + pct : "") + "</span>" : "") + "</span>" + (need ? '<span class="count bad">' + need + "</span>" : "") + icon(open ? "chevron-down" : "chevron-up", "ic-16") + "</button>" +
      '<div class="up-list scroll-thin">' + jobs.map(jobHtml).join("") + "</div>";
    FB2.iconize(tray);
    tray.querySelector("[data-a=toggle]").onclick = function () { open = !open; drawTray(); };
    FB2.$$(".up-job", tray).forEach(function (el) {
      var j = jobs.filter(function (x) { return x.n === +el.dataset.j; })[0];
      function on(a, fn) { var b = el.querySelector("[data-a=" + a + "]"); if (b) b.onclick = fn; }
      on("cancel", function () { cancel(j); }); on("cancel2", function () { cancel(j); });
      on("x", function () { jobs.splice(jobs.indexOf(j), 1); drawTray(); });
      on("go", function () { j.phase = "up"; tick(j); drawTray(); });
      on("yes", function () { j.sid = j.ask; j.ask = null; j.who = "known"; drawTray(); });
      on("no", function () { j.ask = null; pickSupplier(j); });
      on("pick", function () { pickSupplier(j); }); on("change", function () { pickSupplier(j); });
      on("chat", function () { chat(j); }); on("review", function () { review(j); });
      FB2.$$("[data-k]", el).forEach(function (b) { b.onclick = function () { j.kind = b.dataset.k; drawTray(); }; });
    });
  }

  /* ======================= Elegir el proveedor, o darlo de alta (R4.3, R2.2) ======================= */
  function pickSupplier(j) {
    var list = C.SUPPLIERS.filter(function (s) { return !s.inactive; });
    var body = '<div class="input ' + (DESK ? "" : "touch") + '">' + icon("search") + '<input id="ps-q" placeholder="Buscá el proveedor" autocomplete="off" autofocus></div><div class="ps-list"></div>';
    var l = DESK ? FB2.dialog({ title: "¿De quién es esta lista?", icon: "building-retail", body: body, foot: '<button class="btn" data-close>Cancelar</button>' }) : FB2.sheet({ title: "¿De quién es?", body: body });
    var box = l.el.querySelector(".ps-list"), qi = l.el.querySelector("#ps-q");
    function draw() {
      var q = C.norm(qi.value), hits = list.filter(function (s) { return !q || C.norm(s.name).indexOf(q) >= 0; });
      box.innerHTML = hits.map(function (s) { return '<button class="ps-it" data-sid="' + s.id + '">' + PL.badge(s.name, s.own) + "<span>" + esc(s.name) + "</span>" + (j.sid === s.id ? icon("checkmark", "ic-16") : "") + "</button>"; }).join("") +
        (FB2.can("Cargar listas") ? '<button class="ps-it new" data-a="new">' + icon("add") + "<span>Proveedor nuevo" + (qi.value ? ": «" + esc(qi.value) + "»" : "") + "</span></button>" : "");
      FB2.iconize(box);
      FB2.$$("[data-sid]", box).forEach(function (b) { b.onclick = function () { l.close(); set(b.dataset.sid); }; });
      var nb = box.querySelector("[data-a=new]"); if (nb) nb.onclick = function () { l.close(); newSupplier({ name: qi.value, onDone: function (id) { set(id); } }); };
    }
    function set(id) { var re = j.sid && j.sid !== id && j.who !== "none"; j.sid = id; j.who = "known"; if (re && j.phase === "read") { j.read = 0; j.rowsSeen = []; FB2.toast("Se vuelve a leer como lista de " + esc(C.SUP[id].name) + ".", { kind: "info" }); } drawTray(); }
    qi.oninput = draw; draw(); setTimeout(function () { qi.focus(); }, 30);
  }
  function newSupplier(o) {
    o = o || {};
    var body = '<div class="field"><label for="ns-n">Nombre</label><div class="input ' + (DESK ? "lg" : "touch") + '"><input id="ns-n" value="' + esc(o.name || "") + '" autocomplete="off" autofocus></div><div class="ns-err"></div></div>' +
      '<details class="ns-more"><summary>' + icon("add", "ic-16") + "Sumar sus otros datos (si querés, ahora o después)</summary>" +
      '<div class="ns-grid"><div class="field"><label>Vendedor</label><div class="input"><input></div></div><div class="field"><label>Teléfono o WhatsApp</label><div class="input"><input inputmode="tel"></div></div><div class="field"><label>Correo</label><div class="input"><input inputmode="email"></div></div><div class="field"><label>CUIT</label><div class="input"><input inputmode="numeric" placeholder="11 números"></div></div></div></details>';
    var l = DESK ? FB2.dialog({ title: "Proveedor nuevo", icon: "building-retail", body: body, foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok">Dar de alta</button>' })
      : FB2.sheet({ title: "Proveedor nuevo", body: body, foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok">Dar de alta</button>' });
    var inp = l.el.querySelector("#ns-n"), err = l.el.querySelector(".ns-err");
    function check() {
      var v = inp.value.trim(), dup = C.SUPPLIERS.filter(function (s) { return C.norm(s.name) === C.norm(v); })[0];
      inp.parentNode.classList.toggle("invalid", !!dup || false);
      err.innerHTML = !v ? "" : dup && dup.inactive ? '<div class="err">' + icon("error-circle") + "<span>" + esc(dup.name) + ' existe y está dado de baja. <button class="link" data-a="react">Reactivar</button></span></div>' : dup ? '<div class="err">' + icon("error-circle") + "<span>Ya hay un proveedor con ese nombre.</span></div>" : "";
      FB2.iconize(err); var r = err.querySelector("[data-a=react]"); if (r) r.onclick = function () { l.close(); FB2.toast(esc(dup.name) + " volvió a estar activo, con sus datos, cómo cobra y sus lectores.", { undo: function () {} }); };
      return v && !dup;
    }
    inp.oninput = check; check();
    inp.onkeydown = function (e) { if (e.key === "Enter") l.el.querySelector("[data-a=ok]").click(); };
    l.el.querySelector("[data-a=ok]").onclick = function () {
      if (!inp.value.trim()) { inp.parentNode.classList.add("invalid"); err.innerHTML = '<div class="err">' + icon("error-circle") + "<span>Escribí el nombre del proveedor.</span></div>"; FB2.iconize(err); return; }
      if (!check()) return;
      var id = "new" + (++seq); C.SUP[id] = { id: id, name: inp.value.trim(), discounts: [], currency: "ARS" }; l.close();
      FB2.toast("Se dio de alta «" + esc(inp.value.trim()) + "».", { undo: function () {} });
      if (o.onDone) o.onDone(id);
    };
    setTimeout(function () { inp.focus(); }, 30);
    return l;
  }

  FB2.openUpload = openUpload; FB2.uploadDropped = uploadDropped; FB2.newSupplier = newSupplier;
  FB2.uploadDemo = function (id, sid) { var x = SAMPLES.filter(function (s) { return s.id === id; })[0]; if (x) start(x, sid); };
})();
