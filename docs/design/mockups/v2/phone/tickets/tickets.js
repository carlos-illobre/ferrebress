/* Versión 2 · Más → Mejoras y errores → Mis avisos, en el celular (12 · pantallas 1 y 2). Los avisos propios, primero
   los sin mandar y los que tienen algo nuevo; «Nuevo aviso» abajo, a mano; tocar uno sin mandar deja cambiarlo o
   descartarlo. */
(function () {
  "use strict";
  var A = window.FB2A, T = window.FB2T, S = FB2.S, icon = FB2.icon, esc = FB2.esc;
  var F;

  FB2.screen({
    id: "tickets", part: "more", tab: "tickets", title: "Mejoras y errores", phoneTitle: "Mejoras y errores", icon: "person-feedback", tabs: A.ticketsTabs(), dock: true,
    cases: [["empty", "Sin avisos"], ["new", "Con el aviso nuevo abierto"]],
    render: function (f) { F = f; build(); }
  });

  function build() {
    if (F.dock) { F.dock.innerHTML = '<button class="btn primary xl" style="width:100%" data-a="new">' + icon("add") + "Nuevo aviso</button>"; FB2.iconize(F.dock); F.dock.querySelector("[data-a=new]").onclick = nw; }
    draw();
    if (S["case"] === "new") nw();
  }
  function nw() { FB2.openNewTicket({ onSent: function (off) { if (off) A.UNSENT.unshift({ n: null, kind: "bad", by: A.ME, state: "unsent", when: "Hoy " + A.t("12:14"), text: "Lo que acabás de escribir" }); draw(); } }); }
  function draw() {
    var list = S["case"] === "empty" ? [] : T.mineSorted(), off = FB2.offline();
    if (!list.length) { F.page.innerHTML = '<div class="empty"><div class="art">' + icon("person-feedback") + '</div><h3>Ningún aviso todavía</h3><p>Contá lo que anda mal o lo que querés mejorar. También con «Avisar», en Más.</p>' + (F.dock ? "" : '<button class="btn primary" data-a="new2">Nuevo aviso</button>') + "</div>"; FB2.iconize(F.page); var n2 = F.page.querySelector("[data-a=new2]"); if (n2) n2.onclick = nw; return; }
    F.page.innerHTML = '<div class="p-list' + (off ? " pt-off" : "") + '">' + list.map(function (t, i) {
      var un = t.state === "unsent";
      return '<button class="p-row tp-row' + (un ? " unsent" : off ? " net-gray" : "") + '" data-i="' + i + '">' + (t.unread ? '<span class="tk-dot"></span>' : "") + '<span class="tp-n">' + (un ? icon("cloud-off", "ic-16") : t.n) + '</span><span class="grow"><span class="t1' + (t.unread ? " b" : "") + '">' + esc(t.text) + '</span><span class="tp-m">' + T.tag(t) + (t.blocks ? T.blocks(t) : "") + (t.same ? '<span class="hint">Igual al ' + t.same + "</span>" : "") + '<span class="hint">' + esc(A.tx(t.when)) + "</span></span></span>" + icon(un ? "more-horizontal" : "chevron-right", "ic-16") + "</button>";
    }).join("") + "</div>";
    FB2.iconize(F.page);
    FB2.$$("[data-i]", F.page).forEach(function (r) {
      var t = list[+r.dataset.i];
      r.onclick = function () {
        if (t.state !== "unsent") { FB2.go("ticket", { n: t.n }); return; }
        FB2.menu(r, [{ head: "Sale al volver la conexión" }, { label: "Cambiarlo", icon: "edit", act: function () { T.editUnsent(t, draw); } }, { label: "Descartarlo", icon: "delete", act: function () { T.discardUnsent(t, draw); } }]);
      };
    });
  }
})();
