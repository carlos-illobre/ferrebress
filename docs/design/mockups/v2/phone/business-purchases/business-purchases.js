/* Versión 2 · Negocio → Compras en el celular (14 · pantalla 9). Con «Ver la deuda con proveedores» (R9.10).
   Arriba lo de hoy (deuda, vencido, vencimientos y saldo a favor, aparte); abajo lo del período y cada proveedor,
   que lleva a su cuenta (R15.1). */
(function () {
  "use strict";
  var money = FB2.money, icon = FB2.icon, esc = FB2.esc, bz = FB2.bz, S = FB2.S;

  FB2.bizTab({
    id: "business-purchases", title: "Compras", icon: "shopping-bag",
    allowed: function () { return bz.can("Ver la deuda con proveedores"); }, needs: "Ver la deuda con proveedores", permWhat: "ver las compras y la deuda con proveedores",
    cases: [["debtonly", "Solo «Ver la deuda con proveedores»"], ["empty", "Sin compras en el período"], ["noprofit", "Sin el permiso"]],
    render: render
  });

  function render(F, X) {
    var R = X.R, empty = S["case"] === "empty", sups = X.suppliers.slice().sort(function (a, b) { return b.bought - a.bought; });
    return '<div class="bz-sec">Hoy</div><div class="bz-ks">' +
      '<button class="bz-k wide" data-go="suppliers-debt"><span class="bz-kt">Deuda con proveedores</span><b class="num">' + money(X.debt) + '</b><span class="bz-kc"><span class="tag bad">' + icon("warning") + money(X.overdue) + ' vencido</span></span></button>' +
      '<button class="bz-k" data-go="suppliers-debt"><span class="bz-kt">Vence en 7 días</span><b class="num">' + money(X.due7) + '</b><span class="bz-kf">3 facturas</span></button>' +
      '<button class="bz-k" data-go="suppliers-debt"><span class="bz-kt">Vence en 30 días</span><b class="num">' + money(X.due30) + '</b><span class="bz-kf">9 facturas</span></button>' +
      '<button class="bz-k wide" data-go="suppliers-debt"><span class="bz-kt">A favor con proveedores</span><b class="num" style="color:var(--ok-fg)">' + money(X.supCredit) + '</b><span class="bz-kf">Aparte: no se resta de la deuda</span></button></div>' +
      '<div class="bz-sec">' + esc(R.name) + '</div><div class="bz-ks">' +
      '<div class="bz-k"><span class="bz-kt">Comprado</span><b class="num">' + money(empty ? 0 : X.bought) + "</b>" + (empty ? '<span class="bz-kf">Sin compras</span>' : '<span class="bz-kc">' + bz.cmp(8.4) + "</span>") + "</div>" +
      '<div class="bz-k"><span class="bz-kt">Pagado</span><b class="num">' + money(empty ? 0 : X.paid) + "</b></div></div>" +
      '<div class="bz-sec">Por proveedor</div><div class="bz-list">' + sups.map(function (s) {
        return '<button class="bz-li" data-go="supplier"><span class="grow"><span class="t1">' + esc(s.name) + '</span><span class="t2">' + (empty ? "Sin compras" : "Comprado " + money(s.bought)) + (s.credit ? " · a favor " + money(s.credit) : "") + '</span></span><span class="r"><b class="num">' + (s.debt ? money(s.debt) : "—") + "</b>" + (s.overdue ? '<span style="color:var(--bad-fg)">' + money(s.overdue) + " vencido</span>" : "<span>debe</span>") + "</span>" + icon("chevron-right", "ic-16") + "</button>";
      }).join("") + "</div>";
  }
})();
