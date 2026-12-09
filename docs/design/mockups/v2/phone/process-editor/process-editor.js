/* Versión 2 · El editor de un proceso en el celular (17 · pantalla 3). Se toca una caja y se elige qué hacer con
   ella: cambiarla, agregar después, mover, borrar (R4.5); nada pide arrastrar. Arriba, deshacer y rehacer; abajo,
   cuándo se guardó, lo que falta y «Publicar». En el «…», ver la vigente, bajar y descartar. */
(function () {
  "use strict";
  var FL = FB2.flow, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var def = S["case"] === "incomplete" ? "order" : "close-cash";
  if (S["case"] === "new" && !new URLSearchParams(location.search).get("p")) history.replaceState(null, "", location.pathname + location.search + (location.search ? "&" : "?") + "p=new&name=" + encodeURIComponent("Recibir un pedido"));
  var p = FL.current(def), F, E, api, sel = null;

  FB2.screen({
    id: "process-editor", part: "more", tab: "processes", title: p.name, phoneTitle: p.name, icon: "edit", back: function () { FB2.go(p.live ? "process" : "processes", { p: p.id }); }, noTabs: true, dock: true,
    cases: [["new", "Proceso recién creado (vacío)"], ["incomplete", "Le falta algo (nunca publicado)"], ["tap", "Tocó una caja"], ["conflict", "Otra persona cambió el borrador"], ["savefail", "No se pudo guardar"]],
    dots: function () { return E ? E.dots(function () { return F.actions.querySelector("[data-dots]"); }) : []; },
    render: function (f) {
      F = f;
      if (!FL.drawer()) { f.page.classList.add("noscroll"); f.dock.remove(); FB2.noPermission(f.page, { perm: "Dibujar procesos", what: "dibujar un proceso" }); return; }
      if (FB2.offline()) { f.dock.remove(); f.page.innerHTML = '<div class="empty" style="margin-top:40px"><div class="art">' + icon("cloud-off") + "</div><h3>Se dibuja con conexión</h3><p>El borrador quedó como estaba.</p></div>"; FB2.iconize(f.page); return; }
      E = FL.editor(p, { redraw: redraw, status: function () { dock(); }, problem: problem, showMissing: showMissing });
      build();
    }
  });

  function build() {
    var u = FB2.h('<button class="p-ib" data-a="undo" aria-label="Deshacer">' + icon("arrow-undo") + '</button>'), r = FB2.h('<button class="p-ib" data-a="redo" aria-label="Rehacer">' + icon("arrow-redo") + "</button>");
    F.actions.insertBefore(r, F.actions.firstChild); F.actions.insertBefore(u, r); FB2.iconize(F.actions);
    u.onclick = E.doUndo; r.onclick = E.doRedo;
    F.page.classList.add("noscroll", "ppe-page");
    F.page.innerHTML = '<div class="ppe"><div class="ppe-top"><span class="tag warn">Borrador</span><span class="hint" data-count></span><span class="grow"></span><span data-roles></span></div><div data-problem></div><div data-view></div><div class="ppe-canvas">' + FL.act.zoomHtml() + '<div class="ppe-box"></div></div></div>';
    FL.act.wireZoom(F.page, function () { return api; });
    sel = S["case"] === "incomplete" ? "p3" : null;
    redraw();
    api.fit(0.72);
    if (S["case"] === "tap") setTimeout(function () { tap("c3", F.page.querySelector('[data-n="c3"]')); }, 200);
    if (S["case"] === "savefail") setTimeout(function () { E.set("c1", "who", "Quien cierra la caja"); }, 200);
    if (S["case"] === "conflict") setTimeout(function () { E.add("step", "c1"); }, 200);
  }
  function problem(html, kind) {
    var box = F.page.querySelector("[data-problem]");
    box.innerHTML = html ? '<div class="msgbar ' + (kind === "retry" ? "bad" : "warn") + ' ppe-msg"><span class="grow">' + (kind === "retry" ? "No se guardó el último cambio." : "Héctor Bustos cambió el borrador: tu cambio no se guardó.") + "</span>" + (kind === "retry" ? '<button class="btn" data-a="retry">Reintentar</button>' : '<button class="btn subtle" data-a="okp">Listo</button>') + "</div>" : "";
    var rb = box.querySelector("[data-a=retry]"); if (rb) rb.onclick = function () { E.retry(rb); };
    var o = box.querySelector("[data-a=okp]"); if (o) o.onclick = function () { problem(null); };
  }
  function dock() {
    var m = FL.missing(E.g), st = F.actions && E;
    F.dock.innerHTML = '<div class="ppe-dock"><button class="btn touch icon" data-a="add" aria-label="Agregar">' + icon("add") + "</button>" +
      (m.length ? '<button class="btn touch ppe-miss" data-a="miss">' + icon("warning") + "Faltan " + m.length + "</button>" : '<span class="ppe-saved">' + icon("cloud-checkmark", "ic-16") + esc(E.saved.replace("Guardado a las ", "Guardado ")) + "</span>") +
      '<button class="btn touch primary" data-a="pub"' + (m.length ? ' aria-disabled="true"' : "") + ">Publicar</button></div>";
    FB2.iconize(F.dock);
    F.dock.querySelector("[data-a=pub]").onclick = E.publish;
    var mb = F.dock.querySelector("[data-a=miss]"); if (mb) mb.onclick = showMissing;
    var ab = F.dock.querySelector("[data-a=add]"); ab.onclick = function () { addMenu(sel, ab); };
    F.actions.querySelector("[data-a=undo]").disabled = !E.undo.length; F.actions.querySelector("[data-a=redo]").disabled = !E.redo.length;
  }
  function redraw(newSel) {
    if (newSel != null) sel = newSel;
    if (sel && !FL.byId(E.g)[sel]) sel = null;
    var g = E.view === "live" ? p.live : E.view === "app" ? p.app : E.g, ro = !!E.view, bad = {};
    FL.missing(E.g).forEach(function (m) { if (m.id) bad[m.id] = 1; });
    var vb = F.page.querySelector("[data-view]");
    vb.innerHTML = ro ? '<div class="ppe-viewbar"><span class="grow">' + (E.view === "live" ? "La vigente" : "La de la aplicación") + "</span>" + (E.view === "app" ? '<button class="btn" data-a="take">Tomarla</button>' : "") + '<button class="btn primary" data-a="back">Al borrador</button></div>' : "";
    if (ro) { vb.querySelector("[data-a=back]").onclick = function () { E.view = null; redraw(); }; var tk = vb.querySelector("[data-a=take]"); if (tk) tk.onclick = E.takeApp; }
    var z = api ? api.z : 0.6;
    api = FL.draw(F.page.querySelector(".ppe-box"), g, { sel: ro ? null : sel, bad: ro ? {} : bad, draft: !ro, zoom: z, onZoom: function (zz) { var pc = F.page.querySelector(".pf-pct"); if (pc) pc.textContent = Math.round(zz * 100) + " %"; }, onTap: ro ? null : tap, emptyText: "Tocá «+» para el primer paso." });
    F.page.querySelector("[data-count]").textContent = E.g.nodes.length + " de " + FL.MAX.nodes;
    F.page.querySelector("[data-roles]").innerHTML = FL.roles(g).map(function (r, i) { return '<i class="ppe-dot" style="background:' + FL.ROLE_COLORS[i] + '" title="' + esc(r) + '"></i>'; }).join("");
    dock();
  }
  function addMenu(after, anchor) {
    if (E.full()) { FB2.toast(E.capText(), { kind: "warn", ms: 6000 }); return; }
    FB2.menu(anchor, [{ head: after ? "Agregar después" : "Agregar al final" }, { label: "Un paso", icon: "add", act: function () { E.add("step", after, anchor); } }, { label: "Una decisión", icon: "question-circle", act: function () { E.add("dec", after, anchor); } }], { alignLeft: true });
  }
  /* Tocar una caja: qué hacer con ella (R4.5, E25) */
  function tap(id, el) {
    sel = id; var n = FL.byId(E.g)[id];
    FB2.menu(el, [{ head: n.text || (n.kind === "dec" ? "Decisión sin pregunta" : "Paso sin texto") },
      { label: "Cambiar", icon: "edit", act: function () { edit(id); } },
      { label: "Agregar un paso después", icon: "add", act: function () { E.add("step", id, el); } },
      { label: "Agregar una decisión después", icon: "question-circle", act: function () { E.add("dec", id, el); } },
      { label: "Mover antes", icon: "arrow-up", disabled: !FL.ops.canMove(E.g, id, -1), why: n.kind === "dec" ? "Una decisión no se mueve" : "No hay un paso antes", act: function () { E.move(id, -1); } },
      { label: "Mover después", icon: "arrow-down", disabled: !FL.ops.canMove(E.g, id, 1), why: n.kind === "dec" ? "Una decisión no se mueve" : "No hay un paso después", act: function () { E.move(id, 1); } },
      { sep: true }, { label: "Borrar", icon: "delete", danger: true, act: function () { E.remove(id); } }], { alignLeft: true });
  }
  function opts(cur, self, none) { return '<option value="">' + none + "</option>" + E.g.nodes.filter(function (x) { return x.id !== self; }).map(function (x) { return '<option value="' + x.id + '"' + (x.id === cur ? " selected" : "") + ">" + esc(x.text || "(sin texto)") + "</option>"; }).join(""); }
  /* Cambiar lo que dice, quién lo hace, las respuestas y a dónde va (R4.1) */
  function edit(id) {
    var n = FL.byId(E.g)[id], roles = FL.roles(E.g);
    var body = '<div class="ppe-f"><div class="field"><label for="ft">' + (n.kind === "dec" ? "La pregunta" : "Qué se hace") + '</label><div class="input touch"><input id="ft" value="' + esc(n.text) + '"></div><span class="ppe-c"><span class="bb-err" data-e="text"></span><span data-c>' + n.text.length + "/" + FL.MAX.text + "</span></span></div>" +
      (n.kind === "step" ? '<div class="field"><label for="fw">Quién lo hace</label><div class="input touch"><input id="fw" list="ppe-r" value="' + esc(n.who) + '" placeholder="Un rol, no un nombre"></div><datalist id="ppe-r">' + roles.map(function (r) { return '<option value="' + esc(r) + '">'; }).join("") + '</datalist><span class="bb-err" data-e="who"></span></div>' +
        '<div class="field"><label for="fn">Después sigue</label><div class="input touch"><select id="fn">' + opts(n.next, n.id, "Acá termina") + "</select></div></div>"
        : '<div class="p-section">Respuestas</div>' + n.outs.map(function (o, i) { return '<div class="ppe-a" data-i="' + i + '"><div class="input touch"><input data-o="label" value="' + esc(o.label) + '" placeholder="Respuesta"></div><button class="btn touch icon subtle" data-o="del" aria-label="Quitar">' + icon("dismiss") + '</button><div class="input touch ppe-to"><select data-o="to">' + opts(o.to, n.id, "Elegí a dónde va") + "</select></div></div>"; }).join("") +
        '<span class="bb-err" data-e="ans"></span><button class="btn touch subtle" data-a="addout">' + icon("add") + "Otra respuesta</button>") + "</div>";
    var l = FB2.sheet({ title: n.kind === "dec" ? "Decisión" : "Paso", full: true, back: true, body: body });
    FB2.iconize(l.el);
    var t = l.el.querySelector("#ft");
    t.oninput = function () { l.el.querySelector("[data-c]").textContent = t.value.length + "/" + FL.MAX.text; var er = E.check("text", t.value); l.el.querySelector("[data-e=text]").textContent = er || ""; t.parentNode.classList.toggle("invalid", !!er); };
    t.onchange = function () { var v = t.value.trim(); if (!E.check("text", v) && v !== n.text) { E.set(id, "text", v); n = FL.byId(E.g)[id]; } };
    var w = l.el.querySelector("#fw");
    if (w) {
      w.onchange = function () { var v = w.value.trim(), er = E.check("who", v, id); l.el.querySelector("[data-e=who]").textContent = er || ""; w.parentNode.classList.toggle("invalid", !!er); if (!er && v !== n.who) { E.set(id, "who", v); n = FL.byId(E.g)[id]; } };
      l.el.querySelector("#fn").onchange = function (e) { E.setOut(id, 0, "to", e.target.value); };
    }
    FB2.$$(".ppe-a", l.el).forEach(function (row) {
      var i = +row.dataset.i, li = row.querySelector("[data-o=label]");
      li.onchange = function () { var v = li.value.trim(), er = E.check("ans", v); l.el.querySelector("[data-e=ans]").textContent = er || ""; if (!er) E.setOut(id, i, "label", v); };
      row.querySelector("[data-o=to]").onchange = function (e) { E.setOut(id, i, "to", e.target.value); };
      row.querySelector("[data-o=del]").onclick = function () { E.delOut(id, i); l.close(true); edit(id); };
    });
    var ao = l.el.querySelector("[data-a=addout]"); if (ao) ao.onclick = function () { E.addOut(id); l.close(true); edit(id); };
  }
  function showMissing() {
    var m = FL.missing(E.g);
    if (!m.length) return;
    FB2.menu(F.dock.querySelector("[data-a=miss]") || F.dock, [{ head: "Para publicar falta" }].concat(m.map(function (x) { return { label: x.t, icon: "warning", act: function () { if (x.id) { sel = x.id; api.sel(x.id); edit(x.id); } } }; })), { alignLeft: true });
  }
})();
