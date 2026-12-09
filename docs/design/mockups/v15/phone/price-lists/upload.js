/* Subir una lista en el celular (08 · pantalla 2, R4) y dar de alta un proveedor (R2.2). Expone:
   FB.openUpload({sid})      la hoja para elegir el archivo; lo que sube sigue a la vista en un aviso arriba de
                             la barra de abajo (.up-dock), que al tocarlo abre «Lo que sube» con cada tarjeta
   FB.pickSupplier({title, allowNew, onPick})
   FB.newSupplier({name, onDone})
   Los mismos casos y textos (resumidos) que ../../desktop/price-lists/upload.js. Necesita window.CAT.
   La pantalla pone un <div data-up-dock> en su barra de abajo. Estado: «La IA, si hay que escribir un lector». */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search);
  var MAX_MB = 30, BIG_ROWS = 50000;   // 06 · R8, de arranque
  var FB, CAT, $, $$;
  var aiMode = Q.get("ai") || "ok";
  var AI_FAIL = { cap: "la IA llegó al tope del mes", nokey: "falta la clave de la IA", credit: "la IA no tiene crédito", down: "Claude no contesta" };
  // Archivos de prueba: cada uno muestra un caso de R4 (los mismos que la computadora)
  var SAMPLES = [
    { file: "Bulonera Centro - Lista 08-12-2026.xlsx", size: 0.3, sid: "bul", how: "reader", rows: 1240, what: "La reconoce su lector" },
    { file: "moreno dic.csv", size: 0.1, sid: "ele", how: "name", rows: 860, what: "De quién es, por el nombre" },
    { file: "precios nuevos.xlsx", size: 0.2, how: "none", rows: 420, what: "No dice de quién es" },
    { file: "Sanitarios del Parque.xlsx", size: 0.2, sid: "san", how: "name", ai: true, rows: 350, what: "Formato nuevo: la IA escribe el lector" },
    { file: "Delta USD 09-12.pdf", size: 0.4, sid: "imp", how: "reader", rows: 210, turn: true, what: "Otra de Delta se está aplicando" },
    { file: "Ribera catálogo completo.xlsx", size: 24, sid: "pin", how: "reader", rows: 182400, what: "Muy grande: avisa antes" },
    { file: "lista escaneada.pdf", size: 3.1, reject: "scanned", what: "PDF escaneado" },
    { file: "foto de la lista.jpg", size: 2.2, reject: "type", what: "Una foto" },
    { file: "planilla histórica.xlsx", size: 64, reject: "size", what: "Pasa los 30 MB" }
  ];
  var ups = [], seq = 0, trayLayer = null;

  function supName(sid) { return CAT.SUP[sid] ? CAT.SUP[sid].name : ""; }
  function mb(n) { return n < 1 ? Math.round(n * 1000) + " KB" : String(Math.round(n * 10) / 10).replace(".", ",") + " MB"; }
  function ext(name) { var m = /\.([a-z0-9]+)$/i.exec(name); return m ? m[1].toLowerCase() : ""; }
  function rejectWhy(f) {
    if (f.reject === "scanned") return "Es un PDF escaneado: no tiene texto. Pedile la planilla o un PDF con texto.";
    if (f.reject === "type" || ["xlsx", "xls", "csv", "pdf"].indexOf(ext(f.file)) < 0) return "«" + FB.esc(f.file) + "» no es una planilla: va Excel, CSV o PDF con texto.";
    if (f.reject === "size" || f.size > MAX_MB) return "«" + FB.esc(f.file) + "» pesa " + mb(f.size) + ": el máximo es " + MAX_MB + " MB.";
    return null;
  }

  /* ---------------- La hoja: elegir el archivo ---------------- */
  function openUpload(o) {
    o = o || {};
    if (!FB.can("loadLists")) return;
    var fixed = o.sid && CAT.SUP[o.sid];
    var samples = SAMPLES.filter(function (s) { return !fixed || s.reject || s.sid === o.sid; });
    if (fixed && !samples.some(function (s) { return s.sid === o.sid; })) samples.push({ file: fixed.name + " lista 08-12.xlsx", size: 0.2, sid: o.sid, rows: 520, how: "given", what: "Una lista de " + fixed.name });
    var body = FB.h('<div class="stack-lg">' +
      '<div class="up-pick"><div class="tile" style="width:52px;height:52px;border-radius:16px">' + FB.icon("upload", "icon-l") + "</div>" +
      '<p>Excel, CSV o PDF · hasta ' + MAX_MB + ' MB <button class="help-q" data-help="' + (fixed ? "Es de " + FB.esc(fixed.name) + ": no se pregunta de quién es." : "De quién es, lo reconoce solo; si no puede, te pregunta.") + ' Un PDF escaneado no se puede leer. Mientras sube y se lee, seguís trabajando." data-help-title="Subir una lista" aria-label="Cómo funciona">?</button></p>' +
      '<button class="btn btn-primary" data-a="pick">' + FB.icon("file-spreadsheet", "icon-s") + "Elegir el archivo</button></div>" +
      '<div data-err hidden></div>' +
      '<details class="disclosure"><summary>Archivos de ejemplo <span class="quieter">(maqueta)</span></summary><div class="up-samples disclosure-body">' +
      samples.map(function (s) { return '<button class="up-sample" data-i="' + SAMPLES.indexOf(s) + '">' + FB.icon(s.reject ? "file-x" : ext(s.file) === "pdf" ? "file-text" : "file-spreadsheet", "icon") + '<span style="min-width:0;display:grid"><span class="n">' + FB.esc(s.file) + '</span><span class="w">' + s.what + "</span></span></button>"; }).join("") +
      (fixed ? '<button class="up-sample" data-own>' + FB.icon("file-spreadsheet", "icon") + '<span style="min-width:0;display:grid"><span class="n">' + FB.esc(fixed.name) + ' lista 08-12.xlsx</span><span class="w">Una lista de ' + FB.esc(fixed.name) + "</span></span></button>" : "") +
      '</div></details><input type="file" accept=".xlsx,.xls,.csv,.pdf" hidden data-file></div>');
    var s = FB.sheet({ title: fixed ? "Subir una lista de " + FB.esc(fixed.name) : "Subir una lista", subtitle: "Mientras sube, seguís trabajando", icon: "upload", body: body });
    var input = $("[data-file]", body), err = $("[data-err]", body);
    function take(f) {
      var why = rejectWhy(f);
      if (why) { err.hidden = false; err.innerHTML = '<div class="notice error fade-in">' + FB.icon("circle-x", "icon") + '<span class="grow">' + why + "</span></div>"; FB.decorate(err); return; }
      s.close("picked");
      start(Object.assign({}, f, fixed ? { sid: o.sid, how: "given" } : {}));
    }
    $('[data-a="pick"]', body).addEventListener("click", function () { input.click(); });
    input.addEventListener("change", function () { var f = input.files[0]; if (f) take(realFile(f)); input.value = ""; });
    $$("[data-i]", body).forEach(function (b) { b.addEventListener("click", function () { take(SAMPLES[+b.dataset.i]); }); });
    var own = $("[data-own]", body); if (own) own.addEventListener("click", function () { take({ file: fixed.name + " lista 08-12.xlsx", size: 0.2, sid: o.sid, rows: 520, how: "given" }); });
    return s;
  }
  function realFile(f) {
    var g = guessByName(f.name);
    return { file: f.name, size: f.size / 1048576, sid: g, how: g ? "name" : "none", rows: 300 + (f.size % 900) };
  }
  function guessByName(name) {
    var n = CAT.norm(name);
    var s = CAT.SUPPLIERS.filter(function (x) { return !x.own && n.indexOf(CAT.norm(x.name).split(" ")[0]) >= 0; })[0];
    return s ? s.id : null;
  }

  /* ---------------- Lo que sube ---------------- */
  function start(f) {
    var u = Object.assign({ id: ++seq, kind: "full", phase: "uploading", up: 0, done: 0, confirmed: f.how === "reader" || f.how === "given", aiTry: 1 }, f);
    ups.filter(function (x) { return x !== u && x.sid && x.sid === u.sid && ["done", "failed"].indexOf(x.phase) < 0; }).forEach(function (x) { remove(x); FB.toast("Se canceló la anterior de " + supName(u.sid) + ": la reemplaza esta", { icon: "info" }); });
    replaceCheck(u);
    if (u.turn) u.phase = "turn";
    ups.unshift(u); draw();
    tick(u);
  }
  function replaceCheck(u) {
    var p = u.sid && CAT.pendingOf(u.sid);
    u.replaces = p && ["waiting", "question", "unreadable"].indexOf(p.status) >= 0 ? p : null;
  }
  function tick(u) {
    clearInterval(u.t); clearTimeout(u.t);
    if (u.phase === "turn") { u.t = setTimeout(function () { u.phase = "uploading"; draw(); tick(u); }, 3200); return; }
    if (u.phase === "uploading") {
      u.t = setInterval(function () {
        u.up = Math.min(100, u.up + (u.size > 5 ? 6 : 22));
        if (u.up >= 100) { clearInterval(u.t); u.phase = u.rows > BIG_ROWS ? "big" : u.ai ? "ai" : "reading";
          if (u.phase === "ai" && aiMode === "noext") { u.phase = "failed"; u.why = "No se pudo leer: ningún lector la reconoce. Espera el de una versión nueva."; markUnreadable(u); draw(); return; }
          draw(); tick(u); return; }
        draw();
      }, 260);
      return;
    }
    if (u.phase === "ai") {
      u.t = setTimeout(function () {
        if (AI_FAIL[aiMode]) { u.phase = "failed"; u.why = "No se pudo leer: es un formato nuevo y " + AI_FAIL[aiMode] + "."; markUnreadable(u); draw(); return; }
        if (u.aiTry < 2) { u.aiTry++; draw(); tick(u); return; }
        u.phase = "question"; draw();
        FB.toast("La IA tiene una pregunta sobre «" + FB.esc(u.file) + "»", { icon: "bot", action: { label: "Contestar", fn: function () { answer(u); } } });
      }, 2200);
      return;
    }
    if (u.phase === "reading") {
      var stepRows = Math.max(1, Math.round(u.rows / (u.rows > BIG_ROWS ? 30 : 12)));
      u.t = setInterval(function () {
        u.done = Math.min(u.rows, u.done + stepRows);
        if (u.done >= u.rows) { clearInterval(u.t); u.phase = "done"; draw(); maybeGo(u); return; }
        draw();
      }, 280);
    }
  }
  function markUnreadable(u) {
    if (!u.sid) return;
    CAT.LISTS.push({ id: "up-" + u.id, sid: u.sid, date: "2026-12-08", status: "unreadable", file: u.file, kind: u.kind, by: FB.person().name, at: "Hoy", reason: u.why.replace(/^No se pudo leer: /, ""), kept: true, noAi: true });
    document.dispatchEvent(new CustomEvent("cat:lists"));
  }
  function reviewQuery(u) { return "list=new&s=" + u.sid + "&kind=" + u.kind + "&file=" + encodeURIComponent(u.file) + (u.replaces ? "&replaces=" + u.replaces.id : ""); }
  function goReview(u) {
    if (document.body.dataset.screen === "price-list-review") { location.href = "index.html?" + reviewQuery(u); return; }
    FB.go("price-list-review", "push", reviewQuery(u));
  }
  // Al terminar de leer no se salta de pantalla (R4.10): un aviso con «Ver qué cambia»
  function maybeGo(u) {
    if (!u.sid || !u.confirmed) return;
    FB.toast("Terminó de leer «" + FB.esc(u.file) + "»", { ok: true, ms: 10000, action: { label: "Ver qué cambia", fn: function () { goReview(u); } } });
  }
  function remove(u) { clearInterval(u.t); clearTimeout(u.t); var i = ups.indexOf(u); if (i >= 0) ups.splice(i, 1); draw(); }
  function cancel(u) {
    var reading = ["reading", "ai", "question", "big"].indexOf(u.phase) >= 0;
    remove(u);
    FB.toast(reading ? "Cancelaste la lectura: la lista quedó descartada y el archivo, guardado" : "Cancelaste la subida: no quedó nada", { icon: "info" });
  }
  function answer(u) {
    if (!FB.openReaderChat) return;
    FB.openReaderChat({ file: u.file, sid: u.sid, mode: "question",
      onAnswered: function () { u.phase = "reading"; draw(); tick(u); },
      onClose: function (answered) { if (!answered && u.phase === "question") { u.left = true; draw(); } } });
  }
  function changeSupplier(u) {
    pickSupplier({ title: "¿De quién es?", subtitle: u.file, allowNew: true, onPick: function (sid) {
      var before = u.sid;
      u.sid = sid; u.confirmed = true; u.how = "picked"; replaceCheck(u);
      if (before && before !== sid && ["reading", "done"].indexOf(u.phase) >= 0) { u.done = 0; u.phase = "reading"; FB.toast("Se vuelve a leer como de " + supName(sid), { icon: "info" }); tick(u); }
      draw(); if (u.phase === "done") maybeGo(u);
    } });
  }

  /* ---------------- El aviso de abajo y las tarjetas ---------------- */
  var PHASE = { turn: "esperando su turno", uploading: "subiendo", big: "subida", ai: "la IA escribe el lector", question: "con una pregunta", reading: "leyendo", done: "leída", failed: "no se pudo leer" };
  function needsYou(u) { return (u.phase !== "failed" && ((u.how === "name" && !u.confirmed) || !u.sid)) || u.phase === "big" || u.phase === "question"; }
  function cardHtml(u) {
    var h = '<div class="up-card" data-u="' + u.id + '"><div class="head"><span class="ico">' + FB.icon(u.phase === "failed" ? "file-x" : u.phase === "done" ? "file-check" : "file-spreadsheet", "icon") + '</span><div style="flex:1;min-width:0"><div class="file">' + FB.esc(u.file) + '</div><div class="sub">' + mb(u.size) + " · " + PHASE[u.phase] + "</div></div>" +
      (u.phase === "done" || u.phase === "failed" ? '<button class="btn btn-plain btn-icon sm" data-a="close" aria-label="Cerrar">' + FB.icon("x", "icon-s") + "</button>" : '<button class="btn btn-plain sm" data-a="cancel">Cancelar</button>') + "</div>";
    if (u.phase !== "failed") {
      if (u.how === "name" && !u.confirmed) h += '<div class="who ask">' + FB.icon("circle-help", "icon-s") + '<span class="grow">¿Es de <b>' + FB.esc(supName(u.sid)) + '</b>?</span><button class="btn sm btn-dark" data-a="yes">Sí</button><button class="btn sm" data-a="no">No, es de otro</button></div>';
      else if (!u.sid) h += '<div class="who ask">' + FB.icon("circle-help", "icon-s") + '<span class="grow">No dice de quién es</span><button class="btn sm btn-dark" data-a="change">Elegir el proveedor</button></div>';
      else h += '<div class="who">' + FB.icon("truck", "icon-s") + '<span class="grow">De <b>' + FB.esc(supName(u.sid)) + "</b>" + "" + "</span>" + (u.how === "given" ? "" : '<button class="btn sm btn-plain" data-a="change">Cambiar</button>') + "</div>";
    }
    if (u.replaces && u.phase !== "failed") h += '<div class="notice urgent inline">' + FB.icon("info", "icon-s") + '<span class="grow">Reemplaza la del ' + CAT.short(u.replaces.date) + ", que " + { waiting: "estaba en espera", question: "tenía una pregunta", unreadable: "no se pudo leer" }[u.replaces.status] + ": esa se descarta.</span></div>";
    if (u.phase === "turn") h += '<div class="notice inline">' + FB.icon("hourglass", "icon-s") + '<span class="grow">Se está aplicando otra de ' + FB.esc(supName(u.sid)) + ": esta espera su turno.</span></div>";
    if (u.phase === "uploading") h += '<div class="prog"><div class="row"><span>Subiendo</span><span class="num">' + u.up + ' %</span></div><div class="meter"><b style="transform:scaleX(' + u.up / 100 + ')"></b></div></div>';
    if (u.phase === "big") h += '<div class="notice urgent inline">' + FB.icon("triangle-alert", "icon-s") + '<span class="grow">Tiene <b>' + FB.thousands(u.rows) + " filas</b>: puede tardar unos minutos.</span></div>" +
      '<div class="acts"><button class="btn sm btn-dark" data-a="read">Leer igual</button><button class="btn sm btn-plain" data-a="cancel">Cancelar</button></div>';
    if (u.phase === "ai") h += '<div class="up-ai">' + FB.icon("bot", "icon") + '<span class="grow">La IA está escribiendo el lector<br><small>Formato nuevo · intento ' + u.aiTry + ' de 3</small></span><span class="dots"><span></span><span></span><span></span></span></div>';
    if (u.phase === "question") h += '<div class="up-ai" style="background:var(--urgent-soft);color:var(--notice-urgent)">' + FB.icon("message-circle", "icon") + '<span class="grow">La IA tiene una pregunta' + (u.left ? "<br><small>Queda «Con una pregunta»: se retoma desde Listas.</small>" : "") + '</span><button class="btn sm btn-dark" data-a="answer">Contestar</button></div>';
    if (u.phase === "reading") {
      var pc = u.done / u.rows, read = Math.min(6, Math.floor(pc * 6) + 1);
      h += '<div class="up-sheet" aria-hidden="true">' + [0, 1, 2, 3, 4, 5].map(function (i) { var n = Math.max(1, Math.round(u.done) - (5 - i)); return '<div class="sr' + (i < read ? " is-read" : "") + '"><span class="rn">' + n + '</span><b></b><b style="width:' + (55 + (n * 37) % 40) + '%"></b><b class="p"></b></div>'; }).join("") + '<span class="scan"></span></div>' +
        '<div class="prog"><div class="row"><span>Leyó ' + FB.thousands(u.done) + " de " + FB.thousands(u.rows) + ' filas</span><span class="num">' + Math.round(pc * 100) + ' %</span></div><div class="meter"><b style="transform:scaleX(' + pc + ')"></b></div></div>';
    }
    if (u.phase === "failed") h += '<div class="notice error inline">' + FB.icon("circle-x", "icon-s") + '<span class="grow">' + FB.esc(u.why) + " Quedó guardada y hay una anomalía.</span></div>";
    if (u.phase === "done") {
      if (!u.sid || !u.confirmed) h += '<div class="notice inline">' + FB.icon("file-check", "icon-s") + '<span class="grow">Leyó ' + FB.thousands(u.rows) + " filas. Falta decir de quién es.</span></div>";
      else h += '<button class="btn btn-dark block" data-a="go">' + FB.icon("arrow-right", "icon-s") + 'Ver qué cambia</button><span class="quieter" style="text-align:center">Queda en espera</span>';
    }
    // Completa o solo cambios (R4.7): se cambia mientras sube y lee
    if (["turn", "uploading", "big", "ai", "question", "reading"].indexOf(u.phase) >= 0) h += '<div class="kind"><div class="segmented block" role="group" aria-label="Qué trae"><button data-a="full" class="' + (u.kind === "full" ? "is-selected" : "") + '">Lista completa</button><button data-a="changes" class="' + (u.kind === "changes" ? "is-selected" : "") + '">Solo cambios</button></div><span class="t-detail">' + (u.kind === "full" ? "Lo que no viene se da de baja." : "No da de baja nada.") + "</span></div>";
    return h + "</div>";
  }
  function dockHtml() {
    if (!ups.length) return "";
    var u = ups[0], ask = ups.filter(needsYou)[0], bad = ups.filter(function (x) { return x.phase === "failed"; })[0];
    var active = ups.filter(function (x) { return ["uploading", "reading"].indexOf(x.phase) >= 0; })[0];
    var pc = active ? (active.phase === "uploading" ? active.up / 100 : active.done / active.rows) : u.phase === "done" ? 1 : 0;
    var text = ask ? (ask.phase === "question" ? "La IA pregunta sobre una lista" : ask.phase === "big" ? "Una lista muy grande espera" : "Falta decir de quién es") : bad ? "Una lista no se pudo leer" : active ? (active.phase === "uploading" ? "Subiendo «" + FB.esc(active.file) + "»" : "Leyendo «" + FB.esc(active.file) + "»") : u.phase === "done" ? "Terminó de leer «" + FB.esc(u.file) + "»" : "«" + FB.esc(u.file) + "» · " + PHASE[u.phase];
    return '<button class="up-dock' + (ask ? " ask" : bad ? " bad" : "") + '" data-a="tray">' + FB.icon(ask ? "circle-help" : bad ? "file-x" : u.phase === "done" ? "file-check" : "upload", "icon") +
      '<span class="grow"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + text + "</span>" + (ups.length > 1 ? "<small>" + ups.length + " listas</small>" : "") + (active ? '<span class="meter"><b style="transform:scaleX(' + pc + ')"></b></span>' : "") + "</span>" + FB.icon("chevron-up", "icon-s") + "</button>";
  }
  function draw() {
    var dock = $("[data-up-dock]");
    if (dock) { dock.innerHTML = dockHtml(); FB.decorate(dock); }
    if (trayLayer && !trayLayer.closed) {
      if (!ups.length) { trayLayer.close("empty"); return; }
      trayLayer.body.innerHTML = ups.map(cardHtml).join("");
      FB.decorate(trayLayer.body);
    }
  }
  function openTray() {
    if (!ups.length) return;
    trayLayer = FB.sheet({ title: "Lo que sube", subtitle: "Cada lista con su avance", icon: "upload", size: "tall", body: "", onClose: function () { trayLayer = null; } });
    trayLayer.body.addEventListener("click", function (e) {
      var b = e.target.closest("[data-a]"); if (!b) return;
      var u = ups.filter(function (x) { return String(x.id) === b.closest(".up-card").dataset.u; })[0]; if (!u) return;
      switch (b.dataset.a) {
        case "cancel": cancel(u); break;
        case "close": remove(u); break;
        case "yes": u.confirmed = true; draw(); if (u.phase === "done") maybeGo(u); break;
        case "no": case "change": changeSupplier(u); break;
        case "read": u.phase = "reading"; draw(); tick(u); break;
        case "answer": trayLayer.close("pick"); setTimeout(function () { answer(u); }, 200); break;
        case "go": goReview(u); break;
        case "full": case "changes": u.kind = b.dataset.a; draw(); break;
      }
    });
    draw();
  }

  /* ---------------- Elegir el proveedor y darlo de alta ---------------- */
  function pickSupplier(o) {
    var canNew = o.allowNew && (FB.can("manageSuppliers") || FB.can("loadLists"));
    var body = FB.h('<div class="stack"><label class="search" for="sp-q">' + FB.icon("search", "icon") + '<input id="sp-q" placeholder="Buscá el proveedor" autocomplete="off"></label><div class="list sp-list" data-l></div></div>');
    var s = FB.sheet({ title: o.title || "Elegí el proveedor", subtitle: o.subtitle ? FB.esc(o.subtitle) : "", icon: "truck", size: "tall", body: body,
      foot: canNew ? '<button class="btn" data-a="new">' + FB.icon("plus", "icon-s") + "Proveedor nuevo</button>" : null });
    var q = $("#sp-q", body), box = $("[data-l]", body);
    function drawList() {
      var w = CAT.norm(q.value.trim());
      var rows = CAT.SUPPLIERS.filter(function (x) { return !x.inactive && !x.own && (!w || CAT.norm(x.name).indexOf(w) >= 0); });
      box.innerHTML = rows.length ? rows.map(function (x) { var l = CAT.lastApplied(x.id); return '<button class="item" data-sid="' + x.id + '"><div class="main"><div class="t-row">' + FB.esc(x.name) + '</div><div class="t-detail">' + (l ? "Última lista del " + CAT.short(l.date) : "Sin listas") + "</div></div>" + FB.icon("chevron-right", "icon-s chev") + "</button>"; }).join("") : '<div class="item"><div class="main t-detail">No hay «' + FB.esc(q.value) + "». Dalo de alta abajo.</div></div>";
      FB.decorate(box);
      $$("[data-sid]", box).forEach(function (r) { r.addEventListener("click", function () { s.close("picked"); o.onPick(r.dataset.sid); }); });
    }
    q.addEventListener("input", drawList); drawList();
    var nb = s.foot && $('[data-a="new"]', s.foot);
    if (nb) nb.addEventListener("click", function () { var v = q.value.trim(); s.close("new"); setTimeout(function () { newSupplier({ name: v, onDone: o.onPick }); }, 200); });
  }
  function newSupplier(o) {
    o = o || {};
    var body = FB.h('<div class="stack-lg">' +
      '<div class="field"><label for="ns-name">Nombre</label><input class="input" id="ns-name" autocomplete="off" placeholder="Corralón San Martín"><div data-err></div></div>' +
      '<button class="btn btn-plain sm" data-a="more" style="justify-self:start">' + FB.icon("plus", "icon-s") + "Sus datos, si querés</button>" +
      '<div class="stack-lg" data-more hidden>' +
      '<div class="field"><label for="ns-cuit">CUIT <span class="optional">opcional</span></label><input class="input" id="ns-cuit" inputmode="numeric" placeholder="30-11111111-8"></div>' +
      '<div class="field"><label for="ns-seller">Vendedor <span class="optional">opcional</span></label><input class="input" id="ns-seller"></div>' +
      '<div class="field"><label for="ns-phone">Teléfono o WhatsApp <span class="optional">opcional</span></label><input class="input" id="ns-phone" inputmode="tel" placeholder="11 5555-0100"></div>' +
      '<div class="field"><label for="ns-mail">Correo <span class="optional">opcional</span></label><input class="input" id="ns-mail" inputmode="email"></div>' +
      '<div class="field"><label for="ns-note">Nota <span class="optional">opcional</span></label><input class="input" id="ns-note" placeholder="Pasa los jueves"></div></div></div>');
    var s = FB.sheet({ title: "Proveedor nuevo", subtitle: "Alcanza con el nombre", icon: "user-plus", size: "tall", body: body,
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="save">Dar de alta</button>' });
    var name = $("#ns-name", body), err = $("[data-err]", body);
    name.value = o.name || "";
    $('[data-a="more"]', body).addEventListener("click", function () { $("[data-more]", body).hidden = false; this.remove(); });
    function check() {
      var v = CAT.norm(name.value.trim());
      var same = v && CAT.SUPPLIERS.filter(function (x) { return CAT.norm(x.name) === v; })[0];
      name.classList.toggle("is-invalid", !!same);
      if (!same) { err.innerHTML = ""; return null; }
      if (same.inactive) err.innerHTML = '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + "<span>" + FB.esc(same.name) + ' está dado de baja.</span></div><button class="btn sm" data-a="react" style="margin-top:6px">' + FB.icon("rotate-ccw", "icon-s") + "Reactivar</button>";
      else err.innerHTML = '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + "Ya hay un proveedor «" + FB.esc(same.name) + "».</div>";
      FB.decorate(err);
      var r = $('[data-a="react"]', err); if (r) r.addEventListener("click", function () { same.inactive = false; s.close("react"); FB.toast(same.name + " está activo de nuevo", { ok: true }); document.dispatchEvent(new CustomEvent("cat:lists")); if (o.onDone) o.onDone(same.id); });
      return same;
    }
    name.addEventListener("input", check); check();
    $('[data-a="save"]', s.el).addEventListener("click", function () {
      var v = name.value.trim();
      if (!v) { name.classList.add("is-invalid"); err.innerHTML = '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + "Escribí el nombre.</div>"; FB.decorate(err); return; }
      if (check()) return;
      var id = "n" + Date.now().toString(36);
      var g = function (sel) { var x = $(sel, body); return x ? x.value.trim() : ""; };
      var sp = { id: id, name: v, cuit: g("#ns-cuit"), seller: g("#ns-seller"), phone: g("#ns-phone"), whatsapp: false, email: g("#ns-mail"), note: g("#ns-note"), terms: 0, vatIncluded: false, discounts: [], defaultVat: 21, currency: "ARS", onChange: "recalc", isNew: true };
      CAT.SUPPLIERS.push(sp); CAT.SUP[id] = sp;
      s.close("saved");
      FB.toast("Diste de alta a " + FB.esc(v), { ok: true });
      document.dispatchEvent(new CustomEvent("cat:lists"));
      if (o.onDone) o.onDone(id);
    });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; CAT = window.CAT; $ = FB.$; $$ = FB.$$;
    if (!FB.ext.installed("ai-readers")) { aiMode = "noext"; SAMPLES.forEach(function (s) { if (s.ai) s.what = "Formato nuevo: ningún lector la reconoce"; }); }   // 00 · R12.2
    FB.openUpload = openUpload; FB.pickSupplier = pickSupplier; FB.newSupplier = newSupplier;
    document.addEventListener("click", function (e) { var t = e.target.closest('[data-a="tray"]'); if (t) openTray(); });
    if (FB.can("loadLists") && aiMode !== "noext") FB.addState({ id: "ai", label: "La IA, si hay que escribir un lector", value: aiMode, options: [["ok", "Andando"], ["cap", "Llegó al tope"], ["nokey", "Falta la clave"], ["credit", "Sin crédito"], ["down", "Claude no contesta"]], onChange: function (v) { aiMode = v; } });
  });
})();
