/* Versión 2 · Para recordar en el celular (13 · pantalla 6). Los atrasados, del que más días lleva al que menos, cada
   uno con «Recordar» a mano; al tocar el renglón se abre su ficha. Cobrar, en el «…» del renglón. */
(function () {
  "use strict";
  var D = window.D2, DE = window.DE, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S, C = S["case"];
  var F, sent = {}, list = C === "empty" ? [] : DE.CUSTOMERS.filter(function (c) { return c.late && !c.gone; }).sort(function (a, b) { return b.late - a.late; });

  FB2.screen({
    id: "to-remember", part: "business", tab: "customers", title: "Para recordar", icon: "alert", noTabs: true, back: function () { FB2.go("customers"); },
    cases: [["empty", "Nadie atrasado"]],
    render: function (f) { F = f; draw(); }
  });
  function draw() {
    var canPay = FB2.can("Cobrar cuentas corrientes"), canRem = canPay || FB2.can("Administrar clientes");
    F.page.innerHTML = (FB2.offline() ? '<div class="msgbar warn">' + icon("wifi-off") + '<span class="grow">Recordar necesita conexión</span></div>' : "") +
      (!list.length ? '<div class="empty"><div class="art">' + icon("checkmark-circle") + "</div><h3>No hay nadie atrasado</h3></div>"
        : '<p class="t2 tr-at">' + list.length + " atrasados · " + money(list.reduce(function (a, c) { return a + c.lateAmount; }, 0)) + '</p><div class="tr-list">' + list.map(function (c) {
          return '<div class="card tr-card"><button class="tr-top" data-c="' + c.id + '"><span class="avatar">' + DE.initials(c.name) + '</span><span class="grow"><span class="t1">' + esc(c.name) + '</span><span class="t2">' + (c.phone ? esc(c.phone) : '<span style="color:var(--warn-fg)">Falta el teléfono</span>') + (sent[c.id] ? " · recordado" : "") + '</span></span><span class="amt"><b class="money">' + money(c.debt) + '</b><span class="tag bad">' + c.late + " días</span></span></button>" +
            '<div class="tr-acts">' + (canRem ? '<button class="btn touch" data-r="' + c.id + '" data-net' + (c.phone ? "" : " disabled") + ">" + icon("chat") + "Recordar</button>" : "") + (canPay ? '<button class="btn touch" data-p="' + c.id + '" data-net="work">' + icon("money") + "Cobrar</button>" : "") + "</div></div>";
        }).join("") + "</div>");
    FB2.iconize(F.page);
    FB2.$$("[data-c]", F.page).forEach(function (b) { b.onclick = function () { FB2.go("customer", { c: b.dataset.c }); }; });
    FB2.$$("[data-r]", F.page).forEach(function (b) { b.onclick = function () { var c = DE.customer(b.dataset.r); FB2.remind(c); sent[c.id] = true; }; });
    FB2.$$("[data-p]", F.page).forEach(function (b) { b.onclick = function () { var c = DE.customer(b.dataset.p); FB2.openCharge({ mode: "account", customer: c, onDone: function (r) { var paid = Math.min(c.debt, r.total || c.debt); c.debt -= paid; if (paid >= c.lateAmount) list.splice(list.indexOf(c), 1); draw(); FB2.toast("Cobrado " + money(paid), {}); } }); }; });
  }
})();
