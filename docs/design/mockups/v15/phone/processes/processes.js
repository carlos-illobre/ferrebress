/* Más → Procesos en el celular (17 · pantalla 1): el buscador filtra mientras se escribe, sin acentos ni
   mayúsculas; los procesos en orden alfabético; «Viene con la aplicación» y, con «Dibujar procesos»,
   «Sin publicar» y «Borrador con cambios»; «Crear un proceso» abajo, con solo el nombre (R2.2, R2.5).
   Los mismos procesos que ../../desktop/processes/. Estados: ?procs=empty, ?cap=full. */
(function () {
  "use strict";
  var FB, $, esc;
  var q0 = new URLSearchParams(location.search);
  var CAP = 50;
  var P = q0.get("procs") === "empty" ? [] : window.FLOW.PROCS.slice();
  var total = q0.get("cap") === "full" ? CAP : P.length;

  var bar = document.createElement("template"); bar.id = "action-bar";
  bar.innerHTML = '<div data-bar></div>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<label class="search" for="pr-q"><i class="icon" data-icon="search"></i><input id="pr-q" placeholder="Buscá un proceso" autocomplete="off" spellcheck="false" enterkeyhint="search"></label><div class="tk-sum pr-count" style="margin:10px 4px"></div><div class="pl"></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);

  function norm(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function canDraw() { return FB.can("drawProcesses"); }
  function hl(text, q) {
    if (!q) return esc(text);
    var i = norm(text).indexOf(norm(q)); if (i < 0) return esc(text);
    return esc(text.slice(0, i)) + "<mark>" + esc(text.slice(i, i + q.length)) + "</mark>" + esc(text.slice(i + q.length));
  }
  function render() {
    var q = $("#pr-q").value.trim();
    var vis = P.filter(function (p) { return (canDraw() || p.published) && (!q || norm(p.name).indexOf(norm(q)) >= 0 || norm(p.what).indexOf(norm(q)) >= 0); })
      .sort(function (a, b) { return a.name.localeCompare(b.name, "es", { sensitivity: "base" }); });
    $(".pr-count").textContent = P.length ? (canDraw() ? total + " de " + CAP + " procesos" : P.filter(function (p) { return p.published; }).length + " procesos") : "";
    var pl = $(".pl");
    if (!P.length) pl.innerHTML = '<div class="empty"><div class="badge">' + FB.icon("workflow", "icon-xl") + '</div><div class="t-section"><span style="display:inline-flex;gap:8px;align-items:center">Todavía no hay procesos dibujados <button class="help-q" data-help="Un proceso es cómo se hace algo en la ferretería, paso a paso y quién lo hace: cerrar la caja, cortar a medida, atender un reclamo.' + (canDraw() ? "" : " Los dibuja quien tiene «Dibujar procesos».") + '" aria-label="Qué es un proceso">?</button></span></div></div>';
    else if (!vis.length) pl.innerHTML = '<div class="empty"><div class="badge">' + FB.icon("search-x", "icon-xl") + '</div><div class="t-section"><span style="display:inline-flex;gap:8px;align-items:center">Ningún proceso con «' + esc(q) + '» <button class="help-q" data-help="Se busca por el nombre y por para qué es." aria-label="Cómo se busca">?</button></span></div></div>';
    else pl.innerHTML = '<div class="card" style="padding:0;overflow:hidden">' + vis.map(function (p) {
      var pills = (p.system && !p.adapted ? '<span class="pill sm">' + FB.icon("package-check", "icon-s") + "Viene con la aplicación</span>" : "") +
        (canDraw() && !p.published ? '<span class="pill sm urgent">Sin publicar</span>' : "") + (canDraw() && p.published && p.draft ? '<span class="pill sm action">' + FB.icon("pen-line", "icon-s") + "Borrador con cambios</span>" : "");
      return '<button class="proc-row" data-p="' + p.id + '"><span class="type-ico ' + (p.published ? "pine" : "amber") + '">' + FB.icon("workflow", "icon") + '</span><span style="min-width:0"><span class="name">' + hl(p.name, q) + '</span><span class="what">' + (p.what ? hl(p.what, q) : '<i style="color:var(--text-3)">Sin decir para qué es</i>') + "</span>" + (pills ? '<span class="pills">' + pills + "</span>" : "") + '<span class="when">' + (p.published ? "Publicado el " + p.published : "Nunca se publicó") + "</span></span>" + FB.icon("chevron-right", "icon-s") + "</button>";
    }).join("") + "</div>";
    FB.decorate(pl);
  }
  function create() {
    if (total >= CAP) {
      FB.sheet({ title: "No se puede crear otro", subtitle: "Ya hay " + CAP + ", el tope", icon: "ban", tone: "error", body: '<p class="t-body" style="margin:0">El tope lo fija un Administrador en Administración → Mejoras y procesos. También se puede borrar uno que ya no se use.</p>', foot: '<button class="btn btn-plain" data-close>Cerrar</button>' + (FB.can("settings") ? '<button class="btn btn-primary" data-go="administration">Ir a Administración</button>' : "") });
      return;
    }
    var d = FB.sheet({ title: "Crear un proceso", subtitle: "Con solo el nombre. Nace como borrador: nadie lo ve hasta que se publica.", icon: "workflow",
      body: '<div class="field"><label for="np-name">El nombre<span class="cnt" data-cnt>0 de 60</span></label><input class="input" id="np-name" maxlength="60" placeholder="Atender un reclamo de garantía" autocomplete="off" enterkeyhint="done"><div class="err"></div></div>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok">Crear y dibujar</button>' });
    var inp = FB.$("#np-name", d.el);
    inp.addEventListener("input", function () { FB.$("[data-cnt]", d.el).textContent = inp.value.length + " de 60"; });
    function ok() {
      var v = inp.value.trim(), err = "";
      var same = P.filter(function (p) { return norm(p.name) === norm(v); })[0];
      if (!v) err = "Falta el nombre";
      else if (same) err = "Ya hay un proceso que se llama «" + same.name + "»";
      inp.classList.toggle("is-invalid", !!err);
      FB.$(".err", d.el).innerHTML = err ? '<span class="error-text">' + FB.icon("circle-alert", "icon-s") + esc(err) + "</span>" : "";
      FB.decorate(d.el);
      if (err) return;
      d.close("ok"); FB.go("process-editor", "push", "p=new&name=" + encodeURIComponent(v));
    }
    FB.$('[data-a="ok"]', d.el).addEventListener("click", ok);
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ok(); } });
  }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; esc = FB.esc;
    if (!FB.can("processes")) return;
    if (canDraw()) { $("[data-bar]").innerHTML = '<button class="btn btn-primary lg block" data-act="new">' + FB.icon("plus", "icon-s") + "Crear un proceso</button>"; FB.decorate($("[data-bar]")); }
    render();
    $("#pr-q").addEventListener("input", render);
    document.addEventListener("click", function (e) {
      if (e.target.closest(".mock-states")) return;
      if (e.target.closest('[data-act="new"]')) { create(); return; }
      var r = e.target.closest(".proc-row"); if (r) FB.go("process", "push", "p=" + r.dataset.p);
    });
    FB.on(render);
    function reload(k, v) { var u = new URL(location.href); u.searchParams.set(k, v); location.href = u.toString(); }
    FB.addState({ id: "procs", label: "Procesos", value: q0.get("procs") || "some", options: [["some", "Nueve, cinco del sistema"], ["empty", "Ninguno todavía"]], onChange: function (v) { reload("procs", v); } });
    FB.addState({ id: "cap", label: "Tope de procesos", value: q0.get("cap") || "ok", options: [["ok", "9 de 50"], ["full", "50 de 50: no deja crear"]], onChange: function (v) { reload("cap", v); } });
  });
})();
