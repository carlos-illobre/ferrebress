/* La ficha del cliente en el celular (13 · pantalla 2), con lo que vive adentro: Cobrar una cuenta (pantalla 4,
   con la hoja de Cobrar del piloto), el resumen de cuenta (pantalla 5, una página entera), «Recordar» (R9.4) y
   Unir dos clientes (pantalla 7, una hoja con pasos). Arriba, siempre: nombre, teléfono y saldo; debajo, las
   partes en una tira que se corre; abajo, a mano del pulgar, «Cobrar». Lo demás, en el «…» de arriba.
   Los mismos datos que desktop/customer. Estados: ?c=rq|ae|oo|dp|fv|gb|mf · ?part=… · ?open=statement|merge|collect|remind */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search);
  var FB, C, c, $, $$;
  var PART = Q.get("part") || "account";
  var ERASED = false;

  /* Lo que no está en ../customers/customers-data.js: pagos, saldo a favor, compras (los de desktop/customer) */
  var PAYMENTS = {
    rq: [
      { id: "pg3", date: "20/11", amount: 25000, methods: [["cash", 25000]], who: "Lucía Ferreyra", to: [["Venta 0003-00011750", 25000]] },
      { id: "pg2", date: "02/11", amount: 18000, methods: [["transfer", 18000]], who: "Tomás Rivas", to: [["Venta 0003-00011610", 18000]], voided: { by: "Lucía Ferreyra", at: "03/11", why: "Se cargó dos veces la misma transferencia", outside: "Hacer la transferencia", done: true } },
      { id: "pg1", date: "12/09", amount: 42000, methods: [["cash", 30000], ["debit", 12000]], who: "Lucía Ferreyra", to: [["Venta 0003-00010980", 30000], ["Venta 0003-00011020", 12000]] }
    ],
    oo: [
      { id: "po2", date: "30/11", amount: 67000, methods: [["transfer", 67000]], who: "Lucía Ferreyra", to: [["Venta 0003-00000880 (A)", 60000]], credit: 7000, creditUsed: 0 },
      { id: "po1", date: "28/10", amount: 120000, methods: [["transfer", 120000]], who: "Lucía Ferreyra", to: [["Venta 0003-00000811 (A)", 120000]] }
    ],
    ae: [{ id: "pa1", date: "15/10", amount: 20000, methods: [["cash", 20000]], who: "Tomás Rivas", to: [["Deuda anterior", 20000]] }],
    dp: [{ id: "pd1", date: "18/11", amount: 15000, methods: [["cash", 15000]], who: "Tomás Rivas", to: [["Venta 0003-00012010", 9000]], credit: 6000, creditUsed: 2500 }]
  };
  var CREDIT = {
    oo: [["30/11", "Pago de $ 67.000: sobraron", 7000]],
    dp: [["18/11", "Pago de $ 15.000: sobraron", 6000], ["25/11", "Usado en la venta 0003-00012150", -2500]],
    rq: [["12/09", "Devolución de la venta 0003-00010700", 4000], ["12/09", "Aplicado solo a la venta 0003-00010980", -4000]]
  };
  var VOIDED_PRIOR = { ae: [{ date: "08/09", amount: 180000, by: "Lucía Ferreyra", at: "10/09", why: "Se cargó con el importe de otra libreta" }] };
  var PURCHASES = {
    sales: [["06/12", "Venta 0003-00012390", "B", 15000, "account"], ["20/11", "Venta 0003-00012101", "B", 8400, "cash"], ["14/11", "Venta 0003-00012088", "B", 30000, "account"], ["22/10", "Venta 0003-00011902", "B", 40000, "account"], ["01/10", "Venta 0003-00011511", "B", 12600, "debit"]],
    quotes: [["03/12", "Presupuesto 0146", 128000, "Vigente"], ["10/11", "Presupuesto 0131", 54000, "Convertido"]],
    orders: [["02/12", "Pedido 0091", "Látex exterior blanco 20 L × 2", "Llegó"]],
    top: [["Teflón 3/4\" × 10 m", 14, "06/12"], ["Codo PPF 1/2\" 90°", 36, "14/11"], ["Llave de paso esférica 1/2\"", 5, "22/10"], ["Sellador de roscas 50 ml", 4, "01/10"]]
  };

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn btn-icon sm btn-soft" data-act="more" aria-label="Más acciones del cliente"><i class="icon" data-icon="ellipsis"></i></button>';
  var bar = document.createElement("template"); bar.id = "action-bar";
  bar.innerHTML = '<div data-bar></div>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<section class="card cf-top" data-top></section><div class="asof net-note cf-asof"><i class="icon-s" data-icon="wifi-off"></i>Lo último que se supo, de las 12:40. Se puede cobrar; lo demás, al volver.</div>' +
    '<div class="cf-parts" data-parts role="tablist" aria-label="Partes de la ficha"></div><div class="cf-body" data-body></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  var can = function (p) { return FB.can(p); };
  function seesDocs() { return can("viewCustomers") || can("manageCustomers"); }
  function canRemind() { return can("collectAccounts") || can("manageCustomers"); }
  function off() { return FB.offline(); }
  function bal() { return c.debt ? { t: "Debe", v: c.debt, cls: "error" } : c.credit ? { t: "Tiene a favor", v: c.credit, cls: "success" } : { t: "Al día", v: 0, cls: "" }; }
  function stack(body) { return '<div class="sc-stack">' + body + "</div>"; }
  function sheet(o) { o.footClass = "stack-foot"; return FB.sheet(o); }

  /* ---------- Arriba, siempre ---------- */
  function renderTop() {
    var b = bal();
    $$(".ph-head h1, .ph-compact .ttl").forEach(function (t) { t.textContent = ERASED ? "Cliente borrado" : c.name; });
    $("[data-top]").innerHTML = '<div class="cf-id"><span class="avatar lg' + (c.inactive || ERASED ? "" : " pine") + '">' + (ERASED ? "?" : C.initials(c.name)) + '</span><div class="grow">' +
      '<div class="cf-sub">' + (ERASED ? "Sus datos personales se borraron a pedido" : (c.phone ? FB.icon("phone", "icon-s") + c.phone : '<span style="color:var(--text-3)">Sin teléfono</span>')) + "</div>" +
      '<div class="t-detail">' + (ERASED ? "" : (c.account ? C.mp("account", "Cuenta corriente") + " · " : "") + "desde " + c.since) + "</div>" +
      '<div class="pills">' + (c.late ? '<span class="pill error">' + FB.icon("clock", "icon-s") + "Atrasado " + c.late + " días</span>" : "") + (c.inactive ? '<span class="pill outline">' + FB.icon("user-x", "icon-s") + "Dado de baja</span>" : "") + (c.discount ? '<span class="pill pine">' + FB.icon("percent", "icon-s") + c.discount + " % de descuento</span>" : "") + "</div></div></div>" +
      '<button class="cf-balance ' + b.cls + '" data-explain><span class="t-label">' + b.t + (off() ? " · a las 12:40" : "") + '</span><span class="v num"><span class="explain">' + (b.v ? FB.money(b.v) : "$ 0") + '</span></span><span class="t-detail">' + (c.debt ? (c.late ? FB.money(c.lateAmount) + " atrasado" : "Lo más viejo, de hace " + c.oldest + " días") : c.credit ? "Se usa al pagar" : "") + "</span></button>" +
      "";
    FB.decorate($("[data-top]"));
    $("[data-explain]").addEventListener("click", function () { explainBalance(this); });
    wire($("[data-top]"));
    // Abajo: Cobrar, a mano del pulgar
    var bx = $("[data-bar]");
    if (bx) {
      var show = can("collectAccounts") && c.debt;
      bx.innerHTML = show ? '<button class="btn btn-primary lg block" data-a="collect">' + FB.icon("banknote", "icon") + "Cobrar</button>" : "";
      var ab = bx.closest(".ph-actionbar"); if (ab) ab.hidden = !show;
      FB.decorate(bx); wire(bx);
    }
  }
  function explainBalance(anchor) {
    var lines = c.unpaid.map(function (u) { return [u.date + " · " + (u.prior ? "Deuda anterior" : u.label.replace("Venta ", "")), FB.money(u.left)]; });
    if (c.credit) lines.push(["Saldo a favor", "− " + FB.money(c.credit)]);
    if (!lines.length) lines = [["Sin ventas impagas", "$ 0"]];
    FB.explain(anchor, { title: "Así se forma el saldo", lines: lines, total: [bal().t, FB.money(bal().v)], note: "Cada venta en cuenta corriente suma; cada pago resta. El detalle, en «Cuenta» y «Pagos»." });
  }

  /* ---------- Las partes ---------- */
  function parts() {
    var p = [["account", "Cuenta"], ["data", "Datos", seesDocs()], ["payments", "Pagos"], ["credit", "Saldo a favor", !!(c.credit || CREDIT[c.id])], ["purchases", "Compras", seesDocs()]];
    return p.filter(function (x) { return x[2] === undefined || x[2]; });
  }
  function renderParts() {
    var ps = parts(); if (!ps.some(function (x) { return x[0] === PART; })) PART = "account";
    var n = (PAYMENTS[c.id] || []).length;
    $("[data-parts]").innerHTML = '<div class="segmented">' + ps.map(function (x) { return '<button role="tab" data-part-id="' + x[0] + '" aria-selected="' + (x[0] === PART) + '"' + (x[0] === PART ? ' class="is-selected"' : "") + ">" + x[1] + (x[0] === "payments" && n ? ' <span class="count">' + n + "</span>" : "") + "</button>"; }).join("") + "</div>";
    $$("[data-part-id]").forEach(function (b) { b.addEventListener("click", function () { PART = b.dataset.partId; renderParts(); renderBody(); }); });
    var sel = $("[data-parts] .is-selected"); if (sel) { var strip = $("[data-parts]"); strip.scrollLeft = Math.max(0, sel.offsetLeft - 24); }
  }
  function renderBody() {
    var box = $("[data-body]");
    box.innerHTML = '<div class="fade-in sc-stack">' + ({ account: partAccount, data: partData, payments: partPayments, credit: partCredit, purchases: partPurchases }[PART])() + "</div>";
    FB.decorate(box);
    wire(box);
  }

  /* La cuenta corriente, como se configura: va en la hoja «Cuenta corriente», que abre el «…» de la ficha (13 · pantalla 2,
     Celular). Cada dato se guarda al cambiarlo, con «Deshacer» (R1.8) */
  function setupHtml() {
    var manage = can("manageCustomers") && !c.inactive;
    var left = c.limit ? c.limit - c.debt : null;
    return '<div class="sc-box" data-net>' +
      '<div class="cf-switch"><span class="grow"><b>Habilitada</b> <button class="help-q" data-help="' + (c.account ? "Se le puede vender en cuenta corriente." : c.debt ? "Sin la cuenta no se le vende en cuenta corriente; lo que debe se sigue cobrando." : "Un cliente nuevo nace sin cuenta corriente.") + '" data-help-title="La cuenta corriente">?</button></span>' +
      (manage ? '<button class="switch' + (c.account ? " is-on" : "") + '" role="switch" aria-checked="' + !!c.account + '" data-a="toggle-account" aria-label="Cuenta corriente habilitada"></button>' : '<span class="pill ' + (c.account ? "success" : "outline") + '">' + (c.account ? "Sí" : "No") + "</span>") + "</div>" +
      (c.account ? '<div class="field"><label for="cu-limit">Límite de deuda <span class="optional">vacío: sin límite</span></label>' + (manage ? '<div class="input-group"><span class="affix">$</span><input id="cu-limit" class="input num" data-save="limit" inputmode="numeric" value="' + (c.limit ? FB.thousands(c.limit) : "") + '" placeholder="Sin límite"></div>' : '<div class="t-row">' + (c.limit ? FB.money(c.limit) : "Sin límite") + "</div>") + '<div class="help">' + (c.limit ? (left >= 0 ? "Le quedan <b>" + FB.money(left) + "</b> para comprar en cuenta corriente." : "Se pasó por <b>" + FB.money(-left) + "</b>: la próxima venta en cuenta corriente la hace quien tiene «Vender sobre el límite».") : "Puede deber cualquier importe.") + '</div><div class="error-text" hidden></div></div>' : "") +
      '<div class="field"><label for="cu-disc">Descuento <span class="optional">sobre los precios calculados</span></label>' + (manage ? '<div class="input-group" style="max-width:150px"><input id="cu-disc" class="input num" data-save="discount" inputmode="decimal" value="' + (c.discount || "") + '" placeholder="0"><span class="affix end">%</span></div>' : '<div class="t-row">' + (c.discount ? c.discount + " %" : "Sin descuento") + "</div>") + '<div class="error-text" hidden></div></div>' +
      "</div>" +
      (manage && c.account ? '<button class="btn block" data-a="add-prior" data-net>' + FB.icon("notebook-pen", "icon-s") + "Cargar deuda anterior</button>" : "");
  }
  var setupSheet = null;
  function openSetup() {
    setupSheet = FB.sheet({ icon: "settings", title: "Cuenta corriente", subtitle: "Se guarda al cambiar cada dato", size: "tall", body: '<div data-setup>' + setupHtml() + "</div>", onClose: function () { setupSheet = null; } });
    FB.decorate(setupSheet.el); wire($("[data-setup]", setupSheet.el));
  }
  function refreshSetup() { if (!setupSheet) return; var bx = $("[data-setup]", setupSheet.el); bx.innerHTML = setupHtml(); FB.decorate(bx); wire(bx); }
  function partAccount() {
    var manage = can("manageCustomers") && !c.inactive;
    var left = c.limit ? c.limit - c.debt : null;
    var agingMax = Math.max.apply(null, c.aging.concat([1]));
    // Cómo está la cuenta, para leer; se cambia en el «…» → «Cuenta corriente»
    var view = '<div class="card sc-box"><div class="sec">La cuenta corriente</div>' +
      window.SC.kv([["Habilitada", c.account ? "Sí" : "No"]].concat(c.account ? [["Límite", c.limit ? FB.money(c.limit) : "Sin límite"]] : []).concat([["Descuento", c.discount ? String(c.discount).replace(".", ",") + " %" : "Sin descuento"]])) +
      (c.account && c.limit ? '<div class="help">' + (left >= 0 ? "Le quedan <b>" + FB.money(left) + "</b> para comprar en cuenta corriente." : "Se pasó por <b>" + FB.money(-left) + "</b>: la próxima venta en cuenta corriente la hace quien tiene «Vender sobre el límite».") + "</div>" : "") +
      (manage ? '<p class="t-detail" style="margin:0">Se cambia en el «…» de la ficha.</p>' : "") + "</div>";
    var aging = c.debt ? '<div class="card sc-box"><div class="sec">Cuánto tiene la deuda</div><div class="cf-aging">' + [["Hasta 30 días", 0, "success"], ["31 a 60", 1, "urgent"], ["Más de 60", 2, "error"]].map(function (a) { return '<div><span class="t-detail">' + a[0] + '</span><b class="num">' + FB.money(c.aging[a[1]]) + '</b><span class="meter ' + a[2] + '"><b style="transform:scaleX(' + (c.aging[a[1]] / agingMax).toFixed(3) + ')"></b></span></div>'; }).join("") + "</div></div>" : "";
    var vp = VOIDED_PRIOR[c.id] || [];
    var rows = c.unpaid.map(function (u) {
      return '<div class="mini-line"><span class="nm">' + (u.prior ? "Deuda anterior" : u.label) + '</span><span class="am num">' + FB.money(u.left) + "</span>" +
        '<span class="sub"><span>' + u.date + " · " + (u.prior ? "la del cuaderno, no es una venta" : "factura " + (u.inv || "B").split(" ")[0]) + "</span>" + (u.left < u.amount ? "<span>de " + FB.money(u.amount) + "</span>" : "") + (u.days > C.lateDays ? '<span class="pill error">' + u.days + " días</span>" : "<span>" + u.days + " días</span>") +
        (u.prior && manage ? '<button class="btn sm btn-plain" data-a="void-prior" data-id="' + u.id + '" data-net style="margin-left:auto">Anular</button>' : "") + "</span></div>";
    }).concat(vp.map(function (v) { return '<div class="mini-line is-gone"><span class="nm">Deuda anterior</span><span class="am num">' + FB.money(v.amount) + '</span><span class="sub"><span class="pill outline">Anulada</span><span>' + v.date + " · por " + v.by.split(" ")[0] + " el " + v.at + ": «" + v.why + "»</span></span></div>"; })).join("");
    var unpaid = '<div class="card sc-box"><div class="sec">Ventas impagas</div>' +
      (c.unpaid.length || vp.length ? '<div class="mini-lines">' + rows + "</div>" + (c.debt ? window.SC.kv([], ["Debe", FB.money(c.debt)]) : "") :
        '<div class="empty" style="padding:20px 8px"><div class="badge">' + FB.icon("circle-check", "icon-xl") + '</div><div class="t-section"><span style="display:inline-flex;gap:8px;align-items:center">No debe nada <button class="help-q" data-help="' + (c.account ? "Cuando compre en cuenta corriente, la venta aparece acá hasta que la pague." : "No tiene la cuenta corriente habilitada.") + '" aria-label="Por qué está vacía">?</button></span></div></div>') +
      "</div>";
    return unpaid + aging + view;
  }

  function partData() {
    var manage = can("manageCustomers") && !ERASED;
    var f = function (id, label, val, extra) { return '<div class="field"><label for="cd-' + id + '">' + label + "</label>" + (manage ? '<input id="cd-' + id + '" class="input" data-save="' + id + '" value="' + FB.esc(val || "") + '"' + (extra || "") + ' autocomplete="off">' : '<div class="t-row">' + (val ? FB.esc(val) : '<span style="color:var(--text-3)">—</span>') + "</div>") + '<div class="error-text" hidden></div><div data-dup></div></div>'; };
    return '<div class="card sc-box" data-net><div class="sec">Los datos <button class="help-q" data-help="' + (manage ? "Cada uno se guarda al salir del campo, con «Deshacer»." : "Para cambiarlos hace falta «Administrar clientes».") + '" data-help-title="Los datos">?</button></div>' +
      f("name", "Nombre", c.name) + f("phone", "Teléfono", c.phone, ' inputmode="tel"') + f("doc", "DNI o CUIT", c.doc) +
      '<div class="field"><label for="cd-iva">Condición frente al IVA</label>' + (manage ? '<select id="cd-iva" class="select" data-save="iva">' + ["", "Consumidor final", "Monotributista", "Responsable inscripto", "Exento"].map(function (o) { return "<option" + (o === (c.iva || "") ? " selected" : "") + ' value="' + o + '">' + (o || "Sin elegir") + "</option>"; }).join("") + "</select>" : '<div class="t-row">' + (c.iva || "—") + "</div>") + "</div>" +
      f("business", "Razón social", c.business) + f("address", "Domicilio", c.address) + f("email", "Correo", c.email, ' inputmode="email" autocapitalize="off"') +
      '<div class="field"><label for="cd-note">Nota</label>' + (manage ? '<textarea id="cd-note" class="textarea" rows="2" data-save="note">' + FB.esc(c.note || "") + "</textarea>" : '<div class="t-row">' + (c.note || "—") + "</div>") + "</div></div>";
  }

  function partPayments() {
    var list = PAYMENTS[c.id] || [];
    if (!list.length) return window.SC.empty("receipt", '<span style="display:inline-flex;gap:8px;align-items:center">Todavía no hay pagos <button class="help-q" data-help="Los pagos de su cuenta aparecen acá, con a qué ventas se aplicaron." aria-label="Por qué está vacía">?</button></span>');
    return '<div class="card sc-box"><div class="mini-lines">' + list.map(function (p) {
      var v = p.voided, un = p.unsent;   // 13 · R11.2: cobrado sin conexión, «Sin mandar» hasta que llega; el recibo sale después
      return '<div class="mini-line' + (v ? " is-gone" : "") + '"><span class="nm">Pago ' + (/^hoy/.test(p.date) ? "de " : "del ") + p.date + '</span><span class="am num">' + FB.money(p.amount) + "</span>" +
        '<span class="sub"><span class="mps">' + p.methods.map(function (m) { return C.mp(m[0], C.METHOD[m[0]][0] + (p.methods.length > 1 ? " " + FB.money(m[1]) : "")); }).join("") + "</span><span>cobró " + p.who.split(" ")[0] + "</span></span>" +
        '<span class="sub cf-to">' + p.to.map(function (t) { return "<span>" + t[0].replace("Venta ", "Venta ") + " · " + FB.money(t[1]) + "</span>"; }).join("") + (p.credit ? C.mp("balance", FB.money(p.credit) + " quedó a favor") : "") + "</span>" +
        (v ? '<span class="sub"><span class="pill outline">Anulado</span><span>por ' + v.by.split(" ")[0] + " el " + v.at + ": «" + v.why + "»" + (v.outside ? " · " + v.outside + (v.done ? ", hecho" : ", falta hacerlo") : "") + "</span></span>" :
          un ? '<span class="sub">' + FB.unsentPill(true) + "</span>" : '<span class="sub cf-pacts"><button class="btn sm" data-a="receipt" data-id="' + p.id + '">' + FB.icon("send", "icon-s") + "Recibo</button>" + (can("collectAccounts") ? '<button class="btn sm btn-plain" data-a="void-pay" data-id="' + p.id + '" data-net>Anular</button>' : "") + "</span>") + "</div>";
    }).join("") + "</div></div>";
  }

  function partCredit() {
    var mv = CREDIT[c.id] || [];
    return '<div class="card sc-box"><div class="cf-big ' + (c.credit ? "success" : "") + '"><span class="t-label">Tiene a favor</span><b class="num">' + FB.money(c.credit) + "</b></div>" +
      '<p class="quiet" style="margin:0;display:flex;gap:6px;align-items:center">No vence <button class="help-q" data-help="Se usa como medio de pago en una venta' + (c.debt ? "" : "; si llegara a deber, baja primero la deuda") + '." data-help-title="El saldo a favor">?</button></p>' +
      "</div>" +
      '<div class="card sc-box"><div class="sec">Cada suma y cada resta</div>' + (mv.length ? window.SC.history(mv.map(function (m) { return [m[2] > 0 ? "plus" : "minus", '<b class="num">' + (m[2] > 0 ? "+ " : "− ") + FB.money(Math.abs(m[2])) + "</b> · " + m[1], m[0], m[2] > 0 ? "success" : ""]; })) : '<p class="t-detail" style="margin:0">Todavía no tuvo saldo a favor.</p>') + "</div>";
  }

  function partPurchases() {
    var P = PURCHASES;
    return '<div class="card sc-box" data-net><div class="sec">Ventas<span class="spacer"></span><span class="t-detail">las últimas</span></div><div class="list cf-list">' + P.sales.map(function (s) {
      return '<button class="item" data-a="see"><div class="main"><div class="t-row" style="font-size:15px">' + s[1].replace("Venta ", "") + '</div><div class="t-detail">' + s[0] + " · " + C.mp(s[4]) + '</div></div><div class="end"><b class="num">' + FB.money(s[3]) + "</b></div></button>"; }).join("") + "</div></div>" +
      '<div class="card sc-box" data-net><div class="sec">Lo que más compra</div><div class="mini-lines">' + P.top.map(function (s) { return '<div class="mini-line"><span class="nm" style="font-size:15px">' + s[0] + '</span><span class="am">' + s[1] + ' veces</span><span class="sub">La última, el ' + s[2] + "</span></div>"; }).join("") + "</div></div>" +
      '<div class="card sc-box" data-net><div class="sec">Presupuestos y pedidos</div><div class="list cf-list">' +
      P.quotes.map(function (q) { return '<button class="item" data-go="quotes"><div class="main"><div class="t-row" style="font-size:15px">' + q[1] + '</div><div class="t-detail">' + q[0] + " · " + FB.money(q[2]) + '</div></div><div class="end"><span class="pill ' + (q[3] === "Vigente" ? "success" : "outline") + '">' + q[3] + "</span></div></button>"; }).join("") +
      P.orders.map(function (o) { return '<button class="item" data-go="customer-orders"><div class="main"><div class="t-row" style="font-size:15px">' + o[1] + '</div><div class="t-detail">' + o[0] + " · " + o[2] + '</div></div><div class="end"><span class="pill success">' + o[3] + "</span></div></button>"; }).join("") + "</div></div>";
  }

  /* ---------- Lo que se hace ---------- */
  function wire(box) {
    $$("[data-a]", box).forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); act(b.dataset.a, b); }); });
    $$("[data-save]", box).forEach(function (inp) { inp.dataset.was = inp.value; inp.addEventListener("change", function () { save(inp); }); });
  }
  function err(inp, t) { window.SC.err(inp, t); }
  function save(inp) {
    if (off()) { inp.value = inp.dataset.was; FB.toast("Cambiar los datos necesita conexión", { icon: "wifi-off" }); return; }
    var k = inp.dataset.save, v = inp.value.trim(), was = inp.dataset.was, label = { limit: "el límite", discount: "el descuento", name: "el nombre", phone: "el teléfono", doc: "el DNI o CUIT", iva: "la condición frente al IVA", business: "la razón social", address: "el domicilio", email: "el correo", note: "la nota" }[k];
    var dupBox = inp.closest(".field") && inp.closest(".field").querySelector("[data-dup]"); if (dupBox) dupBox.innerHTML = "";
    if (k === "name" && !v) { err(inp, "El nombre no puede quedar vacío: es lo único obligatorio. Quedó el de antes."); inp.value = was; return; }
    if (k === "limit") { var n = parseInt(v.replace(/\D/g, ""), 10); if (v && (!n || /[^\d.\s]/.test(v))) { err(inp, "El límite es un importe mayor que cero, o vacío para «sin límite»."); return; } c.limit = v ? n : null; }
    if (k === "discount") { var d = parseFloat(v.replace(",", ".")); if (v && (isNaN(d) || d <= 0 || d >= 100)) { err(inp, "El descuento va de 0,5 a 99 %, o vacío para no tener."); return; } c.discount = v ? d : 0; }
    if (k === "doc") { var dg = v.replace(/\D/g, ""); if (v && dg.length === 11 && dg === "30111111118") { err(inp, "Ese CUIT ya es de Obras del Oeste SRL: no se puede repetir."); return; } if (v && /[a-z]/i.test(v.replace(/^(DNI|CUIT)\s*/i, ""))) { err(inp, "Solo números: un DNI son 7 u 8 y un CUIT, 11."); return; } }
    if (k === "email" && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { err(inp, "Ese correo no está completo: falta algo como nombre@dominio.com."); return; }
    if (k === "phone" && v.replace(/\D/g, "") === "1155550177" && dupBox) { dupBox.innerHTML = '<div class="notice urgent inline" style="margin-top:6px">' + FB.icon("users", "icon") + '<span class="grow">Ese teléfono ya lo tiene Graciela Benítez. Se guardó igual: pueden compartirlo.</span></div>'; FB.decorate(dupBox); }
    err(inp, "");
    if (k !== "limit" && k !== "discount") c[k] = v;
    inp.dataset.was = inp.value;
    FB.toast("Se guardó " + label, { ok: true, undo: function () { inp.value = was; inp.dataset.was = was; if (k === "limit") c.limit = was ? parseInt(was.replace(/\D/g, ""), 10) : null; else if (k === "discount") c.discount = was ? parseFloat(was) : 0; else c[k] = was; renderAll(); } });
    if (k === "limit" || k === "discount" || k === "name" || k === "phone") { renderTop(); if (k !== "phone" && k !== "name") renderBody(); }
  }
  function renderAll() { renderTop(); renderParts(); renderBody(); refreshSetup(); }

  function act(a, b) {
    if (a === "collect") return C.collect(c, function (pay) { if (pay) { PAYMENTS[c.id] = PAYMENTS[c.id] || []; PAYMENTS[c.id].unshift({ id: "pnew" + PAYMENTS[c.id].length, date: "hoy " + FB.time("12:41"), amount: pay.amount, methods: [["cash", pay.amount]], who: FB.person().name, to: pay.to, credit: pay.credit, unsent: pay.unsent }); } renderAll(); });
    if (a === "nophone") { if (!seesDocs()) { FB.toast("Falta su teléfono: lo carga quien tiene «Administrar clientes»", { icon: "phone" }); return; } PART = "data"; renderAll(); setTimeout(function () { var p = document.getElementById("cd-phone"); if (p) { p.scrollIntoView({ block: "center" }); p.focus(); } }, 80); return; }
    if (a === "receipt") { var p = find(b.dataset.id); if (off()) { FB.toast("El recibo se manda cuando el pago llegó al servidor: al volver la conexión", { icon: "wifi-off" }); return; } return C.sendReceipt(c, p.amount, p.date); }
    if (off()) { FB.toast("Eso necesita conexión. Sin conexión se puede cobrar.", { icon: "wifi-off" }); return; }
    if (a === "statement") return statement();
    if (a === "remind") return remind();
    if (a === "toggle-account") return toggleAccount();
    if (a === "add-prior") return addPrior();
    if (a === "void-prior") return voidPrior(b.dataset.id);
    if (a === "void-pay") return voidPay(find(b.dataset.id));
    if (a === "refund") return refund();
    if (a === "see") return FB.toast("Abre la venta en Ventas del día, en el día que se hizo", { icon: "external-link" });
  }
  function find(id) { return (PAYMENTS[c.id] || []).filter(function (p) { return p.id === id; })[0]; }

  function toggleAccount() {
    if (c.account && c.debt) {
      var d = sheet({ icon: "triangle-alert", tone: "urgent", title: "¿Quitarle la cuenta corriente?", subtitle: c.name, body: '<p class="t-body" style="margin:0">Debe <b>' + FB.money(c.debt) + "</b>. Se puede quitar igual: desde ahora no se le vende en cuenta corriente, y lo que debe se sigue viendo, cuenta para el atraso y se cobra como siempre. Si se la volvés a habilitar, sigue con esa deuda.</p>",
        foot: '<button class="btn btn-danger lg wrap" data-ok>Quitar la cuenta; sigue debiendo ' + FB.money(c.debt) + '</button><button class="btn btn-plain" data-close>Dejarla</button>' });
      $("[data-ok]", d.el).addEventListener("click", function () { d.close("ok"); flip(); });
    } else flip();
    function flip() { c.account = !c.account; renderAll(); FB.toast(c.account ? "Le habilitaste la cuenta corriente" + (c.limit ? "" : ", sin límite") : "Le quitaste la cuenta corriente", { ok: true, undo: function () { c.account = !c.account; renderAll(); } }); }
  }
  function recalc() { C.recalc(c); }
  function addPrior() {
    var d = sheet({ icon: "notebook-pen", title: "Cargar la deuda anterior", subtitle: "La que estaba en el cuaderno", body: stack('<div class="field"><label for="pr-date">Fecha</label><input id="pr-date" class="input" placeholder="día/mes/año, por ejemplo 15/03/2026" inputmode="numeric"><div class="error-text" hidden></div></div><div class="field"><label for="pr-amount">Importe</label><div class="input-group"><span class="affix">$</span><input id="pr-amount" class="input num" inputmode="numeric"></div><div class="error-text" hidden></div></div>' +
      '<p class="t-detail" style="margin:0">No es una venta: no lleva factura, no mueve stock ni entra en la caja. Cuenta como la venta impaga más vieja, para el límite y el atraso, con su fecha.' + (c.credit ? " Su saldo a favor de " + FB.money(c.credit) + " se le aplica en el momento." : "") + "</p>"),
      foot: '<button class="btn btn-primary lg" data-ok>Cargar</button><button class="btn btn-plain" data-close>Cancelar</button>' });
    $("[data-ok]", d.el).addEventListener("click", function () {
      var dt = $("#pr-date", d.el), am = $("#pr-amount", d.el), bad = false, m = dt.value.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
      if (!m) { err(dt, "Va con día, mes y año, por ejemplo 15/03/2026."); bad = true; } else if (new Date(+m[3] < 100 ? 2000 + +m[3] : +m[3], m[2] - 1, m[1]) > C.today) { err(dt, "La fecha no puede ser posterior a hoy."); bad = true; } else err(dt, "");
      var v = parseInt(am.value.replace(/\D/g, ""), 10) || 0; if (!v) { err(am, "El importe tiene que ser mayor que cero."); bad = true; } else err(am, "");
      if (bad) return;
      var days = Math.round((C.today - new Date(+m[3] < 100 ? 2000 + +m[3] : +m[3], m[2] - 1, m[1])) / 864e5);
      c.unpaid.unshift({ id: "pnew", prior: true, date: C.dateAgo(days), days: days, amount: v, left: v, label: "Deuda anterior" }); recalc(); d.close("ok"); renderAll();
      FB.toast("Cargaste una deuda anterior de " + FB.money(v), { ok: true, undo: function () { c.unpaid = c.unpaid.filter(function (u) { return u.id !== "pnew"; }); recalc(); renderAll(); } });
    });
  }
  function voidPrior(id) {
    var u = c.unpaid.filter(function (x) { return x.id === id; })[0], paid = u.amount - u.left + (c.id === "ae" ? 20000 : 0);
    var others = c.unpaid.filter(function (x) { return x !== u; }), toOthers = Math.min(paid, others.reduce(function (a, x) { return a + x.left; }, 0)), toCredit = paid - toOthers;
    var d = sheet({ icon: "ban", tone: "error", title: "Anular la deuda anterior", subtitle: u.date + " · " + FB.money(u.amount), body: stack(
      (paid ? '<div class="notice inline">' + FB.icon("info", "icon") + '<span class="grow">Ya tenía <b>' + FB.money(paid) + "</b> pagados. Los pagos no se tocan: " + (toOthers ? "<b>" + FB.money(toOthers) + "</b> pasan a las otras ventas impagas, lo más viejo primero" : "") + (toCredit ? (toOthers ? " y " : "") + "<b>" + FB.money(toCredit) + "</b> quedan a favor" : "") + ".</span></div>" : "") +
      '<p class="t-detail" style="margin:0">Deja de contar en la deuda y queda a la vista como anulada. No se le cambia la fecha ni el importe: si estaba mal, se anula y se carga otra.</p>' +
      '<div class="field"><label for="vp-why">Motivo</label><input id="vp-why" class="input" placeholder="Por qué se anula"><div class="error-text" hidden></div></div>'),
      foot: '<button class="btn btn-danger lg" data-ok>Anular ' + FB.money(u.left) + ' de deuda anterior</button><button class="btn btn-plain" data-close>Volver</button>' });
    $("[data-ok]", d.el).addEventListener("click", function () {
      var w = $("#vp-why", d.el); if (!w.value.trim()) { err(w, "El motivo es obligatorio: queda a la vista con la deuda anulada."); w.focus(); return; }
      (VOIDED_PRIOR[c.id] = VOIDED_PRIOR[c.id] || []).push({ date: u.date, amount: u.amount, by: FB.person().name, at: "08/12", why: w.value.trim() });
      c.unpaid = others; recalc(); d.close("ok"); renderAll(); FB.toast("Anulaste la deuda anterior del " + u.date, { ok: true });
    });
  }
  function voidPay(p) {
    if (p.credit && p.creditUsed) {
      sheet({ icon: "ban", tone: "error", title: "Este pago no se puede anular", subtitle: "Pago del " + p.date + " · " + FB.money(p.amount), body: '<p class="t-body" style="margin:0">El pago dejó <b>' + FB.money(p.credit) + "</b> a favor y ya se usaron <b>" + FB.money(p.creditUsed) + "</b>: hoy quedan " + FB.money(p.credit - p.creditUsed) + ". Anularlo se llevaría un saldo que " + FB.esc(c.name.split(" ")[0]) + " ya no tiene.</p>",
        foot: '<button class="btn btn-dark lg" data-close>Entendido</button>' });
      return;
    }
    var nonCash = p.methods.filter(function (m) { return m[0] !== "cash"; }), cash = p.methods.filter(function (m) { return m[0] === "cash"; }).reduce(function (a, m) { return a + m[1]; }, 0);
    var outside = nonCash.length ? (nonCash[0][0] === "debit" ? "Anular en el posnet" : "Hacer la transferencia") : "";
    var d = sheet({ icon: "ban", tone: "error", title: "Anular el pago del " + p.date, subtitle: FB.money(p.amount) + " · cobró " + p.who.split(" ")[0], body: stack(window.SC.history([
      ["undo-2", "La deuda vuelve como estaba: <b>" + p.to.map(function (t) { return t[0] + " " + FB.money(t[1]); }).join(", ") + "</b>." + (p.credit ? " Los " + FB.money(p.credit) + " que dejó a favor se van con él." : ""), "", "error"]
    ].concat(cash ? [["banknote", "La caja del " + p.date + " ya se cerró: queda un <b>Ajuste de caja</b> de − " + FB.money(cash) + " en la caja abierta."]] : [])
     .concat(nonCash.length ? [["triangle-alert", "Lo cobrado por " + nonCash.map(function (m) { return C.METHOD[m[0]][0].toLowerCase() + " (" + FB.money(m[1]) + ")"; }).join(" y ") + " hay que hacerlo afuera: <b>" + outside + "</b>. Queda con un tilde de «hecho» y se lista en cada cierre hasta tenerlo.", "", "urgent"]] : [])) +
      '<div class="field"><label for="vy-why">Motivo</label><input id="vy-why" class="input" placeholder="Por qué se anula"><div class="error-text" hidden></div></div>'),
      foot: '<button class="btn btn-danger lg" data-ok>Anular el pago de ' + FB.money(p.amount) + '</button><button class="btn btn-plain" data-close>Volver</button>' });
    $("[data-ok]", d.el).addEventListener("click", function () {
      var w = $("#vy-why", d.el); if (!w.value.trim()) { err(w, "El motivo es obligatorio."); w.focus(); return; }
      p.voided = { by: FB.person().name, at: "08/12", why: w.value.trim(), outside: outside, done: false };
      p.to.forEach(function (t, i) { c.unpaid.push({ id: "back" + i, days: 60 + i, date: p.date, label: t[0], amount: t[1], left: t[1], inv: "B" }); });
      if (p.credit) c.credit = Math.max(0, c.credit - p.credit);
      recalc(); d.close("ok"); renderAll(); FB.toast("Anulaste el pago del " + p.date + ": la deuda volvió a " + FB.money(c.debt), { ok: true });
    });
  }
  function refund() {
    var d = sheet({ icon: "banknote", title: "Devolver saldo a favor", subtitle: c.name + " · tiene " + FB.money(c.credit), body: '<div class="field"><label for="rf-amount">Cuánto se le devuelve en efectivo</label><div class="input-group"><span class="affix">$</span><input id="rf-amount" class="input num" inputmode="numeric" value="' + FB.thousands(c.credit) + '"></div><div class="help">Sale de la caja abierta como «Saldo a favor devuelto».</div><div class="error-text" hidden></div></div>',
      foot: '<button class="btn btn-primary lg" data-ok>Devolver ' + FB.money(c.credit) + ' en efectivo</button><button class="btn btn-plain" data-close>Cancelar</button>' });
    var inp = $("#rf-amount", d.el), ok = $("[data-ok]", d.el);
    function val() { return parseInt(inp.value.replace(/\D/g, ""), 10) || 0; }
    inp.addEventListener("input", function () { var v = val(); err(inp, v > c.credit ? "Tiene " + FB.money(c.credit) + ": no se le puede devolver más." : ""); ok.textContent = "Devolver " + FB.money(v) + " en efectivo"; });
    ok.addEventListener("click", function () { var v = val(); if (!v) { err(inp, "El importe tiene que ser mayor que cero."); return; } if (v > c.credit) return; d.close("ok"); var was = c.credit; c.credit -= v; (CREDIT[c.id] = CREDIT[c.id] || []).push(["08/12", "Devuelto en efectivo", -v]); renderAll();
      FB.toast("Le devolviste " + FB.money(v) + " en efectivo", { ok: true, undo: function () { c.credit = was; CREDIT[c.id].pop(); renderAll(); } }); });
  }

  /* ---------- Recordar (R9.4) y el resumen de cuenta (pantalla 5) ---------- */
  function remind() {
    FB.openWhatsApp({ title: "Recordar", subtitle: "Por WhatsApp, con el mensaje armado y el resumen", icon: "bell", phone: c.phone, who: c.name, what: "Recordatorio · debe " + FB.money(c.debt), whatSub: c.late ? "Lo más viejo, de hace " + c.oldest + " días" : "Con el enlace a su resumen de cuenta",
      message: "¡Hola " + c.name.split(" ")[0] + "! Te escribimos de Ferretería El Tornillo. Tu cuenta tiene un saldo de " + FB.money(c.debt) + ". Acá está el resumen: https://f.ferrebress.ar/c/K2wP9aRt . Cuando puedas pasar, avisanos. ¡Gracias!", pdf: "resumen_" + c.id + ".pdf", pdfLabel: "Bajar el resumen" });
  }
  function statement() {
    var from = c.lastZero || "01/09", pays = (PAYMENTS[c.id] || []).filter(function (p) { return !p.voided; });
    var body = '<div class="sc-stack"><div class="field"><label>Período</label><div class="segmented block" data-per><button class="is-selected" data-p="zero">Desde ' + from + '</button><button data-p="3m">3 meses</button><button data-p="other">Otro…</button></div><div class="help">De arranque, desde la última vez que la cuenta quedó en cero hasta hoy.</div></div>' +
      '<div class="cf-pdf"><div class="pdf-head"><div><b>Ferretería El Tornillo</b><span>CUIT 30-00000000-0 · Calle 50 N.º 1234, La Plata</span></div><span class="pill outline">No es factura</span></div>' +
      '<div class="pdf-title">Resumen de cuenta · ' + FB.esc(c.name) + "<span>Del " + from + " al 08/12/2026</span></div>" +
      '<div class="pdf-total"><span>Saldo</span><b class="num">' + (c.debt ? "Debe " + FB.money(c.debt) : c.credit ? "A favor " + FB.money(c.credit) : "$ 0") + "</b></div>" +
      '<div class="pdf-sec">Ventas impagas</div>' + (c.unpaid.length ? c.unpaid.map(function (u) { return '<div class="pdf-ln"><span>' + u.date + " · " + (u.prior ? "Deuda anterior" : u.inv || u.label) + "<small>de " + FB.money(u.amount) + "</small></span><b>falta " + FB.money(u.left) + "</b></div>"; }).join("") : '<div class="pdf-ln"><span>No hay</span></div>') +
      '<div class="pdf-sec">Pagos del período</div>' + (pays.length ? pays.map(function (p) { return '<div class="pdf-ln"><span>' + p.date + " · " + p.methods.map(function (m) { return C.METHOD[m[0]][0]; }).join(" y ") + "</span><b>" + FB.money(p.amount) + "</b></div>"; }).join("") : '<div class="pdf-ln"><span>No hubo pagos en el período</span></div>') + "</div></div>";
    var pg = FB.page({ title: "Resumen de cuenta", back: c.name.split(" ")[0], body: body,
      foot: '<div class="pf"><button class="btn" data-pdf>' + FB.icon("file-down", "icon-s") + 'Ver el PDF</button><button class="btn btn-primary lg" data-wa>' + FB.icon("message-circle", "icon-s") + "Mandar por WhatsApp</button></div>" });
    FB.decorate(pg.el);
    $$("[data-p]", pg.el).forEach(function (b) { b.addEventListener("click", function () {
      if (b.dataset.p === "other") { FB.toast("Elegís desde y hasta, como en «Lo que no se vendió»", { icon: "calendar" }); return; }
      $$("[data-p]", pg.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); }); });
    $("[data-pdf]", pg.el).addEventListener("click", function () { FB.busy(this, 500, "Armando", function () { FB.toast("Se abrió el PDF del resumen", { icon: "file-down" }); }); });
    $("[data-wa]", pg.el).addEventListener("click", function () { FB.openWhatsApp({ title: "Mandar el resumen", icon: "file-text", phone: c.phone, who: c.name, what: "Resumen de cuenta · " + c.name, whatSub: "Del " + from + " al 08/12/2026", message: "¡Hola " + c.name.split(" ")[0] + "! Ferretería El Tornillo te manda el resumen de tu cuenta: https://f.ferrebress.ar/c/K2wP9aRt . El enlace vale 30 días.", pdf: "resumen_" + c.id + ".pdf" }); });
  }

  /* ---------- El «…»: unir, dar de baja, reactivar, borrar ---------- */
  function moreMenu() {
    var items = [];
    if (canRemind() && !ERASED) {
      items.push({ icon: "file-text", label: "Resumen de cuenta", sub: "El PDF para mandar o bajar", net: true, onClick: statement });
      if (c.debt) items.push(c.phone ? { icon: "message-circle", label: "Recordar", sub: "Un WhatsApp con lo que debe", net: true, onClick: remind }
        : { icon: "message-circle", label: "Recordar", sub: "Falta su teléfono" + (seesDocs() ? ": cargalo en Datos" : ""), onClick: function () { act("nophone"); } });
    }
    if (c.credit && can("refundCredit") && !ERASED) items.push({ icon: "banknote", label: "Devolver saldo a favor", sub: "Tiene " + FB.money(c.credit), net: true, onClick: refund });
    if (can("manageCustomers") && !ERASED) {
      if (items.length) items.push("sep");
      if (!c.inactive) items.push({ icon: "settings", label: "Cuenta corriente", sub: (c.account ? "Habilitada" + (c.limit ? " · límite " + FB.money(c.limit) : " · sin límite") : "No habilitada") + (c.discount ? " · " + String(c.discount).replace(".", ",") + " % de descuento" : "") + " · deuda anterior", net: true, onClick: openSetup });
      if (c.inactive) items.push({ icon: "user-check", label: "Reactivar", sub: "Vuelve a la lista y a la venta", net: true, onClick: reactivate });
      else { items.push({ icon: "users", label: "Unir con…", sub: "Si quedó guardado dos veces", net: true, onClick: merge }); items.push({ icon: "user-x", label: "Dar de baja", sub: "Conserva todo y se puede reactivar", net: true, onClick: deactivate }); }
      items.push("sep"); items.push({ icon: "trash-2", label: "Borrar sus datos", danger: true, sub: "A pedido del cliente; no se recupera", net: true, onClick: erase });
    }
    if (!items.length) { FB.toast("Lo demás de la ficha lo hace quien tiene «Administrar clientes»", { icon: "lock" }); return; }
    FB.menu({ title: ERASED ? "Cliente borrado" : c.name, subtitle: off() ? "Sin conexión: esto necesita conexión" : "", items: items });
  }
  function deactivate() {
    var owes = c.debt ? "Debe <b>" + FB.money(c.debt) + "</b>" : c.credit ? "Tiene <b>" + FB.money(c.credit) + "</b> a favor" : "";
    var d = sheet({ icon: "user-x", tone: owes ? "urgent" : "", title: "Dar de baja a " + c.name, body: stack((owes ? '<div class="notice urgent inline">' + FB.icon("triangle-alert", "icon") + '<span class="grow">' + owes + ". Se puede dar de baja igual: queda en «Dados de baja con deuda o saldo», desde donde se le sigue " + (c.debt ? "cobrando" : "devolviendo") + ".</span></div>" : "") +
      '<p class="t-body" style="margin:0">Deja de aparecer en la lista y al elegir un cliente en la venta, y no se le vende en cuenta corriente. Conserva todo lo suyo y se puede reactivar.</p>'),
      foot: '<button class="btn btn-danger lg" data-ok>Dar de baja</button><button class="btn btn-plain" data-close>Volver</button>' });
    $("[data-ok]", d.el).addEventListener("click", function () { d.close("ok"); c.inactive = true; renderAll(); FB.toast("Diste de baja a " + c.name, { ok: true, undo: function () { c.inactive = false; renderAll(); } }); });
  }
  function reactivate() { c.inactive = false; renderAll(); FB.toast(c.name + " volvió a la lista y a la venta, con todo lo suyo", { ok: true, undo: function () { c.inactive = true; renderAll(); } }); }
  function erase() {
    if (c.debt || c.credit) {
      sheet({ icon: "trash-2", tone: "error", title: "Todavía no se pueden borrar sus datos", subtitle: c.name, body: '<p class="t-body" style="margin:0">' + (c.debt ? "Debe <b>" + FB.money(c.debt) + "</b>: primero hay que cobrarlo." : "Tiene <b>" + FB.money(c.credit) + "</b> a favor: primero hay que devolverlo.") + " Después se borran el nombre, el teléfono, el DNI o CUIT, la razón social, el domicilio, el correo y la nota.</p>",
        foot: '<button class="btn btn-dark lg" data-close>Entendido</button>' });
      return;
    }
    var d = sheet({ icon: "trash-2", tone: "error", title: "Borrar los datos de " + c.name, body: stack('<div class="notice error inline">' + FB.icon("triangle-alert", "icon") + '<span class="grow"><b>No se recupera.</b> Se borran el nombre, el teléfono, el DNI o CUIT, la razón social, el domicilio, el correo y la nota.</span></div><p class="t-body" style="margin:0">Sus ventas y sus pagos quedan a nombre de «Cliente borrado». Las facturas ya emitidas no cambian.</p>'),
      foot: '<button class="btn btn-danger lg wrap" data-ok>Borrar los datos de ' + FB.esc(c.name) + '</button><button class="btn btn-plain" data-close>Volver</button>' });
    $("[data-ok]", d.el).addEventListener("click", function () { d.close("ok"); ERASED = true; c.phone = ""; PART = "account"; renderAll(); FB.toast("Se borraron los datos personales", { ok: true }); });
  }
  function merge() {
    var other = null, keep = "this";
    var body = FB.h('<div class="sc-stack">' + FB.steps(["El otro", "Cuál queda", "Cómo queda"], 0) + '<div data-step></div></div>');
    var d = FB.sheet({ size: "full", icon: "users", title: "Unir dos clientes", subtitle: "Cuando el mismo cliente quedó guardado dos veces", body: body, footClass: "stack-foot",
      foot: '<button class="btn btn-danger lg wrap" data-ok hidden></button><button class="btn btn-plain" data-back hidden>Elegir otro</button><button class="btn btn-plain" data-close>Cancelar</button>' });
    var stepBox = $("[data-step]", d.el), ok = $("[data-ok]", d.el), back = $("[data-back]", d.el);
    function setStep(n) { $$("[data-st]", d.el).forEach(function (s) { s.classList.toggle("on", +s.dataset.st === n); s.classList.toggle("done", +s.dataset.st < n); }); }
    back.addEventListener("click", step1);
    function step1() {
      setStep(1); ok.hidden = true; back.hidden = true;
      stepBox.innerHTML = '<label class="search" for="mg-q"><i class="icon" data-icon="search"></i><input id="mg-q" placeholder="Nombre, teléfono o CUIT del otro" autocomplete="off" value="' + (c.id === "rq" ? "Quiroga" : "") + '"></label><div class="list sc-results" data-r style="margin-top:10px"></div>';
      FB.decorate(stepBox);
      var q = $("#mg-q", d.el), box = $("[data-r]", d.el);
      var cands = C.all.filter(function (x) { return x.id !== c.id; }).concat(c.id === "rq" ? [{ id: "rq2", name: "Ramon Quiroga", phone: "11 5555-0142", doc: "", email: "ramonq@correo.example", address: "", unpaid: [], debt: 0, credit: 2000, since: "11/2026", nSales: 2, nPays: 0, nOrders: 0, nQuotes: 1 }] : []);
      function draw() { var w = C.norm(q.value.trim()).split(/\s+/).filter(Boolean); var r = cands.filter(function (x) { var hay = C.norm(x.name + " " + x.phone + " " + x.doc); return w.every(function (k) { return hay.indexOf(k) >= 0; }); });
        box.innerHTML = r.map(function (x) { return '<button class="item" data-id="' + x.id + '"><span class="avatar pine">' + C.initials(x.name) + '</span><div class="main"><div class="t-row" style="font-size:15px">' + FB.esc(x.name) + '</div><div class="t-detail">' + (x.phone || "Sin teléfono") + (x.doc ? " · " + x.doc : "") + '</div></div><div class="end"><span class="t-detail">' + (x.debt ? "Debe " + FB.money(x.debt) : x.credit ? "A favor " + FB.money(x.credit) : "Al día") + "</span></div></button>"; }).join("") || '<div class="empty" style="padding:18px"><div class="t-section">No hay otro cliente así</div></div>';
        $$("[data-id]", box).forEach(function (b) { b.addEventListener("click", function () { other = cands.filter(function (x) { return x.id === b.dataset.id; })[0]; step2(); }); }); }
      q.addEventListener("input", draw); draw();
    }
    function card(x, who) {
      return '<label class="choice' + (keep === who ? " is-on" : "") + '"><input type="radio" name="mg-keep" value="' + who + '"' + (keep === who ? " checked" : "") + '><span class="grow"><span class="row-flex" style="justify-content:space-between"><b>' + FB.esc(x.name) + '</b><span class="pill ' + (keep === who ? "pine" : "outline") + '">' + (keep === who ? "Queda" : "Pasa al otro") + "</span></span>" +
        '<span class="cf-facts"><span>Teléfono</span><span>' + (x.phone || "—") + "</span><span>DNI o CUIT</span><span>" + (x.doc || "—") + "</span><span>Correo</span><span>" + (x.email || "—") + "</span><span>Domicilio</span><span>" + (x.address || "—") + "</span><span>Saldo</span><span>" + (x.debt ? "Debe " + FB.money(x.debt) : x.credit ? "A favor " + FB.money(x.credit) : "$ 0") + "</span><span>Desde</span><span>" + x.since + "</span></span></span></label>";
    }
    function step2() {
      back.hidden = false;
      var kept = keep === "this" ? c : other, gone = keep === "this" ? other : c;
      var fills = ["phone", "doc", "email", "address"].filter(function (k) { return !kept[k] && gone[k]; }).map(function (k) { return { phone: "el teléfono", doc: "el DNI o CUIT", email: "el correo", address: "el domicilio" }[k] + " (" + gone[k] + ")"; });
      var net = (kept.debt + gone.debt) - (kept.credit + gone.credit);
      stepBox.innerHTML = '<div class="step-title"><b>2</b>Cuál queda</div><div class="sc-stack" style="gap:8px">' + card(c, "this") + card(other, "other") + "</div>" +
        '<div class="step-title" style="margin-top:16px"><b>3</b>Cómo queda</div><div class="card sc-box">' + window.SC.history([
          ["arrow-right", "De <b>" + FB.esc(gone.name) + "</b> pasan a " + FB.esc(kept.name) + ": " + (gone.nSales != null ? gone.nSales + " ventas, " + gone.nPays + " pagos, " + gone.nOrders + " pedidos y " + gone.nQuotes + " presupuesto" : (gone.unpaid.length + 3) + " ventas, " + (PAYMENTS[gone.id] || []).length + " pagos, 1 pedido y 2 presupuestos") + "."],
          ["pencil", fills.length ? "Se completa " + fills.join(", ") + "." : "No se completa ningún dato: valen los de " + FB.esc(kept.name) + "."],
          ["scale", "Queda un único saldo: <b>" + (net > 0 ? "debe " + FB.money(net) : net < 0 ? FB.money(-net) + " a favor" : "$ 0") + "</b>" + (kept.debt + gone.debt && kept.credit + gone.credit ? " (el saldo a favor baja primero la deuda, lo más viejo)" : "") + ".", "", net > 0 ? "error" : "success"]]) +
        '<div class="notice error inline">' + FB.icon("triangle-alert", "icon") + '<span class="grow"><b>La unión no se deshace.</b> ' + FB.esc(gone.name) + " deja de existir como cliente y no hay forma de separarlos después.</span></div></div>";
      FB.decorate(stepBox);
      setStep(3);
      $$('input[name="mg-keep"]', stepBox).forEach(function (r) { r.addEventListener("change", function () { keep = r.value; step2(); }); });
      ok.hidden = false; ok.textContent = "Unir: queda " + kept.name;
      ok.onclick = function () { FB.busy(ok, 600, "Uniendo", function () { d.close("ok"); c.credit = net < 0 ? -net : 0; recalc(); renderAll(); FB.toast("Se unieron: quedó " + kept.name, { ok: true }); }); };
    }
    step1();
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; C = window.CUSTOMERS; $ = FB.$; $$ = FB.$$;
    c = C.get(Q.get("c") || "rq") || C.get("rq");
    if (Q.get("c") === "ae") c.lastZero = "";
    document.title = c.name + " · Ferrebress · celular · versión 1.5";
    $('[data-act="more"]').addEventListener("click", moreMenu);
    FB.addState({ id: "c", label: "Cliente", value: c.id, options: [["rq", "Ramón Quiroga · atrasado, con pagos"], ["ae", "Ana Etchegaray · deuda anterior y una anulada"], ["oo", "Obras del Oeste · a favor, con CUIT"], ["dp", "Diego Paredes · saldo ya usado"], ["fv", "Florencia Vidal · sin teléfono"], ["gb", "Graciela Benítez · sin cuenta"], ["mf", "Marta Funes · dada de baja, debe"]], onChange: function (v) { FB.reloadWith("c", v); } });
    FB.addState({ id: "open", label: "Abrir", value: Q.get("open") || "", options: [["", "La ficha"], ["collect", "Cobrar"], ["statement", "Resumen de cuenta"], ["remind", "Recordar"], ["merge", "Unir con…"]], onChange: function (v) { FB.reloadWith("open", v); } });
    FB.on(function () { renderAll(); });
    renderAll();
    var o = Q.get("open");
    if (o === "statement") setTimeout(statement, 300);
    if (o === "merge") setTimeout(merge, 300);
    if (o === "collect") setTimeout(function () { C.collect(c, function (pay) { if (pay) { PAYMENTS[c.id] = PAYMENTS[c.id] || []; PAYMENTS[c.id].unshift({ id: "pnew" + PAYMENTS[c.id].length, date: "hoy " + FB.time("12:41"), amount: pay.amount, methods: [["cash", pay.amount]], who: FB.person().name, to: pay.to, credit: pay.credit, unsent: pay.unsent }); } renderAll(); }); }, 300);
    if (o === "remind") setTimeout(remind, 300);
  });
})();
