/* Versión 2 · Mejoras y errores → Errores sin aviso, en el celular (12 · pantalla 5, R5). Un renglón por error, los que
   más pasaron primero, sin decir quién; «Pasar a aviso» arma el aviso y lo abre. */
(function () {
  "use strict";
  var A = window.FB2A, S = FB2.S, icon = FB2.icon, esc = FB2.esc;
  var F;

  FB2.screen({
    id: "unreported-errors", part: "more", tab: "unreported-errors", title: "Errores sin aviso", phoneTitle: "Errores sin aviso", icon: "bug", tabs: A.ticketsTabs(),
    perm: "Atender mejoras y errores", permWhat: "los errores sin aviso", cases: [["empty", "Sin errores"]],
    render: function (f) { F = f; draw(); }
  });

  function draw() {
    var L = S["case"] === "empty" ? [] : A.ERRORS.slice().sort(function (a, b) { return b.times - a.times; }), off = FB2.offline();
    if (!L.length) { F.page.innerHTML = '<div class="empty"><div class="art">' + icon("checkmark-circle") + "</div><h3>No hubo errores sin avisar</h3></div>"; FB2.iconize(F.page); return; }
    F.page.innerHTML = '<p class="hint" style="padding:0 4px">Sin quién ni qué hacía: solo el código.</p><div class="p-list' + (off ? " net-gray" : "") + '">' + L.map(function (e, i) {
      return '<div class="p-row pu-err"><span class="pu-times"><b>' + e.times + '</b><span>veces</span></span><span class="grow"><span class="t1">' + esc(e.screen) + '</span><span class="t2">' + esc(e.code) + " · " + esc(e.version) + "</span>" + (e.signin ? '<span class="tag warn" style="margin-top:4px;justify-self:start">' + icon("lock-closed") + "En la entrada</span>" : "") + '<span class="t2">De ' + esc(A.tx(e.first).toLowerCase()) + " a " + esc(A.tx(e.last).toLowerCase()) + '</span><button class="btn sm pu-pass" data-i="' + i + '" data-net>' + icon("person-feedback", "ic-16") + "Pasar a aviso</button></span></div>";
    }).join("") + "</div>";
    FB2.iconize(F.page);
    FB2.$$("[data-i]", F.page).forEach(function (b) { b.onclick = function () { var e = L[+b.dataset.i]; FB2.toast("Aviso 59 armado.", { kind: "ok", icon: "person-feedback" }); setTimeout(function () { FB2.go("ticket", { err: e.code, from: "unreported-errors" }); }, 400); }; });
  }
})();
