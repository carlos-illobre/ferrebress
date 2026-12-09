/* El proceso (17 · pantalla 2): la versión vigente, para leerla. El dibujo se acomoda solo; las
   flechas lo recorren siguiendo sus flechas; + y − lo agrandan y achican. Bajar como imagen o PDF.
   Con «Dibujar procesos»: «Dibujar», el nombre y para qué es (se guardan al cambiarlos, con
   «Deshacer») y borrar, con confirmación. */
(function () {
  "use strict";
  var FB, $, $$, esc, F = window.FLOW;
  var q0 = new URLSearchParams(location.search);
  var P = F.proc(q0.get("p") || "close") || F.proc("close");
  document.body.dataset.title = P.name;
  var G = F.clone(P.graph), L = null, sel = G[0].id, trail = [], zoom = 1;

  function canDraw() { return FB.can("drawProcesses"); }
  function draw() {
    L = F.render($(".flow-wrap"), G, { sel: sel, zoom: zoom });
    $(".pct").textContent = Math.round(zoom * 100) + " %";
    var r = F.roles(G);
    $(".flow-legend").innerHTML = '<span>Participan:</span>' + r.map(function (x) { return '<span class="role"><span class="sig" style="background:var(--role-' + x.n + ')">' + esc(x.sig) + "</span>" + esc(x.who) + "</span>"; }).join("") +
      '<span class="role" style="margin-left:6px"><span class="sig" style="background:var(--urgent-soft);color:var(--urgent-text);border:1px dashed var(--urgent)">?</span>Decisión</span>';
  }
  function setZoom(z) { zoom = Math.max(.5, Math.min(1.6, Math.round(z * 10) / 10)); draw(); }
  function saveField(input) {
    var k = input.dataset.field, v = input.value.trim(), was = P[k];
    if (k === "name" && !v) { input.value = was; FB.toast("El nombre es obligatorio: quedó «" + esc(was) + "»", { icon: "circle-alert" }); return; }
    if (k === "name" && F.PROCS.some(function (p) { return p !== P && p.name.toLowerCase() === v.toLowerCase(); })) { input.classList.add("is-invalid"); FB.toast("Ya hay un proceso que se llama «" + esc(v) + "»", { icon: "circle-alert" }); return; }
    input.classList.remove("is-invalid");
    if (v === was) return;
    P[k] = v; if (k === "name") { var t = $(".header h1, .header .titles h1"); if (t) t.textContent = v; }
    FB.toast((k === "name" ? "Le cambiaste el nombre" : "Cambiaste para qué es") + ". Vale ya para todos", { undo: function () { P[k] = was; input.value = was; if (k === "name") { var t2 = $(".header h1, .header .titles h1"); if (t2) t2.textContent = was; } } });
  }
  function download(btn) {
    FB.popover(btn, '<div class="menu"><button class="menu-item" data-fmt="png">' + FB.icon("file-image", "icon-s") + 'Como imagen (PNG)<span class="key">1</span></button><button class="menu-item" data-fmt="pdf">' + FB.icon("file-text", "icon-s") + 'Como PDF<span class="key">2</span></button></div>', { side: "bottom", width: 240, menuKeys: true });
  }
  function del() {
    var d = FB.dialog({ title: "Borrar «" + esc(P.name) + "»", subtitle: "Se borran la versión vigente" + (P.draft ? " y el borrador" : "") + ". No se recupera con «Deshacer».", icon: "trash-2", tone: "error", size: "sm",
      body: "<p>Lo que tenía queda en Quién hizo qué, con el dibujo.</p>", foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger" data-act="del-ok">Borrar «' + esc(P.name) + "»</button>" });
    $('[data-act="del-ok"]', d.el).addEventListener("click", function () { d.close(); FB.toast("Borraste «" + esc(P.name) + "»", { icon: "trash-2" }); setTimeout(function () { location.href = "../processes/index.html"; }, 900); });
  }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$; esc = FB.esc;
    if (!FB.can("processes")) return;
    if (!canDraw()) $$("[data-draw]").forEach(function (b) { b.hidden = true; delete b.dataset.dotsItem; });
    var ro = canDraw() ? "" : " readonly";
    $(".proc").innerHTML = '<div class="card proc-info"><div class="field"><label for="pi-name">El nombre</label><input class="input" id="pi-name" data-field="name" value="' + esc(P.name) + '" maxlength="60"' + ro + '></div>' +
      '<div class="field"><label for="pi-what">Para qué es</label><input class="input" id="pi-what" data-field="what" value="' + esc(P.what) + '" placeholder="Una frase, si querés" maxlength="120"' + ro + '></div>' +
      '<div class="meta quieter">' + (P.published ? "Publicado el " + P.published : "Nunca se publicó") + (P.system && !P.adapted ? "<br>Viene con la aplicación" : P.adapted ? "<br>Adaptado de uno de la aplicación" : "") + "</div></div>" +
      (canDraw() && P.draft && P.published ? '<div class="notice urgent">' + FB.icon("pen-line", "icon") + '<span class="grow">Hay un borrador de ' + esc(P.draftBy) + ", " + P.draftAt + ' <button class="help-q" data-help="Acá se ve la vigente: el borrador no vale hasta que se publica. Se sigue con «Dibujar»." data-help-title="El borrador" aria-label="Qué es">?</button></span></div>' : canDraw() && !P.published ? '<div class="notice urgent">' + FB.icon("pen-line", "icon") + '<span class="grow">Sin publicar <button class="help-q" data-help="Hasta que se publica, solo lo ven quienes dibujan procesos." data-help-title="Sin publicar" aria-label="Quién lo ve">?</button></span></div>' : '<div class="flow-legend"></div>') +
      '<div class="flow-wrap"><div class="flow-zoom"><button class="btn btn-plain btn-icon sm" data-act="zout" aria-label="Achicar (−)" title="Achicar (−)">' + FB.icon("zoom-out", "icon-s") + '</button><span class="pct">100 %</span><button class="btn btn-plain btn-icon sm" data-act="zin" aria-label="Agrandar (+)" title="Agrandar (+)">' + FB.icon("zoom-in", "icon-s") + '</button><button class="btn btn-plain btn-icon sm" data-act="zfit" aria-label="Que entre entero (0)" title="Que entre entero (0)">' + FB.icon("maximize-2", "icon-s") + "</button></div></div>";
    if (!$(".flow-legend")) $(".flow-wrap").insertAdjacentHTML("beforebegin", '<div class="flow-legend"></div>');
    $(".proc").style.gridTemplateRows = "auto auto auto minmax(0, 1fr)";
    draw();
    var view = $(".flow-view");
    view.focus({ preventScroll: true });
    view.addEventListener("keydown", function (e) {
      if (/^Arrow/.test(e.key)) { e.preventDefault(); sel = F.step(G, L, sel, e.key, trail); draw(); F.reveal($(".flow-wrap"), sel); }
      if (e.key === "+" || e.key === "=") { e.preventDefault(); setZoom(zoom + .1); }
      if (e.key === "-") { e.preventDefault(); setZoom(zoom - .1); }
      if (e.key === "0") { e.preventDefault(); setZoom(Math.min(1, (view.clientHeight - 20) / L.h)); }
    });
    view.addEventListener("click", function (e) { var n = e.target.closest("[data-node]"); if (n) { sel = n.dataset.node; trail = []; draw(); view.focus({ preventScroll: true }); } });
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]"); if (b) {
        var a = b.dataset.act;
        if (a === "zin") setZoom(zoom + .1);
        if (a === "zout") setZoom(zoom - .1);
        if (a === "zfit") setZoom(Math.min(1, (view.clientHeight - 20) / L.h));
        if (a === "draw") location.href = "../process-editor/index.html?p=" + P.id;
        if (a === "download") download(b);
        if (a === "delete") del();
      }
      var f = e.target.closest("[data-fmt]");
      if (f) { var top = FB.top(); if (top && top.close) top.close(); FB.toast("Bajaste «" + esc(P.name) + "» como " + (f.dataset.fmt === "png" ? "imagen" : "PDF") + ", con quién hace cada paso y la fecha en que se publicó", { icon: "download" }); }
    });
    $$("[data-field]").forEach(function (i) {
      i.addEventListener("change", function () { saveField(i); });
      i.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); i.blur(); } if (e.key === "Escape") { i.value = P[i.dataset.field]; i.blur(); } });
    });
    // 17 · R1.5: sin conexión la pantalla queda gris con lo último que se vio, pero «Bajar» sigue andando
    // (la excepción a la pantalla común): solo se apagan «Dibujar» y el «…»
    function keepDownload() {
      if (!FB.offline()) return;
      $$(".header .actions").forEach(function (el) { el.classList.remove("is-offline-dim"); });
      $$('.header [data-act="draw"], .header [data-act="delete"]').forEach(function (b) { b.classList.add("is-offline-dim"); });
    }
    keepDownload(); FB.on(keepDownload);
    FB.addState({ id: "p", label: "Qué proceso", value: P.id, options: F.PROCS.map(function (p) { return [p.id, p.name]; }), onChange: function (v) { var u = new URL(location.href); u.searchParams.set("p", v); location.href = u.toString(); } });
  });
})();
