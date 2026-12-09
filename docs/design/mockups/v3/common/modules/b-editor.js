/* process-editor · El editor (17 · pantalla 3): el borrador de un proceso.
   El tablero en borrador, en lápiz sobre el mostrador, con el sello BORRADOR. Al costado, la caja de herramientas:
   dos sellos de goma para agregar (el casillero y el cartel de cruce), la ficha de lo elegido (lo que dice, quién
   lo hace con su ficha de color, mover antes o después, la goma para borrar; del otro lado, las respuestas y a
   dónde va la flecha) y la nota de lo que falta para publicar. Arriba, cuántos casilleros se usaron de la bolsa,
   cuándo se guardó, «Deshacer», «Rehacer» y «Publicar». En el celular: se toca un casillero y se elige qué hacer;
   nada pide arrastrar (R4.5). */
(function () {
  "use strict";
  var V3 = window.V3, VB = window.VB, F = VB.flow, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, S = V3.S, PH = V3.device === "phone";
  var C = S["case"];
  var p = F.current("close-cash");
  var g = p.draft ? F.clone(p.draft) : p.live ? F.clone(p.live) : { start: null, nodes: [], colors: {} };
  var MAXN = C === "full" ? g.nodes.length : F.MAX.nodes;
  var Z = null, hist = [], fut = [], sel = null, api = null, main, viewLive = false, savedAt = "recién", saveFail = C === "savefail", other = C === "other";
  if (C === "missing") { p = F.get("order"); g = F.clone(p.draft); }

  V3.screen({
    id: "process-editor", drawer: "processes", room: "more", title: PH ? "Borrador" : "El editor", perm: "Dibujar procesos", needsNet: true,
    cases: [["missing", "Le falta algo para publicar"], ["savefail", "No se pudo guardar"], ["other", "Otra persona cambió el borrador"], ["full", "Llegó al tope de casilleros"], ["publish", "Publicando"], ["decision", "Agregando después de un cruce"]],
    render: function (m) {
      main = m; m.classList.add("b-proc", "b-editor");
      m.appendChild(h('<header class="b-ptop b-etop" style="--bc:' + F.boxColor(p) + '"><button class="b-backtag" data-back>' + icon("back") + (PH ? "" : "Salir del editor") + "</button>" +
        '<div class="b-ptitle"><span class="b-draft-stamp">BORRADOR</span>' + (PH ? "<b>" + esc(p.name) + "</b>" : '<h2 class="hand">' + esc(p.name) + "</h2>") + '<small id="saved"></small></div>' +
        '<div class="b-bag" id="bag"></div>' +
        '<div class="b-etools">' + (PH ? "" : '<button class="btn icon" data-undo title="Deshacer (Ctrl + Z)">' + icon("undo") + '</button><button class="btn icon b-redo" data-redo title="Rehacer (Ctrl + Y)">' + icon("undo") + "</button>") +
        (PH ? "" : '<button class="btn main" data-key="U" data-pub>' + icon("check") + "Publicar</button>") + "</div></header>"));
      if (other) m.appendChild(h('<div class="b-banner amber">' + icon("people") + "<span><b>Héctor Bustos cambió este borrador recién</b> y tu último cambio no se guardó. Este es el borrador como quedó: seguí desde acá.</span><button class=\"btn sm\" data-okother>Entendido</button></div>"));
      var body = h('<div class="b-ebody"><section class="b-table pencil"><div class="b-board-box" id="bb"></div><div class="b-livebar" id="livebar" hidden></div></section>' + (PH ? "" : '<aside class="b-toolbox" id="tb"></aside>') + "</div>");
      m.appendChild(body);
      if (PH) m.appendChild(h('<div class="b-ph-foot b-efoot"><button class="btn icon" data-undo title="Deshacer">' + icon("undo") + '</button><button class="btn icon b-redo" data-redo title="Rehacer">' + icon("undo") + "</button>" +
        '<button class="btn" data-addend>' + icon("plus") + 'Paso</button><button class="btn main" data-pub>' + icon("check") + "Publicar</button></div>"));
      var cj = V3.cajon([{ title: "El borrador", items: [
        p.live ? { label: viewLiveLabel(), icon: "eye", onClick: toggleLive } : null,
        { label: "Bajar el borrador", icon: "download", sub: "Imagen o PDF, marcado «Borrador»", onClick: downloadDraft },
        p.adapted ? { label: "Ver el que trae la aplicación", icon: "box", onClick: showApp } : null,
        p.live ? { label: "Descartar el borrador", icon: "trash", needsNet: true, onClick: discard } : { label: "Borrar el proceso", icon: "trash", needsNet: true, onClick: delProc }
      ].filter(Boolean) }]);
      (PH ? $(".b-efoot", m) : $(".b-etools", m)).appendChild(cj);
      $("[data-back]", m).onclick = function () { location.href = p.live ? F.link("process", p.id) : "../processes/index.html" + V3.carry(); };
      $$("[data-undo]", m).forEach(function (b) { b.onclick = undo; });
      $$("[data-redo]", m).forEach(function (b) { b.onclick = redo; });
      $$("[data-pub]", m).forEach(function (b) { b.onclick = publish; });
      var ae = $("[data-addend]", m); if (ae) ae.onclick = function () { sel = null; add("step"); };
      var ok = $("[data-okother]", m); if (ok) ok.onclick = function () { other = false; ok.closest(".b-banner").remove(); };
      redraw(true);
      if (!PH) document.addEventListener("keydown", keys, true);
      if (C === "publish") setTimeout(publish, 350);
      if (C === "decision") { sel = "c3"; redraw(); setTimeout(function () { add("step"); }, 350); }
      if (!PH && !sel && g.start && C !== "missing") { sel = g.start; redraw(); }
    }
  });
  function viewLiveLabel() { return "Ver la vigente"; }

  /* ---------------- Dibujar ---------------- */
  function redraw(first) {
    var miss = F.missing(g), bad = {}; miss.forEach(function (x) { if (x.id) bad[x.id] = 1; });
    api = F.board($("#bb", main), viewLive ? p.live : g, { zoom: Z || 1, onZoom: function (z) { Z = z; }, sel: viewLive ? null : sel, draft: !viewLive, bad: viewLive ? {} : bad, onSelect: function (id) { if (!viewLive) { sel = id; toolbox(); } },
      onTap: function (id) { if (PH && !viewLive) nodeSheet(id); }, emptyText: "Tocá «Paso» para poner el primer casillero: va a ser la salida y la llegada." });
    if (first || !Z) setTimeout(function () { api.fit(PH ? 0.6 : 0.62); }, 0);
    if (sel && !viewLive) api.sel(sel, true);
    var lb = $("#livebar", main); lb.hidden = !viewLive;
    lb.innerHTML = viewLive ? '<span class="b-live-stamp">VIGENTE</span><span>Esto es lo que ven todos hoy.</span><button class="btn sm" data-backdraft>' + icon("pencil") + "Volver al borrador</button>" : "";
    var bd = $("[data-backdraft]", lb); if (bd) bd.onclick = toggleLive;
    var n = g.nodes.length;
    $("#bag", main).innerHTML = '<span class="b-bag-art">' + F.pawn("#c8432b") + F.pawn("#f2c230") + '</span><span><b>' + n + " de " + MAXN + "</b><small>casilleros y cruces</small></span>";
    $("#bag", main).classList.toggle("full", n >= MAXN);
    var sv = $("#saved", main);
    sv.innerHTML = saveFail ? '<span class="b-savefail">' + icon("warning") + 'No se pudo guardar. Lo dibujado sigue acá. <button class="btn sm" data-resave>' + icon("refresh") + "Reintentar</button></span>" : icon("check") + " Guardado " + savedAt;
    var rs = $("[data-resave]", sv); if (rs) rs.onclick = function () { V3.busy(rs, 900, "Guardando…").then(function () { saveFail = false; savedAt = "recién, 11:58"; redraw(); }); };
    $$("[data-undo]", main).forEach(function (b) { b.disabled = !hist.length || viewLive; });
    $$("[data-redo]", main).forEach(function (b) { b.disabled = !fut.length || viewLive; });
    $$("[data-pub]", main).forEach(function (b) { b.classList.toggle("is-off", !!miss.length || viewLive); if (miss.length && !viewLive) b.setAttribute("data-miss", "Faltan " + miss.length); else b.removeAttribute("data-miss"); b.title = miss.length ? "Falta: " + miss[0].t : "Publicar: lo van a ver todos"; });
    toolbox();
  }
  function change(fn) {
    if (viewLive) return;
    hist.push(F.clone(g)); fut = [];
    var r = fn();
    savedAt = "recién, 11:58";
    redraw();
    return r;
  }
  function undo() { if (!hist.length) return; fut.push(F.clone(g)); g = hist.pop(); if (sel && !F.byId(g)[sel]) sel = null; redraw(); V3.note("Deshecho."); }
  function redo() { if (!fut.length) return; hist.push(F.clone(g)); g = fut.pop(); redraw(); V3.note("Rehecho."); }

  /* ---------------- La caja de herramientas (computadora) ---------------- */
  function toolbox() {
    var tb = $("#tb", main); if (!tb) return;
    var N = F.byId(g), n = sel && N[sel], miss = F.missing(g);
    if (viewLive) { tb.innerHTML = '<div class="b-tb-note">' + icon("eye") + "Mirando la vigente: para cambiar, volvé al borrador.</div>"; return; }
    var html = '<div class="b-stamps"><span class="b-tb-h">Agregar ' + (n ? "después de lo elegido" : "al final") + '</span><div class="b-stamp-row">' +
      '<button class="b-rstamp" data-add="step" data-key="P"><span class="b-rs-handle"></span><span class="b-rs-face sq"></span><b>Un paso</b></button>' +
      '<button class="b-rstamp" data-add="dec" data-key="D"><span class="b-rs-handle"></span><span class="b-rs-face dia"></span><b>Una decisión</b></button></div></div>';
    if (n) html += '<div class="b-card-slot" id="card"></div>';
    else html += '<div class="b-tb-note">' + icon("hand") + "Tocá un casillero del tablero (o usá las flechas) para cambiarlo.</div>";
    html += '<div class="b-missing' + (miss.length ? "" : " ok") + '"><span class="b-pin"></span><b class="hand">' + (miss.length ? "Falta para publicar" : "Listo para publicar") + "</b>" +
      (miss.length ? "<ul>" + miss.slice(0, 5).map(function (x, i) { return '<li><button data-miss="' + i + '">' + esc(x.t) + "</button></li>"; }).join("") + (miss.length > 5 ? "<li>y " + (miss.length - 5) + " más</li>" : "") + "</ul>" : "<p>No le falta nada. Publicar lo pone como vigente para todos.</p>") + "</div>";
    tb.innerHTML = html;
    $$("[data-add]", tb).forEach(function (b) { b.onclick = function () { add(b.getAttribute("data-add")); }; });
    $$("[data-miss]", tb).forEach(function (b) { b.onclick = function () { var x = miss[+b.getAttribute("data-miss")]; if (x.id) { sel = x.id; api.sel(sel, true); toolbox(); var t = $("#card input", main); if (t) t.focus(); } }; });
    if (n) $("#card", tb).appendChild(card(n));
  }
  /* La ficha de lo elegido: adelante, lo que dice y quién; atrás, respuestas y flecha */
  function card(n) {
    var roles = F.roles(g);
    var front = '<span class="b-card-kind">' + (n.kind === "step" ? "Casillero" : "Cartel de cruce") + (n.id === g.start ? " · SALIDA" : "") + "</span>" +
      '<label class="b-lbl">' + (n.kind === "step" ? "Lo que se hace" : "La pregunta") + ' <small id="cnt">' + (n.text || "").length + " de " + F.MAX.text + '</small></label><label class="field b-ctext"><input id="ctext" maxlength="' + (F.MAX.text + 5) + '" value="' + esc(n.text) + '" placeholder="' + (n.kind === "step" ? "Por ejemplo: Contar el efectivo" : "Por ejemplo: ¿Hay conexión?") + '"></label><div class="b-err" id="cerr" hidden></div>' +
      (n.kind === "step" ? '<label class="b-lbl">Quién lo hace <small>un rol o un puesto, no un nombre</small></label><label class="field b-cwho"><span class="b-cwho-pawn">' + F.pawn(F.pawnColor(g, n.who)) + '</span><input id="cwho" maxlength="' + F.MAX.who + '" value="' + esc(n.who) + '" placeholder="Por ejemplo: Quien atiende"></label>' +
        '<div class="b-who-sugg">' + roles.filter(function (r) { return r !== n.who; }).map(function (r) { return '<button class="b-role-chip" data-role="' + esc(r) + '">' + F.pawn(F.pawnColor(g, r)) + esc(r) + "</button>"; }).join("") + '</div><div class="b-err" id="werr" hidden></div>' : "") +
      '<div class="b-card-acts">' + (n.kind === "step" ? '<button class="btn sm" data-mv="-1" ' + (F.ops.canMove(g, n.id, -1) ? "" : "disabled") + ' title="Alt + ↑">' + icon("back") + 'Antes</button><button class="btn sm" data-mv="1" ' + (F.ops.canMove(g, n.id, 1) ? "" : "disabled") + ' title="Alt + ↓">Después' + icon("next") + "</button>" :
        '<span class="muted small">Un cruce no se mueve.</span>') + '<button class="btn sm b-eraser" data-key="B" data-del>' + icon("trash") + "Borrar</button></div>";
    var el = V3.flipRow(front, [], { cls: "b-ecard" });
    var back = $(".face.back", el);
    back.innerHTML = '<div class="back-title"><span>' + (n.kind === "dec" ? "Las respuestas y a dónde van" : "A dónde va la flecha") + '</span><button class="btn ghost sm" data-unflip>' + icon("flip") + "Dar vuelta</button></div>" + backHtml(n);
    $(".face.front", el).insertAdjacentHTML("beforeend", '<button class="dogear" data-flip title="Dar vuelta: ' + (n.kind === "dec" ? "las respuestas" : "a dónde va la flecha") + '"><span class="sr">Dar vuelta</span></button>');
    var t = $("#ctext", el);
    t.addEventListener("input", function () { var c = $("#cnt", el); c.textContent = t.value.length + " de " + F.MAX.text; var e = $("#cerr", el); var over = t.value.length > F.MAX.text; e.hidden = !over; e.innerHTML = over ? icon("warning") + "<span>Hasta " + F.MAX.text + " letras.</span>" : ""; });
    t.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); t.blur(); } if (e.key === "Escape") { e.stopPropagation(); t.value = n.text; t.blur(); } });
    t.addEventListener("change", function () { var v = t.value.trim(); if (v.length > F.MAX.text) return; if (v === n.text) return; change(function () { F.byId(g)[n.id].text = v; }); });
    var w = $("#cwho", el);
    if (w) {
      w.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); w.blur(); } });
      w.addEventListener("change", function () { setWho(n, w.value.trim(), el); });
      $$("[data-role]", el).forEach(function (b) { b.onclick = function () { setWho(n, b.getAttribute("data-role"), el); }; });
    }
    $$("[data-mv]", el).forEach(function (b) { b.onclick = function () { move(+b.getAttribute("data-mv")); }; });
    $("[data-del]", el).onclick = function () { del(n.id); };
    wireBack(n, back);
    return el;
  }
  function backHtml(n) {
    var others = g.nodes.filter(function (x) { return x.id !== n.id; });
    function sel_(cur, attr) { return '<select ' + attr + '><option value="">— ningún lado —</option>' + others.map(function (x) { return '<option value="' + x.id + '"' + (x.id === cur ? " selected" : "") + ">" + esc((x.kind === "dec" ? "¿ " : "") + (x.text || "(sin texto)")) + "</option>"; }).join("") + "</select>"; }
    if (n.kind === "step") return '<label class="b-lbl">Después de este casillero se va a</label><label class="field b-sel">' + sel_(n.next, "data-next") + "</label>" + '<p class="muted small">Sin destino, este casillero es una LLEGADA.</p>';
    return '<div class="b-answers">' + n.outs.map(function (o, i) {
      return '<div class="b-ans"><span class="b-flagmini"></span><input data-al="' + i + '" maxlength="' + F.MAX.ans + '" value="' + esc(o.label) + '" placeholder="Respuesta"><span class="b-arrow">' + icon("next") + "</span>" + sel_(o.to, 'data-at="' + i + '"') +
        (n.outs.length > 2 ? '<button class="btn icon round sm" data-ar="' + i + '" title="Quitar la respuesta">' + icon("x") + "</button>" : "") + "</div>";
    }).join("") + '<button class="btn sm" data-aadd>' + icon("plus") + "Agregar una respuesta</button></div>";
  }
  function wireBack(n, back) {
    var nx = $("[data-next]", back); if (nx) nx.onchange = function () { var v = nx.value || null; change(function () { F.byId(g)[n.id].next = v; }); V3.note("La flecha ahora va " + (v ? "a «" + esc(F.byId(g)[v].text || "sin texto") + "»." : "a ningún lado: es una llegada.")); };
    $$("[data-al]", back).forEach(function (inp) { inp.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); inp.blur(); } }; inp.onchange = function () { var i = +inp.getAttribute("data-al"), v = inp.value.trim(); change(function () { F.byId(g)[n.id].outs[i].label = v; }); }; });
    $$("[data-at]", back).forEach(function (s) { s.onchange = function () { var i = +s.getAttribute("data-at"), v = s.value || null; change(function () { F.byId(g)[n.id].outs[i].to = v; }); }; });
    $$("[data-ar]", back).forEach(function (b) { b.onclick = function () { var i = +b.getAttribute("data-ar"); change(function () { F.byId(g)[n.id].outs.splice(i, 1); }); }; });
    var aa = $("[data-aadd]", back); if (aa) aa.onclick = function () { change(function () { F.byId(g)[n.id].outs.push({ label: "", to: null }); }); };
  }
  function setWho(n, v, el) {
    if (v === n.who) return;
    var e = el ? $("#werr", el) : null;
    if (v && F.roles(g).indexOf(v) < 0 && F.roles(g).length >= 5) {
      var msg = "Ya juegan cinco roles y hay cinco fichas: el sexto no se puede elegir. Usá uno de los que ya están.";
      if (e) { e.hidden = false; e.innerHTML = icon("warning") + "<span>" + msg + "</span>"; } else V3.note(msg);
      return;
    }
    change(function () { F.byId(g)[n.id].who = v; F.colorFor(g, v); });
  }

  /* ---------------- Los cambios ---------------- */
  function add(kind, outIdx) {
    if (g.nodes.length >= MAXN) { V3.note("Llegaste al tope de " + MAXN + " casilleros y cruces, el que fijó Administración."); var b = $("#bag", main); if (b) { b.classList.remove("anim-shake"); void b.offsetWidth; b.classList.add("anim-shake"); } return; }
    var N = F.byId(g), a = sel && N[sel];
    if (a && a.kind === "dec" && outIdx == null) { whichAnswer(a, kind); return; }
    var id = change(function () { return F.ops.add(g, kind, a ? a.id : null, outIdx); });
    sel = id; redraw();
    var el = $('.b-n[data-n="' + id + '"]', main); if (el) el.classList.add("anim-place");
    if (PH) setTimeout(function () { nodeSheet(id); }, 250); else setTimeout(function () { var t = $("#ctext", main); if (t) t.focus(); }, 60);
  }
  function whichAnswer(a, kind) {
    var s = V3.sheet({ title: "¿Después de qué respuesta?", width: 460, foot: false,
      body: '<p class="muted">«' + esc(a.text || "La decisión") + "»</p>" + '<div class="b-ans-pick">' + a.outs.map(function (o, i) { return '<button class="b-hangtag" data-i="' + i + '"><span class="hole"></span><b>' + esc(o.label || "(sin texto)") + "</b></button>"; }).join("") + "</div>" });
    $$("[data-i]", s.el).forEach(function (b, k) { b.onclick = function () { s.close(); add(kind, +b.getAttribute("data-i")); }; if (!k && !PH) setTimeout(function () { b.focus(); }, 80); });
  }
  function move(dir) {
    if (!sel || !F.ops.canMove(g, sel, dir)) { V3.note(F.byId(g)[sel] && F.byId(g)[sel].kind === "dec" ? "Un cruce no se mueve." : "No hay un paso " + (dir < 0 ? "antes" : "después") + " para cambiarlo."); return; }
    var to = change(function () { return F.ops.move(g, sel, dir); }); sel = to; redraw();
  }
  function del(id) {
    var n = F.byId(g)[id]; if (!n) return;
    var gone = F.ops.goesWith(g, id);
    function go() { change(function () { F.ops.remove(g, id); }); sel = null; redraw(); V3.done(n.kind === "dec" ? "Se borró la decisión" + (gone.length ? " y sus " + gone.length + " pasos" : "") + "." : "Se borró el paso.", function () { undo(); }); }
    if (n.kind === "dec" && gone.length) {
      var s = V3.sheet({ title: "¿Borrar la decisión?", width: 480, body: "<p>«" + esc(n.text || "La decisión") + "» tiene <b>" + gone.length + " pasos</b> en sus salidas que se van con ella.</p>",
        foot: '<button class="btn" data-x>Cancelar</button><button class="btn danger" data-ok>' + icon("trash") + "Borrar la decisión y sus " + gone.length + " pasos</button>" });
      $("[data-x]", s.el).onclick = function () { s.close(); };
      $("[data-ok]", s.el).onclick = function () { s.close(); go(); };
      return;
    }
    var el = $('.b-n[data-n="' + id + '"]', main); if (el) el.classList.add("anim-erase");
    setTimeout(go, el ? 260 : 0);
  }

  /* ---------------- Publicar, descartar, la vigente, lo que trae la aplicación ---------------- */
  function publish() {
    var miss = F.missing(g);
    if (viewLive) return;
    if (miss.length) { V3.note("Todavía falta: " + esc(miss[0].t) + "."); if (miss[0].id) { sel = miss[0].id; redraw(); } return; }
    var s = V3.sheet({ title: "¿Publicar?", width: 500, cls: "b-pub-sheet",
      body: '<div class="b-pub-art">' + F.pawn("#c8432b") + F.pawn("#f2c230") + F.pawn("#4f9d48") + F.pawn("#4aa3d8") + F.pawn("#3a3330") + "</div><p>El borrador pasa a ser lo vigente de «" + esc(p.name) + "», en este momento y para todos. " + (p.live ? "Lo vigente de hoy queda en Quién hizo qué." : "") + "</p>",
      foot: '<button class="btn" data-x>Cancelar</button><button class="btn main" data-ok>' + icon("check") + "Publicar: lo van a ver todos</button>" });
    $("[data-x]", s.el).onclick = function () { s.close(); };
    $("[data-ok]", s.el).onclick = function (e) { V3.busy(e.currentTarget, 1000, "Publicando…").then(function () { s.close(); var t = $(".b-table", main); t.classList.add("anim-publish"); setTimeout(function () { location.href = F.link("process", p.id === "new" ? "close-cash" : p.id); }, 700); }); };
  }
  function toggleLive() { if (!p.live) return; viewLive = !viewLive; if (viewLive) sel = null; redraw(); }
  function discard() {
    var s = V3.sheet({ title: "¿Descartar el borrador?", width: 480, body: "<p>Se borra el borrador y «" + esc(p.name) + "» sigue con lo vigente. No se recupera.</p>",
      foot: '<button class="btn" data-x>Cancelar</button><button class="btn danger" data-ok>' + icon("trash") + "Descartar el borrador</button>" });
    $("[data-x]", s.el).onclick = function () { s.close(); };
    $("[data-ok]", s.el).onclick = function () { s.close(); $(".b-table", main).classList.add("anim-crumple"); setTimeout(function () { location.href = F.link("process", p.id); }, 500); };
  }
  function delProc() {
    var s = V3.sheet({ title: "¿Borrar el proceso?", width: 480, body: "<p>«" + esc(p.name) + "» nunca se publicó: no hay nada a lo que volver. Se borra entero y no se recupera.</p>",
      foot: '<button class="btn" data-x>Cancelar</button><button class="btn danger" data-ok>' + icon("trash") + "Borrar «" + esc(p.name) + "»</button>" });
    $("[data-x]", s.el).onclick = function () { s.close(); };
    $("[data-ok]", s.el).onclick = function () { s.close(); $(".b-table", main).classList.add("anim-crumple"); setTimeout(function () { location.href = "../processes/index.html" + V3.carry(); }, 500); };
  }
  function downloadDraft() {
    var s = V3.sheet({ title: "Bajar el borrador", width: 480, foot: false, body: '<p class="muted">Sale con el sello «Borrador».</p><div class="b-down-pick"><button class="b-down-obj" data-f="png"><span class="b-polaroid2"><span></span></span><b>Como imagen</b></button><button class="b-down-obj" data-f="pdf"><span class="b-pdfsheet"><span></span><span></span><span></span></span><b>Como PDF</b></button></div>' });
    $$("[data-f]", s.el).forEach(function (b) { b.onclick = function () { s.close(); V3.note("Se bajó «" + esc(p.name) + " (borrador)." + b.getAttribute("data-f") + "»."); }; });
  }
  function showApp() {
    var s = V3.sheet({ title: "El que trae la aplicación", width: 760, cls: "b-app-sheet", body: '<p class="muted">Ustedes lo adaptaron, así que la versión nueva no lo pisó. Este es el que trae la aplicación ahora.</p><div class="b-board-box mini" id="appb"></div>',
      foot: '<button class="btn" data-x>Cerrar</button><button class="btn main" data-ok>' + icon("pencil") + "Tomarlo como borrador</button>" });
    var a = F.board($("#appb", s.el), p.app, {}); setTimeout(function () { a.fit(0.5); }, 0);
    $("[data-x]", s.el).onclick = function () { s.close(); };
    $("[data-ok]", s.el).onclick = function () { s.close(); change(function () { g = F.clone(p.app); }); sel = null; redraw(); V3.done("El borrador ahora es el que trae la aplicación.", function () { undo(); }); };
  }

  /* ---------------- El celular: tocar un casillero y elegir qué hacer ---------------- */
  function nodeSheet(id) {
    var n = F.byId(g)[id]; if (!n) return;
    var acts = (n.kind === "step" ? [["text", "pencil", "Cambiar lo que dice"], ["who", "person", "Quién lo hace"]] : [["text", "pencil", "Cambiar la pregunta"], ["answers", "flip", "Las respuestas y a dónde van"]])
      .concat([["step", "plus", "Agregar un paso después"], ["dec", "plus", "Agregar una decisión después"]])
      .concat(n.kind === "step" ? [["up", "back", "Mover antes"], ["down", "next", "Mover después"], ["arrow", "next", "A dónde va la flecha"]] : [])
      .concat([["del", "trash", "Borrar"]]);
    var s = V3.sheet({ title: n.kind === "step" ? "Este casillero" : "Este cruce", foot: false, cls: "b-node-sheet",
      body: '<p class="b-ns-what">' + (n.kind === "step" ? '<span class="b-cwho-pawn">' + F.pawn(F.pawnColor(g, n.who)) + "</span>" : "") + "<span><b>" + esc(n.text || "(sin texto)") + "</b>" + (n.kind === "step" ? "<small>" + esc(n.who || "Sin quién") + "</small>" : "") + "</span></p>" +
        '<div class="b-ns-acts">' + acts.map(function (a) {
          var dis = (a[0] === "up" && !F.ops.canMove(g, id, -1)) || (a[0] === "down" && !F.ops.canMove(g, id, 1));
          return '<button class="b-ns-btn' + (a[0] === "del" ? " red" : "") + '" data-a="' + a[0] + '"' + (dis ? " disabled" : "") + ">" + icon(a[1]) + "<span>" + a[2] + "</span></button>";
        }).join("") + "</div>" });
    $$("[data-a]", s.el).forEach(function (b) { b.onclick = function () {
      var a = b.getAttribute("data-a"); s.close();
      if (a === "step" || a === "dec") { sel = id; add(a); }
      else if (a === "up") { sel = id; move(-1); } else if (a === "down") { sel = id; move(1); }
      else if (a === "del") del(id);
      else editSheet(n, a);
    }; });
  }
  function editSheet(n, what) {
    if (what === "text" || what === "who") {
      var roles = F.roles(g);
      var s = V3.sheet({ title: what === "text" ? (n.kind === "step" ? "Lo que se hace" : "La pregunta") : "Quién lo hace",
        body: what === "text" ? '<label class="field"><input id="et" maxlength="' + F.MAX.text + '" value="' + esc(n.text) + '"></label><p class="muted small">Hasta ' + F.MAX.text + " letras.</p>" :
          '<label class="field b-cwho"><input id="et" maxlength="' + F.MAX.who + '" value="' + esc(n.who) + '" placeholder="Un rol o un puesto"></label><div class="b-who-sugg">' + roles.map(function (r) { return '<button class="b-role-chip" data-role="' + esc(r) + '">' + F.pawn(F.pawnColor(g, r)) + esc(r) + "</button>"; }).join("") + '</div><div class="b-err" id="werr" hidden></div>',
        foot: '<button class="btn main" data-ok>' + icon("check") + "Listo</button>" });
      $$("[data-role]", s.el).forEach(function (b) { b.onclick = function () { $("#et", s.el).value = b.getAttribute("data-role"); }; });
      $("[data-ok]", s.el).onclick = function () {
        var v = $("#et", s.el).value.trim();
        if (what === "text") { if (v !== n.text) change(function () { F.byId(g)[n.id].text = v; }); s.close(); return; }
        if (v && F.roles(g).indexOf(v) < 0 && F.roles(g).length >= 5) { var e = $("#werr", s.el); e.hidden = false; e.innerHTML = icon("warning") + "<span>Ya juegan cinco roles: el sexto no se puede elegir.</span>"; return; }
        s.close(); setWho(n, v);
      };
      return;
    }
    var sh = V3.sheet({ title: what === "answers" ? "Las respuestas" : "A dónde va la flecha", body: '<div class="b-back-ph">' + backHtml(n) + "</div>", foot: '<button class="btn main" data-ok>' + icon("check") + "Listo</button>" });
    wireBack(n, sh.el);
    $("[data-ok]", sh.el).onclick = function () { sh.close(); };
  }

  /* ---------------- El teclado de la computadora (R4.5) ---------------- */
  function keys(e) {
    if (V3.hasLayer()) return;
    var t = e.target, inText = t.matches && t.matches("input, textarea, select");
    if ((e.ctrlKey || e.metaKey) && !inText && (e.key === "z" || e.key === "Z")) { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
    if ((e.ctrlKey || e.metaKey) && !inText && (e.key === "y" || e.key === "Y")) { e.preventDefault(); redo(); return; }
    if (inText) return;
    var map = { ArrowDown: "down", ArrowUp: "up", ArrowLeft: "left", ArrowRight: "right" };
    if (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) { e.preventDefault(); e.stopPropagation(); move(e.key === "ArrowUp" ? -1 : 1); return; }
    if (map[e.key] && !e.altKey) { api.nav(map[e.key]); e.preventDefault(); e.stopPropagation(); return; }
    if (e.key === "Enter" && sel) { var c = $("#ctext", main); if (c) { c.focus(); c.select(); } e.preventDefault(); e.stopPropagation(); return; }
    if (e.key === "Escape" && sel) { sel = null; api.sel(null); toolbox(); e.stopPropagation(); return; }
    if (e.altKey && e.key === "." && sel) { var f = $(".b-ecard", main); if (f) { f.classList.toggle("is-flipped"); e.preventDefault(); e.stopPropagation(); } return; }
    if (e.key === "+" || e.key === "=") { api.zoom(api.z + 0.15); e.preventDefault(); }
    if (e.key === "-") { api.zoom(api.z - 0.15); e.preventDefault(); }
  }
})();
