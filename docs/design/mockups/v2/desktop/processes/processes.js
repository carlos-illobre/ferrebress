/* Versión 2 · Más → Procesos en la computadora (17 · pantalla 1). A la izquierda, el buscador (Alt + B) y los
   procesos en orden alfabético; ↑ ↓ los recorren sin sacar el cursor del buscador y Enter abre el elegido. A la
   derecha, el dibujo del marcado, para reconocerlo antes de abrirlo. Con «Dibujar procesos»: «Proceso nuevo»
   (Alt + N) y, en la lista, los que no se publicaron y los que tienen un borrador con cambios (R5.2). */
(function () {
  "use strict";
  var FL = FB2.flow, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var F, q = "", sel = null, mini;

  FB2.screen({
    id: "processes", part: "more", tab: "processes", title: "Procesos", icon: "flowchart",
    sub: "Cómo se trabaja en la ferretería, dibujado: para explicárselo a quien empieza y ver dónde se puede mejorar.",
    cases: [["empty", "Todavía no hay procesos"], ["cap", "Se llegó al tope de procesos"]],
    onKey: onKey,
    render: function (f) { F = f; build(); }
  });

  function list() { var qq = FL.fold(q.trim()); return FL.visible(FL.drawer()).filter(function (p) { return !qq || FL.fold(p.name).indexOf(qq) >= 0 || FL.fold(p.purpose).indexOf(qq) >= 0; }); }
  function build() {
    if (FL.drawer()) {
      F.actions.insertAdjacentHTML("afterbegin", '<span class="hint pp-cap">' + FL.P.length + " de " + FL.MAX.procs + '</span><button class="btn primary" data-a="new" data-key="N"' + (FB2.netOk(false) ? "" : " disabled") + ">" + icon("add") + "Proceso nuevo</button>");
      FB2.iconize(F.actions); F.actions.querySelector("[data-a=new]").onclick = FL.act.create;
    }
    F.page.classList.add("noscroll");
    if (!FL.P.length) {
      F.page.innerHTML = '<div class="card pp-empty"><div class="empty"><div class="art">' + icon("flowchart") + "</div><h3>Todavía no hay procesos dibujados</h3><p>Un proceso es cómo se hace algo en el local, paso a paso, y quién hace cada paso: abrir el local, recibir la mercadería, atender un pedido por WhatsApp." +
        (FL.drawer() ? " Empezá por el que más le cuesta aprender a quien entra.</p><button class=\"btn primary\" data-a=\"first\">" + icon("add") + "Dibujar el primero</button>" : " Los dibuja quien tiene «Dibujar procesos».</p>") + "</div></div>";
      FB2.iconize(F.page); var fb = F.page.querySelector("[data-a=first]"); if (fb) fb.onclick = FL.act.create; return;
    }
    F.page.innerHTML = '<div class="pp' + (FB2.offline() ? " net-gray" : "") + '"><section class="card pp-main"><div class="pp-top"><div class="input pp-q" data-key="B">' + icon("search") + '<input id="q" placeholder="Buscá un proceso" autocomplete="off"></div></div><div class="pp-rows scroll-thin" data-list></div></section>' +
      '<section class="card pp-prev"></section></div>';
    FB2.iconize(F.page);
    var inp = F.page.querySelector("#q");
    inp.oninput = function () { q = inp.value; sel = null; draw(); };
    draw();
  }
  function draw() {
    var rows = F.page.querySelector("[data-list]"), L = list(), drawer = FL.drawer();
    if (!L.length) { rows.innerHTML = '<div class="empty"><div class="art">' + icon("search") + "</div><h3>Ningún proceso con eso</h3><p>Probá con otra palabra.</p></div>"; FB2.iconize(rows); preview(null); return; }
    if (!sel || !L.some(function (p) { return p.id === sel; })) sel = L[0].id;
    rows.innerHTML = L.map(function (p) {
      var t = FL.tag(p, drawer);
      return '<div class="row pp-row" data-row data-p="' + p.id + '"><span class="pp-ic' + (p.live ? "" : " draft") + '">' + icon("flowchart") + '</span><span class="pp-n"><b>' + esc(p.name) + "</b>" + (p.purpose ? '<span class="hint">' + esc(p.purpose) + "</span>" : "") + "</span>" +
        '<span class="pp-r">' + (t ? '<span class="tag ' + t[1] + '">' + t[0] + "</span>" : "") + '<span class="hint">' + (p.live ? (p.pub === "Con la aplicación" ? "" : "Publicado el " + p.pub) : "") + "</span></span></div>";
    }).join("");
    FB2.iconize(rows);
    FB2.$$(".pp-row", rows).forEach(function (r) { r.onclick = function () { mark(r.dataset.p); }; r.ondblclick = function () { open(r.dataset.p); }; });
    mark(sel);
  }
  function mark(id) {
    sel = id; var r = F.page.querySelector('.pp-row[data-p="' + id + '"]');
    FB2.$$(".pp-row", F.page).forEach(function (x) { x.classList.toggle("sel", x === r); });
    if (r) { FB2.setMark(r); r.scrollIntoView({ block: "nearest" }); }
    preview(FL.get(id));
  }
  function preview(p) {
    var box = F.page.querySelector(".pp-prev");
    if (!p) { box.innerHTML = ""; return; }
    var drawer = FL.drawer(), g = p.live || p.draft;
    box.innerHTML = '<header class="pp-ph"><div class="grow"><h2>' + esc(p.name) + '</h2><span class="hint">' + FL.act.pubText(p) + (drawer && p.draft && p.live ? " · tiene un borrador con cambios" : "") + "</span></div>" +
      '<button class="btn primary" data-a="open">Abrir<span class="kbd">Enter</span></button></header>' + FL.act.rolesHtml(g) + '<div class="pp-mini"></div>' +
      '<p class="hint pp-foot">' + (p.live ? "Lo que se ve es la versión vigente." : "Todavía no se publicó: solo lo ven quienes dibujan.") + "</p>";
    var b = box.querySelector(".pf-roles"); if (b) b.classList.add("pp-roles");
    box.querySelector("[data-a=open]").onclick = function () { open(p.id); };
    mini = FL.draw(box.querySelector(".pp-mini"), g, { emptyText: "Todavía no tiene pasos.", fitHeight: true });
    mini.fit(0.4);
    FB2.$$(".pf-n", box).forEach(function (n) { n.onclick = function () { open(p.id); }; });
  }
  function open(id) { var p = FL.get(id); FB2.go(p.live ? "process" : "process-editor", { p: id }); }
  function onKey(e) {
    var L = list(); if (!L.length) return false;
    var i = L.map(function (p) { return p.id; }).indexOf(sel);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { mark(L[Math.max(0, Math.min(L.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))].id); return true; }
    if (e.key === "Enter" && sel) { open(sel); return true; }
    return false;
  }
})();
