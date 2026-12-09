/* Versión 2 · El proceso en la computadora (17 · pantalla 2). La versión vigente, para leerla: el dibujo ocupa la
   pantalla, con quién hace cada paso por su color y la leyenda de los roles (R3.4). Las flechas lo recorren
   siguiendo sus flechas; + y − agrandan y achican; 0 lo hace entrar entero. A la derecha, lo elegido y qué sigue.
   «Bajar» (Alt + B) y, con «Dibujar procesos», «Dibujar» (Alt + D) y, en el «…», el nombre y borrar. */
(function () {
  "use strict";
  var FL = FB2.flow, A = FB2.adm, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var p = FL.current(S["case"] === "draft" ? "close-cash" : "sell"), F, api, zl;

  FB2.screen({ back: "processes",
    id: "process", part: "more", tab: "processes", title: p.name, icon: "flowchart",
    sub: esc(p.purpose || "Sin «para qué es» todavía."),
    cases: [["draft", "Con un borrador con cambios (Cerrar la caja)"], ["script", "Un paso con código escrito (se ve como texto)"]],
    dots: function () {
      return FL.drawer() ? [
        { label: "Cambiar el nombre y para qué es", icon: "edit", key: "N", net: true, act: function () { FL.act.rename(p, retitle); } },
        { sep: true },
        { label: "Borrar el proceso", icon: "delete", key: "R", danger: true, net: true, act: function () { FL.act.remove(p, function () { setTimeout(function () { FB2.go("processes"); }, 900); }); } }]
        : [{ label: "Bajar como imagen o PDF", icon: "arrow-download", act: function () { FL.act.download(p, F.actions.querySelector("[data-a=dl]")); } }];
    },
    onKey: onKey,
    render: function (f) { F = f; build(); }
  });

  function retitle() { F.head.querySelector("h1").textContent = p.name; F.head.querySelector(".ph-sub").textContent = p.purpose || "Sin «para qué es» todavía."; document.title = p.name + " · Ferrebress · Versión 2"; }
  function build() {
    if (S["case"] === "script") p.live.nodes[1].text = "<script>alert(1)</script> y abrir https://ejemplo.com";
    if (!p.live) { FB2.noPermission(F.page, { perm: "Dibujar procesos", what: "ver un proceso sin publicar" }); return; }
    F.actions.insertAdjacentHTML("afterbegin", '<button class="btn" data-a="dl" data-key="B">' + icon("arrow-download") + "Bajar</button>" +
      (FL.drawer() ? '<button class="btn primary" data-a="draw" data-key="D"' + (FB2.netOk(false) ? "" : " disabled") + ">" + icon("edit") + "Dibujar</button>" : ""));
    FB2.iconize(F.actions);
    F.actions.querySelector("[data-a=dl]").onclick = function (e) { FL.act.download(p, e.currentTarget); };
    var dr = F.actions.querySelector("[data-a=draw]"); if (dr) dr.onclick = function () { FB2.go("process-editor", { p: p.id }); };
    F.page.classList.add("noscroll");
    var g = p.live, n = g.nodes.filter(function (x) { return x.kind === "step"; }).length, d = g.nodes.length - n;
    F.page.innerHTML = '<div class="pv' + (FB2.offline() ? " net-gray" : "") + '"><section class="card pv-main">' +
      '<div class="pv-meta"><span class="pv-pub">' + icon(p.system && !p.adapted ? "box" : "calendar", "ic-16") + FL.act.pubText(p) + "</span>" + (p.system && p.adapted ? '<span class="tag">Adaptado de la aplicación</span>' : "") +
      '<span class="hint">' + n + " pasos · " + d + (d === 1 ? " decisión" : " decisiones") + "</span><span class=\"grow\"></span>" + FL.act.rolesHtml(g) + "</div>" +
      (FL.drawer() && p.draft ? '<div class="msgbar pv-draft">' + icon("edit") + '<span class="grow"><b>Tiene un borrador con cambios</b> que todavía no ve nadie. Esto es lo vigente.</span><button class="btn" data-a="draft">Seguir dibujando</button></div>' : "") +
      '<div class="pv-canvas">' + FL.act.zoomHtml() + '<div class="pv-box"></div></div></section>' +
      '<aside class="pv-aside scroll-thin"><div class="card pv-card" data-sel></div>' +
      '<div class="coach">' + icon("lightbulb") + "<b>Cómo se lee</b><p>De arriba hacia abajo. Cada caja es un paso y su color dice quién lo hace; las de seis lados son preguntas, con una flecha por respuesta. Una flecha punteada vuelve a un paso anterior.</p></div>" +
      '<div class="card pv-card pv-keys"><h3>' + icon("keyboard", "ic-16") + 'Con el teclado</h3><div class="pv-k"><span class="kbd">↓</span><span>lo que sigue</span><span class="kbd">↑</span><span>lo que venía antes</span><span class="kbd">← →</span><span>los de la misma fila</span><span class="kbd">+ −</span><span>agrandar y achicar</span><span class="kbd">0</span><span>que entre entero</span></div></div></aside></div>';
    FB2.iconize(F.page);
    var db = F.page.querySelector("[data-a=draft]"); if (db) db.onclick = function () { FB2.go("process-editor", { p: p.id }); };
    var box = F.page.querySelector(".pv-box");
    zl = FL.act.wireZoom(F.page, function () { return api; });
    api = FL.draw(box, g, { onSelect: showSel, onZoom: function (z) { zl(z); }, clearOnBg: true });
    api.fit(0.72, true);
    api.sel(g.start, false);
  }
  function showSel(id) {
    var c = F.page.querySelector("[data-sel]"), g = p.live, N = FL.byId(g), n = id && N[id];
    if (!n) { c.innerHTML = '<h3>Lo elegido</h3><p class="hint">Tocá una caja, o usá las flechas.</p>'; return; }
    var outs = FL.outs(n);
    c.innerHTML = "<h3>" + (n.kind === "dec" ? "Pregunta" : "Paso") + "</h3><b class=\"pv-st\">" + esc(n.text) + "</b>" +
      (n.kind === "step" ? (n.who ? '<span class="pv-who" style="--rc:' + FL.roleColor(g, n.who) + '"><i></i>Lo hace ' + esc(n.who) + "</span>" : '<span class="hint">Sin quién lo hace</span>') : "") +
      '<div class="pv-next"><span class="hint">' + (outs.length ? (n.kind === "dec" ? "Según la respuesta" : "Sigue") : "Acá termina") + "</span>" +
      outs.map(function (o) { var t = N[o.to]; return '<button class="pv-go" data-to="' + o.to + '">' + (o.label ? '<span class="pf-lab">' + esc(o.label) + "</span>" : "") + '<span class="grow">' + esc(t ? t.text : "") + "</span>" + icon("arrow-down", "ic-16") + "</button>"; }).join("") + "</div>";
    FB2.iconize(c);
    FB2.$$("[data-to]", c).forEach(function (b) { b.onclick = function () { api.sel(b.dataset.to); }; });
  }
  function onKey(e) {
    if (!api || /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) return false;
    var dir = { ArrowDown: "down", ArrowUp: "up", ArrowLeft: "left", ArrowRight: "right" }[e.key];
    if (dir) { api.nav(dir); return true; }
    if (e.key === "+" || e.key === "=") { api.zoom(api.z + 0.1); return true; }
    if (e.key === "-" || e.key === "−") { api.zoom(api.z - 0.1); return true; }
    if (e.key === "0") { api.fit(0.4, true); return true; }
    return false;
  }
})();
