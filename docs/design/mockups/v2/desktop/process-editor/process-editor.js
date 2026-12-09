/* Versión 2 · El editor de un proceso en la computadora (17 · pantalla 3). El borrador: el dibujo en el medio, con
   lo elegido marcado; a la derecha, lo elegido para cambiarlo (lo que dice, quién lo hace, las respuestas y a dónde
   va cada flecha) y lo que falta para publicar. Todo con el teclado (R4.5): las flechas recorren el dibujo, Enter
   va a lo que dice el elegido, Alt + A agrega un paso, Alt + D una decisión, Alt + B borra, Alt + ↑ ↓ mueven,
   Alt + P publica, Ctrl + Z y Ctrl + Y deshacen y rehacen. Cada cambio se guarda solo. */
(function () {
  "use strict";
  var FL = FB2.flow, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var def = S["case"] === "incomplete" ? "order" : S["case"] === "new" ? null : "close-cash";
  if (S["case"] === "new" && !new URLSearchParams(location.search).get("p")) history.replaceState(null, "", location.pathname + location.search + (location.search ? "&" : "?") + "p=new&name=" + encodeURIComponent("Recibir un pedido"));
  var p = FL.current(def), F, E, api, sel = null, zl;

  FB2.screen({
    id: "process-editor", part: "more", tab: "processes", title: p.name, icon: "edit",
    sub: "Borrador: lo ve solo quien dibuja, hasta que se publica.",
    cases: [["new", "Proceso recién creado (vacío)"], ["incomplete", "Borrador al que le falta algo (nunca publicado)"], ["conflict", "Otra persona cambió el borrador"], ["savefail", "No se pudo guardar"], ["cap", "El dibujo llegó al tope de pasos"]],
    dots: function () { return E.dots(function () { return F.actions.querySelector("[data-dots=page]"); }); },
    onKey: onKey,
    render: function (f) {
      F = f;
      if (!FL.drawer()) { f.page.classList.add("noscroll"); FB2.noPermission(f.page, { perm: "Dibujar procesos", what: "dibujar un proceso" }); return; }
      if (FB2.offline()) { f.page.innerHTML = '<div class="card" style="flex:1;display:grid;place-items:center"><div class="empty"><div class="art">' + icon("cloud-off") + "</div><h3>Se dibuja con conexión</h3><p>Los procesos están en el servidor: sin conexión no se dibuja ni se publica. El borrador quedó guardado como estaba.</p><button class=\"btn\" data-go=\"process\" data-go-params='{\"p\":\"" + p.id + "\"}'>Ver la vigente</button></div></div>"; f.page.classList.add("noscroll"); FB2.iconize(f.page); FB2.wireGo(f.page); return; }
      E = FL.editor(p, { redraw: redraw, status: status, problem: problem, showMissing: function () { var m = F.page.querySelector(".pe-miss"); if (m) m.scrollIntoView({ block: "nearest" }); } });
      if (S["case"] === "cap") { while (E.g.nodes.length < FL.MAX.nodes) { var last = E.g.nodes.filter(function (n) { return n.kind === "step" && !n.next; }).pop(); var id = FL.ops.add(E.g, "step", last.id); var nn = FL.byId(E.g)[id]; nn.text = "Paso " + E.g.nodes.length; nn.who = "Quien cierra"; } }
      build();
    }
  });

  function build() {
    F.actions.insertAdjacentHTML("afterbegin", '<span class="pe-saved ok" data-saved>' + icon("cloud-checkmark", "ic-16") + "<span>" + (p.fresh ? "Recién creado" : E.saved) + "</span></span>" +
      '<button class="btn icon subtle" data-a="undo" aria-label="Deshacer" title="Deshacer (Ctrl + Z)">' + icon("arrow-undo") + '</button><button class="btn icon subtle" data-a="redo" aria-label="Rehacer" title="Rehacer (Ctrl + Y)">' + icon("arrow-redo") + "</button>" +
      '<button class="btn primary" data-a="pub" data-key="P">' + icon("send") + "Publicar</button>");
    FB2.iconize(F.actions);
    F.actions.querySelector("[data-a=undo]").onclick = E.doUndo; F.actions.querySelector("[data-a=redo]").onclick = E.doRedo; F.actions.querySelector("[data-a=pub]").onclick = E.publish;
    F.page.classList.add("noscroll");
    F.page.innerHTML = '<div class="pe"><section class="card pe-main"><div class="pe-bar">' +
      '<button class="btn" data-a="step" data-key="A">' + icon("add") + 'Paso</button><button class="btn" data-a="dec" data-key="D">' + icon("question-circle") + "Decisión</button>" +
      '<span class="pe-sep"></span><button class="btn subtle" data-a="up" title="Mover antes (Alt + ↑)">' + icon("arrow-up") + 'Antes</button><button class="btn subtle" data-a="down" title="Mover después (Alt + ↓)">' + icon("arrow-down") + "Después</button>" +
      '<button class="btn subtle danger" data-a="del" data-key="B">' + icon("delete") + 'Borrar</button><span class="grow"></span><span class="pe-count" data-count></span></div>' +
      '<div class="pe-problem" data-problem></div><div class="pe-view" data-view></div><div class="pe-canvas">' + FL.act.zoomHtml() + '<div class="pe-box"></div></div><div class="pe-roles" data-roles></div></section>' +
      '<aside class="pe-aside scroll-thin"><div class="card pe-card" data-insp></div><div data-miss></div></aside></div>';
    FB2.iconize(F.page);
    var b = function (a) { return F.page.querySelector('[data-a="' + a + '"]'); };
    b("step").onclick = function () { E.add("step", sel, b("step")); };
    b("dec").onclick = function () { E.add("dec", sel, b("dec")); };
    b("del").onclick = function () { if (sel) E.remove(sel); };
    b("up").onclick = function () { if (sel) E.move(sel, -1); };
    b("down").onclick = function () { if (sel) E.move(sel, 1); };
    zl = FL.act.wireZoom(F.page, function () { return api; });
    sel = S["case"] === "incomplete" ? "p3" : (E.g.nodes[0] || {}).id || null;
    redraw(sel);
    api.fit(0.6);
    if (S["case"] === "savefail") setTimeout(function () { E.set(sel, "who", "Quien cierra la caja"); }, 300);
    if (S["case"] === "conflict") setTimeout(function () { E.add("step", sel); }, 300);
  }
  function status(t, tone) { var s = F.actions.querySelector("[data-saved]"); s.className = "pe-saved " + tone; s.innerHTML = icon(tone === "ok" ? "cloud-checkmark" : tone === "bad" ? "error-circle" : "warning", "ic-16") + "<span>" + esc(t) + "</span>"; FB2.iconize(s); }
  function problem(html, kind) {
    var box = F.page.querySelector("[data-problem]");
    box.innerHTML = html ? '<div class="msgbar ' + (kind === "retry" ? "bad" : "warn") + '">' + icon(kind === "retry" ? "error-circle" : "people") + '<span class="grow">' + html + "</span>" + (kind === "retry" ? '<button class="btn" data-a="retry">Reintentar</button>' : '<button class="btn subtle" data-a="okp">Entendido</button>') + "</div>" : "";
    FB2.iconize(box);
    var r = box.querySelector("[data-a=retry]"); if (r) r.onclick = function () { E.retry(r); };
    var o = box.querySelector("[data-a=okp]"); if (o) o.onclick = function () { problem(null); };
  }
  function redraw(newSel) {
    if (newSel !== undefined && newSel !== null) sel = newSel;
    var g = E.view === "live" ? p.live : E.view === "app" ? p.app : E.g, ro = !!E.view;
    if (sel && !FL.byId(E.g)[sel]) sel = null;
    var miss = FL.missing(E.g), bad = {}; miss.forEach(function (m) { if (m.id) bad[m.id] = 1; });
    var z = api ? api.z : 1;
    F.page.querySelector("[data-view]").innerHTML = ro ? '<div class="pe-viewbar">' + icon(E.view === "live" ? "eye" : "box") + '<span class="grow"><b>' + (E.view === "live" ? "Estás viendo la vigente" : "Estás viendo el que trae la aplicación") + "</b>, sin salir del editor. El borrador sigue como lo dejaste.</span>" +
      (E.view === "app" ? '<button class="btn" data-a="take">Tomarlo como borrador</button>' : "") + '<button class="btn primary" data-a="back">Volver al borrador</button></div>' : "";
    var vb = F.page.querySelector("[data-view]"); FB2.iconize(vb);
    if (ro) { vb.querySelector("[data-a=back]").onclick = function () { E.view = null; redraw(); }; var tk = vb.querySelector("[data-a=take]"); if (tk) tk.onclick = E.takeApp; }
    F.page.querySelector(".pe-main").classList.toggle("viewing", ro);
    api = FL.draw(F.page.querySelector(".pe-box"), g, { sel: ro ? null : sel, bad: ro ? {} : bad, draft: !ro, zoom: z, onSelect: function (id) { if (!ro) { sel = id; inspector(); tools(); } }, onZoom: function (zz) { zl(zz); }, clearOnBg: false, emptyText: "Agregá el primer paso con «Paso» (Alt + A): va a ser el comienzo y el final." });
    if (sel && !ro) api.sel(sel);
    var n = E.g.nodes.length;
    F.page.querySelector("[data-count]").innerHTML = '<span class="' + (n >= FL.MAX.nodes ? "full" : "") + '">' + n + " de " + FL.MAX.nodes + "</span> pasos y decisiones";
    F.page.querySelector("[data-roles]").innerHTML = FL.act.rolesHtml(g) || '<span class="hint">Todavía no hay roles: escribí quién hace cada paso.</span>';
    F.actions.querySelector("[data-a=undo]").disabled = !E.undo.length; F.actions.querySelector("[data-a=redo]").disabled = !E.redo.length;
    var pub = F.actions.querySelector("[data-a=pub]"); pub.title = miss.length ? "Falta" + (miss.length > 1 ? "n " + miss.length + " cosas" : " una cosa") + " para publicar" : "Publicar (Alt + P)"; pub.classList.toggle("pe-off", !!miss.length);
    missing(miss); inspector(); tools();
  }
  function tools() {
    var ro = !!E.view, n = sel && FL.byId(E.g)[sel];
    F.page.querySelector('[data-a="step"]').disabled = ro || E.full(); F.page.querySelector('[data-a="dec"]').disabled = ro || E.full();
    F.page.querySelector('[data-a="del"]').disabled = ro || !n;
    F.page.querySelector('[data-a="up"]').disabled = ro || !n || !FL.ops.canMove(E.g, sel, -1);
    F.page.querySelector('[data-a="down"]').disabled = ro || !n || !FL.ops.canMove(E.g, sel, 1);
  }
  function missing(m) {
    var box = F.page.querySelector("[data-miss]");
    box.innerHTML = m.length ? '<div class="card pe-card pe-miss"><h3>' + icon("warning", "ic-16") + "Para publicar falta</h3>" + m.map(function (x, i) { return '<button class="pe-mi" data-mi="' + i + '">' + esc(x.t) + icon("chevron-right", "ic-16") + "</button>"; }).join("") + "</div>"
      : '<div class="card pe-card pe-ok"><h3>' + icon("checkmark-circle", "ic-16") + 'Listo para publicar</h3><p class="hint">No le falta nada. Al publicar, lo ven todos en el momento.</p></div>';
    FB2.iconize(box);
    FB2.$$("[data-mi]", box).forEach(function (b) { b.onclick = function () { var x = m[+b.dataset.mi]; if (x.id) { sel = x.id; api.sel(x.id); inspector(); var t = F.page.querySelector("[data-f=text]"); if (t) t.focus(); } }; });
  }
  function nodeOptions(cur, self) {
    return '<option value="">— Acá termina —</option>' + E.g.nodes.filter(function (n) { return n.id !== self; }).map(function (n) { return '<option value="' + n.id + '"' + (n.id === cur ? " selected" : "") + ">" + esc((n.kind === "dec" ? "¿? " : "") + (n.text || "(sin texto)")) + "</option>"; }).join("");
  }
  function inspector() {
    var box = F.page.querySelector("[data-insp]"), n = !E.view && sel && FL.byId(E.g)[sel];
    if (!n) { box.innerHTML = "<h3>Lo elegido</h3>" + (E.view ? '<p class="hint">Mientras mirás otra versión, no se cambia nada.</p>' : '<p class="hint">Elegí una caja con las flechas o tocándola. Con nada elegido, «Paso» agrega al final.</p>'); return; }
    var roles = FL.roles(E.g);
    var html = "<h3>" + (n.kind === "dec" ? "Decisión" : "Paso") + (n.id === E.g.start ? ' <span class="tag">Comienzo</span>' : "") + "</h3>" +
      '<div class="field"><label for="ft">' + (n.kind === "dec" ? "La pregunta" : "Qué se hace") + '</label><div class="input"><textarea id="ft" data-f="text" rows="2" placeholder="' + (n.kind === "dec" ? "¿Hay conexión?" : "Buscar el producto") + '">' + esc(n.text) + '</textarea></div><span class="pe-cnt"><span class="bb-err" data-e="text"></span><span data-c="text">' + n.text.length + " / " + FL.MAX.text + "</span></span></div>";
    if (n.kind === "step") {
      html += '<div class="field"><label for="fw">Quién lo hace</label><div class="input"><input id="fw" data-f="who" list="pe-roles" placeholder="Un rol o un puesto, no un nombre" value="' + esc(n.who) + '"></div><datalist id="pe-roles">' + roles.map(function (r) { return '<option value="' + esc(r) + '">'; }).join("") + '</datalist><span class="bb-err" data-e="who"></span></div>' +
        '<div class="field"><label for="fn">Después sigue</label><div class="input"><select id="fn" data-f="next">' + nodeOptions(n.next, n.id) + "</select></div></div>";
    } else {
      html += '<div class="pe-ans"><span class="pe-l">Respuestas y a dónde va cada una</span>' + n.outs.map(function (o, i) {
        return '<div class="pe-a" data-i="' + i + '"><div class="input"><input data-o="label" value="' + esc(o.label) + '" placeholder="Respuesta" aria-label="Respuesta ' + (i + 1) + '"></div><div class="input"><select data-o="to" aria-label="A dónde va">' + nodeOptions(o.to, n.id).replace("— Acá termina —", "— Elegí a dónde va —") + '</select></div><button class="btn icon subtle" data-o="del" aria-label="Quitar la respuesta">' + icon("dismiss") + "</button></div>";
      }).join("") + '<span class="bb-err" data-e="ans"></span><button class="btn subtle" data-a="addout">' + icon("add") + "Agregar una respuesta</button></div>";
    }
    html += '<div class="pe-ib"><button class="btn subtle danger" data-a="delsel">' + icon("delete") + "Borrar " + (n.kind === "dec" ? "la decisión" : "el paso") + "</button></div>";
    box.innerHTML = html; FB2.iconize(box);
    var t = box.querySelector("[data-f=text]");
    t.oninput = function () { box.querySelector("[data-c=text]").textContent = t.value.length + " / " + FL.MAX.text; var er = E.check("text", t.value); box.querySelector("[data-e=text]").textContent = er || ""; t.parentNode.classList.toggle("invalid", !!er); };
    t.onchange = function () { var v = t.value.trim(), er = E.check("text", v); if (er) return; if (v !== n.text) E.set(n.id, "text", v); };
    t.onkeydown = function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); t.blur(); } if (e.key === "Escape") { t.value = n.text; t.blur(); } };
    var w = box.querySelector("[data-f=who]");
    if (w) {
      w.onchange = function () { var v = w.value.trim(), er = E.check("who", v, n.id); box.querySelector("[data-e=who]").textContent = er || ""; w.parentNode.classList.toggle("invalid", !!er); if (!er && v !== n.who) E.set(n.id, "who", v); };
      w.onkeydown = function (e) { if (e.key === "Enter") w.blur(); };
      box.querySelector("[data-f=next]").onchange = function (e) { E.setOut(n.id, 0, "to", e.target.value); };
    }
    FB2.$$(".pe-a", box).forEach(function (row) {
      var i = +row.dataset.i, li = row.querySelector("[data-o=label]");
      li.onchange = function () { var v = li.value.trim(), er = E.check("ans", v); box.querySelector("[data-e=ans]").textContent = er || ""; li.parentNode.classList.toggle("invalid", !!er); if (!er) E.setOut(n.id, i, "label", v); };
      li.onkeydown = function (e) { if (e.key === "Enter") li.blur(); };
      row.querySelector("[data-o=to]").onchange = function (e) { E.setOut(n.id, i, "to", e.target.value); };
      row.querySelector("[data-o=del]").onclick = function () { E.delOut(n.id, i); };
    });
    var ao = box.querySelector("[data-a=addout]"); if (ao) ao.onclick = function () { E.addOut(n.id); };
    box.querySelector("[data-a=delsel]").onclick = function () { E.remove(n.id); };
  }
  function onKey(e) {
    if (!E) return false;
    var inText = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if ((e.ctrlKey || e.metaKey) && !inText && (e.key === "z" || e.key === "Z")) { if (e.shiftKey) E.doRedo(); else E.doUndo(); return true; }
    if ((e.ctrlKey || e.metaKey) && !inText && (e.key === "y" || e.key === "Y")) { E.doRedo(); return true; }
    if (inText) return false;
    if (e.altKey && sel && (e.key === "ArrowUp" || e.key === "ArrowDown")) { E.move(sel, e.key === "ArrowUp" ? -1 : 1); return true; }
    var dir = { ArrowDown: "down", ArrowUp: "up", ArrowLeft: "left", ArrowRight: "right" }[e.key];
    if (dir && !e.altKey) { api.nav(dir); return true; }
    if (e.key === "Enter" && sel && !E.view) { var t = F.page.querySelector("[data-f=text]"); if (t) { t.focus(); t.select(); } return true; }
    if (e.key === "Delete" && sel && !E.view) { E.remove(sel); return true; }
    if (e.key === "+" || e.key === "=") { api.zoom(api.z + 0.1); return true; }
    if (e.key === "-") { api.zoom(api.z - 0.1); return true; }
    if (e.key === "0") { api.fit(0.4, true); return true; }
    return false;
  }
})();
