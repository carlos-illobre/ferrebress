/* Versión 2 · Más → Mejoras y errores → Mis avisos, en la computadora (12 · pantallas 1 y 2). Los avisos propios: primero
   los sin mandar y los que tienen algo sin ver. «Nuevo aviso» (N) abre el aviso nuevo encima; Enter abre el elegido;
   en el «…» de uno sin mandar, cambiarlo y descartarlo; en el «…» de la pantalla, el paso a Todos y a Errores sin aviso. */
(function () {
  "use strict";
  var A = window.FB2A, T = window.FB2T, S = FB2.S, icon = FB2.icon, esc = FB2.esc;
  var F;

  FB2.screen({
    id: "tickets", part: "more", tab: "tickets", title: "Mejoras y errores", icon: "person-feedback", crumb: "Más › Mejoras y errores",
    sub: "Contá lo que anda mal o lo que querés mejorar, y seguí cada aviso. También con «Avisar», arriba, en cualquier pantalla.",
    tabs: A.ticketsTabs(),
    cases: [["empty", "Sin avisos"], ["loading", "Cargando"], ["new", "Con el aviso nuevo abierto"]],
    render: function (f) { F = f; build(); }, onKey: onKey
  });
  FB2A_wireAvisar();

  function build() {
    F.actions.innerHTML = (T.attend ? '<button class="btn subtle icon" data-dots="page" data-a="more" aria-label="Más opciones (Alt + .)">' + icon("more-horizontal") + "</button>" : "") +
      '<button class="btn primary" data-key="N" data-a="new">' + icon("add") + "Nuevo aviso</button>";
    FB2.iconize(F.actions);
    F.actions.querySelector("[data-a=new]").onclick = function () { FB2.openNewTicket({ onSent: function (off) { if (off) A.UNSENT.unshift({ n: null, kind: "bad", by: A.ME, state: "unsent", when: "Hoy " + A.t("12:14"), text: "Lo que acabás de escribir", screen: "Mejoras y errores" }); draw(); } }); };
    var m = F.actions.querySelector("[data-a=more]"); if (m) m.onclick = function () { FB2.menu(m, [{ label: "Todos los avisos", icon: "people-team", key: "T", act: function () { FB2.go("all-tickets"); } }, { label: "Errores sin aviso", icon: "bug", key: "E", act: function () { FB2.go("unreported-errors"); } }]); };
    draw();
    if (S["case"] === "new") FB2.openNewTicket({});
  }
  function draw() {
    var list = S["case"] === "empty" ? [] : T.mineSorted(), off = FB2.offline();
    if (S["case"] === "loading") { F.page.innerHTML = '<section class="card tk-list">' + [1, 2, 3, 4, 5].map(function () { return '<div class="row tk-row"><span></span><div class="skel" style="width:40px"></div><div class="skel" style="width:70%"></div><div class="skel" style="width:80px"></div><span></span></div>'; }).join("") + "</section>"; return; }
    if (!list.length) {
      F.page.innerHTML = '<section class="card"><div class="empty"><div class="art">' + icon("person-feedback") + '</div><h3>Todavía no mandaste ningún aviso</h3><p>Desde acá, o con «Avisar» arriba en cualquier pantalla, contás lo que anda mal o lo que te gustaría que haga la aplicación. Le llega a quien la mejora, y acá ves cómo sigue.</p><button class="btn primary" data-a="new2">' + icon("add") + "Nuevo aviso</button></div></section>";
      FB2.iconize(F.page); F.page.querySelector("[data-a=new2]").onclick = function () { F.actions.querySelector("[data-a=new]").click(); }; return;
    }
    var unread = list.filter(function (t) { return t.unread; }).length;
    var html = '<section class="card tk-list"><div class="grid-h tk-row"><span></span><span>N.º</span><span>El aviso</span><span>Estado</span><span>Mandado</span><span></span></div>';
    html += list.map(function (t, i) {
      var un = t.state === "unsent", s = T.stateOf(t);
      return '<div class="row tk-row' + (t.unread ? " unread" : "") + (un ? " unsent" : off ? " net-gray" : "") + '" data-row data-i="' + i + '" tabindex="-1">' + (t.unread ? '<span class="tk-dot" title="Tiene algo nuevo"></span>' : "<span></span>") +
        '<b class="tk-n">' + (un ? "—" : t.n) + '</b><div class="tk-d"><span class="tk-t">' + esc(t.text) + '</span><span class="tk-m">' + T.kind(t) + (t.blocks ? T.blocks(t) : "") + (t.same ? '<span class="tag">' + icon("merge") + "Igual al " + t.same + "</span>" : "") + (t.unread ? '<span class="tk-new">' + (t.msgs ? "Mensaje nuevo" : "Cambió de estado") + "</span>" : "") + "</span></div>" +
        "<span>" + T.tag(t) + (s.state === "no" && s.reason ? '<span class="hint tk-why">' + esc(s.reason) + "</span>" : "") + '</span><span class="hint">' + esc(A.tx(t.when)) + "</span>" +
        (un ? '<button class="btn subtle icon" data-dots="row" data-a="row" aria-label="Cambiar o descartar">' + icon("more-horizontal") + "</button>" : '<span class="tk-go">' + icon("chevron-right", "ic-16") + "</span>") + "</div>";
    }).join("") + "</section>";
    if (unread) html = '<p class="hint tk-sum">' + icon("info", "ic-16") + " " + unread + (unread === 1 ? " aviso tuyo tiene" : " avisos tuyos tienen") + " algo nuevo: van primero.</p>" + html;
    F.page.innerHTML = html; FB2.iconize(F.page);
    FB2.$$("[data-row]", F.page).forEach(function (r) {
      var t = list[+r.dataset.i];
      r.onclick = function (e) { if (e.target.closest("[data-a=row]")) return; if (t.state === "unsent") { rowMenu(r, t); return; } FB2.go("ticket", { n: t.n }); };
    });
    FB2.$$("[data-a=row]", F.page).forEach(function (b) { var t = list[+b.closest("[data-row]").dataset.i]; b.onclick = function () { rowMenu(b, t); }; });
  }
  function rowMenu(anchor, t) {
    FB2.menu(anchor, [{ head: "Sale solo cuando vuelva la conexión" }, { label: "Cambiarlo", icon: "edit", key: "C", act: function () { T.editUnsent(t, draw); } }, { label: "Descartarlo", icon: "delete", key: "D", act: function () { T.discardUnsent(t, draw); } }]);
  }
  function onKey(e) {
    if (e.key === "Enter") { var m = FB2.marked(); if (m && m.dataset.row !== undefined) { m.click(); return true; } }
    return false;
  }
})();
