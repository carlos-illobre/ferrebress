/* Versión 2 · La ficha del cliente en el celular (13 · pantalla 2). A la vista: el nombre, el teléfono, el saldo, las
   partes y «Cobrar» abajo. Lo secundario, en el «…» de la ficha. El contenido de cada parte está en
   common/modules/customer-file.js, igual que en la computadora. */
(function () {
  "use strict";
  var D = window.D2, DE = window.DE, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S, C = S["case"];
  var id = new URLSearchParams(location.search).get("c") || { credit: "oo", nophone: "fv", gone: "mg", erased: "hm" }[C] || "rq";
  var c = DE.customer(id) || DE.customer("rq");
  if (C === "erased") { c.name = "Cliente borrado"; c.erased = true; ["phone", "doc", "razon", "address", "email", "note"].forEach(function (k) { c[k] = ""; }); }
  var F, cf, part = C === "payments" ? "payments" : C === "credit" ? "credit" : C === "data" ? "data" : "account";
  var PARTS = [["account", "Cuenta"], ["data", "Datos"], ["credit", "A favor"], ["payments", "Pagos"], ["purchases", "Compras"]];

  FB2.screen({
    id: "customer", part: "business", tab: "customers", title: "Cliente", icon: "person", noTabs: true, back: function () { FB2.go("customers"); }, dock: !c.erased && FB2.can("Cobrar cuentas corrientes"),
    cases: [["credit", "Con saldo a favor"], ["nophone", "Sin teléfono"], ["data", "En Datos"], ["payments", "En Pagos"], ["gone", "Dado de baja"], ["erased", "Cliente borrado"]],
    dots: function () { return cf.items(); },
    render: function (f) { F = f; build(); }
  });
  function refresh(p, light) { if (p) part = p; drawHero(); if (!light) drawPart(); }
  function build() {
    cf = FB2.customerFile(c, refresh);
    F.page.innerHTML = (FB2.offline() ? '<div class="msgbar ' + (S.ow ? "info" : "warn") + '">' + icon("wifi-off") + '<span class="grow">' + (S.ow ? "Saldo de las 12:38 · se puede cobrar" : "Lo último, de las 12:38") + "</span></div>" : "") +
      '<div class="cf-hero"></div><div class="fchips inset hidden-scroll cf-pp"></div><div class="cf-body"></div>';
    if (F.dock) { F.dock.innerHTML = '<button class="btn primary touch block" data-a="pay" data-net="work">' + icon("money") + "Cobrar</button>"; FB2.iconize(F.dock); F.dock.querySelector("[data-a=pay]").onclick = function () { cf.pay(); }; }
    drawHero(); drawPart();
  }
  function drawHero() {
    var h = F.page.querySelector(".cf-hero"), bal = DE.balance(c);
    h.innerHTML = '<div class="cf-hr"><span class="avatar xl">' + (c.erased ? icon("person") : DE.initials(c.name)) + '</span><div class="grow"><h2>' + esc(c.name) + '</h2><span class="t2">' + esc(c.phone || "Sin teléfono") + "</span></div></div>" +
      '<button class="cf-bal ' + bal.kind + '" data-a="why"><span class="grow"><span class="t2">' + (bal.kind === "debt" ? "Debe" : bal.kind === "credit" ? "A favor" : "Saldo") + '</span><span class="v money">' + (bal.kind === "zero" ? "Sin saldo" : money(bal.n)) + "</span></span>" + icon("chevron-right") + "</button>" +
      (c.late || c.gone || c.erased ? '<div class="tags">' + (c.late ? '<span class="tag bad">' + icon("clock") + "Atrasado " + c.late + " días</span>" : "") + (c.gone ? '<span class="tag">De baja el ' + c.gone + "</span>" : "") + (c.erased ? '<span class="tag">Cliente borrado</span>' : "") + "</div>" : "");
    FB2.iconize(h);
    h.querySelector("[data-a=why]").onclick = function () { cf.whyBalance(); };
  }
  function drawPart() {
    var t = F.page.querySelector(".cf-pp");
    t.innerHTML = PARTS.map(function (p) { return '<button class="fchip" data-p="' + p[0] + '" aria-pressed="' + (part === p[0]) + '">' + p[1] + "</button>"; }).join("");
    FB2.$$("[data-p]", t).forEach(function (b) { b.onclick = function () { part = b.dataset.p; drawPart(); }; });
    var body = F.page.querySelector(".cf-body"); body.innerHTML = cf.part(part); cf.wire(body);
    body.classList.toggle("net-gray", FB2.offline() && part !== "account");
  }
})();
