/* El proceso en el celular (17 · pantalla 2): la versión vigente, para leerla. El dibujo se recorre con el
   dedo para los cuatro lados y se achica o agranda con − y + (R4.6); tocar una caja la marca y resalta sus
   flechas. Abajo, «Bajar» y, con «Dibujar procesos», «Dibujar». En el «…»: cambiar el nombre y para qué
   es (se guarda con «Deshacer», R2.3) y borrar, con confirmación (R2.4). ?p=<proceso>. */
(function () {
  "use strict";
  var FB, $, esc, F = window.FLOW;
  var q0 = new URLSearchParams(location.search);
  var P = F.proc(q0.get("p") || "close") || F.proc("close");
  document.body.dataset.title = P.name;
  var G = F.clone(P.graph), L = null, sel = null, zoom = .8;

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn btn-icon sm btn-soft" data-act="screen-more" aria-label="Más acciones del proceso"><i class="icon" data-icon="ellipsis"></i></button>';
  var bar = document.createElement("template"); bar.id = "action-bar";
  bar.innerHTML = '<div class="bar-row" data-bar></div>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="proc"></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  function canDraw() { return FB.can("drawProcesses"); }
  function draw() {
    L = F.render($(".flow-wrap"), G, { sel: sel, zoom: zoom });
    $(".pct").textContent = Math.round(zoom * 100) + " %";
    var r = F.roles(G);
    $(".flow-legend").innerHTML = r.map(function (x) { return '<span class="role"><span class="sig" style="background:var(--role-' + x.n + ')">' + esc(x.sig) + "</span>" + esc(x.who) + "</span>"; }).join("") +
      '<span class="role"><span class="sig" style="background:var(--urgent-soft);color:var(--urgent-text);border:1px dashed var(--urgent)">?</span>Decisión</span>';
  }
  function setZoom(z) { zoom = Math.max(.4, Math.min(1.4, Math.round(z * 10) / 10)); draw(); }
  function fit() { var v = $(".flow-view"); var lay = F.layout(G); setZoom(Math.min(1, (v.clientWidth - 8) / lay.w)); }
  function info() {
    $(".pr-title-meta").innerHTML = (P.what ? '<p class="pr-what">' + esc(P.what) + "</p>" : "") + '<div class="pr-meta quieter">' + (P.published ? "Publicado el " + P.published : "Nunca se publicó") + (P.system && !P.adapted ? " · viene con la aplicación" : P.adapted ? " · adaptado de uno de la aplicación" : "") + "</div>";
  }
  function setTitle(v) { document.querySelectorAll(".ph-title h1, .ph-bar .ttl").forEach(function (h) { h.textContent = v; }); document.body.dataset.title = v; }
  function editInfo() {
    var d = FB.sheet({ title: "El nombre y para qué es", icon: "pen-line", subtitle: "Vale ya para todos, sin publicar",
      body: '<div style="display:grid;gap:14px"><div class="field"><label for="pi-name">El nombre</label><input class="input" id="pi-name" value="' + esc(P.name) + '" maxlength="60"><div class="err"></div></div><div class="field"><label for="pi-what">Para qué es <span class="optional">opcional</span></label><textarea class="textarea" id="pi-what" rows="2" maxlength="120" placeholder="Una frase">' + esc(P.what) + "</textarea></div></div>",
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok">Guardar</button>' });
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () {
      var n = FB.$("#pi-name", d.el).value.trim(), w = FB.$("#pi-what", d.el).value.trim(), err = FB.$(".err", d.el);
      if (!n) { err.innerHTML = '<span class="error-text">' + FB.icon("circle-alert", "icon-s") + "El nombre es obligatorio</span>"; FB.decorate(err); return; }
      if (F.PROCS.some(function (p) { return p !== P && p.name.toLowerCase() === n.toLowerCase(); })) { err.innerHTML = '<span class="error-text">' + FB.icon("circle-alert", "icon-s") + "Ya hay un proceso que se llama «" + esc(n) + "»</span>"; FB.decorate(err); return; }
      var was = { name: P.name, what: P.what };
      d.close("ok"); if (n === was.name && w === was.what) return;
      P.name = n; P.what = w; setTitle(n); info();
      FB.toast("Se guardó. Vale ya para todos", { ok: true, undo: function () { P.name = was.name; P.what = was.what; setTitle(was.name); info(); } });
    });
  }
  function download() {
    FB.menu({ title: "Bajar «" + esc(P.name) + "»", subtitle: "Con quién hace cada paso y la fecha en que se publicó", items: [
      { icon: "file-image", label: "Como imagen", onClick: function () { FB.toast("Bajaste «" + esc(P.name) + "» como imagen", { icon: "download" }); } },
      { icon: "file-text", label: "Como PDF", onClick: function () { FB.toast("Bajaste «" + esc(P.name) + "» como PDF", { icon: "download" }); } }] });
  }
  function del() {
    var d = FB.sheet({ title: "¿Borrar «" + esc(P.name) + "»?", subtitle: "Se borran la vigente" + (P.draft ? " y el borrador" : "") + ". No se recupera.", icon: "trash-2", tone: "error",
      body: '<p class="t-body" style="margin:0">Lo que tenía queda en Quién hizo qué, con el dibujo.</p>', foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-danger" data-a="ok">Borrar el proceso</button>' });
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () { d.close("ok"); FB.toast("Borraste «" + esc(P.name) + "»", { icon: "trash-2" }); setTimeout(function () { FB.go("processes", "pop"); }, 900); });
  }

  // Al abrir, el comienzo queda a la vista: el dibujo se centra en él
  function centerStart() { var v = $(".flow-view"), st = $(".node.is-start"); if (!v || !st) return; v.scrollLeft = Math.max(0, (st.offsetLeft + st.offsetWidth / 2) * zoom - v.clientWidth / 2); }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; esc = FB.esc;
    if (!FB.can("processes")) return;
    $(".proc").innerHTML = '<div class="pr-title-meta"></div>' +
      (canDraw() && P.draft && P.published ? '<div class="notice urgent" style="margin-bottom:12px">' + FB.icon("pen-line", "icon-s") + '<span class="grow">Borrador de ' + esc(P.draftBy || "vos") + (P.draftAt ? ", " + P.draftAt : "") + ' <button class="help-q" data-help="Acá se ve la vigente: el borrador no vale hasta que se publica." data-help-title="El borrador" aria-label="Qué es">?</button></span></div>'
        : canDraw() && !P.published ? '<div class="notice urgent" style="margin-bottom:12px">' + FB.icon("pen-line", "icon-s") + '<span class="grow">Sin publicar: solo lo ven quienes dibujan procesos.</span></div>' : "") +
      '<div class="flow-legend"></div><div class="flow-wrap"><div class="flow-zoom"><button class="btn btn-plain btn-icon sm" data-act="zout" aria-label="Achicar">' + FB.icon("zoom-out", "icon-s") + '</button><span class="pct">80 %</span><button class="btn btn-plain btn-icon sm" data-act="zin" aria-label="Agrandar">' + FB.icon("zoom-in", "icon-s") + '</button><button class="btn btn-plain btn-icon sm" data-act="zfit" aria-label="Que entre de ancho">' + FB.icon("maximize-2", "icon-s") + "</button></div></div>" +
      '<p class="pe-hint">Se recorre con el dedo para los cuatro lados.</p>';
    info(); FB.decorate($(".proc"));
    $("[data-bar]").innerHTML = '<button class="btn lg' + (canDraw() ? "" : " grow") + '" data-act="download">' + FB.icon("download", "icon-s") + "Bajar</button>" + (canDraw() ? '<button class="btn btn-primary lg grow" data-act="draw">' + FB.icon("pen-line", "icon-s") + "Dibujar" + "</button>" : "");
    FB.decorate($("[data-bar]"));
    draw(); centerStart();
    document.addEventListener("click", function (e) {
      if (e.target.closest(".mock-states")) return;
      var n = e.target.closest("[data-node]"); if (n) { sel = sel === n.dataset.node ? null : n.dataset.node; draw(); return; }
      var b = e.target.closest("[data-act]"); if (!b) return;
      switch (b.dataset.act) {
        case "zin": setZoom(zoom + .1); break;
        case "zout": setZoom(zoom - .1); break;
        case "zfit": fit(); break;
        case "draw": FB.go("process-editor", "push", "p=" + P.id); break;
        case "download": download(); break;
        case "screen-more": FB.menu({ title: esc(P.name), items: [
          { icon: "download", label: "Bajar como imagen o PDF", onClick: download },
          canDraw() ? { icon: "pen-line", label: "Cambiar el nombre y para qué es", onClick: editInfo } : null,
          canDraw() ? "sep" : null,
          canDraw() ? { icon: "trash-2", label: "Borrar el proceso", danger: true, onClick: del } : null] }); break;
      }
    });
    // 17 · R1.5: sin conexión la pantalla queda gris con lo último que se vio, pero «Bajar» sigue andando
    // (la excepción a la pantalla común): solo se apaga «Dibujar». Corre después de que el marco pone el gris.
    function keepDownload() {
      if (!FB.offline()) return;
      var row = $("[data-bar]"); if (row) row.classList.remove("is-offline-dim");
      var d = $('[data-bar] [data-act="draw"]'); if (d) d.classList.add("is-offline-dim");
    }
    setTimeout(keepDownload, 0); FB.on(function () { setTimeout(keepDownload, 0); });
    FB.addState({ id: "p", label: "Qué proceso", value: P.id, options: F.PROCS.map(function (p) { return [p.id, p.name]; }), onChange: function (v) { var u = new URL(location.href); u.searchParams.set("p", v); location.href = u.toString(); } });
  });
})();
