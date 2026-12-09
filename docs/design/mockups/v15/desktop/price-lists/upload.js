/* Subir una lista (08 · pantalla 2, R4) y dar de alta un proveedor (R2.2). Expone:
   FB.openUpload({sid})       el diálogo para elegir el archivo; lo que sube sigue en la bandeja de abajo a la derecha
   FB.pickSupplier({onPick})  elegir un proveedor con buscador y «Proveedor nuevo»
   FB.newSupplier({name, onDone})
   Lo usan Listas, el proveedor y la lista propia. Necesita window.CAT. Estado: ?ai=ok|cap|nokey|credit|down
   (cómo le va a la IA cuando hay que escribir un lector). Teclas de la bandeja (de la subida más nueva):
   Y «Sí», O «No, es de otro», K «Cambiar», G completa o solo cambios, R «Contestar», I «Leer igual»,
   W «Ver qué cambia», X «Cancelar». */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search);
  var MAX_MB = 30, BIG_ROWS = 50000;     // 06 · R8, de arranque
  var FB, CAT, $, $$;
  var aiMode = Q.get("ai") || "ok";
  var AI_FAIL = {
    cap: "la IA alcanzó el tope de este mes",
    nokey: "falta cargar la clave de la IA",
    credit: "la cuenta de la IA no tiene crédito",
    down: "Claude no contesta"
  };
  // Archivos de prueba: cada uno muestra un caso de R4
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
  var ups = [], seq = 0, tray = null;

  function supName(sid) { return CAT.SUP[sid] ? CAT.SUP[sid].name : ""; }
  function mb(n) { return n < 1 ? Math.round(n * 1000) + " KB" : String(Math.round(n * 10) / 10).replace(".", ",") + " MB"; }
  function ext(name) { var m = /\.([a-z0-9]+)$/i.exec(name); return m ? m[1].toLowerCase() : ""; }
  function rejectWhy(f) {
    if (f.reject === "scanned") return "Es un PDF escaneado: es una foto de la lista y no tiene texto para leer. Pedile al proveedor la planilla o un PDF con texto.";
    if (f.reject === "type" || ["xlsx", "xls", "csv", "pdf"].indexOf(ext(f.file)) < 0) return "«" + FB.esc(f.file) + "» no es una planilla: se suben Excel (.xlsx o .xls), CSV o PDF con texto.";
    if (f.reject === "size" || f.size > MAX_MB) return "«" + FB.esc(f.file) + "» pesa " + mb(f.size) + " y el máximo es " + MAX_MB + " MB. No se guardó.";
    return null;
  }

  /* ---------------- El diálogo: elegir el archivo ---------------- */
  function openUpload(o) {
    o = o || {};
    if (!FB.can("loadLists")) return;
    var fixed = o.sid && CAT.SUP[o.sid];
    var samples = SAMPLES.filter(function (s) { return !fixed || !s.sid || s.reject || s.sid === o.sid || s.how === "none"; });
    if (fixed) samples = samples.filter(function (s) { return s.reject || s.sid === o.sid; }).concat(samples.some(function (s) { return s.sid === o.sid; }) ? [] : [{ file: fixed.name + " lista " + "08-12.xlsx", size: 0.2, sid: o.sid, rows: 520, how: "given", what: "Una lista de " + fixed.name }]);
    var body = FB.h('<div style="display:grid;gap:14px">' +
      '<div class="up-drop"><div class="badge">' + FB.icon("upload", "icon-l") + '</div><div class="t-section">Soltá el archivo acá</div>' +
      '<p>Excel, CSV o PDF con texto · hasta ' + MAX_MB + ' MB <button class="help-q" data-help="' + (fixed ? "Es de " + FB.esc(fixed.name) + ": no se pregunta de quién es." : "De quién es, lo reconoce solo; si no puede, te pregunta.") + ' Un PDF escaneado no se puede leer. Mientras sube y se lee, seguís trabajando: el avance se ve abajo a la derecha." data-help-title="Subir una lista" aria-label="Cómo funciona">?</button></p>' +
      '<button class="btn btn-primary" data-act="pick" data-key="E">' + FB.icon("file-spreadsheet", "icon-s") + "Elegir el archivo</button></div>" +
      '<div class="up-err" hidden></div>' +
      '<details class="disclosure up-samples-d"><summary>Archivos de ejemplo <span class="quieter">(maqueta)</span></summary><div class="up-samples disclosure-body">' +
      samples.map(function (s, i) { return '<button class="up-sample" data-i="' + SAMPLES.indexOf(s) + '">' + FB.icon(s.reject ? "file-x" : ext(s.file) === "pdf" ? "file-text" : "file-spreadsheet", "icon-s") + '<span class="n">' + FB.esc(s.file) + '</span><span class="w">' + s.what + "</span></button>"; }).join("") + "</div></details>" +
      '<input type="file" class="up-file" accept=".xlsx,.xls,.csv,.pdf" hidden></div>');
    var d = FB.dialog({ size: "lg", icon: "upload", title: fixed ? "Subir una lista de " + FB.esc(fixed.name) : "Subir una lista", subtitle: "Seguís trabajando mientras sube", body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button>' });
    var drop = FB.$(".up-drop", d.el), input = FB.$(".up-file", d.el), err = FB.$(".up-err", d.el);
    var list = FB.list(FB.$(".up-samples", d.el), { rows: ".up-sample" });
    function take(f) {
      var why = rejectWhy(f);
      if (why) { err.hidden = false; err.innerHTML = '<div class="notice error">' + FB.icon("circle-x", "icon-s") + '<span class="grow">' + why + "</span></div>"; return; }
      d.close("picked");
      start(Object.assign({}, f, fixed ? { sid: o.sid, how: "given" } : {}));
    }
    FB.$('[data-act="pick"]', d.el).addEventListener("click", function () { input.click(); });
    input.addEventListener("change", function () { var f = input.files[0]; if (f) take(realFile(f)); input.value = ""; });
    FB.$$(".up-sample", d.el).forEach(function (b) { b.addEventListener("click", function () { take(SAMPLES[+b.dataset.i]); }); });
    ["dragenter", "dragover"].forEach(function (t) { drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.add("is-over"); }); });
    drop.addEventListener("dragleave", function () { drop.classList.remove("is-over"); });
    drop.addEventListener("drop", function (e) { e.preventDefault(); e.stopPropagation(); drop.classList.remove("is-over"); var f = e.dataTransfer.files[0]; if (f) take(realFile(f)); });
    return d;
  }
  // Un archivo de verdad: se valida y se lo trata como uno de formato conocido, sin saber de quién es
  function realFile(f) {
    var g = guessByName(f.name);
    return { file: f.name, size: f.size / 1048576, sid: g, how: g ? "name" : "none", rows: 300 + (f.size % 900) };
  }
  function guessByName(name) {
    var n = CAT.norm(name);
    var s = CAT.SUPPLIERS.filter(function (x) { return !x.own && n.indexOf(CAT.norm(x.name).split(" ")[0]) >= 0; })[0];
    return s ? s.id : null;
  }
  function dropFile(f, sid) { // soltar sobre la pantalla
    var x = realFile(f); if (sid) { x.sid = sid; x.how = "given"; }
    var why = rejectWhy(x);
    if (why) { FB.toast(why.replace(/<[^>]+>/g, ""), { icon: "circle-x", tone: "error" }); return; }
    start(x);
  }

  /* ---------------- Lo que sube ---------------- */
  function start(f) {
    var u = Object.assign({ id: ++seq, kind: "full", phase: "uploading", up: 0, done: 0, confirmed: f.how === "reader" || f.how === "given", aiTry: 1 }, f);
    // Una lista en espera por proveedor (R4.8): la nueva reemplaza a la que esperaba, o a la que todavía subía
    ups.filter(function (x) { return x !== u && x.sid && x.sid === u.sid && ["done", "failed"].indexOf(x.phase) < 0; }).forEach(function (x) { remove(x, true); FB.toast("Se canceló la subida anterior de " + supName(u.sid) + ": la reemplaza esta", { icon: "info" }); });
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
    clearInterval(u.t);
    if (u.phase === "turn") { u.t = setTimeout(function () { u.phase = "uploading"; draw(); tick(u); }, 3200); return; }
    if (u.phase === "uploading") {
      u.t = setInterval(function () {
        u.up = Math.min(100, u.up + (u.size > 5 ? 6 : 22));
        if (u.up >= 100) { clearInterval(u.t); u.phase = u.rows > BIG_ROWS ? "big" : u.ai ? "ai" : "reading";
          if (u.phase === "ai" && aiMode === "noext") { u.phase = "failed"; u.why = "No se pudo leer: ningún lector la reconoce. Espera el de una versión nueva."; markUnreadable(u); draw(); return; }
          draw(); tick(u); return; }
        drawOne(u);
      }, 260);
      return;
    }
    if (u.phase === "ai") {
      u.t = setTimeout(function () {
        if (AI_FAIL[aiMode]) { u.phase = "failed"; u.why = "No se pudo leer: es un formato que no conocía y " + AI_FAIL[aiMode] + "."; markUnreadable(u); draw(); return; }
        if (u.aiTry < 2) { u.aiTry++; draw(); tick(u); return; }
        u.phase = "question"; draw();
        FB.toast("La IA tiene una pregunta sobre «" + u.file + "»", { icon: "bot", action: { label: "Contestar", fn: function () { answer(u); } } });
      }, 2200);
      return;
    }
    if (u.phase === "reading") {
      var stepRows = Math.max(1, Math.round(u.rows / (u.rows > BIG_ROWS ? 30 : 12)));
      u.t = setInterval(function () {
        u.done = Math.min(u.rows, u.done + stepRows);
        if (u.done >= u.rows) { clearInterval(u.t); u.phase = "done"; draw(); maybeGo(u); return; }
        drawOne(u);
      }, 280);
    }
  }
  function markUnreadable(u) {
    if (!u.sid) return;
    var l = { id: "up-" + u.id, sid: u.sid, date: "2026-12-08", status: "unreadable", file: u.file, kind: u.kind, by: FB.person().name, at: "Hoy", reason: u.why.replace(/^No se pudo leer: /, ""), kept: true, noAi: true };
    CAT.LISTS.push(l); document.dispatchEvent(new CustomEvent("cat:lists"));
  }
  function reviewUrl(u) {
    var base = location.pathname.indexOf("/price-list-review/") >= 0 ? "" : "../price-list-review/";
    return base + "index.html?list=new&s=" + u.sid + "&kind=" + u.kind + "&file=" + encodeURIComponent(u.file) + (u.replaces ? "&replaces=" + u.replaces.id : "");
  }
  // Al terminar de leer no se salta de pantalla (08 · pantalla 2 y R4.10): aparece un aviso con «Ver qué cambia»
  function maybeGo(u) {
    if (!u.sid || !u.confirmed) return;
    drawOne(u);
    FB.toast("Terminó de leer «" + FB.esc(u.file) + "»: " + FB.thousands(u.rows) + " filas", { ok: true, ms: 10000, action: { label: "Ver qué cambia", key: "W", fn: function () { location.href = reviewUrl(u); } } });
  }
  function remove(u, silent) {
    clearInterval(u.t); clearTimeout(u.t);
    ups.splice(ups.indexOf(u), 1);
    var el = tray && FB.$('.up-card[data-u="' + u.id + '"]', tray);
    if (el) { el.classList.add("is-out"); setTimeout(function () { el.remove(); draw(); }, 220); } else draw();
    if (silent) return;
  }
  function cancel(u) {
    var reading = ["reading", "ai", "question", "big"].indexOf(u.phase) >= 0;
    remove(u);
    FB.toast(reading ? "Se canceló la lectura: la lista quedó descartada y su archivo, guardado" : "Se canceló la subida: no quedó nada", { icon: "info" });
  }
  function answer(u) {
    if (!FB.openReaderChat) return;
    FB.openReaderChat({ file: u.file, sid: u.sid, mode: "question",
      onAnswered: function () { u.phase = "reading"; draw(); tick(u); },
      onClose: function (answered) { if (!answered && u.phase === "question") { u.left = true; drawOne(u); } } });
  }
  function changeSupplier(u) {
    pickSupplier({ title: "¿De quién es «" + FB.esc(u.file) + "»?", allowNew: true, onPick: function (sid) {
      var before = u.sid;
      u.sid = sid; u.confirmed = true; u.how = "picked"; replaceCheck(u);
      if (before && before !== sid && ["reading", "done"].indexOf(u.phase) >= 0) { u.done = 0; u.phase = "reading"; FB.toast("Se vuelve a leer como de " + supName(sid), { icon: "info" }); tick(u); }
      draw(); if (u.phase === "done") maybeGo(u);
    } });
  }

  /* ---------------- La bandeja ---------------- */
  function cardHtml(u, top) {
    var K = function (k) { return top ? ' data-key="' + k + '"' : ""; };
    var sub = mb(u.size) + " · " + { turn: "esperando su turno", uploading: "subiendo", big: "subida", ai: "leyendo", question: "con una pregunta", reading: "leyendo", done: "leída", failed: "no se pudo leer" }[u.phase];
    var h = '<div class="up-card" data-u="' + u.id + '"><div class="head"><span class="ico">' + FB.icon(u.phase === "failed" ? "file-x" : u.phase === "done" ? "file-check" : "file-spreadsheet", "icon") + '</span><div style="min-width:0"><div class="file">' + FB.esc(u.file) + '</div><div class="sub">' + sub + "</div></div>" +
      (u.phase === "done" || u.phase === "failed" ? '<button class="btn btn-plain btn-icon sm" data-a="close" aria-label="Cerrar">' + FB.icon("x", "icon-s") + "</button>" : '<button class="btn btn-plain sm" data-a="cancel"' + K("X") + ">Cancelar</button>") + "</div>";
    // De quién es (R4.3)
    if (u.phase !== "failed") {
      if (u.how === "name" && !u.confirmed) h += '<div class="who ask">' + FB.icon("circle-help", "icon-s") + '<span class="grow">¿Es de <b>' + FB.esc(supName(u.sid)) + "</b>?</span>" + '<button class="btn sm" data-a="yes"' + K("Y") + ">Sí</button><button class=\"btn sm btn-plain\" data-a=\"no\"" + K("O") + ">No, es de otro</button></div>";
      else if (!u.sid) h += '<div class="who ask">' + FB.icon("circle-help", "icon-s") + '<span class="grow">No dice de quién es</span><button class="btn sm" data-a="change"' + K("K") + ">Elegir el proveedor</button></div>";
      else h += '<div class="who">' + FB.icon("truck", "icon-s") + '<span class="grow">De <b>' + FB.esc(supName(u.sid)) + "</b>" +  "</span>" + (u.how === "given" ? "" : '<button class="btn sm btn-plain" data-a="change"' + K("K") + ">Cambiar</button>") + "</div>";
    }
    if (u.replaces && u.phase !== "failed") h += '<div class="notice urgent">' + FB.icon("info", "icon-s") + '<span class="grow">Reemplaza la lista del ' + CAT.short(u.replaces.date) + " que " + { waiting: "estaba en espera", question: "tenía una pregunta", unreadable: "no se pudo leer" }[u.replaces.status] + ": esa queda descartada.</span></div>";
    // El avance
    if (u.phase === "turn") h += '<div class="notice">' + FB.icon("hourglass", "icon-s") + '<span class="grow">Se está aplicando otra lista de ' + FB.esc(supName(u.sid)) + ": esta espera su turno y sigue sola cuando termina.</span></div>";
    if (u.phase === "uploading") h += '<div class="prog"><div class="row"><span>Subiendo el archivo</span><span class="num">' + u.up + ' %</span></div><div class="meter"><b style="transform:scaleX(' + u.up / 100 + ')"></b></div></div>';
    if (u.phase === "big") h += '<div class="notice urgent">' + FB.icon("triangle-alert", "icon-s") + '<span class="grow">Tiene <b>' + FB.thousands(u.rows) + " filas</b>: puede tardar unos minutos. Mientras, seguís trabajando.</span></div>" +
      '<div class="acts"><button class="btn sm btn-primary" data-a="read"' + K("I") + '>Leer igual</button><button class="btn sm btn-plain" data-a="cancel">Cancelar</button></div>';
    if (u.phase === "ai") h += '<div class="up-ai">' + FB.icon("bot", "icon") + '<span class="grow">La IA está escribiendo el lector<br><span style="font-weight:600">Es un formato que no conocía · intento ' + u.aiTry + " de 3</span></span><span class=\"dots\"><span></span><span></span><span></span></span></div>";
    if (u.phase === "question") h += '<div class="up-ai" style="background:var(--urgent-soft);color:var(--urgent-text)">' + FB.icon("message-circle", "icon") + '<span class="grow">La IA tiene una pregunta sobre la planilla' + (u.left ? '<br><span style="font-weight:600">Queda «Con una pregunta»: se retoma desde Listas.</span>' : "") + '</span><button class="btn sm btn-primary" data-a="answer"' + K("R") + ">Contestar</button></div>";
    if (u.phase === "reading") {
      var pc = u.done / u.rows, read = Math.min(6, Math.floor(pc * 6) + 1);
      h += '<div class="up-sheet" aria-hidden="true">' + [0, 1, 2, 3, 4, 5].map(function (i) { var n = Math.max(1, Math.round(u.done) - (5 - i)); return '<div class="sr' + (i < read ? " is-read" : "") + '"><span class="rn">' + n + '</span><b class="c"></b><b style="width:' + (55 + (n * 37) % 40) + '%"></b><b class="p"></b></div>'; }).join("") + '<span class="scan"></span></div>' +
        '<div class="prog"><div class="row"><span>Leyó ' + FB.thousands(u.done) + " de " + FB.thousands(u.rows) + ' filas</span><span class="num">' + Math.round(pc * 100) + ' %</span></div><div class="meter"><b style="transform:scaleX(' + pc + ')"></b></div></div>';
    }
    if (u.phase === "failed") h += '<div class="notice error">' + FB.icon("circle-x", "icon-s") + '<span class="grow">' + FB.esc(u.why) + " La lista quedó guardada con su archivo y hay una anomalía para que alguien la mire.</span></div>";
    if (u.phase === "done") {
      if (!u.sid || !u.confirmed) h += '<div class="notice">' + FB.icon("file-check", "icon-s") + '<span class="grow">Leyó ' + FB.thousands(u.rows) + " filas. Falta decir de quién es para ver qué cambia.</span></div>";
      else h += '<div class="acts"><button class="btn sm btn-primary" data-a="go"' + K("W") + ">" + FB.icon("arrow-right", "icon-s") + "Ver qué cambia</button>" + '<span class="quieter">Queda en espera</span></div>';
    }
    // Completa o solo cambios (R4.7): se puede cambiar mientras sube y lee
    if (["turn", "uploading", "big", "ai", "question", "reading"].indexOf(u.phase) >= 0) h += '<div class="kind"><div class="segmented block" role="group" aria-label="Qué trae"><button data-a="full" class="' + (u.kind === "full" ? "is-selected" : "") + '">Lista completa</button><button data-a="changes" class="' + (u.kind === "changes" ? "is-selected" : "") + '">Solo cambios' + (top ? '<span class="key" data-scope="screen">G</span>' : "") + '</button></div><span class="t-detail">' + (u.kind === "full" ? "Lo que no viene se da de baja." : "No da de baja nada.") + "</span></div>";
    return h + "</div>";
  }
  function ensureTray() {
    if (tray && document.contains(tray)) return tray;
    tray = FB.h('<div class="up-tray" aria-live="polite" aria-label="Las listas que suben"></div>');
    document.body.appendChild(tray);
    tray.addEventListener("click", function (e) {
      var b = e.target.closest("[data-a]"); if (!b) return;
      var u = ups.filter(function (x) { return String(x.id) === b.closest(".up-card").dataset.u; })[0]; if (!u) return;
      switch (b.dataset.a) {
        case "cancel": cancel(u); break;
        case "close": remove(u); break;
        case "yes": u.confirmed = true; draw(); if (u.phase === "done") maybeGo(u); break;
        case "no": case "change": changeSupplier(u); break;
        case "read": u.phase = "reading"; draw(); tick(u); break;
        case "answer": answer(u); break;
        case "go": location.href = reviewUrl(u); break;
        case "full": case "changes": u.kind = b.dataset.a; drawOne(u); break;
      }
    });
    return tray;
  }
  function draw() {
    ensureTray();
    tray.innerHTML = (ups.length ? '<span class="tray-key">' + (ups.length === 1 ? "1 lista" : ups.length + " listas") + " subiendo · las teclas, de la más nueva</span>" : "") + ups.map(function (u, i) { return cardHtml(u, i === 0); }).join("");
    FB.decorate(tray);
  }
  function drawOne(u) {
    var el = tray && FB.$('.up-card[data-u="' + u.id + '"]', tray); if (!el) return draw();
    var n = FB.h(cardHtml(u, ups[0] === u)); n.style.animation = "none"; el.replaceWith(n); FB.decorate(n);
  }

  /* ---------------- Elegir el proveedor y darlo de alta ---------------- */
  function pickSupplier(o) {
    var body = FB.h('<div style="display:grid;gap:10px"><label class="search" for="sp-q"><i class="icon" data-icon="search"></i><input id="sp-q" placeholder="Buscá el proveedor" autocomplete="off"></label><div class="sp-list"></div></div>');
    var d = FB.dialog({ size: "md", icon: "truck", title: o.title || "Elegí el proveedor", body: body,
      foot: (o.allowNew && (FB.can("manageSuppliers") || FB.can("loadLists")) ? '<button class="btn" data-a="new" data-key="N">' + FB.icon("plus", "icon-s") + "Proveedor nuevo</button>" : "") + '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button>', focus: "#sp-q" });
    var q = FB.$("#sp-q", d.el), box = FB.$(".sp-list", d.el);
    var list = FB.list(box, { rows: ".sp-row", input: q });
    function drawList() {
      var w = CAT.norm(q.value.trim());
      var rows = CAT.SUPPLIERS.filter(function (s) { return !s.inactive && !s.own && (!w || CAT.norm(s.name).indexOf(w) >= 0); });
      box.innerHTML = rows.length ? rows.map(function (s) { var l = CAT.lastApplied(s.id); return '<div class="sp-row" data-sid="' + s.id + '"><span>' + FB.esc(s.name) + '</span><span class="t-detail">' + (l ? "última lista del " + CAT.short(l.date) : "sin listas") + "</span></div>"; }).join("") : '<div class="t-detail" style="padding:10px">No hay un proveedor «' + FB.esc(q.value) + "». Dalo de alta con «Proveedor nuevo».</div>";
      FB.$$(".sp-row", box).forEach(function (r) { r.addEventListener("click", function () { FB.clearMark(); d.close("picked"); o.onPick(r.dataset.sid); }); });
      var f = FB.$(".sp-row", box); if (f) FB.mark(f, list);
    }
    q.addEventListener("input", drawList); drawList();
    var nb = FB.$('[data-a="new"]', d.el);
    if (nb) nb.addEventListener("click", function () { d.close("new"); newSupplier({ name: q.value.trim(), onDone: o.onPick }); });
  }
  function newSupplier(o) {
    o = o || {};
    var body = FB.h('<div style="display:grid;gap:14px">' +
      '<div class="field"><label for="ns-name">Nombre</label><input class="input lg" id="ns-name" autocomplete="off" placeholder="Por ejemplo: Corralón San Martín"><div class="ns-err"></div></div>' +
      '<button class="btn btn-plain sm" data-a="more" data-key="D" style="justify-self:start">' + FB.icon("plus", "icon-s") + "Sus datos, si querés</button>" +
      '<div class="sp-more" hidden>' +
      '<div class="field"><label for="ns-cuit">CUIT <span class="optional">opcional</span></label><input class="input" id="ns-cuit" placeholder="30-11111111-8"></div>' +
      '<div class="field"><label for="ns-seller">Vendedor <span class="optional">opcional</span></label><input class="input" id="ns-seller"></div>' +
      '<div class="field"><label for="ns-phone">Teléfono o WhatsApp <span class="optional">opcional</span></label><input class="input" id="ns-phone" placeholder="11 5555-0100"></div>' +
      '<div class="field"><label for="ns-mail">Correo <span class="optional">opcional</span></label><input class="input" id="ns-mail"></div>' +
      '<div class="field" style="grid-column:1/-1"><label for="ns-note">Nota <span class="optional">opcional</span></label><input class="input" id="ns-note" placeholder="Por ejemplo: pasa los jueves"></div></div></div>');
    var d = FB.dialog({ size: "md", icon: "user-plus", title: "Proveedor nuevo", subtitle: "Alcanza con el nombre: lo demás se completa cuando quieras.", body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-a="save">Dar de alta <span class="hint">Enter</span></button>', focus: "#ns-name" });
    var name = FB.$("#ns-name", d.el), err = FB.$(".ns-err", d.el);
    name.value = o.name || "";
    FB.$('[data-a="more"]', d.el).addEventListener("click", function () { FB.$(".sp-more", d.el).hidden = false; this.remove(); FB.$("#ns-cuit", d.el).focus(); });
    function check() {
      var v = CAT.norm(name.value.trim());
      var same = v && CAT.SUPPLIERS.filter(function (s) { return CAT.norm(s.name) === v; })[0];
      name.classList.toggle("is-invalid", !!same);
      if (!same) { err.innerHTML = ""; return null; }
      if (same.inactive) err.innerHTML = '<div class="error-text" style="align-items:center">' + FB.icon("circle-alert", "icon-s") + "<span>" + FB.esc(same.name) + ' está dado de baja.</span><button class="btn sm" data-a="react">Reactivar</button></div>';
      else err.innerHTML = '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + "Ya hay un proveedor «" + FB.esc(same.name) + "».</div>";
      var r = FB.$('[data-a="react"]', err); if (r) r.addEventListener("click", function () { same.inactive = false; d.close("react"); FB.toast(same.name + " está activo de nuevo", { ok: true }); document.dispatchEvent(new CustomEvent("cat:lists")); if (o.onDone) o.onDone(same.id); });
      return same;
    }
    name.addEventListener("input", check); check();
    function save() {
      var v = name.value.trim();
      if (!v) { name.classList.add("is-invalid"); err.innerHTML = '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + "Escribí el nombre.</div>"; name.focus(); return; }
      if (check()) { name.focus(); return; }
      var id = "n" + Date.now().toString(36);
      var g = function (s) { var x = FB.$(s, d.el); return x ? x.value.trim() : ""; };
      var s = { id: id, name: v, cuit: g("#ns-cuit"), seller: g("#ns-seller"), phone: g("#ns-phone"), whatsapp: false, email: g("#ns-mail"), note: g("#ns-note"), terms: 0, vatIncluded: false, discounts: [], defaultVat: 21, currency: "ARS", onChange: "recalc", isNew: true };
      CAT.SUPPLIERS.push(s); CAT.SUP[id] = s;
      d.close("saved");
      FB.toast("Se dio de alta " + v, { ok: true });
      document.dispatchEvent(new CustomEvent("cat:lists"));
      if (o.onDone) o.onDone(id);
    }
    FB.$('[data-a="save"]', d.el).addEventListener("click", save);
    name.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); save(); } });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; CAT = window.CAT; $ = FB.$; $$ = FB.$$;
    if (!FB.ext.installed("ai-readers")) { aiMode = "noext"; SAMPLES.forEach(function (s) { if (s.ai) s.what = "Formato nuevo: ningún lector la reconoce"; }); }   // 00 · R12.2
    FB.openUpload = openUpload; FB.pickSupplier = pickSupplier; FB.newSupplier = newSupplier; FB.dropUpload = dropFile;
    // Alt G: completa o solo cambios de la subida más nueva
    document.addEventListener("keydown", function (e) {
      if (!e.altKey || e.code !== "KeyG" || !ups.length || FB.top()) return;
      e.preventDefault(); var u = ups[0]; u.kind = u.kind === "full" ? "changes" : "full"; drawOne(u);
    });
    if (FB.can("loadLists") && aiMode !== "noext") FB.addState({ id: "ai", label: "La IA, si hay que escribir un lector", value: aiMode, options: [["ok", "Andando"], ["cap", "Se alcanzó el tope"], ["nokey", "Falta la clave"], ["credit", "Sin crédito"], ["down", "Claude no contesta"]], onChange: function (v) { aiMode = v; } });
  });
})();
