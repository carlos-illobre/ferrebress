/* Versión 2 · Negocio → Proveedores en el celular (11 · pantalla 7). Lo que se debe arriba; abajo los proveedores, o las
   facturas, con lo vencido marcado. Sin «Ver la deuda con proveedores», solo los contactos. */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, money = FB2.money;
  var C = S["case"] || "", seeDebt = FB2.can("Ver la deuda con proveedores");
  var view = C === "invoices" ? "inv" : "sup", lateOnly = C === "late", q = "", F;
  var empty = C === "empty", debt = DEP.DEBT, invs = empty ? [] : DEP.INVOICES;
  var tot = empty ? 0 : debt.reduce(function (a, d) { return a + d.debt; }, 0), late = empty ? 0 : debt.reduce(function (a, d) { return a + d.late; }, 0), credit = debt.reduce(function (a, d) { return a + d.credit; }, 0);
  FB2.screen({
    id: "suppliers-debt", part: "business", tab: "suppliers-debt", icon: "building-retail", title: "Proveedores",
    cases: [["late", "Solo lo vencido"], ["invoices", "Facturas"], ["empty", "No se debe nada"]],
    dots: function () { return seeDebt ? [{ label: "Planilla para el contador", icon: "table", act: function () { FB2.toast("Elegí el período", { kind: "info" }); } }] : []; },
    render: function (fr) { F = fr; draw(); }
  });
  function draw() {
    if (!seeDebt) {
      F.page.innerHTML = '<div class="p-list">' + window.CAT.SUPPLIERS.filter(function (s) { return !s.own; }).map(function (s) { return '<div class="p-row"><span class="grow"><span class="t1">' + esc(s.name) + '</span><span class="t2">' + esc(s.seller || "") + " · " + esc(s.phone || "") + '</span></span><span class="masked">' + icon("lock-closed", "ic-16") + '$ ••••</span><a class="btn icon" href="#" aria-label="Llamar">' + icon(s.whatsapp ? "chat" : "phone") + "</a></div>"; }).join("") + "</div>";
      FB2.iconize(F.page); return;
    }
    var html = '<div class="dp-pband"><span class="t2">Se debe</span><b class="big">' + money(tot) + '</b><span class="t2">Saldo a favor ' + money(credit) + "</span></div>" +
      '<div class="dp-pchips"><button class="fchip' + (lateOnly ? " on" : "") + '" aria-pressed="' + lateOnly + '" data-a="late">' + icon("clock") + "Vencido " + money(late) + '</button><button class="fchip' + (view === "inv" ? " on" : "") + '" aria-pressed="' + (view === "inv") + '" data-a="inv">' + icon("receipt") + 'Facturas<span class="n">' + invs.length + "</span></button></div>" +
      '<div class="input touch">' + icon("search") + '<input id="q" placeholder="Buscá un proveedor" value="' + esc(q) + '"></div>';
    if (empty) html += '<div class="empty"><div class="art">' + icon("checkmark-circle") + "</div><h3>No se le debe nada a nadie</h3></div>";
    else if (view === "sup") html += '<div class="p-list" style="margin-top:12px">' + debt.filter(function (d) { return (!lateOnly || d.late) && (!q || D.norm(DEP.sup(d.sid).name).indexOf(D.norm(q)) >= 0); }).map(function (d) {
      return '<button class="p-row dp-prow" data-s="' + d.sid + '"><span class="grow"><span class="t1">' + esc(DEP.sup(d.sid).name) + '</span><span class="t2">' + (d.next ? "Vence " + d.next : d.credit ? "A favor " + money(d.credit) : "Sin deuda") + '</span></span><span class="dp-pq"><b class="num">' + (d.debt ? money(d.debt) : "—") + "</b>" + (d.late ? '<span class="tag bad">Vencido</span>' : "") + "</span>" + icon("chevron-right", "dp-chev") + "</button>"; }).join("") + "</div>";
    else html += '<div class="p-list" style="margin-top:12px">' + invs.filter(function (i) { return (!lateOnly || i.late) && (!q || D.norm(DEP.sup(i.sid).name + i.doc).indexOf(D.norm(q)) >= 0); }).map(function (i) {
      return '<button class="p-row dp-prow" data-c="' + i.pur + '"><span class="grow"><span class="t1">' + esc(DEP.sup(i.sid).name) + '</span><span class="t2">' + esc(i.doc) + " · vence " + i.due + '</span></span><span class="dp-pq"><b class="num">' + money(i.total - i.paid) + "</b>" + (i.late ? '<span class="tag bad">Vencida</span>' : "") + "</span></button>"; }).join("") + "</div>";
    F.page.innerHTML = html; FB2.iconize(F.page);
    FB2.$("[data-a=late]").onclick = function () { lateOnly = !lateOnly; draw(); };
    FB2.$("[data-a=inv]").onclick = function () { view = view === "inv" ? "sup" : "inv"; draw(); };
    var qi = FB2.$("#q"); qi.oninput = function () { q = qi.value; draw(); var n = FB2.$("#q"); n.focus(); n.setSelectionRange(q.length, q.length); };
    FB2.$$("[data-s]", F.page).forEach(function (b) { b.onclick = function () { FB2.go("supplier-account", { s: b.dataset.s }); }; });
    FB2.$$("[data-c]", F.page).forEach(function (b) { b.onclick = function () { FB2.go("purchase", { c: b.dataset.c }); }; });
  }
})();
