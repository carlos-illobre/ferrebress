/* El editor de procesos (17 · pantalla 3): el borrador, cuándo se guardó, el dibujo con lo elegido,
   lo que falta para publicar, cuántos pasos contra el tope. Sobre lo elegido: agregar un paso o una
   decisión después, cambiar el texto y quién, las respuestas, a dónde va cada flecha, mover y borrar.
   Además: deshacer y rehacer, ver la vigente, publicar, descartar, bajar, y con un proceso del
   sistema adaptado, «Ver el que trae la aplicación». Cada cambio se guarda solo (R4.3). */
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
  document.body.dataset.title = "Dibujar «" + P.name + "»";

  var LIVE = P.published ? F.clone(P.graph) : null;
  var G;
  var changed = {};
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
  var sel = G.length ? G[0].id : null, trail = [], zoom = q0.get("zoom") ? +q0.get("zoom") : .8, L = null, live = false, fresh = null;
  var undo = [], redo = [], seq = 0, savedAt = "11:46", saveState = "ok";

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
  /* Después de una decisión, «¿Después de qué respuesta?» (Zócalo 12 · pantalla 3, R4.1): se elige la salida
     de la que cuelga lo nuevo. Con una sola respuesta, no se pregunta. */
  function whichAnswer(then) {
    var s = byId(sel);
    if (!s || s.kind !== "decision" || s.answers.length < 2) { then(s && s.kind === "decision" ? 0 : -1); return; }
    var d = FB.dialog({ size: "sm", icon: "split", title: "¿Después de qué respuesta?", subtitle: "«" + esc(s.text || "sin texto") + "»",
      body: '<div class="stack" style="display:grid;gap:8px">' + s.answers.map(function (a, i) {
        var to = a.to && byId(a.to);
        return '<button class="btn block" data-ans="' + i + '" style="height:auto;min-height:52px;padding:8px 16px;flex-direction:column;align-items:flex-start;justify-content:center;gap:0;text-align:left;white-space:normal">' + esc(a.label || "Sin texto") + '<span class="quiet" style="font-weight:500;font-size:13px">' + (to ? "Antes de «" + esc(to.text || "sin texto") + "»" : "Sin salida todavía") + "</span></button>";
      }).join("") + "</div>",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button>' });
    d.el.addEventListener("click", function (e) { var b = e.target.closest("[data-ans]"); if (!b) return; d.close("ok"); then(+b.dataset.ans); });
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
    setTimeout(function () { var i = $("#ed-text"); if (i) i.focus(); }, 30);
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
    setTimeout(function () { var i = $("#ed-text"); if (i) i.focus(); }, 30);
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
  function del() {
    var s = byId(sel); if (!s) return;
    if (s.kind === "step") {
      change(function () { preds(s.id).forEach(function (p) { point(p, s.next); }); var i = G.indexOf(s); G.splice(i, 1); sel = s.next || (G[i - 1] || G[0] || {}).id || null; });
      FB.toast("Borraste el paso: lo que seguía quedó unido a lo que venía antes", { undo: doUndo });
      return;
    }
    var gone = lostWith(s);
    function go() {
      change(function () {
        var after = mergeAfter(s, gone);
        preds(s.id).forEach(function (p) { point(p, after); });
        G = G.filter(function (n) { return n.id !== s.id && gone.indexOf(n.id) < 0; });
        G.forEach(function (n) { F.outs(n).forEach(function (o) { if (gone.indexOf(o.to) >= 0) point({ n: n, i: o.i }, null); }); });
        sel = after || (G[0] || {}).id || null;
      });
    }
    if (!gone.length) { go(); FB.toast("Borraste la decisión", { undo: doUndo }); return; }
    var d = FB.dialog({ title: "Borrar la decisión «" + esc(s.text || "sin texto") + "»", subtitle: "Se van con ella los pasos de sus salidas a los que no se llega por otro lado", icon: "trash-2", tone: "error", size: "sm",
      body: '<ul class="t-body" style="margin:0;padding-left:20px">' + gone.map(function (id) { return "<li>" + esc(byId(id).text || "Un paso sin texto") + "</li>"; }).join("") + "</ul>",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger" data-act="ok">Borrar la decisión y ' + (gone.length === 1 ? "su paso" : "sus " + gone.length + " pasos") + "</button>" });
    $('[data-act="ok"]', d.el).addEventListener("click", function () { d.close(); go(); FB.toast("Borraste la decisión y " + (gone.length === 1 ? "su paso" : "sus " + gone.length + " pasos"), { undo: doUndo }); });
  }
  function move(dir) {
    var s = byId(sel); if (!s || s.kind !== "step") { FB.toast("Se mueven los pasos: una decisión se borra y se vuelve a agregar", { icon: "info" }); return; }
    if (dir < 0) {
      var ps = preds(s.id).filter(function (p) { return p.n.kind === "step"; }), p = ps[0] && ps[0].n;
      if (!p) { FB.toast("No se puede mover más arriba: antes hay una decisión o es el comienzo", { icon: "info" }); return; }
      change(function () { var pp = preds(p.id); pp.forEach(function (x) { point(x, s.id); }); p.next = s.next; s.next = p.id; var i = G.indexOf(p), j = G.indexOf(s); G[i] = s; G[j] = p; });
    } else {
      var nx = byId(s.next);
      if (!nx || nx.kind !== "step") { FB.toast("No se puede mover más abajo: después hay una decisión o es el final", { icon: "info" }); return; }
      change(function () { preds(s.id).forEach(function (x) { point(x, nx.id); }); s.next = nx.next; nx.next = s.id; var i = G.indexOf(s), j = G.indexOf(nx); G[i] = nx; G[j] = s; });
    }
  }
  function doUndo() { if (!undo.length) return; redo.push(snap()); restore(undo.pop()); save(); draw(); }
  function doRedo() { if (!redo.length) return; undo.push(snap()); restore(redo.pop()); save(); draw(); }

  /* ---------- La pantalla ---------- */
  function problems() { return F.validate(G); }
  function status() {
    var el = $(".pe-status"); if (!el) return;
    var full = G.length >= CAP;
    el.innerHTML = (live ? '<span class="draft-tag is-live">' + FB.icon("eye", "icon-s") + "La vigente · publicada el " + P.published + "</span>" : '<span class="draft-tag">' + FB.icon("pen-line", "icon-s") + "Borrador</span>") +
      (saveState === "err" ? '<span class="saved is-err">' + FB.icon("cloud-off", "icon-s") + 'No se pudo guardar el último cambio: sigue en la pantalla</span><button class="btn sm" data-act="retry">' + FB.icon("refresh-cw", "icon-s") + "Reintentar</button>"
        : saveState === "saving" ? '<span class="saved">' + FB.icon("loader-circle", "icon-s spin") + "Guardando…</span>" : '<span class="saved">' + FB.icon("check", "icon-s") + "Se guardó a las " + savedAt + "</span>") +
      (P.adapted ? '<button class="btn sm btn-plain" data-act="system">' + FB.icon("package-check", "icon-s") + "Ver el que trae la aplicación</button>" : "") +
      '<span class="grow"></span><span class="pill count' + (full ? " is-full" : "") + '">' + G.length + " de " + CAP + " pasos y decisiones</span>";
  }
  function headActions() {
    var pr = problems();
    $(".pe-head").innerHTML = '<button class="btn btn-plain btn-icon" data-act="undo" aria-label="Deshacer (Ctrl Z)" title="Deshacer (Ctrl Z)"' + (undo.length ? "" : " disabled") + ">" + FB.icon("undo-2", "icon") + '</button><button class="btn btn-plain btn-icon" data-act="redo" aria-label="Rehacer (Ctrl Y)" title="Rehacer (Ctrl Y)"' + (redo.length ? "" : " disabled") + ">" + FB.icon("redo-2", "icon") + "</button>" +
      (LIVE ? '<button class="btn btn-plain" data-act="live" data-key="V">' + FB.icon(live ? "pen-line" : "eye", "icon-s") + (live ? "Volver al borrador" : "Ver la vigente") + "</button>" : "") +
      // 1.5: «Bajar» y «Descartar», en el «…»; a la vista, deshacer, la vigente y «Publicar»
      '<button hidden data-dots-item data-act="download">Bajar el dibujo</button>' +
      '<button hidden data-dots-item data-act="discard">' + (P.published ? "Descartar el borrador" : "Borrar el proceso") + "</button>" +
      '<button class="btn btn-primary" data-act="publish" data-key="U"' + (pr.length || live ? ' aria-disabled="true" title="' + (pr.length ? "Falta: " + pr.length + (pr.length === 1 ? " cosa" : " cosas") : "") + '"' : "") + (pr.length ? ' style="opacity:.5"' : "") + ">" + FB.icon("send", "icon-s") + "Publicar</button>";
    if (FB.refreshDots) FB.refreshDots();
  }
  function sideHtml() {
    var pr = problems(), s = byId(sel), h = "";
    if (live) return '<div class="panel"><div class="panel-title">' + FB.icon("eye", "icon-s") + 'La vigente</div><p class="t-detail" style="margin:0">Es la que ven todos. No se cambia acá: se cambia el borrador y se publica.</p><button class="btn btn-soft" data-act="live">' + FB.icon("pen-line", "icon-s") + "Volver al borrador</button></div>";
    if (pr.length) h += '<div class="panel"><div class="panel-title">' + FB.icon("triangle-alert", "icon-s") + "Falta para poder publicar</div><div class=\"missing-list\">" + pr.map(function (p) { return '<button data-go-node="' + (p.id || "") + '">' + FB.icon("circle-alert", "icon-s") + "<span>" + esc(p.text) + "</span></button>"; }).join("") + "</div></div>";
    else h += '<div class="pe-ready">' + FB.icon("circle-check", "icon-s") + "Listo para publicar</div>";
    if (!s) return h + '<div class="panel"><div class="panel-title">Nada elegido</div><p class="quiet" style="margin:0">Elegí una caja o agregá un paso.</p></div>';
    var used = []; G.forEach(function (n) { if (n.who && used.indexOf(n.who) < 0) used.push(n.who); });
    var targets = function (cur, self) { return '<option value="">' + (self.kind === "step" ? "Termina acá: es un final" : "A ningún lado todavía") + "</option>" + G.filter(function (n) { return n.id !== self.id; }).map(function (n) { return '<option value="' + n.id + '"' + (n.id === cur ? " selected" : "") + ">" + (n.kind === "decision" ? "¿? " : "") + esc(n.text || "(sin texto)") + "</option>"; }).join(""); };
    var lim = s.kind === "decision" ? 80 : 80, len = s.text.length;
    h += '<div class="panel"><div class="panel-title">' + FB.icon(s.kind === "decision" ? "diamond" : "square", "icon-s") + (s.kind === "decision" ? "La decisión elegida" : "El paso elegido") + '</div>' +
      '<div class="field"><label for="ed-text">' + (s.kind === "decision" ? "La pregunta" : "Qué se hace") + ' <span class="n' + (len > lim ? " is-over" : "") + '">' + len + " de " + lim + '</span></label><input class="input' + (len > lim ? " is-invalid" : "") + '" id="ed-text" value="' + esc(s.text) + '" placeholder="' + (s.kind === "decision" ? "¿Hay conexión?" : "Buscar el producto") + '" autocomplete="off"><div class="err-text"></div></div>';
    if (s.kind === "step") {
      h += '<div class="field"><label for="ed-who">Quién lo hace <button class="help-q" data-help="Un rol o un puesto, nunca el nombre de una persona. Hasta 30 letras y hasta cinco por dibujo, uno por color." data-help-title="Quién lo hace" aria-label="Qué va acá">?</button></label><input class="input" id="ed-who" list="ed-roles" value="' + esc(s.who) + '" placeholder="Quien atiende" autocomplete="off">' + (used.length >= 5 ? '<span class="quiet">Ya están los cinco</span>' : "") + '<datalist id="ed-roles">' + used.map(function (u) { return '<option value="' + esc(u) + '">'; }).join("") + "</datalist>" +
        (used.length ? '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">' + used.map(function (u) { return '<button class="chip" style="height:28px;font-size:13px" data-who="' + esc(u) + '">' + esc(u) + "</button>"; }).join("") + "</div>" : "") + "</div>" +
        '<div class="field"><label for="ed-next">Sigue</label><select class="select" id="ed-next">' + targets(s.next, s) + "</select></div>";
    } else {
      h += '<div class="field"><label>Las respuestas y a dónde va cada una</label>' + s.answers.map(function (a, i) {
        return '<div class="ans-row"><input class="input" data-ans="' + i + '" value="' + esc(a.label) + '" placeholder="La respuesta" aria-label="Respuesta ' + (i + 1) + '"><select class="select" data-ans-to="' + i + '" aria-label="A dónde va la respuesta ' + (i + 1) + '">' + targets(a.to, s) + '</select><button class="btn btn-plain btn-icon sm" data-act="ans-del" data-i="' + i + '" aria-label="Quitar la respuesta ' + (i + 1) + '" title="Quitar"' + (s.answers.length <= 1 ? " disabled" : "") + ">" + FB.icon("x", "icon-s") + "</button></div>";
      }).join("") + '<button class="btn btn-soft sm" data-act="ans-add" style="justify-self:start;margin-top:4px">' + FB.icon("plus", "icon-s") + "Agregar una respuesta</button></div>";
    }
    return h;
  }
  function draw() {
    var host = $(".flow-wrap");
    var g = live ? LIVE : G;
    var prob = {}; if (!live) problems().forEach(function (p) { if (p.id) prob[p.id] = true; });
    L = F.render(host, g, { sel: live ? null : sel, zoom: zoom, problems: prob, changed: live ? {} : changed, fresh: fresh });
    $(".pe-canvas").classList.toggle("is-live", live);
    var e = $(".pe-empty", host); if (e) e.parentNode.removeChild(e);
    if (!g.length) host.insertAdjacentHTML("beforeend", '<div class="pe-empty"><div class="empty"><div class="badge">' + FB.icon("workflow", "icon-l") + '</div><div class="t-section">Todavía no tiene pasos <button class="help-q" data-help="Empezá por el primero: qué es lo primero que se hace. Las cajas se acomodan solas." aria-label="Por qué está vacía">?</button></div><button class="btn btn-primary" data-act="add-step">' + FB.icon("plus", "icon-s") + "Agregar el primer paso</button></div></div>");
    $(".pct").textContent = Math.round(zoom * 100) + " %";
    $$(".pe-tools [data-needs-sel]").forEach(function (b) { b.disabled = live || !sel; });
    $$(".pe-tools [data-act]").forEach(function (b) { if (live) b.disabled = true; else if (!b.hasAttribute("data-needs-sel")) b.disabled = false; });
    $(".pe-side").innerHTML = sideHtml();
    var r = F.roles(g);
    $(".flow-legend").innerHTML = (r.length ? "<span>Participan:</span>" : "") + r.map(function (x) { return '<span class="role"><span class="sig" style="background:var(--role-' + x.n + ')">' + esc(x.sig) + "</span>" + esc(x.who) + "</span>"; }).join("") + (Object.keys(changed).length && !live ? '<span class="role"><span style="width:8px;height:8px;border-radius:50%;background:var(--action);display:inline-block"></span>Cambió desde la vigente</span>' : "");
    headActions(); status();
  }

  function publish() {
    var pr = problems();
    if (pr.length) { FB.toast("Todavía no se puede publicar: falta " + pr.length + (pr.length === 1 ? " cosa" : " cosas") + ", a la derecha", { icon: "circle-alert" }); var b = $(".missing-list button"); if (b) b.focus(); return; }
    var d = FB.dialog({ title: "Publicar «" + esc(P.name) + "»", subtitle: "El borrador pasa a ser la versión que vale, en el momento y para todos", icon: "send", size: "sm",
      body: "<p>" + (P.published ? "La vigente de ahora no se guarda como versión: queda en Quién hizo qué, con el dibujo que había y el que queda." : "Desde ahora lo ve todo el que tiene «Ver procesos».") + "</p>",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-act="ok">Publicar: lo van a ver todos</button>' });
    $('[data-act="ok"]', d.el).addEventListener("click", function () { var b = this; FB.busy(b, 800, "Publicando…", function () { d.close(); FB.toast("Publicaste «" + esc(P.name) + "»: ya lo ven todos", { ok: true }); setTimeout(function () { location.href = "../process/index.html?p=" + (isNew ? "warranty" : P.id); }, 1000); }); });
  }
  function discard() {
    var pub = !!P.published;
    var d = FB.dialog({ title: pub ? "Descartar el borrador" : "Borrar «" + esc(P.name) + "»", subtitle: pub ? "El proceso sigue con su vigente. Lo dibujado no se recupera." : "Nunca se publicó: no hay una vigente a la que volver. No se recupera.", icon: "trash-2", tone: "error", size: "sm",
      body: "<p>" + (pub ? "Se pierden los " + Object.keys(changed).length + " cambios del borrador y todo lo que hiciste ahora." : "Se borra el proceso con su borrador. Queda en Quién hizo qué.") + "</p>",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger" data-act="ok">' + (pub ? "Descartar el borrador" : "Borrar «" + esc(P.name) + "»") + "</button>" });
    $('[data-act="ok"]', d.el).addEventListener("click", function () { d.close(); FB.toast(pub ? "Descartaste el borrador" : "Borraste «" + esc(P.name) + "»", { icon: "trash-2" }); setTimeout(function () { location.href = pub ? "../process/index.html?p=" + P.id : "../processes/index.html"; }, 900); });
  }
  function systemVersion() {
    var host = FB.h('<div style="display:grid;gap:12px"><p class="t-detail" style="margin:0">La versión nueva de la aplicación trae este dibujo de «' + esc(P.name) + '». El de la ferretería no se pisó: si querés, lo tomás como borrador y seguís desde ahí.</p><div class="flow-wrap" style="height:380px"></div></div>');
    var d = FB.dialog({ title: "El que trae la aplicación", subtitle: "«" + esc(P.name) + "», versión 1.9.2", icon: "package-check", size: "lg", body: host,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cerrar</button><button class="btn btn-primary" data-act="take">Tomarlo como borrador</button>' });
    var sys = F.clone(LIVE).filter(function (n) { return n.id !== "f" && n.id !== "g"; }); sys.forEach(function (n) { if (n.next === "f") n.next = "h"; });
    F.render($(".flow-wrap", d.el), sys, { zoom: .7 });
    $('[data-act="take"]', d.el).addEventListener("click", function () { d.close(); change(function () { G = F.clone(sys); changed = {}; sel = G[0].id; }); FB.toast("Tomaste el de la aplicación como borrador. Tu borrador anterior se puede recuperar con «Deshacer»", { undo: doUndo }); });
  }
  function download(btn) {
    FB.popover(btn, '<div class="menu-list"><button class="menu-item" data-fmt="png">' + FB.icon("file-image", "icon-s") + '<span class="grow">El borrador como imagen</span></button><button class="menu-item" data-fmt="pdf">' + FB.icon("file-text", "icon-s") + '<span class="grow">El borrador como PDF</span></button>' + (LIVE ? '<button class="menu-item" data-fmt="live">' + FB.icon("file-down", "icon-s") + '<span class="grow">La vigente como PDF</span></button>' : "") + "</div>", { side: "bottom", width: 260 });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$; esc = FB.esc;
    if (!FB.can("drawProcesses")) return;
    $(".pe").innerHTML = '<div class="pe-status"></div>' +
      '<div class="pe-canvas"><div class="pe-tools">' +
      '<button class="btn btn-soft sm" data-act="add-step" data-key="P">' + FB.icon("plus", "icon-s") + "Agregar un paso</button>" +
      '<button class="btn btn-soft sm" data-act="add-dec" data-key="D">' + FB.icon("diamond", "icon-s") + "Agregar una decisión</button><span class=\"sep\"></span>" +
      '<button class="btn btn-plain sm" data-act="up" data-needs-sel title="Mover antes (Alt ↑)">' + FB.icon("arrow-up", "icon-s") + 'Antes</button>' +
      '<button class="btn btn-plain sm" data-act="down" data-needs-sel title="Mover después (Alt ↓)">' + FB.icon("arrow-down", "icon-s") + 'Después</button>' +
      '<button class="btn btn-plain sm" data-act="del" data-key="B" data-needs-sel title="Borrar (Supr)">' + FB.icon("trash-2", "icon-s") + 'Borrar</button>' +
      '</div><div class="flow-legend"></div>' +
      '<div class="flow-wrap"><div class="flow-zoom"><button class="btn btn-plain btn-icon sm" data-act="zout" aria-label="Achicar (−)" title="Achicar (−)">' + '<span class="zsign">−</span>' + '</button><span class="pct">100 %</span><button class="btn btn-plain btn-icon sm" data-act="zin" aria-label="Agrandar (+)" title="Agrandar (+)">' + '<span class="zsign">+</span>' + "</button></div></div>" +
      '<div class="pe-help"><button class="help-q" data-help="{{Las flechas siguen el dibujo; Enter cambia lo elegido; Ctrl Z deshace, Ctrl Y rehace y Alt U publica.||Tocá un paso para cambiarlo. Arrastrá para recorrer el dibujo; la rueda o − y + lo achican y agrandan.}} Cada respuesta de una decisión, hasta 30 letras." data-help-title="Dibujar" aria-label="Cómo se dibuja">?</button></div></div>' +
      '<aside class="pe-side"></aside>';
    draw();
    var view = $(".flow-view");
    if (q0.get("sel")) { sel = q0.get("sel"); draw(); }
    view.focus({ preventScroll: true });

    view.addEventListener("keydown", function (e) {
      if (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) { e.preventDefault(); move(e.key === "ArrowUp" ? -1 : 1); return; }
      if (/^Arrow/.test(e.key) && !live) { e.preventDefault(); sel = F.step(G, L, sel, e.key, trail); draw(); F.reveal($(".flow-wrap"), sel); return; }
      if (e.key === "Enter" && !live) { e.preventDefault(); var i = $("#ed-text"); if (i) { i.focus(); i.select(); } return; }
      if (e.key === "Delete" && !live) { e.preventDefault(); del(); return; }
      if (e.key === "+" || e.key === "=") { e.preventDefault(); zoom = Math.min(1.6, zoom + .1); draw(); }
      if (e.key === "-") { e.preventDefault(); zoom = Math.max(.5, zoom - .1); draw(); }
    });
    document.addEventListener("keydown", function (e) {
      if (FB.top() || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
        if (e.key === "Escape" && /INPUT|SELECT/.test(document.activeElement.tagName) && !FB.top()) { document.activeElement.blur(); view.focus({ preventScroll: true }); }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !e.shiftKey) { e.preventDefault(); doUndo(); }
      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === "y" || (e.key.toLowerCase() === "z" && e.shiftKey))) { e.preventDefault(); doRedo(); }
    });
    document.addEventListener("click", function (e) {
      var n = e.target.closest("[data-node]");
      if (n && n.closest(".pe-canvas") && !live) { sel = n.dataset.node; trail = []; draw(); view.focus({ preventScroll: true }); return; }
      var gn = e.target.closest("[data-go-node]"); if (gn) { if (gn.dataset.goNode) { sel = gn.dataset.goNode; draw(); F.reveal($(".flow-wrap"), sel); var t = $("#ed-text"); if (t) t.focus(); } return; }
      var w = e.target.closest("[data-who]"); if (w) { var s0 = byId(sel); change(function () { s0.who = w.dataset.who; }); return; }
      var f = e.target.closest("[data-fmt]"); if (f) { var top = FB.top(); if (top && top.close) top.close(); FB.toast(f.dataset.fmt === "live" ? "Bajaste la vigente como PDF" : "Bajaste el borrador como " + (f.dataset.fmt === "png" ? "imagen" : "PDF") + ", marcado «Borrador»", { icon: "download" }); return; }
      var b = e.target.closest("[data-act]"); if (!b || b.disabled) return;
      var a = b.dataset.act, s = byId(sel);
      if (a === "add-step") addStep();
      if (a === "add-dec") addDecision();
      if (a === "up") move(-1);
      if (a === "down") move(1);
      if (a === "del") del();
      if (a === "undo") doUndo();
      if (a === "redo") doRedo();
      if (a === "zin") { zoom = Math.min(1.6, zoom + .1); draw(); }
      if (a === "zout") { zoom = Math.max(.5, zoom - .1); draw(); }
      if (a === "live") { live = !live; draw(); }
      if (a === "publish") publish();
      if (a === "discard") discard();
      if (a === "download") download(b);
      if (a === "system") systemVersion();
      if (a === "retry") retry(b);
      if (a === "ans-add" && s) change(function () { s.answers.push({ label: "", to: null }); });
      if (a === "ans-del" && s) change(function () { s.answers.splice(+b.dataset.i, 1); });
    });
    // Los campos del panel: se guardan al cambiarlos
    $(".pe-side").addEventListener("change", function (e) {
      var s = byId(sel); if (!s) return; var t = e.target;
      if (t.id === "ed-text") {
        var v = t.value.trim();
        if (v.length > 80) { t.classList.add("is-invalid"); $(".err-text", t.parentNode).innerHTML = '<span class="error-text">' + FB.icon("circle-alert", "icon-s") + "Hasta 80 letras: van " + v.length + ". No se guardó</span>"; return; }
        change(function () { s.text = v; });
      }
      if (t.id === "ed-who") { var w = t.value.trim(); if (w.length > 30) { t.classList.add("is-invalid"); FB.toast("Quién lo hace va hasta 30 letras: van " + w.length, { icon: "circle-alert" }); return; }
        // 17: hay cinco colores, así que un dibujo tiene como mucho cinco roles; el sexto no se puede elegir
        var roles5 = []; G.forEach(function (n) { if (n !== s && n.who && roles5.indexOf(n.who) < 0) roles5.push(n.who); });
        if (w && roles5.indexOf(w) < 0 && roles5.length >= 5) { t.classList.add("is-invalid"); t.value = s.who; FB.toast("Ya participan cinco roles, uno por color: elegí uno de ellos", { icon: "circle-alert" }); return; }
        change(function () { s.who = w; }); }
      if (t.id === "ed-next") change(function () { s.next = t.value || null; });
      if (t.dataset.ans !== undefined) { var l = t.value.trim(); if (l.length > 30) { t.classList.add("is-invalid"); FB.toast("Cada respuesta va hasta 30 letras: van " + l.length, { icon: "circle-alert" }); return; } change(function () { s.answers[+t.dataset.ans].label = l; }); }
      if (t.dataset.ansTo !== undefined) change(function () { s.answers[+t.dataset.ansTo].to = t.value || null; });
    });
    $(".pe-side").addEventListener("input", function (e) {
      if (e.target.id !== "ed-text") return;
      var n = $("#ed-text").parentNode.querySelector(".n"), len = e.target.value.length;
      if (n) { n.textContent = len + " de 80"; n.classList.toggle("is-over", len > 80); }
    });
    $(".pe-side").addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.matches("input")) { e.preventDefault(); e.target.blur(); view.focus({ preventScroll: true }); } });

    function reload(k, v) { var u = new URL(location.href); u.searchParams.set(k, v); location.href = u.toString(); }
    FB.addState({ id: "p", label: "Qué borrador", value: pid, options: [["close", "Cerrar la caja: con cambios, completo"], ["warranty", "Reclamo de garantía: le falta"], ["new", "Uno recién creado: vacío"]], onChange: function (v) { reload("p", v); } });
    FB.addState({ id: "save", label: "Guardar", value: saveFails ? "fail" : "ok", options: [["ok", "Se guarda bien"], ["fail", "No se pudo guardar"]], onChange: function (v) { reload("save", v); } });
    FB.addState({ id: "race", label: "Dos a la vez", value: race ? "1" : "0", options: [["0", "Nadie más dibuja"], ["1", "Marcos cambia el borrador antes"]], onChange: function (v) { reload("race", v); } });
    FB.addState({ id: "cap", label: "Tope de pasos", value: q0.get("cap") || "ok", options: [["ok", "60"], ["full", "Llegó al tope"]], onChange: function (v) { reload("cap", v); } });
  });
})();
