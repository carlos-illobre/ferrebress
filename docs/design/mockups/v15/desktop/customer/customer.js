/* La ficha del cliente (13 · pantalla 2), con lo que vive adentro: Cobrar una cuenta (pantalla 4, con
   FB.openCharge), el resumen de cuenta (pantalla 5, hoja lateral), «Recordar» (R9.4) y Unir dos clientes
   (pantalla 7, diálogo). Arriba, siempre: nombre, teléfono y saldo. Abajo, las partes con Alt D, U, F, P y M (13 · pantalla 2, teclado). */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search);
  var FB, C, c;
  var PART = Q.get("part") || "account";
  var BORRADO = false;

  /* Lo que no está en ../customers/customers-data.js: pagos, saldo a favor, compras */
  var PAYMENTS = {
    rq: [
      { id: "pg3", date: "20/11", amount: 25000, methods: [["cash", 25000]], who: "Lucía Ferreyra", to: [["Venta 0003-00011750", 25000]], closed: true },
      { id: "pg2", date: "02/11", amount: 18000, methods: [["transfer", 18000]], who: "Tomás Rivas", to: [["Venta 0003-00011610", 18000]], closed: true, voided: { by: "Lucía Ferreyra", at: "03/11", why: "Se cargó dos veces la misma transferencia", outside: "Hacer la transferencia", done: true } },
      { id: "pg1", date: "12/09", amount: 42000, methods: [["cash", 30000], ["card", 12000]], who: "Lucía Ferreyra", to: [["Venta 0003-00010980", 30000], ["Venta 0003-00011020", 12000]], closed: true }
    ],
    oo: [
      { id: "po2", date: "30/11", amount: 67000, methods: [["transfer", 67000]], who: "Lucía Ferreyra", to: [["Venta 0003-00000880 (A)", 60000]], credit: 7000, creditUsed: 0, closed: true },
      { id: "po1", date: "28/10", amount: 120000, methods: [["transfer", 120000]], who: "Lucía Ferreyra", to: [["Venta 0003-00000811 (A)", 120000]], closed: true }
    ],
    ae: [{ id: "pa1", date: "15/10", amount: 20000, methods: [["cash", 20000]], who: "Tomás Rivas", to: [["Deuda anterior", 20000]], closed: true }],
    dp: [{ id: "pd1", date: "18/11", amount: 15000, methods: [["cash", 15000]], who: "Tomás Rivas", to: [["Venta 0003-00012010", 9000]], credit: 6000, creditUsed: 2500, closed: true }]
  };
  var CREDIT = {
    oo: [["30/11", "Pago de $ 67.000: sobraron", 7000]],
    dp: [["18/11", "Pago de $ 15.000: sobraron", 6000], ["25/11", "Usado en la venta 0003-00012150", -2500]],
    rq: [["12/09", "Devolución de la venta 0003-00010700", 4000], ["12/09", "Aplicado solo a la venta 0003-00010980", -4000]]
  };
  var VOIDED_PRIOR = { ae: [{ date: "08/09", amount: 180000, by: "Lucía Ferreyra", at: "10/09", why: "Se cargó con el importe de otra libreta" }] };
  var PURCHASES = {
    sales: [["06/12", "Venta 0003-00012390", "B", 15000, "Cuenta corriente"], ["14/11", "Venta 0003-00012088", "B", 30000, "Cuenta corriente"], ["20/11", "Venta 0003-00012101", "B", 8400, "Efectivo"], ["22/10", "Venta 0003-00011902", "B", 40000, "Cuenta corriente"], ["01/10", "Venta 0003-00011511", "B", 12600, "Débito"]],
    quotes: [["03/12", "Presupuesto 0146", 128000, "Vigente"], ["10/11", "Presupuesto 0131", 54000, "Convertido"]],
    orders: [["02/12", "Pedido 0091", "Látex exterior blanco 20 L × 2", "Llegó"]],
    top: [["Teflón 3/4\" × 10 m", 14, "06/12"], ["Codo PPF 1/2\" 90°", 36, "14/11"], ["Llave de paso esférica 1/2\"", 5, "22/10"], ["Sellador de roscas 50 ml", 4, "01/10"]]
  };
  var M = { cash: ["Efectivo", "pay-cash"], card: ["Débito", "pay-card"], transfer: ["Transferencia", "pay-transfer"] };

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<span data-hdr style="display:contents"></span>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="page cu-page"><section class="card raised cu-top" data-top></section><div class="toolbar"><div class="segmented" data-parts></div><span class="spacer"></span><span class="asof" data-asof></span></div><div class="cu-body" data-body></div></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  var can = function (p) { return FB.can(p); };
  function seesDocs() { return can("viewCustomers") || can("manageCustomers"); }
  function canRemind() { return can("collectAccounts") || can("manageCustomers"); }
  function off() { return FB.offline(); }
  function gray(html, why) { return off() ? '<div class="is-offline-dim" title="' + (why || "Necesita conexión") + '">' + html + "</div>" : html; }
  function bal() { return c.debt ? { t: "Debe", v: c.debt, cls: "error" } : c.credit ? { t: "Tiene a favor", v: c.credit, cls: "success" } : { t: "Al día", v: 0, cls: "" }; }

  /* ---------- Arriba, siempre ---------- */
  function renderTop() {
    var b = bal();
    FB.$("[data-top]").innerHTML = '<div class="cu-id"><span class="cu-avatar">' + (BORRADO ? "?" : c.name.split(" ").filter(function (w) { return /^[A-ZÁÉÍÓÚÑ]/.test(w); }).map(function (w) { return w[0]; }).slice(0, 2).join("")) + "</span><div>" + (BORRADO ? "<h2 class=\"t-section\" style=\"margin:0\">Cliente borrado</h2>" : "") +
      '<div class="cu-sub">' + (BORRADO ? "Sus datos personales se borraron a pedido" : (c.phone ? FB.icon("phone", "icon-s") + c.phone : '<span style="color:var(--text-3)">Sin teléfono</span>') + (c.account ? ' · <span class="mp pay-account">Cuenta corriente</span>' : "") + ' · <span class="quieter">desde ' + c.since + "</span>") + "</div>" +
      '<div class="marks" style="display:flex;gap:6px;margin-top:6px">' + (c.late ? '<span class="pill error">' + FB.icon("clock", "icon-s") + "Atrasado " + c.late + " días</span>" : "") + (c.inactive ? '<span class="pill outline">' + FB.icon("user-x", "icon-s") + "Dado de baja</span>" : "") + (c.discount ? '<span class="pill pine">' + FB.icon("percent", "icon-s") + c.discount + " % de descuento</span>" : "") + "</div></div></div>" +
      '<button class="cu-balance ' + b.cls + '" data-explain><span class="t-label">' + b.t + (off() ? " · a las 12:40" : "") + '</span><span class="v">' + (b.v ? FB.money(b.v) : "$ 0") + '</span><span class="t-detail">' + (c.debt ? (c.late ? FB.money(c.lateAmount) + " atrasado" : "lo más viejo, de hace " + c.oldest + " días") : c.credit ? "se usa al pagar" : "") + "</span></button>";
    FB.$("[data-explain]").addEventListener("click", function () { explainBalance(this); });
    // las acciones del encabezado
    var h = [];
    if (can("collectAccounts") && c.debt) h.push('<button class="btn btn-primary cu-collect" data-a="collect" data-key="C">' + FB.icon("banknote", "icon-s") + "Cobrar</button>");
    if (false) h.push('<button class="btn sm" data-a="statement" data-key="R">' + FB.icon("file-text", "icon-s") + "Resumen</button>");
    // 1.5: «Resumen» y «Recordar» van en «…» de la ficha (13 · pantalla 2, teclado): arriba solo «Cobrar»
    if (false) h.push(c.phone ? '<button class="btn sm" data-a="remind" data-key="W">' + FB.icon("message-circle", "icon-s") + "Recordar</button>" : '<button class="btn sm" aria-disabled="true" data-a="nophone" title="Cargá el teléfono en Datos">' + FB.icon("message-circle", "icon-s") + "Falta el teléfono</button>");
    // Lo demás va al «…» de la ficha (13 · pantalla 2, 00 · R2.14): el kit lo pone en la cabecera
    var hdr = document.querySelector("[data-hdr]") || document.querySelector(".header .actions");
    if (hdr) { hdr.innerHTML = h.join(""); FB.decorate(hdr); if (off()) FB.$$('[data-a="statement"],[data-a="remind"],[data-a="more"]', hdr).forEach(function (x) { x.setAttribute("aria-disabled", "true"); x.classList.add("is-offline-dim"); x.title = "Necesita conexión"; }); }
  }
  function explainBalance(anchor) {
    var lines = c.unpaid.map(function (u) { return [u.date + " · " + u.label, FB.money(u.left)]; });
    if (c.credit) lines.push(["Saldo a favor (lo de abajo)", "− " + FB.money(c.credit)]);
    if (!lines.length) lines = [["Sin ventas impagas", "$ 0"]];
    FB.explain(anchor, { title: "Así se forma el saldo", lines: lines, total: [bal().t, FB.money(bal().v)], note: "Cada venta en cuenta corriente suma; cada pago resta. El detalle, en «Cuenta» y «Pagos».", alignRight: true });
  }

  /* ---------- Las partes ---------- */
  function parts() {
    var p = [["account", "Cuenta", "U"], ["data", "Datos", "D", seesDocs()], ["payments", "Pagos", "P"], ["credit", "Saldo a favor", "F", !!(c.credit || CREDIT[c.id])], ["purchases", "Compras", "M", seesDocs()]];
    return p.filter(function (x) { return x[3] === undefined || x[3]; });
  }
  function renderParts() {
    var ps = parts(); if (!ps.some(function (x) { return x[0] === PART; })) PART = "account";
    FB.$("[data-parts]").innerHTML = ps.map(function (x) { return '<button data-part-id="' + x[0] + '" data-key="' + x[2] + '"' + (x[0] === PART ? ' class="is-selected"' : "") + ">" + x[1] + (x[0] === "payments" && (PAYMENTS[c.id] || []).length ? ' <span class="count">' + PAYMENTS[c.id].length + "</span>" : "") + "</button>"; }).join("");
    FB.$$("[data-part-id]").forEach(function (b) { b.addEventListener("click", function () { PART = b.dataset.partId; renderParts(); renderBody(); }); });
    FB.decorate(FB.$("[data-parts]"));
    FB.$("[data-asof]").textContent = off() ? "Sin conexión: lo último que se supo, de las 12:40. Se puede cobrar; lo demás, al volver." : "";
  }
  function renderBody() {
    var box = FB.$("[data-body]");
    box.innerHTML = '<div class="cu-part fade-in">' + ({ account: partAccount, data: partData, payments: partPayments, credit: partCredit, purchases: partPurchases }[PART])() + "</div>";
    FB.decorate(box);
    wire(box);
  }

  function partAccount() {
    var manage = can("manageCustomers") && !c.inactive;
    var left = c.limit ? c.limit - c.debt : null;
    var agingMax = Math.max.apply(null, c.aging.concat([1]));
    var setup = '<div class="card cu-box"><div class="sec-title">La cuenta corriente</div>' +
      '<div class="cu-row"><span class="grow"><b>Habilitada</b></span><button class="help-q" data-help="' + (c.account ? "Se le puede vender en cuenta corriente." : c.debt ? "Sin la cuenta no se le vende en cuenta corriente; lo que debe se sigue cobrando." : "Un cliente nuevo nace sin cuenta corriente.") + '" data-help-title="La cuenta corriente">?</button></span>' +
      (manage ? '<button class="switch' + (c.account ? " is-on" : "") + '" role="switch" aria-checked="' + !!c.account + '" data-a="toggle-account" aria-label="Cuenta corriente habilitada"></button>' : '<span class="pill ' + (c.account ? "success" : "outline") + '">' + (c.account ? "Sí" : "No") + "</span>") + "</div>" +
      (c.account ? '<div class="field"><label for="cu-limit">Límite de deuda <span class="optional">(vacío: sin límite)</span></label>' + (manage ? '<div class="input-group"><span class="affix">$</span><input id="cu-limit" class="input num" data-save="limit" inputmode="numeric" value="' + (c.limit ? FB.thousands(c.limit) : "") + '" placeholder="Sin límite"></div>' : '<div class="t-row">' + (c.limit ? FB.money(c.limit) : "Sin límite") + "</div>") + '<div class="help">' + (c.limit ? (left >= 0 ? "Le quedan <b>" + FB.money(left) + "</b> para comprar en cuenta corriente." : "Se pasó por <b>" + FB.money(-left) + "</b>: la próxima venta en cuenta corriente la hace quien tiene «Vender sobre el límite».") : "Puede deber cualquier importe.") + '</div><div class="error-text" hidden></div></div>' : "") +
      '<div class="field"><label for="cu-disc">Descuento <span class="optional">(sobre los precios calculados)</span></label>' + (manage ? '<div class="input-group" style="max-width:160px"><input id="cu-disc" class="input num" data-save="discount" inputmode="decimal" value="' + (c.discount || "") + '" placeholder="0"><span class="affix">%</span></div>' : '<div class="t-row">' + (c.discount ? c.discount + " %" : "Sin descuento") + "</div>") + '<div class="error-text" hidden></div></div>' +
      '<div class="sec-title" style="margin-top:4px">Cuánto tiene la deuda</div><div class="cu-aging">' + [["Hasta 30 días", 0, "success"], ["31 a 60", 1, "urgent"], ["Más de 60", 2, "error"]].map(function (a) { return '<div><span class="t-detail">' + a[0] + '</span><b class="num">' + FB.money(c.aging[a[1]]) + '</b><span class="bar ' + a[2] + '"><b style="transform:scaleX(' + (c.aging[a[1]] / agingMax).toFixed(3) + ')"></b></span></div>'; }).join("") + "</div></div>";
    var vp = VOIDED_PRIOR[c.id] || [];
    var rows = c.unpaid.map(function (u) {
      return '<tr><td class="nowrap">' + u.date + '</td><td><b>' + (u.prior ? "Deuda anterior" : u.label) + '</b><span class="t-detail">' + (u.prior ? "La del cuaderno · no es una venta" : "Factura " + (u.inv || "B")) + '</span></td><td class="num">' + FB.money(u.amount) + '</td><td class="num"><b>' + FB.money(u.left) + '</b></td><td class="nowrap">' + (u.days > C.lateDays ? '<span class="pill error">' + u.days + " días</span>" : u.days + " días") + "</td>" +
        '<td class="nowrap" style="text-align:right">' + (u.prior && manage ? '<button class="btn sm btn-plain' + (off() ? " is-offline-dim" : "") + '" data-a="void-prior" data-id="' + u.id + '"' + (off() ? ' title="Necesita conexión"' : "") + '>Anular</button>' : "") + "</td></tr>";
    }).concat(vp.map(function (v) { return '<tr class="muted"><td class="nowrap"><s>' + v.date + "</s></td><td><s>Deuda anterior</s><span class=\"t-detail\">Anulada por " + v.by.split(" ")[0] + " el " + v.at + ": «" + v.why + "»</span></td><td class=\"num\"><s>" + FB.money(v.amount) + '</s></td><td class="num">—</td><td><span class="pill outline">Anulada</span></td><td></td></tr>'; })).join("");
    var unpaid = '<div class="card cu-box" style="min-width:0"><div class="sec-title"><span class="grow">Ventas impagas</span>' + (manage && c.account ? gray('<button class="btn sm btn-plain" data-a="add-prior">' + FB.icon("notebook-pen", "icon-s") + "Cargar deuda anterior</button>") : "") + "</div>" +
      (c.unpaid.length || vp.length ? '<div class="table-wrap"><table class="table tight"><thead><tr><th>Fecha</th><th>Qué</th><th class="num">Importe</th><th class="num">Falta</th><th>Días</th><th></th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
        (c.debt ? '<div class="kv" style="margin-top:10px"><div class="ln tot"><span>Debe</span><span class="v num">' + FB.money(c.debt) + "</span></div></div>" : "") :
        '<div class="empty" style="padding:28px"><span class="badge">' + FB.icon("circle-check", "icon-l") + '</span><div class="t-section"><span style="display:inline-flex;gap:8px;align-items:center">No debe nada <button class="help-q" data-help="' + (c.account ? "Cuando compre en cuenta corriente, la venta aparece acá hasta que la pague." : "No tiene la cuenta corriente habilitada.") + '" aria-label="Por qué está vacía">?</button></span></div></div>') + "</div>";
    return '<div class="cu-grid">' + gray(setup) + unpaid + "</div>";
  }

  function partData() {
    var manage = can("manageCustomers") && !BORRADO;
    var f = function (id, label, val, extra) { return '<div class="field"><label for="cd-' + id + '">' + label + "</label>" + (manage ? '<input id="cd-' + id + '" class="input" data-save="' + id + '" value="' + FB.esc(val || "") + '"' + (extra || "") + ' autocomplete="off">' : '<div class="t-row">' + (val ? FB.esc(val) : '<span style="color:var(--text-3)">—</span>') + "</div>") + '<div class="error-text" hidden></div><div data-dup></div></div>'; };
    return gray('<div class="card cu-box"><div class="sec-title"><span class="grow">Los datos</span><button class="help-q" data-help="' + (manage ? "Se guarda cada uno al salir del campo, con «Deshacer»." : "Para cambiarlos hace falta «Administrar clientes».") + '" data-help-title="Los datos">?</button></div>' +
      '<div class="cu-fields">' + f("name", "Nombre", c.name) + f("phone", "Teléfono", c.phone, ' inputmode="tel"') + f("doc", "DNI o CUIT", c.doc) +
      '<div class="field"><label for="cd-iva">Condición frente al IVA</label>' + (manage ? '<select id="cd-iva" class="select" data-save="iva">' + ["", "Consumidor final", "Monotributista", "Responsable inscripto", "Exento"].map(function (o) { return "<option" + (o === (c.iva || "") ? " selected" : "") + ' value="' + o + '">' + (o || "Sin elegir") + "</option>"; }).join("") + "</select>" : '<div class="t-row">' + (c.iva || "—") + "</div>") + "</div>" +
      f("business", "Razón social", c.business) + f("address", "Domicilio", c.address) + f("email", "Correo", c.email, ' inputmode="email"') +
      '<div class="field" style="grid-column:1/-1"><label for="cd-note">Nota</label>' + (manage ? '<textarea id="cd-note" class="textarea" rows="2" data-save="note">' + FB.esc(c.note || "") + "</textarea>" : '<div class="t-row">' + (c.note || "—") + "</div>") + "</div></div></div>");
  }

  function partPayments() {
    var list = PAYMENTS[c.id] || [];
    if (!list.length) return '<div class="card cu-box"><div class="empty" style="padding:28px"><span class="badge">' + FB.icon("receipt", "icon-l") + '</span><div class="t-section"><span style="display:inline-flex;gap:8px;align-items:center">Todavía no hay pagos <button class="help-q" data-help="Los pagos de su cuenta aparecen acá." aria-label="Por qué está vacía">?</button></span></div></div></div>';
    return '<div class="card cu-box"><div class="table-wrap"><table class="table tight"><thead><tr><th>Fecha</th><th class="num">Importe</th><th>Medios</th><th>Cobró</th><th>Se aplicó a</th><th></th></tr></thead><tbody>' + list.map(function (p) {
      var v = p.voided, un = p.unsent;   // 13 · R11.2: cobrado sin conexión, «Sin mandar» hasta que llega; el recibo sale después
      return "<tr" + (v ? ' class="muted"' : "") + '><td class="nowrap">' + (v ? "<s>" + p.date + "</s>" : p.date) + (un ? "<br>" + FB.unsentPill() : "") + '</td><td class="num nowrap"><b>' + (v ? "<s>" + FB.money(p.amount) + "</s>" : FB.money(p.amount)) + "</b></td>" +
        "<td>" + p.methods.map(function (m) { return '<span class="mp ' + M[m[0]][1] + '">' + M[m[0]][0] + (p.methods.length > 1 ? " " + FB.money(m[1]) : "") + "</span>"; }).join("<br>") + "</td>" +
        '<td class="nowrap">' + p.who.split(" ")[0] + "</td>" +
        '<td style="font-size:13px">' + p.to.map(function (t) { return t[0] + " · " + FB.money(t[1]); }).join("<br>") + (p.credit ? '<br><span class="mp pay-balance">' + FB.money(p.credit) + " quedó a favor</span>" : "") +
        (v ? '<span class="t-detail">Anulado por ' + v.by.split(" ")[0] + " el " + v.at + ": «" + v.why + "»" + (v.outside ? " · " + v.outside + (v.done ? " ✓ hecho" : " · falta hacerlo") : "") + "</span>" : "") + "</td>" +
        '<td class="nowrap" style="text-align:right">' + (v ? '<span class="pill outline">Anulado</span>' : un ? "" : '<button class="btn sm btn-plain" data-a="receipt" data-id="' + p.id + '">' + FB.icon("send", "icon-s") + "Recibo</button>" + (can("collectAccounts") ? '<button class="btn sm btn-plain' + (off() ? " is-offline-dim" : "") + '" data-a="void-pay" data-id="' + p.id + '"' + (off() ? ' title="Necesita conexión"' : "") + '>Anular</button>' : "")) + "</td></tr>";
    }).join("") + "</tbody></table></div></div>";
  }

  function partCredit() {
    var mv = CREDIT[c.id] || [];
    return '<div class="cu-grid"><div class="card cu-box"><div class="sec-title">El saldo a favor</div><div class="cu-big ' + (c.credit ? "success" : "") + '"><span class="t-label">Tiene a favor</span><b class="num">' + FB.money(c.credit) + "</b></div>" +
      '<p class="quiet" style="margin:0;display:flex;gap:6px;align-items:center">No vence <button class="help-q" data-help="Se usa como medio de pago en una venta' + (c.debt ? "" : "; si llegara a deber, baja primero la deuda") + '." data-help-title="El saldo a favor">?</button></p>' +
      (c.credit && can("refundCredit") ? gray('<button class="btn" data-a="refund">' + FB.icon("banknote", "icon-s") + "Devolver saldo a favor</button>") : "") + "</div>" +
      '<div class="card cu-box"><div class="sec-title">Cada suma y cada resta</div><ul class="history">' + mv.map(function (m) { return '<li><span class="ic ' + (m[2] > 0 ? "success" : "") + '">' + FB.icon(m[2] > 0 ? "plus" : "minus", "icon-s") + "</span><span><b class=\"num\">" + (m[2] > 0 ? "+ " : "− ") + FB.money(Math.abs(m[2])) + "</b> · " + m[1] + '<span class="t-detail">' + m[0] + "</span></span></li>"; }).join("") + "</ul></div></div>";
  }

  function partPurchases() {
    var P = PURCHASES;
    var t = function (title, head, rows) { return '<div class="card cu-box" style="min-width:0"><div class="sec-title">' + title + '</div><div class="table-wrap"><table class="table tight"><thead><tr>' + head.map(function (h) { return "<th" + (h[1] ? ' class="num"' : "") + ">" + h[0] + "</th>"; }).join("") + "</tr></thead><tbody>" + rows + "</tbody></table></div></div>"; };
    return gray('<div class="cu-grid wide">' +
      t("Ventas", [["Fecha"], ["Venta"], ["Importe", 1], ["Cómo pagó"]], P.sales.map(function (s) { return '<tr data-row><td class="nowrap">' + s[0] + '</td><td class="nowrap"><a href="#" data-a="see">' + s[1] + "</a></td><td class=\"num\">" + FB.money(s[3]) + "</td><td>" + s[4] + "</td></tr>"; }).join("")) +
      '<div style="display:grid;gap:16px;align-content:start;min-width:0">' +
      t("Lo que más compra", [["Producto"], ["Veces", 1], ["Última"]], P.top.map(function (s) { return "<tr><td>" + s[0] + '</td><td class="num">' + s[1] + "</td><td>" + s[2] + "</td></tr>"; }).join("")) +
      t("Presupuestos y pedidos", [["Fecha"], ["Qué"], ["Estado"]], P.quotes.map(function (q) { return '<tr><td class="nowrap">' + q[0] + '</td><td><a href="../quotes/index.html">' + q[1] + "</a> · " + FB.money(q[2]) + '</td><td><span class="pill ' + (q[3] === "Vigente" ? "success" : "outline") + '">' + q[3] + "</span></td></tr>"; }).join("") + P.orders.map(function (o) { return '<tr><td class="nowrap">' + o[0] + '</td><td><a href="../customer-orders/index.html">' + o[1] + "</a> · " + o[2] + '</td><td><span class="pill success">' + o[3] + "</span></td></tr>"; }).join("")) +
      "</div></div>", "Las compras necesitan conexión");
  }

  /* ---------- Lo que se hace ---------- */
  function wire(box) {
    FB.$$("[data-a]", box).forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); act(b.dataset.a, b); }); });
    FB.$$("[data-save]", box).forEach(function (inp) { inp.dataset.was = inp.value; inp.addEventListener("change", function () { save(inp); }); });
  }
  function err(inp, t) { var f = inp.closest(".field"), e = f && f.querySelector(".error-text"); inp.classList.toggle("is-invalid", !!t); (inp.closest(".input-group") || inp).classList.toggle("is-invalid", !!t); if (e) { e.hidden = !t; e.innerHTML = t ? FB.icon("circle-alert", "icon-s") + t : ""; } }
  function save(inp) {
    if (off()) { inp.value = inp.dataset.was; FB.toast("Cambiar los datos necesita conexión", { icon: "wifi-off" }); return; }
    var k = inp.dataset.save, v = inp.value.trim(), was = inp.dataset.was, label = { limit: "el límite", discount: "el descuento", name: "el nombre", phone: "el teléfono", doc: "el DNI o CUIT", iva: "la condición frente al IVA", business: "la razón social", address: "el domicilio", email: "el correo", note: "la nota" }[k];
    var dupBox = inp.closest(".field") && inp.closest(".field").querySelector("[data-dup]"); if (dupBox) dupBox.innerHTML = "";
    if (k === "name" && !v) { err(inp, "El nombre no puede quedar vacío: es lo único obligatorio. Quedó el de antes."); inp.value = was; return; }
    if (k === "limit") { var n = parseInt(v.replace(/\D/g, ""), 10); if (v && (!n || /[^\d.\s]/.test(v))) { err(inp, "El límite es un importe mayor que cero, o vacío para «sin límite»."); return; } c.limit = v ? n : null; }
    if (k === "discount") { var d = parseFloat(v.replace(",", ".")); if (v && (isNaN(d) || d <= 0 || d >= 100)) { err(inp, "El descuento va de 0,5 a 99 %, o vacío para no tener."); return; } c.discount = v ? d : 0; }
    if (k === "doc") { var dg = v.replace(/\D/g, ""); if (v && dg.length === 11 && dg === "30111111118") { err(inp, "Ese CUIT ya es de <a href=\"?c=oo\">Obras del Oeste SRL</a>: no se puede repetir."); return; } if (v && /[a-z]/i.test(v.replace(/^(DNI|CUIT)\s*/i, ""))) { err(inp, "Solo números: un DNI son 7 u 8 y un CUIT, 11."); return; } }
    if (k === "email" && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { err(inp, "Ese correo no está completo: falta algo como nombre@dominio.com."); return; }
    if (k === "phone" && v.replace(/\D/g, "") === "1155550177" && dupBox) dupBox.innerHTML = '<div class="notice urgent" style="margin-top:6px;padding:8px 12px">' + FB.icon("users", "icon-s") + '<span class="grow" style="font-size:14px">Ese teléfono ya lo tiene <a href="?c=gb">Graciela Benítez</a>. Se guardó igual: pueden compartirlo.</span></div>';
    err(inp, "");
    if (k !== "limit" && k !== "discount") c[k] = v;
    inp.dataset.was = inp.value;
    FB.toast("Se guardó " + label, { ok: true, undo: function () { inp.value = was; inp.dataset.was = was; if (k === "limit") c.limit = was ? parseInt(was.replace(/\D/g, ""), 10) : null; else if (k === "discount") c.discount = was ? parseFloat(was) : 0; else c[k] = was; renderAll(); } });
    if (k === "limit" || k === "discount" || k === "name" || k === "phone") renderAll();
  }
  function renderAll() { renderTop(); renderParts(); renderBody(); }

  function act(a, b) {
    if (a === "collect") return C.collect(c, function (pay) { if (pay) { PAYMENTS[c.id] = PAYMENTS[c.id] || []; PAYMENTS[c.id].unshift({ id: "pnew" + PAYMENTS[c.id].length, date: "hoy " + FB.time("12:41"), amount: pay.amount, methods: [["cash", pay.amount]], who: FB.person().name, to: pay.to, credit: pay.credit, unsent: pay.unsent }); } renderAll(); });
    if (a === "nophone") { PART = "data"; renderAll(); setTimeout(function () { var p = document.getElementById("cd-phone"); if (p) p.focus(); }, 50); return; }
    if (off() && a !== "receipt") { FB.toast("Eso necesita conexión. Sin conexión se puede cobrar.", { icon: "wifi-off" }); return; }
    if (a === "statement") return statement();
    if (a === "remind") return remind();
    if (a === "more") return moreMenu(b);
    if (a === "toggle-account") return toggleAccount();
    if (a === "add-prior") return addPrior();
    if (a === "void-prior") return voidPrior(b.dataset.id);
    if (a === "receipt") { var p = find(b.dataset.id); if (off()) { FB.toast("El recibo se manda cuando el pago llegó al servidor: al volver la conexión", { icon: "wifi-off" }); return; } return C.sendReceipt(c, p.amount, p.date); }
    if (a === "void-pay") return voidPay(find(b.dataset.id));
    if (a === "refund") return refund();
    if (a === "see") return FB.toast("Abre la venta en Ventas del día, en el día que se hizo", { icon: "external-link" });
  }
  function find(id) { return (PAYMENTS[c.id] || []).filter(function (p) { return p.id === id; })[0]; }

  function toggleAccount() {
    if (c.account && c.debt) {
      var d = FB.dialog({ icon: "triangle-alert", tone: "urgent", title: "¿Quitarle la cuenta corriente?", subtitle: c.name, body: '<p class="t-body" style="margin:0">Debe <b>' + FB.money(c.debt) + "</b>. Se puede quitar igual: desde ahora no se le vende en cuenta corriente, y lo que debe se sigue viendo, cuenta para el atraso y se cobra como siempre. Si se la volvés a habilitar, sigue con esa deuda.</p>",
        foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Dejarla <span class="hint">Esc</span></button><button class="btn btn-danger" data-ok>Quitar la cuenta; sigue debiendo ' + FB.money(c.debt) + "</button>" });
      FB.$("[data-ok]", d.el).addEventListener("click", function () { d.close(); flip(); });
    } else flip();
    function flip() { c.account = !c.account; renderAll(); FB.toast(c.account ? "Le habilitaste la cuenta corriente" + (c.limit ? "" : ", sin límite") : "Le quitaste la cuenta corriente", { ok: true, undo: function () { c.account = !c.account; renderAll(); } }); }
  }
  function addPrior() {
    var d = FB.dialog({ icon: "notebook-pen", title: "Cargar la deuda anterior", subtitle: "La que estaba en el cuaderno · " + c.name, body: '<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px"><div class="field"><label for="pr-date">Fecha</label><input id="pr-date" class="input" placeholder="día/mes/año" value=""><div class="error-text" hidden></div></div><div class="field"><label for="pr-amount">Importe</label><div class="input-group"><span class="affix">$</span><input id="pr-amount" class="input num" inputmode="numeric"></div><div class="error-text" hidden></div></div>' +
      '<p class="t-detail" style="grid-column:1/-1;margin:0">No es una venta: no lleva factura, no mueve stock ni entra en la caja. Cuenta como la venta impaga más vieja, para el límite y el atraso, con su fecha.' + (c.credit ? " Su saldo a favor de " + FB.money(c.credit) + " se le aplica en el momento." : "") + "</p></div>", focus: "#pr-date",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-ok>Cargar <span class="hint">Enter</span></button>' });
    function ok() {
      var dt = FB.$("#pr-date", d.el), am = FB.$("#pr-amount", d.el), bad = false, m = dt.value.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
      if (!m) { err(dt, "Va con día, mes y año, por ejemplo 15/03/2026."); bad = true; } else if (new Date(+m[3] < 100 ? 2000 + +m[3] : +m[3], m[2] - 1, m[1]) > C.today) { err(dt, "La fecha no puede ser posterior a hoy."); bad = true; } else err(dt, "");
      var v = parseInt(am.value.replace(/\D/g, ""), 10) || 0; if (!v) { err(am, "El importe tiene que ser mayor que cero."); bad = true; } else err(am, "");
      if (bad) return;
      var days = Math.round((C.today - new Date(+m[3] < 100 ? 2000 + +m[3] : +m[3], m[2] - 1, m[1])) / 864e5);
      c.unpaid.unshift({ id: "pnew", prior: true, date: C.dateAgo(days), days: days, amount: v, left: v, label: "Deuda anterior" }); recalc(); d.close(); renderAll();
      FB.toast("Cargaste una deuda anterior de " + FB.money(v), { ok: true, undo: function () { c.unpaid = c.unpaid.filter(function (u) { return u.id !== "pnew"; }); recalc(); renderAll(); } });
    }
    FB.$("[data-ok]", d.el).addEventListener("click", ok);
    d.el.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); ok(); } });
  }
  function recalc() {
    c.unpaid.sort(function (a, b) { return b.days - a.days; });
    c.debt = c.unpaid.reduce(function (a, u) { return a + u.left; }, 0); c.oldest = c.unpaid.length ? c.unpaid[0].days : 0; c.late = c.oldest > C.lateDays ? c.oldest : 0;
    c.lateAmount = c.unpaid.filter(function (u) { return u.days > C.lateDays; }).reduce(function (a, u) { return a + u.left; }, 0);
    c.aging = [0, 0, 0]; c.unpaid.forEach(function (u) { c.aging[u.days <= 30 ? 0 : u.days <= 60 ? 1 : 2] += u.left; });
  }
  function voidPrior(id) {
    var u = c.unpaid.filter(function (x) { return x.id === id; })[0], paid = u.amount - u.left + (c.id === "ae" ? 20000 : 0);
    var others = c.unpaid.filter(function (x) { return x !== u; }), toOthers = Math.min(paid, others.reduce(function (a, x) { return a + x.left; }, 0)), toCredit = paid - toOthers;
    var d = FB.dialog({ icon: "ban", tone: "error", title: "Anular la deuda anterior", subtitle: u.date + " · " + FB.money(u.amount), body: '<div style="display:grid;gap:14px">' +
      (paid ? '<div class="notice">' + FB.icon("info", "icon") + '<span class="grow">Ya tenía <b>' + FB.money(paid) + "</b> pagados. Los pagos no se tocan: " + (toOthers ? "<b>" + FB.money(toOthers) + "</b> pasan a las otras ventas impagas, lo más viejo primero" : "") + (toCredit ? (toOthers ? " y " : "") + "<b>" + FB.money(toCredit) + "</b> quedan a favor" : "") + ".</span></div>" : "") +
      '<p class="t-detail" style="margin:0">Deja de contar en la deuda y queda a la vista como anulada. No se le cambia la fecha ni el importe: si estaba mal, se anula y se carga otra.</p>' +
      '<div class="field"><label for="vp-why">Motivo</label><input id="vp-why" class="input" placeholder="Por qué se anula"><div class="error-text" hidden></div></div></div>', focus: "#vp-why",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Volver <span class="hint">Esc</span></button><button class="btn btn-danger" data-ok>Anular ' + FB.money(u.left) + " de deuda anterior</button>" });
    FB.$("[data-ok]", d.el).addEventListener("click", function () {
      var w = FB.$("#vp-why", d.el); if (!w.value.trim()) { err(w, "El motivo es obligatorio: queda a la vista con la deuda anulada."); w.focus(); return; }
      (VOIDED_PRIOR[c.id] = VOIDED_PRIOR[c.id] || []).push({ date: u.date, amount: u.amount, by: FB.person().name, at: "08/12", why: w.value.trim() });
      c.unpaid = others; recalc(); d.close(); renderAll(); FB.toast("Anulaste la deuda anterior del " + u.date, { ok: true });
    });
  }
  function voidPay(p) {
    if (p.credit && p.creditUsed) {
      FB.dialog({ icon: "ban", tone: "error", title: "Este pago no se puede anular", subtitle: "Pago del " + p.date + " · " + FB.money(p.amount), body: '<p class="t-body" style="margin:0">El pago dejó <b>' + FB.money(p.credit) + "</b> a favor y ya se usaron <b>" + FB.money(p.creditUsed) + "</b>: hoy quedan " + FB.money(p.credit - p.creditUsed) + ". Anularlo se llevaría un saldo que " + FB.esc(c.name.split(" ")[0]) + " ya no tiene.</p>",
        foot: '<span class="spacer"></span><button class="btn btn-primary" data-close>Entendido <span class="hint">Esc</span></button>' });
      return;
    }
    var nonCash = p.methods.filter(function (m) { return m[0] !== "cash"; }), cash = p.methods.filter(function (m) { return m[0] === "cash"; }).reduce(function (a, m) { return a + m[1]; }, 0);
    var d = FB.dialog({ icon: "ban", tone: "error", title: "Anular el pago del " + p.date, subtitle: FB.money(p.amount) + " · cobró " + p.who.split(" ")[0], body: '<div style="display:grid;gap:14px"><ul class="history">' +
      '<li><span class="ic error">' + FB.icon("undo-2", "icon-s") + "</span><span>La deuda vuelve como estaba: <b>" + p.to.map(function (t) { return t[0] + " " + FB.money(t[1]); }).join(", ") + "</b>." + (p.credit ? " Los " + FB.money(p.credit) + " que dejó a favor se van con él." : "") + "</span></li>" +
      (cash ? '<li><span class="ic">' + FB.icon("banknote", "icon-s") + "</span><span>La caja del " + p.date + " ya se cerró: queda un <b>Ajuste de caja</b> de − " + FB.money(cash) + " en la caja abierta.</span></li>" : "") +
      (nonCash.length ? '<li><span class="ic urgent">' + FB.icon("triangle-alert", "icon-s") + "</span><span>Lo cobrado por " + nonCash.map(function (m) { return M[m[0]][0].toLowerCase() + " (" + FB.money(m[1]) + ")"; }).join(" y ") + " hay que hacerlo afuera: <b>" + (nonCash[0][0] === "card" ? "Anular en el posnet" : "Hacer la transferencia") + "</b>. Queda con un tilde de «hecho» y se lista en cada cierre hasta tenerlo.</span></li>" : "") +
      '</ul><div class="field"><label for="vy-why">Motivo</label><input id="vy-why" class="input" placeholder="Por qué se anula"><div class="error-text" hidden></div></div></div>', focus: "#vy-why",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Volver <span class="hint">Esc</span></button><button class="btn btn-danger" data-ok>Anular el pago de ' + FB.money(p.amount) + "</button>" });
    FB.$("[data-ok]", d.el).addEventListener("click", function () {
      var w = FB.$("#vy-why", d.el); if (!w.value.trim()) { err(w, "El motivo es obligatorio."); w.focus(); return; }
      p.voided = { by: FB.person().name, at: "08/12", why: w.value.trim(), outside: nonCash.length ? (nonCash[0][0] === "card" ? "Anular en el posnet" : "Hacer la transferencia") : "", done: false };
      p.to.forEach(function (t, i) { c.unpaid.push({ id: "back" + i, days: 60 + i, date: p.date, label: t[0], amount: t[1], left: t[1], inv: "B" }); });
      if (p.credit) c.credit = Math.max(0, c.credit - p.credit);
      recalc(); d.close(); renderAll(); FB.toast("Anulaste el pago del " + p.date + ": la deuda volvió a " + FB.money(c.debt), { ok: true });
    });
  }
  function refund() {
    var d = FB.dialog({ icon: "banknote", title: "Devolver saldo a favor", subtitle: c.name + " · tiene " + FB.money(c.credit), body: '<div style="display:grid;gap:12px"><div class="field"><label for="rf-amount">Cuánto se le devuelve en efectivo</label><div class="input-group"><span class="affix">$</span><input id="rf-amount" class="input num" inputmode="numeric" value="' + FB.thousands(c.credit) + '"></div><div class="help">Sale de la caja abierta como «Saldo a favor devuelto».</div><div class="error-text" hidden></div></div></div>', focus: "#rf-amount",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-ok>Devolver ' + FB.money(c.credit) + " en efectivo</button>" });
    var inp = FB.$("#rf-amount", d.el), ok = FB.$("[data-ok]", d.el);
    function val() { return parseInt(inp.value.replace(/\D/g, ""), 10) || 0; }
    inp.addEventListener("input", function () { var v = val(); err(inp, v > c.credit ? "Tiene " + FB.money(c.credit) + ": no se le puede devolver más." : ""); ok.textContent = "Devolver " + FB.money(v) + " en efectivo"; });
    function go() { var v = val(); if (!v) { err(inp, "El importe tiene que ser mayor que cero."); return; } if (v > c.credit) return; d.close(); var was = c.credit; c.credit -= v; (CREDIT[c.id] = CREDIT[c.id] || []).push(["08/12", "Devuelto en efectivo", -v]); renderAll();
      FB.toast("Le devolviste " + FB.money(v) + " en efectivo", { ok: true, undo: function () { c.credit = was; CREDIT[c.id].pop(); renderAll(); } }); }
    ok.addEventListener("click", go); inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); go(); } });
  }

  /* ---------- Recordar (R9.4) y el resumen de cuenta (pantalla 5) ---------- */
  function remind() {
    FB.openWhatsApp({ title: "Recordar", subtitle: "Por WhatsApp, con el mensaje armado y el resumen", icon: "bell", phone: c.phone, who: c.name, what: "Recordatorio · debe " + FB.money(c.debt), whatSub: c.late ? "Lo más viejo, de hace " + c.oldest + " días" : "Con el enlace a su resumen de cuenta",
      message: "¡Hola " + c.name.split(" ")[0] + "! Te escribimos de Ferretería El Tornillo. Tu cuenta tiene un saldo de " + FB.money(c.debt) + ". Acá está el resumen: https://f.ferrebress.ar/c/K2wP9aRt . Cuando puedas pasar, avisanos. ¡Gracias!", pdf: "resumen_" + c.id + ".pdf", pdfLabel: "Bajar el resumen" });
  }
  function statement() {
    var from = c.lastZero || "01/09", pays = (PAYMENTS[c.id] || []).filter(function (p) { return !p.voided; });
    var body = FB.h('<div style="display:grid;gap:16px"><div class="field"><label>Período</label><div class="segmented" data-per style="width:100%"><button class="is-selected" data-p="zero">Desde el ' + from + ' <span class="t-detail" style="display:inline">(quedó en cero)</span></button><button data-p="3m">3 meses</button><button data-p="other">Otro…</button></div><div class="help">De arranque, desde la última vez que la cuenta quedó en cero hasta hoy.</div></div>' +
      '<div class="cu-pdf"><div class="pdf-head"><div><b>Ferretería El Tornillo</b><span>CUIT 30-00000000-0 · Calle 50 N.º 1234, La Plata</span></div><span class="pill outline">No es factura</span></div>' +
      '<div class="pdf-title">Resumen de cuenta · ' + FB.esc(c.name) + '<span>Del ' + from + " al 08/12/2026</span></div>" +
      '<div class="kv"><div class="ln tot" style="border:0;margin:0;padding:0"><span>Saldo</span><span class="v num">' + (c.debt ? "Debe " + FB.money(c.debt) : c.credit ? "A favor " + FB.money(c.credit) : "$ 0") + "</span></div></div>" +
      '<div class="pdf-sec">Ventas impagas</div>' + (c.unpaid.length ? c.unpaid.map(function (u) { return '<div class="pdf-ln"><span>' + u.date + " · " + (u.prior ? "Deuda anterior" : u.inv || u.label) + "</span><span>" + FB.money(u.amount) + "</span><b>falta " + FB.money(u.left) + "</b></div>"; }).join("") : '<div class="pdf-ln"><span>No hay</span></div>') +
      '<div class="pdf-sec">Pagos del período</div>' + (pays.length ? pays.map(function (p) { return '<div class="pdf-ln"><span>' + p.date + " · " + p.methods.map(function (m) { return M[m[0]][0]; }).join(" y ") + "</span><span></span><b>" + FB.money(p.amount) + "</b></div>"; }).join("") : '<div class="pdf-ln"><span>No hubo pagos en el período</span></div>') + "</div></div>");
    var dr = FB.drawer({ title: "Resumen de cuenta", subtitle: c.name + " · lo que va a llevar el PDF", body: body,
      foot: '<button class="btn" data-pdf data-key="V">' + FB.icon("file-down", "icon-s") + 'Ver el PDF</button><span class="spacer"></span><button class="btn btn-primary" data-wa data-key="W">' + FB.icon("message-circle", "icon-s") + "Mandar por WhatsApp</button>" });
    FB.$$("[data-p]", dr.el).forEach(function (b) { b.addEventListener("click", function () {
      if (b.dataset.p === "other") { FB.toast("Elegís desde y hasta, como en «Lo que no se vendió»", { icon: "calendar" }); return; }
      FB.$$("[data-p]", dr.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); }); });
    FB.$("[data-pdf]", dr.el).addEventListener("click", function () { FB.busy(this, 500, "Armando el PDF", function () { FB.toast("Se abrió el PDF del resumen en otra pestaña", { icon: "file-down" }); }); });
    FB.$("[data-wa]", dr.el).addEventListener("click", function () { FB.openWhatsApp({ title: "Mandar el resumen", icon: "file-text", phone: c.phone, who: c.name, what: "Resumen de cuenta · " + c.name, whatSub: "Del " + from + " al 08/12/2026", message: "¡Hola " + c.name.split(" ")[0] + "! Ferretería El Tornillo te manda el resumen de tu cuenta: https://f.ferrebress.ar/c/K2wP9aRt . El enlace vale 30 días.", pdf: "resumen_" + c.id + ".pdf" }); });
  }

  /* ---------- Más: unir, dar de baja, reactivar, borrar ---------- */
  function moreItems() {
    // «Otras cosas» de la ficha, en el orden de 13 · pantalla 2 (teclado): Resumen, Recordar, Devolver saldo a favor y,
    // con «Administrar clientes», la cuenta corriente, el límite, el descuento, la deuda anterior, Unir, la baja y Borrar
    var o = off(), first = [];
    if (canRemind() && !BORRADO) first.push({ label: "Resumen", icon: "file-text", key: "R", disabled: o, fn: statement });
    if (canRemind() && c.debt && !BORRADO) first.push(c.phone ? { label: "Recordar", icon: "message-circle", key: "W", disabled: o, fn: remind } : { label: "Recordar · falta el teléfono", icon: "message-circle", disabled: true, fn: function () {} });
    if (c.credit && can("refundCredit") && !BORRADO) first.push({ label: "Devolver saldo a favor", icon: "banknote", key: "E", disabled: o, fn: refund });
    if (!can("manageCustomers") || BORRADO) return first;
    function goAccount(sel) { return function () { PART = "account"; renderAll(); setTimeout(function () { var x = FB.$(sel); if (x) { x.focus(); if (x.select) x.select(); } }, 60); }; }
    var acc = c.inactive ? [] : [{ label: c.account ? "Quitar la cuenta corriente" : "Habilitar la cuenta corriente", icon: "wallet", key: "H", disabled: o, fn: toggleAccount }]
      .concat(c.account ? [{ label: "Poner el límite", icon: "gauge", key: "L", disabled: o, fn: goAccount("#cu-limit") }] : [])
      .concat([{ label: "Poner el descuento", icon: "percent", key: "S", disabled: o, fn: goAccount("#cu-disc") }])
      .concat(c.account ? [{ label: "Cargar la deuda anterior", icon: "notebook-pen", key: "D", disabled: o, fn: addPrior }] : []);
    return first.concat(acc).concat(c.inactive ? [{ label: "Reactivar", icon: "user-check", key: "A", disabled: o, fn: reactivate }]
      : [{ label: "Unir con…", icon: "users", key: "U", disabled: o, fn: merge }, { label: "Dar de baja", icon: "user-x", key: "B", disabled: o, fn: deactivate }]).concat(
         [{ label: "Borrar sus datos", icon: "trash-2", key: "X", danger: true, disabled: o, fn: erase }]);
  }
  function moreMenu(anchor) {
    var html = '<div class="menu-list">' + (c.inactive ? '<button class="menu-item" data-m="reactivate" data-menu-key="R">' + FB.icon("user-check", "icon") + '<span class="grow">Reactivar</span></button>' :
      '<button class="menu-item" data-m="merge" data-menu-key="U">' + FB.icon("users", "icon") + '<span class="grow">Unir con…</span></button><button class="menu-item" data-m="deactivate" data-menu-key="B">' + FB.icon("user-x", "icon") + '<span class="grow">Dar de baja</span></button>') +
      '<div class="menu-sep"></div><button class="menu-item danger" data-m="erase" data-menu-key="D">' + FB.icon("trash-2", "icon") + '<span class="grow">Borrar sus datos</span></button></div>';
    var p = FB.popover(anchor, html, { menuKeys: true, alignRight: true });
    FB.$$("[data-m]", p.el).forEach(function (b) { b.addEventListener("click", function () { p.close(); ({ merge: merge, deactivate: deactivate, reactivate: reactivate, erase: erase })[b.dataset.m](); }); });
  }
  function deactivate() {
    var owes = c.debt ? "Debe <b>" + FB.money(c.debt) + "</b>" : c.credit ? "Tiene <b>" + FB.money(c.credit) + "</b> a favor" : "";
    var d = FB.dialog({ icon: "user-x", tone: owes ? "urgent" : "", title: "Dar de baja a " + c.name, body: '<div style="display:grid;gap:12px">' + (owes ? '<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<span class="grow">' + owes + ". Se puede dar de baja igual: queda en «Dados de baja con deuda o saldo», desde donde se le sigue " + (c.debt ? "cobrando" : "devolviendo") + ".</span></div>" : "") +
      '<p class="t-body" style="margin:0">Deja de aparecer en la lista y al elegir un cliente en la venta, y no se le vende en cuenta corriente. Conserva todo lo suyo y se puede reactivar.</p></div>',
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Volver <span class="hint">Esc</span></button><button class="btn btn-danger" data-ok>Dar de baja</button>' });
    FB.$("[data-ok]", d.el).addEventListener("click", function () { d.close(); c.inactive = true; renderAll(); FB.toast("Diste de baja a " + c.name, { ok: true, undo: function () { c.inactive = false; renderAll(); } }); });
  }
  function reactivate() { c.inactive = false; renderAll(); FB.toast(c.name + " volvió a la lista y a la venta, con todo lo suyo", { ok: true, undo: function () { c.inactive = true; renderAll(); } }); }
  function erase() {
    if (c.debt || c.credit) {
      FB.dialog({ icon: "trash-2", tone: "error", title: "Todavía no se pueden borrar sus datos", subtitle: c.name, body: '<p class="t-body" style="margin:0">' + (c.debt ? "Debe <b>" + FB.money(c.debt) + "</b>: primero hay que cobrarlo." : "Tiene <b>" + FB.money(c.credit) + "</b> a favor: primero hay que devolverlo.") + " Después se borran el nombre, el teléfono, el DNI o CUIT, la razón social, el domicilio, el correo y la nota.</p>",
        foot: '<span class="spacer"></span><button class="btn btn-primary" data-close>Entendido <span class="hint">Esc</span></button>' });
      return;
    }
    var d = FB.dialog({ icon: "trash-2", tone: "error", title: "Borrar los datos de " + c.name, body: '<div style="display:grid;gap:12px"><div class="notice error">' + FB.icon("triangle-alert", "icon") + '<span class="grow"><b>No se recupera.</b> Se borran el nombre, el teléfono, el DNI o CUIT, la razón social, el domicilio, el correo y la nota.</span></div><p class="t-body" style="margin:0">Sus ventas y sus pagos quedan a nombre de «Cliente borrado». Las facturas ya emitidas no cambian.</p></div>',
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Volver <span class="hint">Esc</span></button><button class="btn btn-danger" data-ok>Borrar los datos de ' + FB.esc(c.name) + "</button>" });
    FB.$("[data-ok]", d.el).addEventListener("click", function () { d.close(); BORRADO = true; c.phone = ""; PART = "account"; renderAll(); FB.toast("Se borraron los datos personales", { ok: true }); });
  }
  function merge() {
    var other = null, keep = "this";
    var body = FB.h('<div style="display:grid;gap:14px"><div class="steps"><span class="st on" data-st="1"><b>1</b>El otro cliente</span><span class="sep"></span><span class="st" data-st="2"><b>2</b>Cuál queda</span><span class="sep"></span><span class="st" data-st="3"><b>3</b>Cómo queda</span></div><div data-step></div></div>');
    var d = FB.dialog({ size: "xl", icon: "users", title: "Unir dos clientes", subtitle: "Cuando el mismo cliente quedó guardado dos veces", body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-danger" data-ok hidden></button>' });
    var stepBox = FB.$("[data-step]", d.el), ok = FB.$("[data-ok]", d.el);
    function setStep(n) { FB.$$("[data-st]", d.el).forEach(function (s) { s.classList.toggle("on", +s.dataset.st === n); s.classList.toggle("done", +s.dataset.st < n); }); }
    function step1() {
      setStep(1); ok.hidden = true;
      stepBox.innerHTML = '<label class="search" for="mg-q"><i class="icon" data-icon="search"></i><input id="mg-q" placeholder="Nombre, teléfono o CUIT del otro" autocomplete="off" value="' + (c.id === "rq" ? "Quiroga" : "") + '"><span class="hint">↑ ↓</span></label><div class="table-wrap" style="margin-top:10px;max-height:300px"><table class="table tight" id="mg-t"><tbody></tbody></table></div>';
      FB.decorate(stepBox);
      var q = FB.$("#mg-q", d.el), tb = FB.$("#mg-t tbody", d.el);
      var cands = C.all.filter(function (x) { return x.id !== c.id; }).concat(c.id === "rq" ? [{ id: "rq2", name: "Ramon Quiroga", phone: "11 5555-0142", doc: "", email: "ramonq@correo.example", address: "", unpaid: [], debt: 0, credit: 2000, since: "11/2026", nSales: 2, nPays: 0, nOrders: 0, nQuotes: 1 }] : []);
      function draw() { var w = C.norm(q.value.trim()).split(/\s+/).filter(Boolean); var r = cands.filter(function (x) { var hay = C.norm(x.name + " " + x.phone + " " + x.doc); return w.every(function (k) { return hay.indexOf(k) >= 0; }); });
        tb.innerHTML = r.map(function (x) { return '<tr data-row data-id="' + x.id + '"><td><b>' + FB.esc(x.name) + '</b><span class="t-detail">' + (x.phone || "Sin teléfono") + (x.doc ? " · " + x.doc : "") + '</span></td><td class="num nowrap">' + (x.debt ? "Debe " + FB.money(x.debt) : x.credit ? "A favor " + FB.money(x.credit) : "Al día") + '</td><td class="nowrap" style="text-align:right"><span class="t-detail" style="display:inline">Elegir · Enter</span></td></tr>'; }).join("") || '<tr><td><div class="empty" style="padding:18px"><div class="t-section">No hay otro cliente así</div></div></td></tr>';
        FB.$$("tr[data-row]", tb).forEach(function (tr) { tr.addEventListener("click", function () { other = cands.filter(function (x) { return x.id === tr.dataset.id; })[0]; step2(); }); }); }
      q.addEventListener("input", draw); draw(); q.focus();
      q.addEventListener("keydown", function (e) { var m = FB.marked(); if (e.key === "Enter" && !(m && m.closest("#mg-t"))) { var f = FB.$("tr[data-row]", tb); if (f) { e.preventDefault(); e.stopPropagation(); f.click(); } } });
      FB.list(FB.$("#mg-t", d.el), { rows: "tr[data-row]", input: q, onEnter: function (tr) { tr.click(); } });
    }
    function card(x, who) {
      return '<label class="choice' + (keep === who ? " is-on" : "") + '" style="display:grid;gap:8px"><span style="display:flex;gap:10px;align-items:center"><input type="radio" name="mg-keep" value="' + who + '"' + (keep === who ? " checked" : "") + '><b class="grow">' + FB.esc(x.name) + '</b><span class="pill ' + (keep === who ? "pine" : "outline") + '">' + (keep === who ? "Queda" : "Pasa al otro") + "</span></span>" +
        '<dl class="facts" style="font-size:14px"><dt>Teléfono</dt><dd>' + (x.phone || "—") + "</dd><dt>DNI o CUIT</dt><dd>" + (x.doc || "—") + "</dd><dt>Correo</dt><dd>" + (x.email || "—") + "</dd><dt>Domicilio</dt><dd>" + (x.address || "—") + "</dd><dt>Saldo</dt><dd>" + (x.debt ? "Debe " + FB.money(x.debt) : x.credit ? "A favor " + FB.money(x.credit) : "$ 0") + "</dd><dt>Cliente desde</dt><dd>" + x.since + "</dd></dl></label>";
    }
    function step2() {
      setStep(2);
      var kept = keep === "this" ? c : other, gone = keep === "this" ? other : c;
      var fills = ["phone", "doc", "email", "address"].filter(function (k) { return !kept[k] && gone[k]; }).map(function (k) { return { phone: "el teléfono", doc: "el DNI o CUIT", email: "el correo", address: "el domicilio" }[k] + " (" + gone[k] + ")"; });
      var net = (kept.debt + gone.debt) - (kept.credit + gone.credit);
      stepBox.innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">' + card(c, "this") + card(other, "other") + "</div>" +
        '<div class="card" style="padding:14px 16px;display:grid;gap:8px;margin-top:14px"><div class="sec-title" style="margin:0">Cómo queda · paso 3</div><ul class="history">' +
        '<li><span class="ic">' + FB.icon("arrow-right", "icon-s") + "</span><span>De <b>" + FB.esc(gone.name) + "</b> pasan a " + FB.esc(kept.name) + ": " + (gone.nSales != null ? gone.nSales + " ventas, " + gone.nPays + " pagos, " + gone.nOrders + " pedidos y " + gone.nQuotes + " presupuesto" : (gone.unpaid.length + 3) + " ventas, " + (PAYMENTS[gone.id] || []).length + " pagos, 1 pedido y 2 presupuestos") + ".</span></li>" +
        '<li><span class="ic">' + FB.icon("pencil", "icon-s") + "</span><span>" + (fills.length ? "Se completa " + fills.join(", ") + "." : "No se completa ningún dato: valen los de " + FB.esc(kept.name) + ".") + "</span></li>" +
        '<li><span class="ic ' + (net > 0 ? "error" : "success") + '">' + FB.icon("scale", "icon-s") + "</span><span>Queda un único saldo: <b>" + (net > 0 ? "debe " + FB.money(net) : net < 0 ? FB.money(-net) + " a favor" : "$ 0") + "</b>" + (kept.debt + gone.debt && kept.credit + gone.credit ? " (el saldo a favor baja primero la deuda, lo más viejo)" : "") + ".</span></li></ul>" +
        '<div class="notice error">' + FB.icon("triangle-alert", "icon") + '<span class="grow"><b>La unión no se deshace.</b> ' + FB.esc(gone.name) + " deja de existir como cliente y no hay forma de separarlos después.</span></div></div>";
      setStep(3);
      FB.$$('input[name="mg-keep"]', stepBox).forEach(function (r) { r.addEventListener("change", function () { keep = r.value; step2(); }); });
      ok.hidden = false; ok.textContent = "Unir: queda " + kept.name;
      ok.onclick = function () { FB.busy(ok, 600, "Uniendo", function () { d.close(); c.credit = net < 0 ? -net : 0; recalc(); renderAll(); FB.toast("Se unieron: quedó " + kept.name, { ok: true }); }); };
    }
    step1();
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; C = window.CUSTOMERS;
    c = C.get(Q.get("c") || "rq") || C.get("rq");
    if (Q.get("c") === "ae") c.lastZero = "";
    document.title = c.name + " · Ferrebress · versión 1.5";
    var t = document.querySelector(".header h1, .header .title"); if (t) t.textContent = c.name;
    FB.addState({ id: "c", label: "Cliente", value: c.id, options: [["rq", "Ramón Quiroga · atrasado, con pagos"], ["ae", "Ana Etchegaray · deuda anterior y una anulada"], ["oo", "Obras del Oeste · a favor, con CUIT"], ["dp", "Diego Paredes · saldo ya usado"], ["fv", "Florencia Vidal · sin teléfono"], ["gb", "Graciela Benítez · sin cuenta"], ["mf", "Marta Funes · dada de baja, debe"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("c", v); location.href = u.toString(); } });
    FB.on(function () { location.reload(); });
    FB.screenDots(moreItems);
    renderAll();
    var o = Q.get("open");
    if (o === "statement") setTimeout(statement, 300);
    if (o === "merge") setTimeout(merge, 300);
    if (o === "collect") setTimeout(function () { C.collect(c, function (pay) { if (pay) { PAYMENTS[c.id] = PAYMENTS[c.id] || []; PAYMENTS[c.id].unshift({ id: "pnew" + PAYMENTS[c.id].length, date: "hoy " + FB.time("12:41"), amount: pay.amount, methods: [["cash", pay.amount]], who: FB.person().name, to: pay.to, credit: pay.credit, unsent: pay.unsent }); } renderAll(); }); }, 300);
    if (o === "remind") setTimeout(remind, 300);
  });
})();
