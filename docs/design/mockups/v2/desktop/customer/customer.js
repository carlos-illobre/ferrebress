/* Versión 2 · La ficha del cliente en la computadora (13 · pantalla 2). A la izquierda, lo de arriba siempre: el saldo
   (que dice de dónde sale), la marca «Atrasado» y lo principal; a la derecha, las partes. Seis letras fijas: D Datos ·
   U Cuenta · S Saldo a favor · P Pagos · M Compras · C Cobrar. Lo demás, en el «…» de la ficha. El contenido de cada
   parte está en common/modules/customer-file.js, igual que en el celular. */
(function () {
  "use strict";
  var D = window.D2, DE = window.DE, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S, C = S["case"];
  var id = new URLSearchParams(location.search).get("c") || { credit: "oo", nophone: "fv", gone: "mg", erased: "hm" }[C] || "rq";
  var c = DE.customer(id) || DE.customer("rq");
  if (C === "erased") { c.name = "Cliente borrado"; c.erased = true; ["phone", "doc", "razon", "address", "email", "note"].forEach(function (k) { c[k] = ""; }); }
  var SEES = FB2.can(["Ver clientes", "Administrar clientes"]);   // sin «Ver clientes»: nombre, teléfono y saldo (13 · R1.2)
  var F, cf, part = C === "payments" ? "payments" : C === "credit" ? "credit" : C === "data" ? "data" : "account";
  var PARTS = [["data", "Datos", "D", "person"], ["account", "Cuenta", "U", "wallet"], ["credit", "Saldo a favor", "S", "savings"], ["payments", "Pagos", "P", "receipt-money"], ["purchases", "Compras", "M", "shopping-bag"]];

  FB2.screen({ back: "customers",
    id: "customer", part: "business", tab: "customers", title: c.name, icon: "person",
    sub: c.erased ? "Se borraron sus datos a pedido del cliente." : (c.phone || "Sin teléfono") + (SEES && c.doc ? " · " + c.doc : "") + (SEES && c.iva ? " · " + c.iva : ""),
    cases: [["credit", "Con saldo a favor"], ["nophone", "Sin teléfono"], ["data", "En Datos"], ["payments", "En Pagos"], ["gone", "Dado de baja con deuda"], ["erased", "Cliente borrado"]],
    dots: function () { return cf.items(); },
    render: function (f) { F = f; build(); }
  });

  function refresh(p, light) { if (p) part = p; if (light) { drawSide(); return; } var h1 = F.app.querySelector(".page-head h1") || F.app.querySelector("h1"); if (h1) h1.textContent = c.name; drawSide(); drawParts(); }
  function build() {
    cf = FB2.customerFile(c, refresh);
    F.page.classList.add("noscroll");
    if (FB2.can("Cobrar cuentas corrientes") && !c.erased) { var pb = FB2.h('<button class="btn primary" data-key="C" data-net="work">' + icon("money") + "Cobrar</button>"); F.actions.insertBefore(pb, F.actions.firstChild); pb.onclick = function () { cf.pay(); }; }
    F.page.innerHTML = (FB2.offline() ? '<div class="msgbar ' + (S.ow ? "info" : "warn") + '">' + icon("wifi-off") + '<span class="grow"><b>Sin conexión.</b> ' + (S.ow ? "El saldo es el guardado en este dispositivo, de las 12:38. Se puede cobrar; lo demás necesita conexión." : "Se ve lo último, de las 12:38.") + "</span></div>" : "") +
      '<div class="cf-grid"><aside class="card cf-side scroll-thin"></aside><section class="card cf-main"><div class="cf-parts" role="tablist"></div><div class="cf-body scroll-thin"></div></section></div>';
    FB2.iconize(F.page); FB2.wireGo(F.app);
    drawSide(); drawParts();
  }
  function drawSide() {
    var box = FB2.$(".cf-side"), bal = DE.balance(c);
    box.innerHTML = '<div class="cf-who"><span class="avatar xl">' + (c.erased ? icon("person") : DE.initials(c.name)) + '</span><div class="tags">' + (c.late ? '<span class="tag bad">' + icon("clock") + "Atrasado · " + c.late + " días</span>" : "") + (c.gone ? '<span class="tag">' + icon("dismiss-circle") + "Dado de baja el " + c.gone + "</span>" : "") + (c.erased ? '<span class="tag">' + icon("eye-off") + "Cliente borrado</span>" : "") + (c.account ? '<span class="tag ok">' + icon("wallet") + "Cuenta corriente</span>" : "") + "</div></div>" +
      '<button class="cf-bal ' + bal.kind + '" data-a="why" title="De dónde sale"><span class="hint">' + (bal.kind === "debt" ? "Debe" : bal.kind === "credit" ? "Tiene a favor" : "Saldo") + '</span><span class="v money">' + (bal.kind === "zero" ? "Sin saldo" : money(bal.n)) + '</span><span class="hint">' + (FB2.offline() ? "De las 12:38 · " : "") + "De dónde sale " + icon("chevron-right", "ic-16") + "</span></button>" +
      (c.late ? '<div class="cf-late">' + icon("alert") + "<span>" + money(c.lateAmount) + " atrasado: lo más viejo tiene " + c.late + " días.</span></div>" : "") +
      '<div class="cf-sum">' + [["Teléfono", c.phone || '<span class="hint">Sin teléfono</span>']].concat(SEES ? [["DNI o CUIT", c.doc || "—"]] : []).concat([["Límite", c.account ? (c.limit ? money(c.limit) : "Sin límite") : "—"], ["Le queda", c.account && c.limit ? money(c.limit - c.debt) : "—"], ["Descuento", c.discount ? c.discount + " %" : "—"]]).map(function (x) { return '<div class="rc-kv"><span>' + x[0] + "</span><b>" + x[1] + "</b></div>"; }).join("") + "</div>" +
      (c.note && SEES && !FB2.offline() ? '<div class="cf-memo">' + icon("note", "ic-16") + "<span>" + esc(c.note) + "</span></div>" : "") +
      (c.gone && FB2.can("Administrar clientes") ? '<button class="btn" data-a="react" data-net>' + icon("arrow-counterclockwise") + "Reactivar</button>" : "");
    FB2.iconize(box);
    box.querySelector("[data-a=why]").onclick = function (e) { cf.whyBalance(e.currentTarget); };
    var r = box.querySelector("[data-a=react]"); if (r) r.onclick = function () { c.gone = null; refresh(); FB2.toast("Se reactivó.", {}); };
  }
  function drawParts() {
    var tabs = FB2.$(".cf-parts");
    tabs.innerHTML = PARTS.map(function (p) { var n = p[0] === "payments" ? c.payments.length : p[0] === "account" ? c.unpaid.length : 0, dim = p[0] === "credit" && !c.credit && !c.creditMoves.length; return '<button role="tab" class="cf-pt' + (dim ? " dim" : "") + '" data-p="' + p[0] + '" data-key="' + p[2] + '" aria-selected="' + (part === p[0]) + '">' + icon(p[3], "ic-16") + p[1] + (n ? ' <span class="n">' + n + "</span>" : "") + (p[0] === "credit" && c.credit ? ' <span class="n ok">' + money(c.credit) + "</span>" : "") + "</button>"; }).join("");
    FB2.iconize(tabs);
    FB2.$$("[data-p]", tabs).forEach(function (b) { b.onclick = function () { part = b.dataset.p; drawParts(); }; });
    var body = FB2.$(".cf-body"); body.innerHTML = cf.part(part); cf.wire(body); body.scrollTop = 0;
    body.classList.toggle("net-gray", FB2.offline() && part !== "account");
  }
})();
