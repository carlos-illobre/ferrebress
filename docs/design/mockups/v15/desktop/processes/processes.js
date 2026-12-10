/* Más → Procesos (17 · pantalla 1): el buscador que filtra mientras se escribe, sin acentos ni
   mayúsculas; los procesos en orden alfabético; «Viene con la aplicación», y con «Dibujar procesos»
   «Sin publicar» y «Borrador con cambios»; crear uno con su nombre (R2.2, R2.5). */
(function () {
  "use strict";
  var FB, $, $$, esc;
  var q0 = new URLSearchParams(location.search);
  var CAP = 50;
  var P = q0.get("procs") === "empty" ? [] : window.FLOW.PROCS.slice();
  var total = q0.get("cap") === "full" ? CAP : P.length;
  function norm(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function canDraw() { return FB.can("drawProcesses"); }
  function hl(text, q) {
    if (!q) return esc(text);
    var i = norm(text).indexOf(norm(q)); if (i < 0) return esc(text);
    return esc(text.slice(0, i)) + "<mark>" + esc(text.slice(i, i + q.length)) + "</mark>" + esc(text.slice(i + q.length));
  }
  function render() {
    var q = $("#pr-q") ? $("#pr-q").value.trim() : "";
    var vis = P.filter(function (p) { return (canDraw() || p.published) && (!q || norm(p.name).indexOf(norm(q)) >= 0 || norm(p.what).indexOf(norm(q)) >= 0); })
      .sort(function (a, b) { return a.name.localeCompare(b.name, "es", { sensitivity: "base" }); });
    var pl = $(".pl");
    if (!P.length) { pl.innerHTML = '<div class="empty"><div class="badge">' + FB.icon("workflow", "icon-l") + '</div><div class="t-section"><span style="display:inline-flex;gap:8px;align-items:center">Todavía no hay procesos dibujados <button class="help-q" data-help="Un proceso es cómo se hace algo en la ferretería, paso a paso y quién lo hace: cerrar la caja, cortar a medida, atender un reclamo.' + (canDraw() ? "" : " Los dibuja quien tiene «Dibujar procesos».") + '" aria-label="Qué es un proceso">?</button></span></div>' + (canDraw() ? '<button class="btn btn-primary" data-act="new">' + FB.icon("plus", "icon-s") + "Crear el primero</button>" : "") + "</div>"; return; }
    if (!vis.length) { pl.innerHTML = '<div class="empty"><div class="badge">' + FB.icon("search", "icon-l") + '</div><div class="t-section"><span style="display:inline-flex;gap:8px;align-items:center">Ningún proceso con «' + esc(q) + '» <button class="help-q" data-help="Se busca por el nombre y por para qué es." aria-label="Cómo se busca">?</button></span></div></div>'; return; }
    pl.innerHTML = vis.map(function (p) {
      var pills = (p.system && !p.adapted ? '<span class="pill">' + FB.icon("package-check", "icon-s") + "Viene con la aplicación</span>" : "") +
        (canDraw() && !p.published ? '<span class="pill urgent">Sin publicar</span>' : "") + (canDraw() && p.published && p.draft ? '<span class="pill action">' + FB.icon("pen-line", "icon-s") + "Borrador con cambios</span>" : "");
      return '<button class="proc-row" data-p="' + p.id + '"><span class="type-ico ' + (p.published ? "pine" : "amber") + '">' + FB.icon("workflow", "icon") + '</span><span style="min-width:0"><span class="name">' + hl(p.name, q) + '</span><span class="what" style="display:block">' + (p.what ? hl(p.what, q) : '<i style="color:var(--text-3)">Sin decir para qué es</i>') + '</span></span><span class="pills">' + pills + '</span><span class="when">' + (p.published ? "Publicado el " + p.published : "Nunca se publicó") + "</span></button>";
    }).join("");
    FB.list(pl, { rows: ".proc-row", input: $("#pr-q"), onEnter: function (el) { open(el.dataset.p); } });
  }
  function open(id) { location.href = "../process/index.html?p=" + id; }
  function create() {
    if (total >= CAP) {
      FB.dialog({ title: "No se puede crear otro proceso", subtitle: "Ya hay " + CAP + ", el tope", icon: "ban", tone: "error", size: "sm", body: "<p>El tope lo fija un Administrador en Administración → Mejoras y procesos, «Cuántos procesos puede haber». También se puede borrar uno que ya no se use.</p>", foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cerrar</button><button class="btn btn-primary" data-go="administration">Ir a Administración</button>' });
      return;
    }
    var d = FB.dialog({ title: "Crear un proceso", subtitle: "Con solo el nombre. Nace como borrador: nadie lo ve hasta que se publica.", icon: "workflow", size: "sm",
      body: '<div class="field"><label for="np-name">El nombre</label><input class="input" id="np-name" maxlength="60" placeholder="Por ejemplo: Atender un reclamo de garantía" autocomplete="off"><div class="err"></div></div>',
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-act="ok">Crear y dibujar</button>', focus: "#np-name" });
    function ok() {
      var v = $("#np-name", d.el).value.trim(), err = "";
      var same = P.filter(function (p) { return norm(p.name) === norm(v); })[0];
      if (!v) err = "Falta el nombre";
      else if (same) err = "Ya hay un proceso que se llama «" + same.name + "»";
      $("#np-name", d.el).classList.toggle("is-invalid", !!err);
      $(".err", d.el).innerHTML = err ? '<span class="error-text">' + FB.icon("circle-alert", "icon-s") + esc(err) + "</span>" : "";
      if (err) { $("#np-name", d.el).focus(); return; }
      d.close(); location.href = "../process-editor/index.html?p=new&name=" + encodeURIComponent(v);
    }
    $('[data-act="ok"]', d.el).addEventListener("click", ok);
    $("#np-name", d.el).addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ok(); } });
  }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$; esc = FB.esc;
    if (!FB.can("processes")) return;
    if (!canDraw()) $$("[data-draw]").forEach(function (b) { b.hidden = true; });
    $(".procs").innerHTML = '<div class="top"><label class="search"><i class="icon" data-icon="search"></i><input id="pr-q" data-key="B" placeholder="Buscá un proceso" autocomplete="off" spellcheck="false"></label><span class="quiet">' + (canDraw() ? total + " de " + CAP + " procesos" : P.filter(function (p) { return p.published; }).length + " procesos") + '</span><button class="help-q" data-help="' + (canDraw() ? "Puede haber hasta " + CAP + " procesos; el tope lo fija Administración. " : "") + '{{↑ ↓ recorren sin salir del buscador y Enter abre.||Tocá uno para abrirlo.}}" data-help-title="Procesos" aria-label="Cómo se usa">?</button></div><div class="pl"></div>';
    FB.decorate($(".procs"));
    render();
    $("#pr-q").addEventListener("input", render);
    $("#pr-q").focus();
    document.addEventListener("click", function (e) {
      var b = e.target.closest('[data-act="new"]'); if (b) { create(); return; }
      var r = e.target.closest(".proc-row"); if (r) open(r.dataset.p);
    });
    function reload(k, v) { var u = new URL(location.href); u.searchParams.set(k, v); location.href = u.toString(); }
    FB.addState({ id: "procs", label: "Procesos", value: q0.get("procs") || "some", options: [["some", "Nueve, cinco del sistema"], ["empty", "Ninguno todavía"]], onChange: function (v) { reload("procs", v); } });
    FB.addState({ id: "cap", label: "Tope de procesos", value: q0.get("cap") || "ok", options: [["ok", "9 de 50"], ["full", "50 de 50: no deja crear"]], onChange: function (v) { reload("cap", v); } });
  });
})();
