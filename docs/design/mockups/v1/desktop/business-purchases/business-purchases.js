/* Negocio → Compras (14 · pantalla 9): lo comprado y pagado en el período por proveedor; la deuda a
   hoy, lo que vence en 7 y en 30 días (fijos), lo ya vencido aparte; y el saldo a favor con
   proveedores, aparte de la deuda (R15.1, E106, E126). Cada número lleva a Proveedores (11). */
(function () {
  "use strict";
  var B = window.BIZ;

  B.explainer("bought", function (D) { return { title: "Comprado en el período", lines: rows(D).filter(function (r) { return r.bought; }).map(function (r) { return [r.name, FB.money(r.bought)]; }), total: ["Comprado", FB.money(B.sum(rows(D), "bought"))], note: "Facturas de proveedores con fecha en el período, con sus notas de crédito." }; });
  B.explainer("paid", function (D) { return { title: "Pagos hechos", lines: rows(D).filter(function (r) { return r.paid; }).map(function (r) { return [r.name, FB.money(r.paid)]; }), total: ["Pagado", FB.money(B.sum(rows(D), "paid"))] }; });
  B.explainer("debt", function (D) { return { title: "Deuda a hoy", lines: [["Ya vencido", FB.money(B.sum(D.debt, "overdue"))], ["Vence en 30 días", FB.money(B.sum(D.debt, "d30"))], ["Vence después", FB.money(B.sum(D.debt, "debt") - B.sum(D.debt, "overdue") - B.sum(D.debt, "d30"))]], total: ["Deuda", FB.money(B.sum(D.debt, "debt"))], note: "El saldo a favor no se resta: va aparte." }; });
  B.explainer("d7", function (D) { return { title: "Vence en los próximos 7 días", lines: D.debt.filter(function (r) { return r.d7; }).map(function (r) { return [r.name, FB.money(r.d7)]; }), total: ["Vence en 7 días", FB.money(B.sum(D.debt, "d7"))] }; });
  B.explainer("d30", function (D) { return { title: "Vence en los próximos 30 días", lines: D.debt.filter(function (r) { return r.d30; }).map(function (r) { return [r.name, FB.money(r.d30)]; }), total: ["Vence en 30 días", FB.money(B.sum(D.debt, "d30"))], note: "Incluye lo que vence en 7 días." }; });
  B.explainer("overdue", function (D) { return { title: "Ya vencido", lines: D.debt.filter(function (r) { return r.overdue; }).map(function (r) { return [r.name + " · venció el 2/12", FB.money(r.overdue)]; }), total: ["Vencido", FB.money(B.sum(D.debt, "overdue"))] }; });
  B.explainer("credit", function (D) { return { title: "Saldo a favor con proveedores", lines: D.debt.filter(function (r) { return r.credit; }).map(function (r) { return [r.name, FB.money(r.credit)]; }), total: ["A favor", FB.money(B.sum(D.debt, "credit"))], note: "Por notas de crédito y pagos de más. No se resta de la deuda." }; });

  // Lo comprado y pagado depende del período; la deuda, no
  function rows(D) {
    var f = B.data === "empty" ? 0 : D.P.f;
    return D.debt.map(function (r) { return Object.assign({}, r, { bought: Math.round(r.bought * f / 1000) * 1000, paid: Math.round(r.paid * f / 1000) * 1000 }); });
  }

  B.mount(function (body, D) {
    var R = rows(D), P = D.P;
    var bought = B.sum(R, "bought");
    var html = '<div class="section-title"><h2>' + B.cap(P.label) + "</h2><p>Lo comprado y lo pagado en el período</p></div>" +
      '<div class="kpis" style="grid-template-columns:repeat(2,minmax(0,1fr))">' +
      B.kpi({ label: "Comprado", icon: "truck", value: FB.money(bought), explain: "bought", go: "suppliers-debt", sub: bought ? "En facturas de " + R.filter(function (r) { return r.bought; }).length + " proveedores" : "Sin compras en el período" }) +
      B.kpi({ label: "Pagos hechos", icon: "wallet", value: FB.money(B.sum(R, "paid")), explain: "paid", go: "suppliers-debt", sub: "En efectivo, transferencia y cheque" }) + "</div>" +
      '<div class="section-title"><h2>A hoy</h2><p>No dependen del período · los 7 y los 30 días son fijos</p></div>' +
      '<div class="kpis" style="grid-template-columns:repeat(5,minmax(0,1fr))">' +
      B.kpi({ label: "Deuda", icon: "landmark", value: FB.money(B.sum(D.debt, "debt")), explain: "debt", go: "suppliers-debt" }) +
      B.kpi({ label: "Vence en 7 días", icon: "clock", value: FB.money(B.sum(D.debt, "d7")), explain: "d7", go: "suppliers-debt", tone: "urgent" }) +
      B.kpi({ label: "Vence en 30 días", icon: "calendar", value: FB.money(B.sum(D.debt, "d30")), explain: "d30", go: "suppliers-debt", sub: "Incluye los 7" }) +
      B.kpi({ label: "Ya vencido", icon: "triangle-alert", value: FB.money(B.sum(D.debt, "overdue")), explain: "overdue", go: "suppliers-debt", tone: "error", sub: "Aparte" }) +
      B.kpi({ label: "Saldo a favor", icon: "piggy-bank", value: FB.money(B.sum(D.debt, "credit")), explain: "credit", go: "suppliers-debt", apart: true, sub: "Aparte: no se resta" }) + "</div>";
    if (!bought) html += '<div class="notice info">' + FB.icon("info", "icon") + '<span class="grow">No hubo compras en ' + P.label + ". La deuda y los vencimientos se ven igual, en la tabla.</span></div>";
    var sorted = R.slice().sort(function (a, b) { return b.bought - a.bought || b.debt - a.debt; });
    var m = function (v, cls) { return '<td class="r num' + (v ? "" : " muted") + (cls && v ? " " + cls : "") + '">' + (v ? FB.money(v) : "—") + "</td>"; };
    html += B.tcard({ id: "suppliers", title: "Por proveedor", sub: "De mayor a menor por lo comprado en el período", body:
      '<table class="table"><thead><tr><th>Proveedor</th><th class="r">Comprado</th><th class="r">Pagado</th><th class="r">Deuda a hoy</th><th class="r">Vence en 7 días</th><th class="r">Vence en 30 días</th><th class="r">Ya vencido</th><th class="r">Saldo a favor</th></tr></thead><tbody>' +
      sorted.map(function (r) {
        return '<tr data-row data-goto="supplier-account"><td><b>' + r.name + "</b></td>" + m(r.bought) + m(r.paid) + m(r.debt) + m(r.d7, "c-urgent") + m(r.d30) + m(r.overdue, "c-error") + m(r.credit) + "</tr>";
      }).join("") + "</tbody><tfoot><tr><td>Total</td>" + ["bought", "paid", "debt", "d7", "d30", "overdue", "credit"].map(function (k) { return '<td class="r num">' + FB.money(B.sum(R, k)) + "</td>"; }).join("") + "</tr></tfoot></table>" });
    html += '<p class="t-detail" style="margin:0">El saldo a favor está aparte: no se resta de la deuda. Tocá un proveedor para ver sus facturas y pagos.</p>';
    body.innerHTML = html;
  }, { what: "las compras" });
})();
