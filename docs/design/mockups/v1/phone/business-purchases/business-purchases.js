/* Negocio → Compras en el celular (14 · pantalla 9): lo comprado y lo pagado en el período por
   proveedor; la deuda a hoy, lo que vence en 7 y en 30 días (fijos), lo ya vencido aparte; y el saldo
   a favor con proveedores, aparte de la deuda (R15.1). Cada proveedor o número lleva a Proveedores (11). */
(function () {
  "use strict";
  var B = window.BIZ;

  function rows(D) {
    var f = B.data === "empty" ? 0 : D.P.f;
    return D.debt.map(function (r) { return Object.assign({}, r, { bought: Math.round(r.bought * f / 1000) * 1000, paid: Math.round(r.paid * f / 1000) * 1000 }); });
  }
  B.explainer("bought", function (D) { return { title: "Comprado", lines: rows(D).filter(function (r) { return r.bought; }).map(function (r) { return [r.name, FB.money(r.bought)]; }), total: ["Comprado", FB.money(B.sum(rows(D), "bought"))], note: "Facturas con fecha en el período, con sus notas de crédito." }; });
  B.explainer("paid", function (D) { return { title: "Pagos hechos", lines: rows(D).filter(function (r) { return r.paid; }).map(function (r) { return [r.name, FB.money(r.paid)]; }), total: ["Pagado", FB.money(B.sum(rows(D), "paid"))] }; });
  B.explainer("debt", function (D) { return { title: "Deuda a hoy", lines: [["Ya vencido", FB.money(B.sum(D.debt, "overdue"))], ["Vence en 30 días", FB.money(B.sum(D.debt, "d30"))], ["Vence después", FB.money(B.sum(D.debt, "debt") - B.sum(D.debt, "overdue") - B.sum(D.debt, "d30"))]], total: ["Deuda", FB.money(B.sum(D.debt, "debt"))], note: "El saldo a favor no se resta." }; });
  B.explainer("d7", function (D) { return { title: "Vence en 7 días", lines: D.debt.filter(function (r) { return r.d7; }).map(function (r) { return [r.name, FB.money(r.d7)]; }), total: ["Vence en 7 días", FB.money(B.sum(D.debt, "d7"))] }; });
  B.explainer("d30", function (D) { return { title: "Vence en 30 días", lines: D.debt.filter(function (r) { return r.d30; }).map(function (r) { return [r.name, FB.money(r.d30)]; }), total: ["Vence en 30 días", FB.money(B.sum(D.debt, "d30"))], note: "Incluye los 7 días." }; });
  B.explainer("overdue", function (D) { return { title: "Ya vencido", lines: D.debt.filter(function (r) { return r.overdue; }).map(function (r) { return [r.name + " · venció el 2/12", FB.money(r.overdue)]; }), total: ["Vencido", FB.money(B.sum(D.debt, "overdue"))] }; });
  B.explainer("credit", function (D) { return { title: "Saldo a favor", lines: D.debt.filter(function (r) { return r.credit; }).map(function (r) { return [r.name, FB.money(r.credit)]; }), total: ["A favor", FB.money(B.sum(D.debt, "credit"))], note: "No se resta de la deuda." }; });

  B.mount(function (body, D) {
    var R = rows(D), P = D.P, bought = B.sum(R, "bought");
    var html = '<div class="bz-section"><h2>En el período</h2></div><div class="bz-kpis">' +
      B.kpi({ label: "Comprado", icon: "truck", value: FB.money(bought), explain: "bought", sub: bought ? "De " + R.filter(function (r) { return r.bought; }).length + " proveedores" : "Sin compras", go: "suppliers-debt", goLabel: "Proveedores" }) +
      B.kpi({ label: "Pagos hechos", icon: "wallet", value: FB.money(B.sum(R, "paid")), explain: "paid", sub: "Efectivo, transferencia y cheque", go: "suppliers-debt", goLabel: "Proveedores" }) + "</div>";
    if (!bought) html += '<div class="notice info">' + FB.icon("info", "icon") + '<div class="grow">No hubo compras en el período. La deuda se ve igual.</div></div>';
    html += '<div class="bz-section"><h2>A hoy</h2><p>No depende del período</p></div><div class="bz-kpis">' +
      B.kpi({ wide: true, label: "Deuda con proveedores", icon: "landmark", value: FB.money(B.sum(D.debt, "debt")), explain: "debt", go: "suppliers-debt", goLabel: "Proveedores" }) +
      B.kpi({ label: "Vence en 7 días", icon: "clock", value: FB.money(B.sum(D.debt, "d7")), explain: "d7", tone: "urgent" }) +
      B.kpi({ label: "Vence en 30 días", icon: "calendar", value: FB.money(B.sum(D.debt, "d30")), explain: "d30", sub: "Incluye los 7" }) +
      B.kpi({ label: "Ya vencido", icon: "triangle-alert", value: FB.money(B.sum(D.debt, "overdue")), explain: "overdue", tone: "error", sub: "Aparte" }) +
      B.kpi({ label: "Saldo a favor", icon: "piggy-bank", value: FB.money(B.sum(D.debt, "credit")), explain: "credit", apart: true, sub: "Aparte: no se resta" }) + "</div>";
    var sorted = R.slice().sort(function (a, b) { return b.bought - a.bought || b.debt - a.debt; });
    html += B.tcard({ id: "suppliers", title: "Por proveedor", sub: "De mayor a menor por lo comprado", body: B.rows(sorted.map(function (r) {
      var bits = [];
      if (r.d7) bits.push('<span style="color:var(--urgent-text)">7 días ' + FB.money(r.d7) + "</span>");
      if (r.d30 && r.d30 !== r.d7) bits.push("30 días " + FB.money(r.d30));
      if (r.overdue) bits.push('<span style="color:var(--error-text)">vencido ' + FB.money(r.overdue) + "</span>");
      if (r.credit) bits.push('<span style="color:var(--pine-text)">a favor ' + FB.money(r.credit) + "</span>");
      return { label: r.name, sub: "Comprado " + (r.bought ? FB.money(r.bought) : "—") + " · pagado " + (r.paid ? FB.money(r.paid) : "—") + (bits.length ? "<br>" + bits.join(" · ") : ""), value: r.debt ? FB.money(r.debt) : "—", value2: "deuda", go: "supplier-account" };
    }), { total: ["Total", FB.money(B.sum(D.debt, "debt")), "deuda"] }) });
    html += '<p class="bz-note">El saldo a favor va aparte: no se resta de la deuda.</p>';
    body.innerHTML = html;
  }, { what: "las compras" });
})();
