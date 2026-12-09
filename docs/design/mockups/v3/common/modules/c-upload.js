/* upload-price-list · Subir una lista (08 · pantalla 2, R4)
   La lista llega en un sobre y entra por la ranura de bronce de la puerta. Cada sobre que entra queda en la mesa
   de entrada, con su avance: primero entra por la ranura (la subida), después una lupa baja por la planilla
   renglón por renglón (la lectura). Mientras tanto se ve de quién es (el sello del proveedor, o la pregunta) y la
   palanca «Lista completa / Solo cambios». Se puede seguir trabajando: los sobres se ven siempre.

     V3.C3.upload.mount(el)          dónde va la mesa de entrada (si no, flota en una esquina)
     V3.C3.upload.pick({ sid })      abre la ranura para elegir el archivo (sid: el proveedor ya elegido)
     V3.C3.upload.drop(el)           soltar un archivo sobre el elemento */
(function () {
  "use strict";
  var V3 = window.V3, C3 = V3.C3, CAT = window.CAT, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, PH = V3.device === "phone";
  var api = C3.upload = {}, tray = null, seq = 0;
  /* Los archivos de ejemplo (la maqueta no tiene archivos de verdad) */
  var FILES = [
    { name: "Bulonera Centro - Lista 05-12-2026.xlsx", size: "2,1 MB", by: "reader", sid: "bul", rows: 1240 },
    { name: "precios_moreno_dic.csv", size: "380 KB", by: "name", sid: "ele", rows: 312 },
    { name: "lista nueva proveedor.xlsx", size: "860 KB", by: "none", rows: 486, ai: true },
    { name: "Aceros 2027 completa.xlsx", size: "24 MB", by: "reader", sid: "ace", rows: 180000, big: true },
    { name: "norte_dic.pdf", size: "1,2 MB", by: "name", sid: "dis", rows: 0, unreadable: "Es un PDF con dos columnas de precio y la IA alcanzó el tope de este mes: no hay lector que lo entienda." },
    { name: "Delta escaneada.pdf", size: "6,4 MB", reject: "Es un PDF escaneado (una foto de la lista): pedile la lista en Excel o en un PDF con texto." },
    { name: "foto de la lista.jpg", size: "3,3 MB", reject: "No es una planilla: tiene que ser Excel (.xlsx o .xls), CSV o PDF con texto." },
    { name: "lista enorme.xlsx", size: "41 MB", reject: "Pesa 41 MB y el máximo es 30 MB. Pedile al proveedor una lista más liviana, o que la parta en dos." }
  ];
  function ext(n) { return n.split(".").pop().toUpperCase(); }

  api.mount = function (el) { tray = el; draw(); };
  function trayEl() {
    if (tray && document.body.contains(tray)) return tray;
    var f = $(".c-inbox-float"); if (!f) { f = h('<div class="c-inbox-float"></div>'); document.body.appendChild(f); }
    return f;
  }
  var jobs = [];
  function draw() {
    var t = trayEl();
    if (!jobs.length) { t.innerHTML = tray ? '<div class="c-inbox-empty muted small">' + icon("mail") + "Lo que subas aparece acá con su avance, y podés seguir trabajando.</div>" : ""; t.classList.toggle("is-empty", true); return; }
    t.classList.toggle("is-empty", false); var e0 = $(".c-inbox-empty", t); if (e0) e0.remove();
    jobs.forEach(function (j) { if (!j.el || !t.contains(j.el)) { j.el = h('<div class="c-env card"></div>'); t.insertBefore(j.el, t.firstChild); } paint(j); });
  }

  /* ---------------- La ranura: elegir el archivo ---------------- */
  api.pick = function (o) {
    o = o || {};
    var sup = o.sid ? CAT.SUP[o.sid] : null;
    var s = V3.sheet({ title: sup ? "Subir la lista de " + sup.name : "Subir una lista", width: 640, cls: "c-pick-sheet", icon: '<span class="c-sheet-ico">' + C3.art.envelope("") + "</span>",
      body: '<div class="c-door"><div class="c-slot-big">' + C3.art.slot() + '</div><p>' + (sup ? "No hace falta decir nada más: es de <b>" + esc(sup.name) + "</b>." : PH ? "Elegí el archivo: el sistema se da cuenta de quién es." : "Elegí el archivo, o soltalo sobre la ranura: el sistema se da cuenta de quién es.") + "</p>" +
        '<button class="btn main lg" data-choose data-key="E">' + icon("download") + "Elegir el archivo</button><small class=\"muted\">Excel, CSV o PDF con texto · hasta 30 MB</small></div>" +
        '<div class="c-samples"><div class="c-samples-ttl">Maqueta · archivos de ejemplo para probar</div>' + FILES.map(function (f, i) {
          return '<button class="c-file" data-f="' + i + '"><span class="c-file-ext e-' + ext(f.name).toLowerCase() + '">' + ext(f.name) + "</span><span><b>" + esc(f.name) + "</b><small>" + f.size + "</small></span></button>";
        }).join("") + "</div>", foot: false });
    $("[data-choose]", s.el).onclick = function () { s.el.querySelector(".c-samples").classList.add("anim-pop"); V3.note("En la maqueta, elegí uno de los archivos de ejemplo."); };
    $$("[data-f]", s.el).forEach(function (b) { b.onclick = function () { var f = FILES[+b.getAttribute("data-f")]; s.close("pick"); setTimeout(function () { start(f, o.sid); }, 200); }; });
    return s;
  };
  api.drop = function (el, sid) {
    if (PH) return;
    var over = h('<div class="c-drop"><div class="c-drop-in">' + C3.art.slot() + '<b class="hand">Soltalo en la ranura</b></div></div>');
    el.addEventListener("dragover", function (e) { e.preventDefault(); if (!over.parentNode) el.appendChild(over); });
    over.addEventListener("dragleave", function () { over.remove(); });
    el.addEventListener("drop", function (e) { e.preventDefault(); over.remove(); start(FILES[0], sid); });
  };
  api.demo = function (i, sid, phase) { var j = start(FILES[i], sid, true); if (phase) { j.phase = phase; j.pct = 100; j.read = phase === "done" ? j.f.rows : Math.round(j.f.rows / 2); paint(j); } return j; };

  /* ---------------- Un sobre en camino ---------------- */
  function start(f, sid, quiet) {
    if (f.reject) { V3.sheet({ title: "Esta no se puede subir", width: 480, cls: "c-reject", body: '<div class="c-rej">' + C3.art.envelope("bad") + "<div><b>" + esc(f.name) + "</b><p>" + esc(f.reject) + '</p><p class="muted small">No se subió nada.</p></div></div>', foot: false }); return null; }
    var j = { id: ++seq, f: f, phase: "up", pct: 0, read: 0, kind: "full", sid: sid || (f.by === "reader" ? f.sid : null), ask: !sid && f.by === "name" ? f.sid : null, pickSup: !sid && f.by === "none", queued: V3.S["case"] === "upload-queued" };
    jobs.push(j); draw();
    if (!quiet) { var t = trayEl(); t.classList.remove("c-gulp"); void t.offsetWidth; t.classList.add("c-gulp"); }
    tick(j);
    return j;
  }
  function tick(j) {
    clearTimeout(j.t);
    if (j.phase === "up") { j.pct = Math.min(100, j.pct + 22); if (j.pct >= 100) j.phase = j.f.big ? "big" : j.queued ? "queued" : j.f.ai && !j.sid ? "ai" : "read"; }
    else if (j.phase === "read") { j.read = Math.min(j.f.rows, j.read + Math.ceil(j.f.rows / 6)); if (j.f.unreadable && j.read > 0) j.phase = "bad"; else if (j.read >= j.f.rows) j.phase = (j.ask || j.pickSup) ? "who" : "done"; }
    else if (j.phase === "ai") { j.aiStep = (j.aiStep || 0) + 1; if (j.aiStep > 3) j.phase = "question"; }
    paint(j);
    if (j.phase === "done") { V3.note('La lista de ' + esc(supName(j)) + ' está lista. <button class="link" data-gowith="price-list-review" data-list="bul-1205">Ver qué cambia</button>'); return; }
    if (["up", "read", "ai"].indexOf(j.phase) >= 0) j.t = setTimeout(function () { tick(j); }, 650);
  }
  function supName(j) { var s = CAT.SUP[j.sid || j.ask]; return s ? s.name : "este proveedor"; }
  function cancel(j) {
    clearTimeout(j.t); j.el.classList.add("anim-crumple");
    var msg = j.phase === "up" ? "Cancelaste la subida: no quedó nada." : j.phase === "done" || j.phase === "who" || j.phase === "read" ? "Cancelaste la lectura: la lista quedó descartada y su archivo, guardado." : "Cancelado.";
    setTimeout(function () { jobs = jobs.filter(function (x) { return x !== j; }); j.el.remove(); draw(); V3.note(msg); }, 480);
  }
  function paint(j) {
    if (!j.el) return;
    var f = j.f, sup = j.sid ? CAT.SUP[j.sid] : null, waiting = sup && CAT.pendingOf(sup.id) && CAT.pendingOf(sup.id).status === "waiting";
    var who;
    if (j.sid) who = '<div class="c-who"><span class="c-supstamp">' + esc(sup.name) + "</span>" + (f.by === "reader" && j.phase !== "up" ? '<small class="muted">Lo reconoció su lector</small>' : "") + '<button class="btn sm ghost" data-chg>Cambiar</button></div>';
    else if (j.ask) who = '<div class="c-who ask"><b>¿Es de ' + esc(CAT.SUP[j.ask].name) + '?</b><button class="btn sm" data-yes>Sí</button><button class="btn sm ghost" data-no>No, es de otro</button></div>';
    else who = '<div class="c-who ask"><b>¿De quién es?</b><button class="btn sm" data-chg>Elegir el proveedor</button></div>';
    var prog;
    if (j.phase === "up") prog = '<div class="c-prog"><span class="c-mini-env">' + C3.art.envelope("") + '</span><div class="c-pbar"><span style="transform:scaleX(' + j.pct / 100 + ')"></span></div><small>Subiendo · ' + j.pct + " %</small></div>";
    else if (j.phase === "read" || j.phase === "who" || j.phase === "done") prog = '<div class="c-prog"><span class="c-sheetmini' + (j.phase === "read" ? " run" : "") + '"><i></i><i></i><i></i><i></i><i></i><span class="c-loupe"></span></span><div class="c-pbar"><span style="transform:scaleX(' + (j.read / f.rows) + ')"></span></div><small>' + (j.phase === "read" ? "Leyendo · " : "Leyó ") + V3.num(j.read) + " de " + V3.num(f.rows) + " filas</small></div>";
    else if (j.phase === "ai") prog = '<div class="c-prog"><span class="c-pencil">' + icon("pencil") + "</span><small>La IA está escribiendo el lector · intento " + Math.min(3, j.aiStep || 1) + " de 3</small></div>";
    else if (j.phase === "question") prog = '<div class="c-prog warn"><span class="c-mini-env">' + C3.art.envelope("ask") + '</span><small><b>La IA tiene una pregunta</b> sobre la planilla.</small><button class="btn sm" data-chat>' + icon("chat") + "Contestar</button></div>";
    else if (j.phase === "big") prog = '<div class="c-prog warn"><small><b>Tiene ' + V3.num(f.rows) + " filas:</b> leerla puede tardar unos minutos.</small><button class=\"btn sm\" data-go-big>Leer igual</button></div>";
    else if (j.phase === "queued") prog = '<div class="c-prog warn"><small>Se está aplicando otra lista de ' + esc(supName(j)) + ": esta espera su turno y sigue sola.</small></div>";
    else if (j.phase === "bad") prog = '<div class="c-prog bad"><span class="c-mini-env">' + C3.art.envelope("bad") + "</span><small><b>No se pudo leer.</b> " + esc(f.unreadable) + " Quedó guardada y hay una anomalía para que alguien la mire.</small></div>";
    var lever = '<div class="c-lever" role="radiogroup"><button class="' + (j.kind === "full" ? "is-on" : "") + '" data-kind="full" role="radio" aria-checked="' + (j.kind === "full") + '">Lista completa</button><button class="' + (j.kind === "changes" ? "is-on" : "") + '" data-kind="changes" role="radio" aria-checked="' + (j.kind === "changes") + '">Solo cambios</button></div>' +
      (j.kind === "changes" ? '<small class="muted c-lever-note">Una lista de solo cambios no da de baja nada.</small>' : "");
    j.el.className = "c-env card phase-" + j.phase;
    j.el.innerHTML = '<div class="c-env-head"><span class="c-file-ext e-' + ext(f.name).toLowerCase() + '">' + ext(f.name) + '</span><b class="c-env-name">' + esc(f.name) + '</b><button class="btn icon round sm" data-x title="Cancelar">' + icon("x") + "</button></div>" +
      (j.phase === "bad" ? "" : who) + prog + (["bad", "question", "big"].indexOf(j.phase) >= 0 ? "" : lever) +
      (waiting && j.phase !== "bad" ? '<div class="c-env-warn">' + icon("warning") + "Ya tenía una lista en espera (del " + CAT.short(CAT.pendingOf(sup.id).date) + "): esta la reemplaza.</div>" : "") +
      (j.phase === "done" ? '<button class="btn sm c-env-go" data-gowith="price-list-review" data-list="bul-1205">' + icon("eye") + "Ver qué cambia</button>" : "");
    $("[data-x]", j.el).onclick = function () { cancel(j); };
    $$("[data-kind]", j.el).forEach(function (b) { b.onclick = function () { j.kind = b.getAttribute("data-kind"); paint(j); }; });
    var y = $("[data-yes]", j.el); if (y) y.onclick = function () { j.sid = j.ask; j.ask = null; if (j.phase === "who") j.phase = "done"; paint(j); if (j.phase === "done") tick(j); };
    var n = $("[data-no]", j.el); if (n) n.onclick = function () { choose(j); };
    var c = $("[data-chg]", j.el); if (c) c.onclick = function () { choose(j); };
    var ch = $("[data-chat]", j.el); if (ch) ch.onclick = function () { C3.readerChat("her-1207"); };
    var bg = $("[data-go-big]", j.el); if (bg) bg.onclick = function () { j.phase = "read"; tick(j); };
  }
  /* Elegir el proveedor de la lista, con buscador y «Proveedor nuevo» (R4.3) */
  function choose(j) {
    var newOk = V3.can("Cargar listas");
    var s = V3.sheet({ title: "¿De quién es la lista?", width: 520, cls: "c-choose", body: '<label class="field">' + icon("search") + '<input placeholder="Buscar el proveedor" data-autofocus></label><div class="c-choose-list" id="c-cl"></div>' +
      (newOk ? '<div class="c-newsup"><label class="field">' + icon("plus") + '<input id="c-ns" placeholder="Proveedor nuevo: su nombre"></label><button class="btn" data-new>Darlo de alta</button></div><div id="c-ns-err"></div>' : ""), foot: false });
    var inp = $("input", s.el), box = $("#c-cl", s.el);
    function d() { var q = CAT.norm(inp.value); box.innerHTML = CAT.SUPPLIERS.filter(function (x) { return !x.inactive && !x.own && CAT.norm(x.name).indexOf(q) >= 0; }).map(function (x) { return '<button class="c-folder-mini" data-s="' + x.id + '"><span class="c-tab-mini">' + esc(x.name) + "</span></button>"; }).join(""); $$("[data-s]", box).forEach(function (b) { b.onclick = function () { j.sid = b.getAttribute("data-s"); j.ask = null; j.pickSup = false; s.close(); if (j.phase === "who") { j.phase = "done"; tick(j); } else paint(j); if (j.phase === "ai") V3.note("Se vuelve a leer como de " + supName(j) + "."); }; }); }
    inp.addEventListener("input", d); d();
    var nb = $("[data-new]", s.el); if (nb) nb.onclick = function () {
      var v = $("#c-ns", s.el).value.trim(), err = $("#c-ns-err", s.el); err.innerHTML = "";
      if (!v) { err.innerHTML = '<p class="err-note">' + icon("warning") + "Escribí su nombre.</p>"; return; }
      var dup = CAT.SUPPLIERS.filter(function (x) { return CAT.norm(x.name) === CAT.norm(v); })[0];
      if (dup && dup.inactive) { err.innerHTML = '<p class="err-note">' + icon("warning") + "«" + esc(dup.name) + '» está dado de baja. <button class="btn sm" data-react>Reactivar</button></p>'; $("[data-react]", err).onclick = function () { s.close(); V3.done("Reactivaste " + esc(dup.name) + ".", function () {}); }; return; }
      if (dup) { err.innerHTML = '<p class="err-note">' + icon("warning") + "Ya hay un proveedor con ese nombre.</p>"; return; }
      s.close(); j.sid = "new"; CAT.SUP["new"] = { id: "new", name: v }; j.ask = null; j.pickSup = false; if (j.phase === "who") { j.phase = "done"; tick(j); } else paint(j); V3.done("Diste de alta a " + esc(v) + ".", function () {});
    };
  }
})();
