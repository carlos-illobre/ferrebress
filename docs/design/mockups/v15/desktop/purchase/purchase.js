/* La compra (11 · pantalla 6). Una compra ya recibida: el comprobante, los renglones, la deuda de su factura;
   unirle la factura si vino con remito, unir un renglón «sin producto», corregirla y anularla.
   Estados: ?pu=0467 (factura, contra pedido, con un renglón no pedido) | 0466 (remito: falta la factura, con
   un renglón sin producto y uno roto) | 0463 (corregida y pagada) | 0460 (anulada) | 0459 (pagada en parte). */
(function () {
  "use strict";
  var D = window.DEPOT;
  var src = D.purchase(D.q.get("pu") || "0467") || D.purchase("0467");
  var PU = JSON.parse(JSON.stringify(src));
  if (!PU.lines) {
    var mine = D.products.filter(function (p) { return p.sup === PU.sup; }).slice(0, 3);
    PU.lines = mine.map(function (p, i) { return { pid: p.id, code: p.code, qty: [12, 6, 10][i], got: [12, 6, 10][i], price: p.cost }; });
  }
  var PAYMENTS = { "0463": [["Transferencia", "05/12", 412300, "lf"]], "0459": [["Saldo a favor del pago del 28/10", "20/11", 4400, "lf"], ["Efectivo", "20/11", 50000, "lf"]] };
  document.body.dataset.title = "Compra N.º " + PU.id;

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<span data-head style="display:contents"></span>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="dp-detail"><div class="main-col pu-main" data-main></div><aside class="side-col pu-side" data-side></aside></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  var FB, $, $$;
  function costs() { return D.can("costs") && PU.lines.some(function (l) { return l.price; }); }
  function debtOk() { return D.can("supplierDebt"); }
  function P(l) { return l.pid ? D.anyProd(l.pid) : null; }
  function units() { return PU.lines.reduce(function (a, l) { return a + (l.pid ? l.got : 0); }, 0); }
  function owed() { return (PU.total || 0) - (PU.paid || 0); }

  function renderHead() {
    var h = $("[data-head]"), html = "";
    if (!PU.voided) {
      if (D.can("receiveGoods")) html += '<button class="btn sm btn-plain" data-act="fix" data-key="C"><i class="icon-s" data-icon="pencil"></i>Corregir</button>';
      if (D.can("voidPurchases")) html += '<button class="btn sm btn-plain" data-act="void" data-key="X"><i class="icon-s" data-icon="ban"></i>Anular</button>';
    }
    h.innerHTML = html; FB.decorate(h);
    var b;
    if ((b = $('[data-act="fix"]', h))) b.addEventListener("click", function () { D.goWith("receive-goods", "rg=correct&pu=" + PU.id); });
    if ((b = $('[data-act="void"]', h))) b.addEventListener("click", voidIt);
  }
  function renderMain() {
    var m = $("[data-main]"), html = "";
    if (PU.voided) html += '<div class="notice error">' + FB.icon("ban", "icon") + '<div class="grow"><b>Anulada</b> · ' + D.person(PU.voided[0]).short + " · " + PU.voided[1] + (PU.voided[2] ? ' · <span class="quiet">«' + FB.esc(PU.voided[2]) + "»</span>" : "") + '</div><button class="help-q" data-help="Una compra anulada no suma stock ni deuda. Queda en la lista, marcada." data-help-title="Anulada">?</button></div>';
    if (PU.corrected) html += '<div class="notice info">' + FB.icon("pencil", "icon") + '<div class="grow">Corregida · ' + D.person(PU.corrected[0]).short + " · " + PU.corrected[1] + '</div><button class="btn sm" data-act="before">Ver lo que había</button></div>';
    if (PU.noInvoice && !PU.voided) html += '<div class="notice urgent">' + FB.icon("file-text", "icon") + '<div class="grow"><b>Falta la factura</b></div><button class="help-q" data-help="Se recibió con remito: suma stock pero todavía no suma deuda. Al unirle la factura, suma a la deuda." data-help-title="Falta la factura">?</button>' + (D.can("receiveGoods") ? '<button class="btn btn-primary" data-act="join" data-key="U">' + FB.icon("link", "icon-s") + "Unirle la factura</button>" : "") + "</div>";
    if (PU.offlineOnly) html += '<div class="notice urgent">' + FB.icon("wifi-off", "icon") + '<div class="grow"><b>Sin mandar</b> · sale sola al volver la conexión</div><button class="help-q" data-help="Se cargó sin conexión en el dispositivo de ' + D.person(PU.by).name + '." data-help-title="Sin mandar">?</button></div>';
    var head = '<tr><th>Producto</th><th class="r">Llegó</th><th class="r">Roto</th>' + (costs() ? '<th class="r">Precio</th><th class="r">Subtotal</th>' : "") + "</tr>";
    var rows = PU.lines.map(function (l, i) {
      var p = P(l), marks = [];
      if (l.notOrdered) marks.push('<span class="pill outline">no pedido</span>');
      if (l.noProduct) marks.push('<span class="pill outline">sin producto</span>');
      if (costs() && p && l.price && p.cost && l.price !== p.cost) marks.push('<span class="pill urgent">' + FB.icon("trending-up", "icon-s") + (l.price > p.cost ? "más caro" : "más barato") + " que la lista</span>");
      if (l.joined) marks.push('<span class="pill success">' + FB.icon("link", "icon-s") + "unido hoy</span>");
      return '<tr data-i="' + i + '"' + (l.fresh ? ' class="enter-row"' : "") + "><td>" +
        (p ? '<div class="dp-prod">' + D.thumb(p) + '<div class="txt"><div class="name">' + FB.esc(p.desc) + '</div><div class="meta">' + FB.esc(p.brand + " · " + p.code) + ' · <span title="Código del proveedor">prov. ' + l.code + "</span></div></div></div>"
          : '<div class="dp-prod"><span class="thumb">' + FB.icon("package", "icon") + '</span><div class="txt"><div class="name">' + FB.esc(l.noProduct) + '</div><div class="meta">Código del proveedor ' + l.code + " · no sumó stock</div></div></div>") +
        (marks.length ? '<div class="dp-marks pu-marks">' + marks.join("") + "</div>" : "") +
        (!p && D.can("receiveGoods") && !PU.voided ? '<button class="btn sm" data-joinline="' + i + '" style="margin-top:6px">' + FB.icon("link", "icon-s") + "Unir a su producto</button>" : "") + "</td>" +
        '<td class="r"><span class="num" style="font-weight:700">' + FB.qty(l.got, p ? p.unit : "un.") + "</span></td>" +
        '<td class="r">' + (l.broken ? '<span class="num" style="color:var(--error-text);font-weight:700">' + FB.qty(l.broken, p ? p.unit : "un.") + '</span><a class="link quieter" style="display:block" href="../faulty/index.html">en Fallados</a>' : '<span class="t-muted">—</span>') + "</td>" +
        (costs() ? '<td class="r"><span class="num">' + (l.price ? FB.money(l.price, { decimals: 2 }) : "—") + '</span></td><td class="r"><span class="num">' + (l.price ? FB.money(l.price * l.got, { decimals: 2 }) : "—") + "</span></td>" : "") + "</tr>";
    }).join("");
    var net = PU.lines.reduce(function (a, l) { return a + (l.price || 0) * l.got; }, 0);
    html += '<div class="table-wrap"><table class="table dense"><thead>' + head + "</thead><tbody>" + rows + "</tbody></table></div>";
    if (costs() && PU.net) html += '<div class="card pu-totals"><div class="card-body"><div class="acc">' +
      '<div class="acc-line"><span>Neto</span><span class="v num">' + FB.money(PU.net, { decimals: 2 }) + "</span></div>" +
      '<div class="acc-line"><span>IVA 21 %</span><span class="v num">' + FB.money(PU.vat21, { decimals: 2 }) + "</span></div>" +
      '<div class="acc-line"><span>Otros impuestos y percepciones</span><span class="v num">' + FB.money(PU.other, { decimals: 2 }) + "</span></div>" +
      '<div class="acc-line tot"><span>Total de la factura</span><span class="v num">' + FB.money(PU.total, { decimals: 2 }) + "</span></div></div>" +
      (net !== PU.net ? '<div class="quieter">Los renglones suman ' + FB.money(net, { decimals: 2 }) + " de neto</div>" : "") + "</div></div>";
    m.innerHTML = html; FB.decorate(m);
    var b;
    if ((b = $('[data-act="join"]', m))) b.addEventListener("click", joinInvoice);
    if ((b = $('[data-act="before"]', m))) b.addEventListener("click", before);
    $$("[data-joinline]", m).forEach(function (x) { x.addEventListener("click", function () { joinLine(+x.dataset.joinline); }); });
    PU.lines.forEach(function (l) { delete l.fresh; });
  }
  function renderSide() {
    var s = $("[data-side]"), sup = D.sup(PU.sup);
    var facts = "<dt>Comprobante</dt><dd>" + D.docLabel(PU) + "</dd><dt>Fecha</dt><dd>" + PU.date + "</dd>" +
      (PU.doc === "factura" ? "<dt>Plazo</dt><dd>" + D.termLabel(PU.term) + "</dd><dt>Vence</dt><dd>" + PU.due + (owed() && (PU.id === "0462" || PU.id === "0459") ? ' <span class="pill error">vencida</span>' : "") + "</dd>" : "") +
      "<dt>La recibió</dt><dd>" + D.person(PU.by).name + "</dd>" +
      "<dt>Productos</dt><dd>" + FB.thousands(units()) + " un. en " + PU.lines.length + " renglones</dd>" +
      (PU.order ? '<dt>Pedido</dt><dd><a class="link" href="../purchase-order/index.html?po=' + PU.order + '">N.º ' + PU.order + "</a></dd>" : "<dt>Pedido</dt><dd>Sin pedido</dd>");
    var html = '<div class="card"><div class="card-body"><div><div class="t-section">' + sup.name + '</div><div class="quiet">' + FB.icon("phone", "icon-s") + " " + sup.phone + '</div></div><dl class="facts">' + facts + "</dl></div></div>";
    if (debtOk() && PU.doc === "factura" && !PU.voided) {
      var pays = PAYMENTS[PU.id] || [];
      html += '<div class="card"><div class="card-head"><span class="t-section">La deuda de esta factura</span></div><div class="card-body"><div class="acc">' +
        '<div class="acc-line"><span>Total</span><span class="v num">' + FB.money(PU.total, { decimals: 2 }) + "</span></div>" +
        pays.map(function (p) { return '<div class="acc-line"><span>' + p[0] + " · " + p[1] + " · " + D.person(p[3]).short + '</span><span class="v num">−' + FB.money(p[2], { decimals: 2 }) + "</span></div>"; }).join("") +
        '<div class="acc-line tot"><span>' + (owed() ? "Debe" : "Pagada") + '</span><span class="v num">' + (owed() ? FB.money(owed(), { decimals: 2 }) : '<span class="pill success">' + FB.icon("check", "icon-s") + "Pagada</span>") + "</span></div></div>" +
        '<a class="btn btn-plain block" href="../supplier-account/index.html?sup=' + PU.sup + '">' + FB.icon("wallet", "icon-s") + "Su cuenta" + "</a></div></div>";
    }
    s.innerHTML = html; FB.decorate(s);
  }
  function render() { renderHead(); renderMain(); renderSide(); }

  function before() {
    FB.dialog({ size: "", icon: "history", title: "Lo que había antes de corregirla", subtitle: "Compra N.º " + PU.id + " · corregida el " + PU.corrected[1],
      body: '<div class="acc"><div class="acc-line"><span>Látex interior blanco mate 4 L</span><span class="v num">6 un. → 8 un.</span></div><div class="acc-line"><span>Aguarrás mineral 1 L</span><span class="v num">$ 3.700 → $ 3.900</span></div><div class="acc-line tot"><span>Total de la factura</span><span class="v num">$ 361.900 → $ 412.300</span></div></div>',
      foot: '<span class="spacer"></span><button class="btn btn-primary" data-close>Listo</button>' });
  }
  function voidIt() {
    var u = units(), debt = PU.doc === "factura" ? owed() : 0;
    var body = FB.h('<div style="display:grid;gap:12px"><p class="t-body" style="margin:0">Resta del stock lo que sumó' + (PU.doc === "factura" ? " y saca su factura de la deuda" : "") + '. <button class="help-q" data-help="Queda en la lista, marcada «Anulada».">?</button></p>' +
      (PU.paid ? '<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<div class="grow">Tiene ' + FB.money(PU.paid, { decimals: 2 }) + " pagados: el pago queda a favor en la cuenta de " + D.sup(PU.sup).name + ".</div></div>" : "") +
      '<div class="field"><label for="pu-why">Motivo <span class="optional">opcional</span></label><input id="pu-why" class="input" placeholder="Por ejemplo: se cargó dos veces"></div></div>');
    var d = FB.dialog({ size: "", icon: "ban", tone: "error", title: "Anular la compra N.º " + PU.id, subtitle: D.sup(PU.sup).name + " · " + D.docLabel(PU), body: body, focus: "#pu-why",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Volver <span class="hint">Esc</span></button><button class="btn btn-danger" data-act="ok" data-key="A">' + FB.icon("ban", "icon-s") + "Anular y restar " + FB.thousands(u) + (u === 1 ? " unidad" : " unidades") + " del stock" + (debt && debtOk() ? " y " + FB.money(debt, { decimals: 2 }) + " de la deuda" : "") + "</button>" });
    $('[data-act="ok"]', d.el).addEventListener("click", function () {
      var b = this;
      FB.busy(b, 600, null, function () {
        d.close("ok"); PU.voided = ["lf", "hoy 11:40", $("#pu-why", d.el).value]; render();
        FB.toast("Anulaste la compra N.º " + PU.id, { ok: true, undo: function () { delete PU.voided; render(); } });
      });
    });
  }
  function joinInvoice() {
    var others = D.purchases.filter(function (x) { return x.sup === PU.sup && x.doc === "remito" && x.id !== PU.id && !x.voided; });
    var body = FB.h('<div style="display:grid;gap:14px">' +
      '<div class="pu-join-photo"><button class="btn" data-act="photo">' + FB.icon("camera", "icon-s") + 'Con la foto de la factura</button><span class="t-detail">o cargala a mano:</span></div>' +
      '<div class="pu-join-fields"><div class="field"><label>Tipo</label><select class="select" id="pj-t"><option>Factura A</option><option>Factura B</option><option>Factura C</option></select></div>' +
      '<div class="field"><label for="pj-n">Número</label><input id="pj-n" class="input num" placeholder="0001-00001234"><div class="error-text" data-ne hidden></div></div>' +
      '<div class="field"><label for="pj-d">Fecha</label><input id="pj-d" class="input num" value="08/12/2026"></div>' +
      (costs() || debtOk() ? '<div class="field"><label for="pj-tot">Total</label><div class="input-group"><span class="affix">$</span><input id="pj-tot" class="input num" placeholder="0"></div></div>' : "") + "</div>" +
      '<div class="field"><div class="label">¿Qué remitos cubre esta factura?</div><div class="pu-remitos">' +
      [PU].concat(others).map(function (x, i) { return '<label class="check check-row"><input type="checkbox" ' + (i === 0 ? "checked disabled" : "") + ' data-rem="' + x.id + '"><span style="flex:1"><span class="t-row">' + D.docLabel(x) + '</span><span class="t-detail"> · compra N.º ' + x.id + " · " + x.date + " · " + x.units + " un.</span></span></label>"; }).join("") + "</div></div>" +
      '<div data-diff></div></div>');
    var d = FB.dialog({ size: "lg", icon: "link", title: "Unirle la factura", subtitle: D.sup(PU.sup).name + " · " + D.docLabel(PU), body: body, focus: "#pj-n",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-act="ok" data-key="U">' + FB.icon("link", "icon-s") + "Unir y sumar a la deuda</button>" });
    function diff() {
      var tot = parseFloat(($("#pj-tot", d.el) || { value: "" }).value.replace(/\./g, "")) || 0;
      var picked = $$("[data-rem]:checked", d.el).map(function (c) { return c.dataset.rem; });
      $("[data-diff]", d.el).innerHTML = tot ? '<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<div class="grow"><b>Diferencias con lo recibido:</b><br>La factura trae 6 «Tarugo para durlock 8 mm × 50» y en el remito llegaron 5.<br>' + (picked.length > 1 ? "Los " + picked.length + " remitos suman " : "El remito suma ") + FB.money(picked.length > 1 ? 61740 : 43560, { decimals: 2 }) + " a precio de lista; la factura dice " + FB.money(tot, { decimals: 2 }) + ".</div></div>" : "";
    }
    $$("input", d.el).forEach(function (i) { i.addEventListener("input", diff); i.addEventListener("change", diff); });
    $('[data-act="photo"]', d.el).addEventListener("click", function () { var b = this; FB.busy(b, 1200, "Leyendo…", function () { $("#pj-n", d.el).value = "0001-00004533"; var t = $("#pj-tot", d.el); if (t) t.value = "62.900"; diff(); FB.toast("Se leyó la factura: revisá los datos", { icon: "sparkles" }); }); });
    $('[data-act="ok"]', d.el).addEventListener("click", function () {
      var n = $("#pj-n", d.el).value.trim(), e = $("[data-ne]", d.el);
      if (!n) { e.innerHTML = FB.icon("circle-alert", "icon-s") + "Escribí el número de la factura."; e.hidden = false; return; }
      if (n === "0001-00004509") { e.innerHTML = FB.icon("circle-alert", "icon-s") + "Ya está en la compra N.º 0465."; e.hidden = false; return; }
      d.close("ok"); PU.noInvoice = false; PU.doc = "factura"; PU.type = "A"; PU.number = n; PU.term = 30; PU.due = "07/01"; PU.total = 62900; PU.paid = 0; render();
      FB.toast("Uniste la factura " + n + ": suma " + FB.money(62900, { decimals: 2 }) + " a la deuda", { ok: true });
    });
  }
  function joinLine(i) {
    var l = PU.lines[i];
    var body = FB.h('<div style="display:grid;gap:10px"><div class="t-detail">Renglón: <b>' + FB.esc(l.noProduct) + "</b> · " + FB.qty(l.got, "un.") + '</div><label class="search" for="pl-q"><i class="icon" data-icon="search"></i><input id="pl-q" placeholder="Buscá el producto" autocomplete="off" value="tarugo"></label><div data-pl style="display:grid;gap:6px"></div><div class="t-detail">Al unirlo, suma ' + FB.qty(l.got, "un.") + " al stock de ese producto.</div></div>");
    var d = FB.dialog({ size: "", icon: "link", title: "Unir a su producto", body: body, focus: "#pl-q", foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button>' });
    function paint() {
      var t = $("#pl-q", d.el).value;
      $("[data-pl]", d.el).innerHTML = D.products.filter(function (p) { return D.matches(p, t); }).slice(0, 5).map(function (p) { return '<button class="motive" data-pp="' + p.id + '">' + D.thumb(p) + '<span style="flex:1;text-align:left"><span class="t-row" style="display:block">' + FB.esc(p.desc) + '</span><span class="t-detail">' + FB.esc(p.brand + " · " + p.code) + "</span></span></button>"; }).join("") || '<div class="t-detail">Ningún producto. Si no existe, dalo de alta en el catálogo y volvé.</div>';
      $$("[data-pp]", d.el).forEach(function (b) { b.addEventListener("click", function () { d.close("ok"); var prev = l.noProduct; l.pid = b.dataset.pp; l.noProduct = null; l.joined = true; l.fresh = true; render(); FB.toast("Lo uniste a " + D.prod(l.pid).desc + ": sumó " + FB.qty(l.got, "un.") + " al stock", { ok: true, undo: function () { l.pid = null; l.noProduct = prev; l.joined = false; render(); } }); }); });
    }
    $("#pl-q", d.el).addEventListener("input", paint); paint();
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    render();
    D.urlState("pu", "La compra", "pu", [["0467", "N.º 0467 · Factura, contra pedido"], ["0466", "N.º 0466 · Remito, falta la factura"], ["0463", "N.º 0463 · Corregida y pagada"], ["0459", "N.º 0459 · Pagada en parte"], ["0460", "N.º 0460 · Anulada"]], "0467");
    D.permState([["costs", "Sin «Ver costos»"], ["supplierDebt", "Sin «Ver la deuda con proveedores»"], ["voidPurchases", "Sin «Anular compras»"], ["receiveGoods,voidPurchases,costs,supplierDebt", "Solo mirar"]]);
  });
})();
