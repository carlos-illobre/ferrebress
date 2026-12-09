/* Versión 2 · Negocio → Compras en la computadora (14 · pantalla 9). Con «Ver la deuda con proveedores», que «Ver
   la ganancia» incluye (R9.10). Lo comprado y lo pagado en el período; la deuda a la fecha con lo que vence en 7 y
   30 días; lo vencido y el saldo a favor, aparte (R15.1). Cada número y cada proveedor lleva a Proveedores (11).
   Teclado: Alt + P el período; ↑ ↓ recorren números y proveedores; Enter abre el proveedor. */
(function () {
  "use strict";
  var money = FB2.money, icon = FB2.icon, esc = FB2.esc, bz = FB2.bz, S = FB2.S;

  FB2.bizTab({
    id: "business-purchases", title: "Compras", icon: "shopping-bag",
    sub: "Lo que se compró y se pagó en el período, y lo que se les debe hoy a los proveedores.",
    allowed: function () { return bz.can("Ver la deuda con proveedores"); }, needs: "Ver la deuda con proveedores", permWhat: "ver las compras y la deuda con proveedores",
    cases: [["debtonly", "Solo «Ver la deuda con proveedores»"], ["empty", "Sin compras en el período"], ["noprofit", "Sin el permiso"]],
    render: render
  });

  function render(F, X, p) {
    var R = X.R, empty = S["case"] === "empty", sups = X.suppliers.slice().sort(function (a, b) { return b.bought - a.bought; });
    var bought = empty ? 0 : X.bought, paid = empty ? 0 : X.paid;
    var h = '<div class="bz-row4">' +
      bz.kpi({ title: "Comprado en el período", value: money(bought), dPrev: empty ? undefined : 8.4, vs: R.vs, foot: empty ? "Sin facturas de proveedores en el período." : sups.length + " proveedores · con IVA, según sus facturas", go: "suppliers-debt" }) +
      bz.kpi({ title: "Pagado en el período", value: money(paid), foot: empty ? "Sin pagos en el período." : "En efectivo, transferencia y cheque", go: "suppliers-debt" }) +
      bz.kpi({ title: "Deuda hoy", value: money(X.debt), foot: "Lo que se les debe a la fecha, sin descontar el saldo a favor.", go: "suppliers-debt", info: "No depende del período: es la deuda de hoy." }) +
      '<div class="card bz-k pu-bad" data-row data-go="suppliers-debt"><span class="bz-kt">' + icon("warning", "ic-16") + 'Ya vencido</span><b class="num">' + money(X.overdue) + '</b><span class="bz-kf">2 facturas de Bulonera Centro e Importadora Delta. Conviene pagarlas primero.</span></div></div>' +
      '<div class="bz-row3">' +
      due("Vence en los próximos 7 días", X.due7, "3 facturas, hasta el martes 15/12") +
      due("Vence en los próximos 30 días", X.due30, "9 facturas, hasta el jueves 7/1; incluye las de 7 días") +
      '<div class="card bz-k" data-row data-go="suppliers-debt"><span class="bz-kt">' + icon("savings", "ic-16") + 'Saldo a favor con proveedores</span><b class="num pu-ok">' + money(X.supCredit) + '</b><span class="bz-kf">Va aparte: no se resta de la deuda. Se usa al pagarles.</span></div></div>';
    var body = '<div class="bz-t"><div class="bz-tr h pu-c"><span>Proveedor</span><span class="r">Comprado</span><span class="r">Pagado</span><span class="r">Deuda hoy</span><span class="r">Vencido</span><span class="r">A favor</span><span class="r">Plazo</span><span></span></div>' +
      sups.map(function (s) {
        return '<div class="bz-tr pu-c" data-row data-go="supplier" tabindex="-1"><span class="nm">' + icon("building-retail", "ic-16") + esc(s.name) + '</span><span class="r num">' + (empty ? "—" : money(s.bought)) + '</span><span class="r num">' + (empty ? "—" : money(s.paid)) + "</span>" +
          '<span class="r num">' + (s.debt ? money(s.debt) : '<span class="faint">—</span>') + '</span><span class="r num">' + (s.overdue ? '<span class="tag bad">' + money(s.overdue) + "</span>" : '<span class="faint">—</span>') + "</span>" +
          '<span class="r num">' + (s.credit ? '<span class="tag ok">' + money(s.credit) + "</span>" : '<span class="faint">—</span>') + '</span><span class="r faint">' + s.terms + ' días</span><span class="faint">' + icon("chevron-right", "ic-16") + "</span></div>";
      }).join("") +
      '<div class="bz-tr tot pu-c"><span>Total</span><span class="r num">' + money(bought) + '</span><span class="r num">' + money(paid) + '</span><span class="r num">' + money(X.debt) + '</span><span class="r num">' + money(X.overdue) + '</span><span class="r num">' + money(X.supCredit) + "</span><span></span><span></span></div></div>" +
      '<div class="bz-foot">' + icon("info", "ic-16") + (empty ? "Sin compras en " + esc(R.name.toLowerCase()) + ": la deuda y los vencimientos se ven igual, porque son de hoy." : "De mayor a menor por lo comprado. Tocá un proveedor para ver su cuenta, sus facturas y sus pagos.") + "</div>";
    h += '<div class="pu-main">' + bz.card({ title: "Por proveedor", id: "sup", sub: esc(R.name.toLowerCase()), body: body, csv: "Compras por proveedor" }) +
      '<aside class="pu-side"><div class="coach">' + icon("lightbulb") + "<b>Cómo leer esta pestaña</b><ul><li><b>Comprado y pagado</b> son del período que elegiste arriba.</li><li><b>La deuda, lo vencido y los vencimientos</b> son de hoy: no cambian con el período.</li><li>Los plazos de <b>7 y 30 días</b> son fijos.</li><li><b>El saldo a favor</b> no se resta de la deuda: es plata que el proveedor te debe y se usa al pagarle.</li></ul></div>" +
      '<button class="card pu-link" data-go="suppliers-debt">' + icon("building-retail") + '<span class="grow"><b>Ir a Proveedores</b><span class="faint">Para pagar y ver las facturas de cada uno</span></span>' + icon("chevron-right", "ic-16") + "</button>" +
      '<button class="card pu-link" data-dl>' + icon("arrow-download") + '<span class="grow"><b>Planilla de compras del mes</b><span class="faint">La misma que lleva el contador, con el CUIT</span></span>' + icon("chevron-right", "ic-16") + "</button></aside></div>";
    setTimeout(function () { var d = F.page.querySelector("[data-dl]"); if (d) d.onclick = function () { bz.download("Compras"); }; });
    return h;
  }
  function due(t, v, foot) { return '<div class="card bz-k" data-row data-go="suppliers-debt"><span class="bz-kt">' + icon("calendar", "ic-16") + esc(t) + '</span><b class="num">' + money(v) + '</b><span class="bz-kf">' + foot + "</span></div>"; }
})();
