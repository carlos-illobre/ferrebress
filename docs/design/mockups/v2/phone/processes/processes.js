/* Versión 2 · Más → Procesos en el celular (17 · pantalla 1). El buscador y los procesos en orden alfabético; al
   tocar uno, se abre. Con «Dibujar procesos», el «+» de arriba crea uno y la lista muestra lo que no se publicó. */
(function () {
  "use strict";
  var FL = FB2.flow, icon = FB2.icon, esc = FB2.esc;
  var F, q = "";

  FB2.screen({
    id: "processes", part: "more", tab: "processes", title: "Procesos", icon: "flowchart",
    cases: [["empty", "Todavía no hay procesos"], ["cap", "Se llegó al tope de procesos"]],
    render: function (f) { F = f; build(); }
  });

  function build() {
    if (FL.drawer()) {
      var nb = FB2.h('<button class="p-ib" aria-label="Proceso nuevo"' + (FB2.netOk(false) ? "" : " disabled") + ">" + icon("add") + "</button>");
      F.actions.appendChild(nb); nb.onclick = FL.act.create;
    }
    if (!FL.P.length) {
      F.page.innerHTML = '<div class="empty" style="margin-top:40px"><div class="art">' + icon("flowchart") + "</div><h3>Todavía no hay procesos</h3><p>Cómo se hace cada cosa en el local, paso a paso.</p>" + (FL.drawer() ? '<button class="btn primary touch" data-a="first">' + icon("add") + "Dibujar el primero</button>" : "") + "</div>";
      FB2.iconize(F.page); var fb = F.page.querySelector("[data-a=first]"); if (fb) fb.onclick = FL.act.create; return;
    }
    F.page.innerHTML = '<div class="pps' + (FB2.offline() ? " net-gray" : "") + '"><div class="input touch">' + icon("search") + '<input id="q" placeholder="Buscar" autocomplete="off"></div><div data-list></div>' +
      (FL.drawer() ? '<p class="hint pps-cap">' + FL.P.length + " de " + FL.MAX.procs + " procesos</p>" : "") + "</div>";
    FB2.iconize(F.page);
    var inp = F.page.querySelector("#q"); inp.oninput = function () { q = inp.value; draw(); };
    draw();
  }
  function draw() {
    var box = F.page.querySelector("[data-list]"), qq = FL.fold(q.trim()), drawer = FL.drawer();
    var L = FL.visible(drawer).filter(function (p) { return !qq || FL.fold(p.name).indexOf(qq) >= 0 || FL.fold(p.purpose).indexOf(qq) >= 0; });
    if (!L.length) { box.innerHTML = '<div class="empty"><div class="art">' + icon("search") + "</div><h3>Ningún proceso con eso</h3></div>"; FB2.iconize(box); return; }
    box.innerHTML = '<div class="p-list">' + L.map(function (p) {
      var t = FL.tag(p, drawer);
      return '<button class="p-row pps-r" data-p="' + p.id + '"><span class="pps-ic' + (p.live ? "" : " draft") + '">' + icon("flowchart") + '</span><span class="grow"><span class="t1">' + esc(p.name) + "</span>" +
        (t ? '<span class="tag ' + t[1] + '">' + (t[0] === "Viene con la aplicación" ? "De la aplicación" : t[0] === "Borrador con cambios" ? "Con borrador" : t[0]) + "</span>" : p.purpose ? '<span class="t2">' + esc(p.purpose) + "</span>" : "") + "</span>" + icon("chevron-right", "ic-16") + "</button>";
    }).join("") + "</div>";
    FB2.iconize(box);
    FB2.$$("[data-p]", box).forEach(function (b) { b.onclick = function () { var p = FL.get(b.dataset.p); FB2.go(p.live ? "process" : "process-editor", { p: p.id }); }; });
  }
})();
