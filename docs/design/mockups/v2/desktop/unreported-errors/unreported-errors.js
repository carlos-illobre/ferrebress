/* Versión 2 · Mejoras y errores → Errores sin aviso, en la computadora (12 · pantalla 5, R5). Un renglón por error (el
   mismo código en la misma pantalla y versión), los que más pasaron primero, sin decir quién. «Pasar a aviso» (P sobre
   el elegido) arma un aviso «Algo anda mal» y lo abre. ↑ ↓ recorren. */
(function () {
  "use strict";
  var A = window.FB2A, S = FB2.S, icon = FB2.icon, esc = FB2.esc;
  var F;

  FB2.screen({
    id: "unreported-errors", part: "more", tab: "unreported-errors", title: "Errores sin aviso", icon: "bug", crumb: "Más › Mejoras y errores › Errores sin aviso",
    sub: "Los errores que aparecieron y nadie avisó. Solo llegan el código, la pantalla, la versión y la hora: no dice quién ni qué estaba haciendo.",
    perm: "Atender mejoras y errores", permWhat: "ver los errores sin aviso", tabs: A.ticketsTabs(),
    cases: [["empty", "Sin errores"]],
    render: function (f) { if (!FB2.can("Atender mejoras y errores")) { FB2.noPermission(f.page, { perm: "Atender mejoras y errores", what: "ver los errores sin aviso" }); return; } F = f; draw(); }, onKey: onKey
  });
  FB2A_wireAvisar();

  function draw() {
    var L = S["case"] === "empty" ? [] : A.ERRORS.slice().sort(function (a, b) { return b.times - a.times; }), max = L.length ? L[0].times : 1, off = FB2.offline();
    if (!L.length) { F.page.innerHTML = '<section class="card"><div class="empty"><div class="art">' + icon("checkmark-circle") + "</div><h3>No hubo errores sin avisar</h3><p>Cuando aparece «Algo salió mal» y la persona sigue sin avisar, el error llega acá solo.</p></div></section>"; FB2.iconize(F.page); return; }
    F.page.innerHTML = '<section class="card ue-list' + (off ? " net-gray" : "") + '"><div class="grid-h ue-row"><span>Código</span><span>Pantalla</span><span>Versión</span><span>Veces</span><span>Primera vez</span><span>Última vez</span><span></span></div>' + L.map(function (e, i) {
      return '<div class="row ue-row" data-row data-i="' + i + '"><code>' + esc(e.code) + '</code><span class="ue-scr">' + esc(e.screen) + (e.signin ? ' <span class="tag warn">' + icon("lock-closed") + "En la entrada</span>" : "") + '</span><span class="hint">' + esc(e.version) + '</span><span class="ue-times"><b>' + e.times + '</b><i style="--p:' + (e.times / max) + '"></i></span><span class="hint">' + esc(A.tx(e.first)) + '</span><span class="hint">' + esc(A.tx(e.last)) + '</span><button class="btn" data-a="pass" data-i="' + i + '" data-net>' + icon("person-feedback") + "Pasar a aviso</button></div>";
    }).join("") + '</section><p class="hint ue-foot">' + icon("info", "ic-16") + " «En la entrada»: pasó antes de entrar, sin sesión, y salió la primera vez que alguien entró en ese dispositivo.</p>";
    FB2.iconize(F.page);
    FB2.$$("[data-a=pass]", F.page).forEach(function (b) { b.onclick = function () { pass(L[+b.dataset.i]); }; });
  }
  /* Queda como un aviso «Algo anda mal» de quien lo armó, con el código y las veces (R5.3) */
  function pass(e) { FB2.toast("Aviso 59 armado con el error " + esc(e.code) + ".", { kind: "ok", icon: "person-feedback" }); setTimeout(function () { FB2.go("ticket", { err: e.code, from: "unreported-errors" }); }, 500); }
  function onKey(e) {
    var m = FB2.marked(); if (!m || m.dataset.row === undefined) return false;
    if (e.key === "Enter" || e.key.toLowerCase() === "p") { m.querySelector("[data-a=pass]").click(); return true; }
    return false;
  }
})();
