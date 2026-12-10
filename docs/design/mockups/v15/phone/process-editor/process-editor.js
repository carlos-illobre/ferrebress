/* Dibujar en el celular (17 · pantalla 3, R4.5): todo se hace tocando una caja y eligiendo qué hacer con
   ella (cambiar, agregar después, mover, borrar); nada pide arrastrar. El dibujo se recorre con el dedo
   para los cuatro lados (R4.6). Arriba, que es el borrador, cuándo se guardó y cuántos pasos lleva contra
   el tope; lo que falta para publicar, en una ficha que abre la lista y cada cosa lleva a su caja. Abajo,
   «Deshacer», «Rehacer», «Agregar» y «Publicar». En el «…»: ver la vigente, bajar el borrador, ver el que
   trae la aplicación y descartar (o borrar). Las mismas operaciones y datos que ../../desktop/process-editor/.
   Estados: ?p=close|warranty|new, ?save=fail, ?race=1, ?cap=full. */
(function () {
  "use strict";
  var FB, $, $$, esc, F = window.FLOW;
  var q0 = new URLSearchParams(location.search);
  var pid = q0.get("p") || "close";
  var isNew = pid === "new";
  var P = isNew ? { id: "new", name: q0.get("name") || "Proceso nuevo", what: "", published: null, graph: [] } : (F.proc(pid) || F.proc("close"));
  var CAP = q0.get("cap") === "full" ? 9 : 60;
  var saveFails = q0.get("save") === "fail";
  var race = q0.get("race") === "1";
  document.body.dataset.title = P.name;
  document.body.dataset.back = P.published || !isNew ? "El proceso|process" : "Procesos|processes";

  var LIVE = P.published ? F.clone(P.graph) : null;
  var G, changed = {};
  if (isNew) G = [];
  else if (pid === "close") {
    G = F.clone(P.graph);
    G.splice(5, 0, { id: "i", kind: "step", text: "Anotar el cambio en la planilla del día", who: "Quien atiende", next: "f" });
    G.filter(function (n) { return n.id === "e"; })[0].next = "i";
    G.filter(function (n) { return n.id === "g"; })[0].who = "El encargado";
    changed = { i: true, g: true };
  } else if (pid === "warranty") {
    G = [
      { id: "a", kind: "step", text: "Pedir el ticket o la factura", who: "Quien atiende", next: "b" },
      { id: "b", kind: "decision", text: "¿Está dentro de la garantía?", answers: [{ label: "Sí", to: "c" }, { label: "No", to: null }] },
      { id: "c", kind: "step", text: "Probar el producto delante del cliente", who: "", next: "d" },
      { id: "d", kind: "decision", text: "¿Falla de verdad?", answers: [{ label: "Sí", to: "e" }, { label: "", to: "a" }] },
      { id: "e", kind: "step", text: "Cambiarlo por uno nuevo", who: "Quien atiende", next: null },
      { id: "f", kind: "step", text: "Llamar al proveedor para el reclamo", who: "El encargado", next: null }
    ];
  } else G = F.clone(P.graph);
  var sel = null, zoom = .7, L = null, live = false, fresh = null;
  var undo = [], redo = [], seq = 0, savedAt = "11:46", saveState = "ok";

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn btn-icon sm btn-soft" data-act="screen-more" aria-label="Más acciones del borrador"><i class="icon" data-icon="ellipsis"></i></button>';
  var bar = document.createElement("template"); bar.id = "action-bar";
  bar.innerHTML = '<div class="bar-row" data-bar></div>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="pe-status"></div><div data-miss></div><div class="flow-legend"></div><div class="pe-canvas"><div class="flow-wrap"><div class="flow-zoom"><button class="btn btn-plain btn-icon sm" data-act="zout" aria-label="Achicar"><span class="zsign">−</span></button><span class="pct">70 %</span><button class="btn btn-plain btn-icon sm" data-act="zin" aria-label="Agrandar"><span class="zsign">+</span></button></div></div></div><p class="pe-hint">Tocá una caja para cambiarla, agregar después, moverla o borrarla.</p>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  function byId(id) { return G.filter(function (n) { return n.id === id; })[0]; }
  function snap() { return JSON.stringify({ G: G, sel: sel }); }
  function restore(s) { var o = JSON.parse(s); G = o.G; sel = o.sel; }
  function newId() { seq++; return "n" + seq; }
  function nowHM() { var m = 46 + undo.length; return "11:" + (m > 59 ? 59 : m); }

  // Cada cambio: se anota para «Deshacer» y se guarda solo.
  function change(fn, opts) {
    opts = opts || {};
    if (race) { race = false; raced(); return; }
    var before = snap();
    if (fn() === false) return;
    undo.push(before); redo = [];
    save();
    if (opts.fresh) fresh = opts.fresh;
    draw();
    fresh = null;
  }
  function save() {
    if (saveFails) { saveState = "err"; return; }
    saveState = "saving"; status();
    setTimeout(function () { saveState = "ok"; savedAt = nowHM(); status(); }, 500);
  }
  function retry(btn) { FB.busy(btn, 900, "Guardando…", function () { saveFails = false; saveState = "ok"; savedAt = nowHM(); status(); FB.toast("Se guardó el borrador", { ok: true }); }); }
  function raced() {
    var n = byId("a"); if (n) { n.text = "Contar la plata del cajón y los vales"; changed.a = true; }
    draw();
    FB.dialog({ title: "Marcos Paz cambió el borrador", subtitle: "Mientras dibujabas, a las 11:47. Tu último cambio no se guardó.", icon: "triangle-alert", tone: "error", size: "sm",
      body: "<p>Ahora ves el borrador como lo dejó Marcos Paz: cambió «Contar la plata del cajón» por <b>«Contar la plata del cajón y los vales»</b>. Seguí desde acá.</p>", foot: '<span class="spacer"></span><button class="btn btn-primary" data-close>Seguir desde acá</button>' });
  }

  /* ---------- Las operaciones sobre el dibujo (R4.1, R4.2) ---------- */
  function preds(id) { var out = []; G.forEach(function (n) { F.outs(n).forEach(function (o) { if (o.to === id) out.push({ n: n, i: o.i }); }); }); return out; }
  function point(p, to) { if (p.n.kind === "decision") p.n.answers[p.i].to = to; else p.n.next = to; }
  function canAdd() { if (G.length >= CAP) { FB.toast("Llegó al tope de " + CAP + " pasos y decisiones: no se puede agregar más", { icon: "ban" }); return false; } return true; }
  /* Después de una decisión, «¿Después de qué respuesta?» (Zócalo 12 · pantalla 3, R4.1): una hoja con sus
     respuestas; lo nuevo cuelga de la elegida. Con una sola respuesta, no se pregunta. */
  function whichAnswer(then) {
    var s = byId(sel);
    if (!s || s.kind !== "decision" || s.answers.length < 2) { then(s && s.kind === "decision" ? 0 : -1); return; }
    FB.menu({ title: "¿Después de qué respuesta?", subtitle: "«" + esc(s.text || "sin texto") + "»", items: s.answers.map(function (a, i) {
      var to = a.to && byId(a.to);
      return { icon: "split", label: esc(a.label || "Sin texto"), sub: to ? "Antes de «" + esc(to.text || "sin texto") + "»" : "Sin salida todavía", onClick: function () { then(i); } };
    }) });
  }
  function addStep() {
    if (!canAdd()) return;
    whichAnswer(addStepAt);
  }
  function addStepAt(ai) {
    var id = newId();
    change(function () {
      var n = { id: id, kind: "step", text: "", who: "", next: null }, s = byId(sel);
      if (!G.length) { G.push(n); }
      else if (!s) { var end = G.filter(function (x) { return x.kind === "step" && !x.next; }).pop() || G[G.length - 1]; if (end.kind === "step") end.next = id; G.push(n); }
      else if (s.kind === "step") { n.next = s.next; s.next = id; G.splice(G.indexOf(s) + 1, 0, n); }
      else { var a = s.answers[ai] || s.answers[0]; n.next = a.to; a.to = id; G.splice(G.indexOf(s) + 1, 0, n); }
      sel = id;
    }, { fresh: id });
    setTimeout(editSheet, 360);
  }
  function addDecision() {
    if (!canAdd()) return;
    whichAnswer(addDecisionAt);
  }
  function addDecisionAt(ai) {
    var id = newId();
    change(function () {
      var d = { id: id, kind: "decision", text: "", answers: [{ label: "Sí", to: null }, { label: "No", to: null }] }, s = byId(sel);
      if (!G.length) G.push(d);
      else if (!s || s.kind === "step") { var base = s || G[G.length - 1]; d.answers[0].to = base.next || null; if (base.kind === "step") base.next = id; G.splice(G.indexOf(base) + 1, 0, d); }
      else { var a = s.answers[ai] || s.answers[0]; d.answers[0].to = a.to; a.to = id; G.splice(G.indexOf(s) + 1, 0, d); }
      sel = id;
    }, { fresh: id });
    setTimeout(editSheet, 360);
  }
  function reach(fromId, stopId, m) {
    var seen = {}, st = [fromId];
    while (st.length) { var x = st.pop(); if (!x || x === stopId || seen[x] || !m[x]) continue; seen[x] = true; F.outs(m[x]).forEach(function (o) { st.push(o.to); }); }
    return seen;
  }
  function lostWith(d) {
    // Los pasos de sus salidas hasta donde se vuelven a juntar (R4.2): lo que está en una sola
    // salida y no se alcanza por otro lado. Lo de después del punto en que se juntan, queda.
    var m = {}; G.forEach(function (n) { m[n.id] = n; });
    var sets = d.answers.map(function (a) { return reach(a.to, d.id, m); }), cnt = {};
    sets.forEach(function (S) { Object.keys(S).forEach(function (k) { cnt[k] = (cnt[k] || 0) + 1; }); });
    var other = G[0] && G[0].id !== d.id ? reach(G[0].id, d.id, m) : {};
    return Object.keys(cnt).filter(function (k) { return cnt[k] === 1 && !other[k]; });
  }
  function mergeAfter(d, gone) {
    var m = {}; G.forEach(function (n) { m[n.id] = n; });
    var sets = d.answers.map(function (a) { return reach(a.to, d.id, m); });
    var common = G.filter(function (n) { return n.id !== d.id && gone.indexOf(n.id) < 0 && sets.filter(function (S) { return S[n.id]; }).length >= 2; });
    if (common.length) return common[0].id;
    return d.answers.map(function (a) { return a.to; }).filter(function (t) { return t && gone.indexOf(t) < 0 && t !== d.id; })[0] || null;
  }
  function move(dir) {
    var s = byId(sel); if (!s || s.kind !== "step") { FB.toast("Se mueven los pasos: una decisión se borra y se vuelve a agregar", { icon: "info" }); return; }
    if (dir < 0) {
      var ps = preds(s.id).filter(function (p) { return p.n.kind === "step"; }), p = ps[0] && ps[0].n;
      if (!p) { FB.toast("No se puede mover antes: hay una decisión o es el comienzo", { icon: "info" }); return; }
      change(function () { var pp = preds(p.id); pp.forEach(function (x) { point(x, s.id); }); p.next = s.next; s.next = p.id; var i = G.indexOf(p), j = G.indexOf(s); G[i] = s; G[j] = p; });
    } else {
      var nx = byId(s.next);
      if (!nx || nx.kind !== "step") { FB.toast("No se puede mover después: hay una decisión o es el final", { icon: "info" }); return; }
      change(function () { preds(s.id).forEach(function (x) { point(x, nx.id); }); s.next = nx.next; nx.next = s.id; var i = G.indexOf(s), j = G.indexOf(nx); G[i] = nx; G[j] = s; });
    }
    FB.toast(dir < 0 ? "Lo moviste antes" : "Lo moviste después", { undo: doUndo });
  }
  function del() {
    var s = byId(sel); if (!s) return;
    if (s.kind === "step") {
      change(function () { preds(s.id).forEach(function (p) { point(p, s.next); }); var i = G.indexOf(s); G.splice(i, 1); sel = null; });
      FB.toast("Borraste el paso: lo que seguía quedó unido a lo de antes", { undo: doUndo });
      return;
    }
    var gone = lostWith(s);
    function go() {
      change(function () {
        var after = mergeAfter(s, gone);
        preds(s.id).forEach(function (p) { point(p, after); });
        G = G.filter(function (n) { return n.id !== s.id && gone.indexOf(n.id) < 0; });
        G.forEach(function (n) { F.outs(n).forEach(function (o) { if (gone.indexOf(o.to) >= 0) point({ n: n, i: o.i }, null); }); });
        sel = null;
      });
    }
    if (!gone.length) { go(); FB.toast("Borraste la decisión", { undo: doUndo }); return; }
    var d = FB.sheet({ title: "Borrar «" + esc(s.text || "la decisión") + "»", subtitle: "Se van con ella los pasos de sus salidas a los que no se llega por otro lado", icon: "trash-2", tone: "error",
      body: '<ul class="t-body" style="margin:0;padding-left:20px">' + gone.map(function (id) { return "<li>" + esc(byId(id).text || "Un paso sin texto") + "</li>"; }).join("") + "</ul>",
      foot: '<button class="btn btn-danger lg block" data-a="ok">Borrar la decisión y ' + (gone.length === 1 ? "su paso" : "sus " + gone.length + " pasos") + "</button>", footClass: "stack-foot" });
    $('[data-a="ok"]', d.el).addEventListener("click", function () { d.close("ok"); go(); FB.toast("Borraste la decisión y " + (gone.length === 1 ? "su paso" : "sus " + gone.length + " pasos"), { undo: doUndo }); });
  }
  function doUndo() { if (!undo.length) return; redo.push(snap()); restore(undo.pop()); save(); draw(); }
  function doRedo() { if (!redo.length) return; undo.push(snap()); restore(redo.pop()); save(); draw(); }

  /* ---------- La pantalla ---------- */
  function problems() { return F.validate(G); }
  function status() {
    var el = $(".pe-status"); if (!el) return;
    var full = G.length >= CAP;
    el.innerHTML = (live ? '<span class="draft-tag is-live">' + FB.icon("eye", "icon-s") + "La vigente</span>" : '<span class="draft-tag">' + FB.icon("pen-line", "icon-s") + "Borrador</span>") +
      (saveState === "err" ? '<span class="pe-saved is-err">' + FB.icon("cloud-off", "icon-s") + 'No se guardó el último cambio</span><button class="btn sm" data-act="retry">' + FB.icon("refresh-cw", "icon-s") + "Reintentar</button>"
        : saveState === "saving" ? '<span class="pe-saved"><span class="spinner" style="width:12px;height:12px;border-width:2px"></span>Guardando…</span>' : '<span class="pe-saved">' + FB.icon("check", "icon-s") + "Se guardó a las " + savedAt + "</span>") +
      '<span class="pe-count' + (full ? " is-full" : "") + '">' + G.length + " de " + CAP + "</span>";
    FB.decorate(el);
  }
  function renderBar() {
    var el = $("[data-bar]"), pr = problems();
    if (live) { el.innerHTML = '<button class="btn btn-dark lg block" data-act="live" style="flex:1">' + FB.icon("pen-line", "icon-s") + "Volver al borrador</button>"; FB.decorate(el); return; }
    el.innerHTML = '<button class="btn btn-icon lg" data-act="undo" aria-label="Deshacer"' + (undo.length ? "" : " disabled") + ">" + FB.icon("undo-2", "icon") + '</button><button class="btn btn-icon lg" data-act="redo" aria-label="Rehacer"' + (redo.length ? "" : " disabled") + ">" + FB.icon("redo-2", "icon") + "</button>" +
      '<button class="btn lg" data-act="add-end">' + FB.icon("plus", "icon-s") + "Agregar</button>" +
      '<button class="btn btn-primary lg grow" data-act="publish"' + (pr.length ? ' aria-disabled="true" style="opacity:.55"' : "") + ">" + FB.icon("send", "icon-s") + "Publicar</button>";
    FB.decorate(el);
  }
  function renderMiss() {
    var el = $("[data-miss]"), pr = problems();
    if (live) { el.innerHTML = '<div class="notice" style="margin-bottom:10px">' + FB.icon("eye", "icon-s") + '<span class="grow">La vigente, publicada el ' + P.published + ". No se cambia acá: se cambia el borrador y se publica.</span></div>"; FB.decorate(el); return; }
    el.innerHTML = pr.length ? '<button class="notice error pe-miss" data-act="missing">' + FB.icon("triangle-alert", "icon-s") + '<span class="grow"><b>Falta ' + pr.length + (pr.length === 1 ? " cosa" : " cosas") + "</b> para poder publicar</span>" + FB.icon("chevron-right", "icon-s") + "</button>"
      : G.length ? '<div class="pe-ready">' + FB.icon("circle-check", "icon-s") + "Listo para publicar</div>" : "";
    FB.decorate(el);
  }
  function draw() {
    var host = $(".flow-wrap"), g = live ? LIVE : G;
    var prob = {}; if (!live) problems().forEach(function (p) { if (p.id) prob[p.id] = true; });
    L = F.render(host, g, { sel: live ? null : sel, zoom: zoom, problems: prob, changed: live ? {} : changed, fresh: fresh });
    $(".pe-canvas").classList.toggle("pe-live", live);
    var e = $(".pe-empty", host); if (e) e.parentNode.removeChild(e);
    if (!g.length) { host.insertAdjacentHTML("beforeend", '<div class="pe-empty"><div class="empty"><div class="badge">' + FB.icon("workflow", "icon-xl") + '</div><div class="t-section">Todavía no tiene pasos</div><p>Empezá por lo primero que se hace. Las cajas se acomodan solas.</p><button class="btn btn-dark" data-act="add-step">' + FB.icon("plus", "icon-s") + "Agregar el primer paso</button></div></div>"); FB.decorate(host); }
    $(".pct").textContent = Math.round(zoom * 100) + " %";
    var r = F.roles(g);
    $(".flow-legend").innerHTML = r.map(function (x) { return '<span class="role"><span class="sig" style="background:var(--role-' + x.n + ')">' + esc(x.sig) + "</span>" + esc(x.who) + "</span>"; }).join("") + (Object.keys(changed).length && !live ? '<span class="role"><span style="width:8px;height:8px;border-radius:50%;background:var(--action);display:inline-block"></span>Cambió</span>' : "");
    status(); renderBar(); renderMiss();
  }
  function reveal(id) { var el = $('[data-node="' + id + '"]'); if (el) el.scrollIntoView({ block: "center", inline: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }

  /* ---------- Tocar una caja: qué hacer con ella (R4.5, E25) ---------- */
  function nodeMenu(id) {
    sel = id; draw();
    var s = byId(id), isStep = s.kind === "step";
    FB.menu({ title: esc(s.text || (isStep ? "Un paso sin texto" : "Una decisión sin pregunta")), subtitle: isStep ? (s.who ? "Lo hace " + esc(s.who) : "Sin decir quién") : s.answers.length + " respuestas", items: [
      { icon: "pen-line", label: isStep ? "Cambiar qué se hace, quién y qué sigue" : "Cambiar la pregunta y las respuestas", onClick: editSheet },
      { icon: "plus", label: "Agregar un paso después", onClick: addStep },
      { icon: "diamond", label: "Agregar una decisión después", onClick: addDecision },
      isStep ? { icon: "arrow-up", label: "Mover antes", onClick: function () { move(-1); } } : null,
      isStep ? { icon: "arrow-down", label: "Mover después", onClick: function () { move(1); } } : null,
      "sep",
      { icon: "trash-2", label: isStep ? "Borrar el paso" : "Borrar la decisión", danger: true, onClick: del }
    ] });
  }
  function targetLabel(to, self) { var n = byId(to); return n ? (n.kind === "decision" ? "¿? " : "") + esc(n.text || "(sin texto)") : (self.kind === "step" ? "Termina acá: es un final" : "A ningún lado todavía"); }
  function pickTarget(self, cur, onPick) {
    FB.menu({ title: "A dónde va", items: [{ icon: cur ? "" : "check", label: self.kind === "step" ? "Termina acá: es un final" : "A ningún lado todavía", onClick: function () { onPick(null); } }].concat(
      G.filter(function (n) { return n.id !== self.id; }).map(function (n) { return { icon: n.id === cur ? "check" : n.kind === "decision" ? "diamond" : "square", label: esc(n.text || "(sin texto)"), onClick: function () { onPick(n.id); } }; })) });
  }
  // Cambiar lo elegido, en una hoja: cada campo se guarda al salir de él, como en la computadora
  function editSheet() {
    var s = byId(sel); if (!s) return;
    var isStep = s.kind === "step";
    var used = []; G.forEach(function (n) { if (n.who && used.indexOf(n.who) < 0) used.push(n.who); });
    function body() {
      var len = s.text.length;
      var h = '<div style="display:grid;gap:16px"><div class="field"><label for="ed-text">' + (isStep ? "Qué se hace" : "La pregunta") + '<span class="cnt' + (len > 80 ? " is-over" : "") + '" data-n>' + len + ' de 80</span></label><input class="input" id="ed-text" value="' + esc(s.text) + '" placeholder="' + (isStep ? "Buscar el producto" : "¿Hay conexión?") + '" autocomplete="off" enterkeyhint="done"><div class="err"></div></div>';
      if (isStep) {
        h += '<div class="field"><label for="ed-who">Quién lo hace<span class="cnt">hasta 30</span></label>' + (used.length ? '<div class="pl-chips" style="margin:0;padding-top:0">' + used.map(function (u, i) { var r = F.roles(G).filter(function (x) { return x.who === u; })[0]; return '<button class="chip' + (s.who === u ? " is-selected" : "") + '" data-who="' + esc(u) + '"><span class="sig" style="display:inline-grid;place-items:center;min-width:20px;height:18px;border-radius:5px;font-size:10.5px;font-weight:800;color:#fff;background:var(--role-' + (r ? r.n : 1) + ')">' + esc(r ? r.sig : "") + "</span>" + esc(u) + "</button>"; }).join("") + "</div>" : "") +
          '<input class="input" id="ed-who" value="' + esc(s.who) + '" placeholder="O escribí otro: Quien atiende" autocomplete="off" enterkeyhint="done"><span class="help">Un rol o un puesto, nunca el nombre de una persona. Hasta cinco por dibujo, uno por color' + (used.length >= 5 ? ": ya están los cinco" : "") + ".</span></div>" +
          '<div class="field"><div class="label">Sigue</div><button class="to-btn" data-to-next>' + FB.icon("arrow-down", "icon-s") + '<span class="grow">' + targetLabel(s.next, s) + "</span>" + FB.icon("chevron-right", "icon-s") + "</button></div>";
      } else {
        h += '<div class="field"><div class="label">Las respuestas y a dónde va cada una</div>' + s.answers.map(function (a, i) {
          return '<div class="ans-edit"><div class="row"><input class="input" data-ans="' + i + '" value="' + esc(a.label) + '" placeholder="La respuesta" aria-label="Respuesta ' + (i + 1) + '"><button class="btn btn-plain btn-icon" data-ans-del="' + i + '" aria-label="Quitar la respuesta ' + (i + 1) + '"' + (s.answers.length <= 1 ? " disabled" : "") + ">" + FB.icon("x", "icon-s") + '</button></div><button class="to-btn" data-ans-to="' + i + '">' + FB.icon("arrow-right", "icon-s") + '<span class="grow"><span class="lbl">Va a</span>' + targetLabel(a.to, s) + "</span>" + FB.icon("chevron-right", "icon-s") + "</button></div>";
        }).join("") + '<button class="btn" data-ans-add style="justify-self:start">' + FB.icon("plus", "icon-s") + 'Agregar una respuesta</button><span class="help">Cada respuesta, hasta 30 letras.</span></div>';
      }
      return h + "</div>";
    }
    var sh = FB.sheet({ title: isStep ? "El paso" : "La decisión", icon: isStep ? "square" : "diamond", size: "full", body: body(), foot: '<button class="btn btn-primary lg block" data-close>Listo</button>', footClass: "stack-foot" });
    function redraw() { sh.body.innerHTML = body(); FB.decorate(sh.body); wire(); }
    function wire() {
      var t = FB.$("#ed-text", sh.el);
      t.addEventListener("input", function () { var n = FB.$("[data-n]", sh.el); n.textContent = t.value.length + " de 80"; n.classList.toggle("is-over", t.value.length > 80); });
      t.addEventListener("change", function () {
        var v = t.value.trim(), err = t.parentNode.querySelector(".err");
        if (v.length > 80) { t.classList.add("is-invalid"); err.innerHTML = '<span class="error-text">' + FB.icon("circle-alert", "icon-s") + "Hasta 80 letras: van " + v.length + ". No se guardó</span>"; FB.decorate(err); return; }
        t.classList.remove("is-invalid"); err.innerHTML = ""; change(function () { s.text = v; });
      });
      t.addEventListener("keydown", function (e) { if (e.key === "Enter") t.blur(); });
      var w = FB.$("#ed-who", sh.el);
      if (w) {
        w.addEventListener("change", function () {
          var v = w.value.trim();
          if (v.length > 30) { w.classList.add("is-invalid"); FB.toast("Quién lo hace va hasta 30 letras: van " + v.length, { icon: "circle-alert" }); return; }
          var r5 = []; G.forEach(function (n) { if (n !== s && n.who && r5.indexOf(n.who) < 0) r5.push(n.who); });
          if (v && r5.indexOf(v) < 0 && r5.length >= 5) { w.classList.add("is-invalid"); w.value = s.who; FB.toast("Ya participan cinco roles, uno por color: elegí uno de ellos", { icon: "circle-alert" }); return; }
          change(function () { s.who = v; }); redraw();
        });
        w.addEventListener("keydown", function (e) { if (e.key === "Enter") w.blur(); });
      }
      FB.$$("[data-who]", sh.el).forEach(function (c) { c.addEventListener("click", function () { change(function () { s.who = c.dataset.who; }); redraw(); }); });
      var tn = FB.$("[data-to-next]", sh.el); if (tn) tn.addEventListener("click", function () { pickTarget(s, s.next, function (to) { change(function () { s.next = to; }); redraw(); }); });
      FB.$$("[data-ans]", sh.el).forEach(function (inp) { inp.addEventListener("change", function () { var l = inp.value.trim(); if (l.length > 30) { inp.classList.add("is-invalid"); FB.toast("Cada respuesta va hasta 30 letras: van " + l.length, { icon: "circle-alert" }); return; } change(function () { s.answers[+inp.dataset.ans].label = l; }); }); });
      FB.$$("[data-ans-to]", sh.el).forEach(function (b) { b.addEventListener("click", function () { var i = +b.dataset.ansTo; pickTarget(s, s.answers[i].to, function (to) { change(function () { s.answers[i].to = to; }); redraw(); }); }); });
      FB.$$("[data-ans-del]", sh.el).forEach(function (b) { b.addEventListener("click", function () { change(function () { s.answers.splice(+b.dataset.ansDel, 1); }); redraw(); }); });
      var aa = FB.$("[data-ans-add]", sh.el); if (aa) aa.addEventListener("click", function () { change(function () { s.answers.push({ label: "", to: null }); }); redraw(); });
    }
    wire();
  }

  /* ---------- Lo de la pantalla ---------- */
  function missingSheet() {
    var pr = problems();
    var d = FB.sheet({ title: "Falta para poder publicar", icon: "triangle-alert", tone: "error", body: '<div class="missing-list">' + pr.map(function (p) { return '<button data-go-node="' + (p.id || "") + '">' + FB.icon("circle-alert", "icon-s") + "<span>" + esc(p.text) + "</span></button>"; }).join("") + "</div>" });
    FB.$$("[data-go-node]", d.el).forEach(function (b) { b.addEventListener("click", function () { d.close("ok"); if (b.dataset.goNode) { sel = b.dataset.goNode; draw(); reveal(sel); setTimeout(editSheet, 380); } }); });
  }
  function publish() {
    var pr = problems();
    if (pr.length) { missingSheet(); return; }
    var d = FB.sheet({ title: "¿Publicar «" + esc(P.name) + "»?", subtitle: "Pasa a ser la versión que vale, en el momento y para todos", icon: "send",
      body: '<p class="t-body" style="margin:0">' + (P.published ? "La vigente de ahora queda en Quién hizo qué, con el dibujo que había y el que queda." : "Desde ahora lo ve todo el que tiene «Ver procesos».") + "</p>",
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok">Publicar: lo van a ver todos</button>' });
    $('[data-a="ok"]', d.el).addEventListener("click", function () { FB.busy(this, 800, "Publicando…", function () { d.close("ok"); FB.toast("Publicaste «" + esc(P.name) + "»: ya lo ven todos", { ok: true }); setTimeout(function () { FB.go("process", "pop", "p=" + (isNew ? "warranty" : P.id)); }, 1000); }); });
  }
  function discard() {
    var pub = !!P.published;
    var d = FB.sheet({ title: pub ? "¿Descartar el borrador?" : "¿Borrar «" + esc(P.name) + "»?", subtitle: pub ? "El proceso sigue con su vigente. No se recupera." : "Nunca se publicó: no hay vigente a la que volver. No se recupera.", icon: "trash-2", tone: "error",
      body: '<p class="t-body" style="margin:0">' + (pub ? "Se pierden los cambios del borrador." : "Se borra el proceso con su borrador. Queda en Quién hizo qué.") + "</p>",
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger" data-a="ok">' + (pub ? "Descartar el borrador" : "Borrar el proceso") + "</button>" });
    $('[data-a="ok"]', d.el).addEventListener("click", function () { d.close("ok"); FB.toast(pub ? "Descartaste el borrador" : "Borraste «" + esc(P.name) + "»", { icon: "trash-2" }); setTimeout(function () { if (pub) FB.go("process", "pop", "p=" + P.id); else FB.go("processes", "pop"); }, 900); });
  }
  function systemVersion() {
    var sys = F.clone(LIVE).filter(function (n) { return n.id !== "f" && n.id !== "g"; }); sys.forEach(function (n) { if (n.next === "f") n.next = "h"; });
    var pg = FB.page({ title: "El que trae la aplicación", back: "Borrador", body: '<p class="t-detail" style="margin:0 4px 12px;font-size:14.5px;line-height:20px">La versión 1.9.2 trae este dibujo de «' + esc(P.name) + '». El de la ferretería no se pisó: si querés, lo tomás como borrador.</p><div class="flow-wrap"></div>', foot: '<button class="btn btn-primary lg block" data-a="take">Tomarlo como borrador</button>' });
    F.render(FB.$(".flow-wrap", pg.el), sys, { zoom: .6 });
    FB.$('[data-a="take"]', pg.el).addEventListener("click", function () { pg.close("ok"); change(function () { G = F.clone(sys); changed = {}; sel = null; }); FB.toast("Tomaste el de la aplicación. El anterior vuelve con «Deshacer»", { undo: doUndo }); });
  }
  function screenMenu() {
    FB.menu({ title: "El borrador", subtitle: esc(P.name), items: [
      LIVE ? { icon: live ? "pen-line" : "eye", label: live ? "Volver al borrador" : "Ver la vigente", onClick: function () { live = !live; draw(); } } : null,
      { icon: "file-image", label: "Bajar el borrador como imagen", sub: "Marcado «Borrador»", onClick: function () { FB.toast("Bajaste el borrador como imagen, marcado «Borrador»", { icon: "download" }); } },
      { icon: "file-text", label: "Bajar el borrador como PDF", onClick: function () { FB.toast("Bajaste el borrador como PDF, marcado «Borrador»", { icon: "download" }); } },
      P.adapted ? { icon: "package-check", label: "Ver el que trae la aplicación", onClick: systemVersion } : null,
      "sep",
      { icon: "trash-2", label: P.published ? "Descartar el borrador" : "Borrar el proceso", danger: true, onClick: discard }
    ] });
  }
  function addEnd() {
    sel = null;
    if (!G.length) { addStep(); return; }
    FB.menu({ title: "Agregar al final", items: [{ icon: "plus", label: "Un paso", onClick: addStep }, { icon: "diamond", label: "Una decisión", onClick: addDecision }] });
  }


  // Al abrir, el comienzo queda a la vista: el dibujo se centra en él
  function centerStart() { var v = $(".flow-view"), st = $(".node.is-start"); if (!v || !st) return; v.scrollLeft = Math.max(0, (st.offsetLeft + st.offsetWidth / 2) * zoom - v.clientWidth / 2); }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$; esc = FB.esc;
    if (!FB.can("drawProcesses")) return;
    draw(); centerStart();
    document.addEventListener("click", function (e) {
      if (e.target.closest(".mock-states")) return;
      var n = e.target.closest("[data-node]");
      if (n && n.closest(".pe-canvas") && !live) { nodeMenu(n.dataset.node); return; }
      var b = e.target.closest("[data-act]"); if (!b || b.disabled) return;
      switch (b.dataset.act) {
        case "screen-more": screenMenu(); break;
        case "add-step": addStep(); break;
        case "add-end": addEnd(); break;
        case "undo": doUndo(); break;
        case "redo": doRedo(); break;
        case "zin": zoom = Math.min(1.4, Math.round((zoom + .1) * 10) / 10); draw(); break;
        case "zout": zoom = Math.max(.4, Math.round((zoom - .1) * 10) / 10); draw(); break;
        case "live": live = !live; draw(); break;
        case "publish": publish(); break;
        case "missing": missingSheet(); break;
        case "retry": retry(b); break;
      }
    });
    function reload(k, v) { var u = new URL(location.href); u.searchParams.set(k, v); location.href = u.toString(); }
    FB.addState({ id: "p", label: "Qué borrador", value: pid, options: [["close", "Cerrar la caja: con cambios, completo"], ["warranty", "Reclamo de garantía: le falta"], ["new", "Uno recién creado: vacío"]], onChange: function (v) { reload("p", v); } });
    FB.addState({ id: "save", label: "Guardar", value: saveFails ? "fail" : "ok", options: [["ok", "Se guarda bien"], ["fail", "No se pudo guardar"]], onChange: function (v) { reload("save", v); } });
    FB.addState({ id: "race", label: "Dos a la vez", value: race ? "1" : "0", options: [["0", "Nadie más dibuja"], ["1", "Marcos cambia el borrador antes"]], onChange: function (v) { reload("race", v); } });
    FB.addState({ id: "cap", label: "Tope de pasos", value: q0.get("cap") || "ok", options: [["ok", "60"], ["full", "Llegó al tope"]], onChange: function (v) { reload("cap", v); } });
  });
})();
