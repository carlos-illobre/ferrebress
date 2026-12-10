/* La compra en el celular (11 · pantalla 6). Arriba, los avisos (anulada, corregida, falta la factura, sin mandar) y
   el comprobante; después los renglones, los importes y la deuda de su factura. Abajo, lo que se hace: unirle la
   factura si vino con remito, corregirla; anular va en «…».
   Estados: ?pu=0467 | 0466 (remito, falta la factura) | 0463 (corregida y pagada) | 0459 (pagada en parte) | 0460 (anulada). */
(function () {
  "use strict";
  var D = window.DEPOT, PD = window.PD;
  var src = D.purchase(D.q.get("pu") || "0467") || D.purchase("0467");
  var PU = JSON.parse(JSON.stringify(src));
  if (!PU.lines) {
    var mine = D.products.filter(function (p) { return p.sup === PU.sup; }).slice(0, 3);
    PU.lines = mine.map(function (p, i) { return { pid: p.id, code: p.code, qty: [12, 6, 10][i], got: [12, 6, 10][i], price: p.cost }; });
  }
  var PAYMENTS = { "0463": [["Transferencia", "05/12", 412300, "lf"]], "0459": [["Saldo a favor del pago del 28/10", "20/11", 4400, "lf"], ["Efectivo", "20/11", 50000, "lf"]] };
  document.body.dataset.title = "Compra N.º " + PU.id;

  PD.scaffold({ head: PD.MORE_BTN, bar: '<div data-bar></div>', main: '<div class="pu" data-main></div>' });

  var FB, $, $$;
  function costs() { return D.can("costs") && PU.lines.some(function (l) { return l.price; }); }
  function debtOk() { return D.can("supplierDebt"); }
  function P(l) { return l.pid ? D.anyProd(l.pid) : null; }
  function units() { return PU.lines.reduce(function (a, l) { return a + (l.pid ? l.got : 0); }, 0); }
  function owed() { return (PU.total || 0) - (PU.paid || 0); }

  function renderBar() {
    var bar = $("[data-bar]"), html = "";
    if (!PU.voided && D.can("receiveGoods")) {
      html = '<div class="dp-ab-acts">' + (PU.noInvoice ? '<button class="btn" data-act="fix">' + FB.icon("pencil", "icon-s") + 'Corregir</button><button class="btn btn-primary" data-act="join" data-net style="flex:1.6">' + FB.icon("link", "icon-s") + "Unirle la factura</button>"
        : '<button class="btn" data-act="fix">' + FB.icon("pencil", "icon-s") + "Corregir la compra</button>") + "</div>";
    }
    bar.innerHTML = html; bar.hidden = !html; FB.decorate(bar);
    var b;
    if ((b = $('[data-act="fix"]', bar))) b.addEventListener("click", function () { PD.go("receive-goods", "rg=correct&pu=" + PU.id); });
    if ((b = $('[data-act="join"]', bar))) b.addEventListener("click", joinInvoice);
  }
  function renderMain() {
    var m = $("[data-main]"), sup = D.sup(PU.sup), html = "";
    if (PU.voided) html += '<div class="notice error">' + FB.icon("ban", "icon") + '<div class="grow"><b>Anulada</b> por ' + D.person(PU.voided[0]).name.split(" ")[0] + " el " + PU.voided[1] + ". Motivo: " + (PU.voided[2] ? "«" + FB.esc(PU.voided[2]) + "»" : "sin motivo") + ". No suma stock ni deuda.</div></div>";
    if (PU.corrected) html += '<div class="notice info">' + FB.icon("pencil", "icon") + '<div class="grow">Corregida por ' + D.person(PU.corrected[0]).name.split(" ")[0] + " el " + PU.corrected[1] + '.<div class="actions"><button class="btn sm" data-act="before">Ver lo que había</button></div></div></div>';
    if (PU.noInvoice && !PU.voided) html += '<div class="notice urgent">' + FB.icon("file-text", "icon") + '<div class="grow"><b>Falta la factura</b></div><button class="help-q" data-help="Vino con remito: suma stock pero todavía no suma deuda." data-help-title="Falta la factura">?</button></div>';
    if (PU.offlineOnly) html += '<div class="notice urgent">' + FB.icon("wifi-off", "icon") + '<div class="grow"><b>Sin mandar</b></div><button class="help-q" data-help="' + "Se cargó sin conexión en el celular de " + D.person(PU.by).name.split(" ")[0] + ': sale sola cuando vuelva la conexión." data-help-title="Sin mandar">?</button></div>';
    var facts = "<dt>Comprobante</dt><dd>" + D.docLabel(PU).replace(/ (\d{4}-)/, "<br>$1") + "</dd><dt>Fecha</dt><dd>" + PU.date + "</dd>" +
      "<dt>Pedido</dt><dd>" + (PU.order ? '<a class="link" href="#" data-po="' + PU.order + '">N.º ' + PU.order + "</a>" : "Sin pedido") + "</dd>";
    var more = (PU.doc === "factura" ? "<dt>Plazo</dt><dd>" + D.termLabel(PU.term) + "</dd><dt>Vence</dt><dd>" + PU.due + (owed() && (PU.id === "0462" || PU.id === "0459") ? ' <span class="pill sm error">vencida</span>' : "") + "</dd>" : "") +
      "<dt>La recibió</dt><dd>" + D.person(PU.by).name + "</dd>" +
      "<dt>Productos</dt><dd>" + FB.thousands(units()) + " un. · " + PU.lines.length + " renglones</dd>";
    html += '<section class="card pu-card' + (PU.voided ? " is-voided" : "") + '"><div class="po-sup"><span class="tile">' + FB.icon("truck", "icon") + '</span><span class="grow"><span class="t-section">' + sup.name + '</span><span class="t-detail">' + sup.phone + '</span></span></div><dl class="facts">' + facts + '</dl><details class="disclosure pu-more"><summary>Más datos<span class="sum-val">' + (PU.doc === "factura" ? "vence " + PU.due + (owed() && (PU.id === "0462" || PU.id === "0459") ? ' <span class="pill sm error">vencida</span>' : "") : "") + '</span></summary><div class="disclosure-body"><dl class="facts">' + more + "</dl></div></details></section>";
    html += '<div class="po-lh"><span class="t-section">Lo que llegó</span><span class="quieter">' + PU.lines.length + " renglones</span></div><div class=\"list\">" + PU.lines.map(function (l, i) {
      var p = P(l), u = p ? p.unit : "un.", marks = [];
      if (l.notOrdered) marks.push('<span class="pill sm outline">no pedido</span>');
      if (l.noProduct) marks.push('<span class="pill sm outline">sin producto</span>');
      if (costs() && p && l.price && p.cost && l.price !== p.cost) marks.push('<span class="pill sm urgent">' + FB.icon("trending-up", "icon-s") + (l.price > p.cost ? "más caro" : "más barato") + " que la lista</span>");
      if (l.joined) marks.push('<span class="pill sm success">' + FB.icon("link", "icon-s") + "unido hoy</span>");
      return '<div class="item has-thumb pu-line' + (l.fresh ? " dp-row is-fresh" : "") + '">' + (p ? D.thumb(p, "thumb") : '<span class="thumb rg-nothumb">' + FB.icon("package", "icon") + "</span>") +
        '<span class="main"><span class="t-row clamp-2">' + FB.esc(p ? p.desc : l.noProduct) + '</span><span class="t-detail">' + "Cód. prov. <span style=\"white-space:nowrap\">" + l.code + "</span>" + (p ? "" : " · no sumó stock") + "</span>" +
        (costs() && l.price ? '<span class="t-detail num">' + PD.cents(l.price) + " c/u" + (p && p.cost && l.price !== p.cost ? " · lista " + PD.cents(p.cost) : "") + "</span>" : "") +
        (marks.length ? '<span class="pills">' + marks.join("") + "</span>" : "") +
        (l.broken ? '<a class="link t-detail" href="#" data-go="faulty">' + FB.qty(l.broken, u) + " rotos · en Fallados</a>" : "") +
        (!p && D.can("receiveGoods") && !PU.voided ? '<span><button class="btn sm" data-joinline="' + i + '" data-net>' + FB.icon("link", "icon-s") + "Unir a su producto</button></span>" : "") + "</span>" +
        '<span class="end"><span class="num po-q">' + FB.qty(l.got, u) + "</span>" + (costs() && l.price ? '<small class="num">' + PD.cents(l.price * l.got) + "</small>" : "") + "</span></div>";
    }).join("") + "</div>";
    if (costs() && PU.net) {
      var net = PU.lines.reduce(function (a, l) { return a + (l.price || 0) * l.got; }, 0);
      html += '<section class="card pu-card"><div class="acc"><div class="acc-line"><span>Neto</span><span class="v num">' + PD.cents(PU.net) + '</span></div><div class="acc-line"><span>IVA 21 %</span><span class="v num">' + PD.cents(PU.vat21) + '</span></div><div class="acc-line"><span>Otros impuestos</span><span class="v num">' + PD.cents(PU.other) + '</span></div><div class="acc-line tot"><span>Total de la factura</span><span class="v num">' + PD.cents(PU.total) + "</span></div></div>" +
        (net !== PU.net ? '<p class="t-detail" style="margin:0">Los renglones suman ' + PD.cents(net) + " de neto.</p>" : "") + "</section>";
    }
    if (debtOk() && PU.doc === "factura" && !PU.voided) {
      var pays = PAYMENTS[PU.id] || [];
      html += '<div class="po-lh"><span class="t-section">La deuda de esta factura</span></div><section class="card pu-card"><div class="acc"><div class="acc-line"><span>Total</span><span class="v num">' + FB.money(PU.total, { decimals: 2 }) + "</span></div>" +
        pays.map(function (p) { return '<div class="acc-line"><span>' + p[0] + '<small class="t-detail" style="display:block">' + p[1] + " · " + D.person(p[3]).short + '</small></span><span class="v num">−' + FB.money(p[2], { decimals: 2 }) + "</span></div>"; }).join("") +
        '<div class="acc-line tot"><span>' + (owed() ? "Debe" : "Pagada") + '</span><span class="v num">' + (owed() ? FB.money(owed(), { decimals: 2 }) : '<span class="pill success">' + FB.icon("check", "icon-s") + "Pagada</span>") + "</span></div></div>" +
        '<button class="btn btn-soft block" data-sup="' + PU.sup + '">' + FB.icon("wallet", "icon-s") + "Ver la cuenta de " + sup.name + "</button></section>";
    }
    m.innerHTML = html; FB.decorate(m);
    var b;
    if ((b = $('[data-act="before"]', m))) b.addEventListener("click", before);
    $$("[data-joinline]", m).forEach(function (x) { x.addEventListener("click", function () { joinLine(+x.dataset.joinline); }); });
    $$("[data-po]", m).forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); PD.go("purchase-order", "po=" + a.dataset.po); }); });
    $$("[data-sup]", m).forEach(function (a) { a.addEventListener("click", function () { PD.go("supplier-account", "sup=" + a.dataset.sup); }); });
    PU.lines.forEach(function (l) { delete l.fresh; });
  }
  function render() { renderBar(); renderMain(); }

  function before() {
    FB.sheet({ icon: "history", title: "Lo que había", subtitle: "Antes de corregirla el " + PU.corrected[1],
      body: '<div class="acc"><div class="acc-line"><span>Látex interior blanco mate 4 L</span><span class="v num">6 → 8 un.</span></div><div class="acc-line"><span>Aguarrás mineral 1 L</span><span class="v num">$ 3.700 → $ 3.900</span></div><div class="acc-line tot"><span>Total de la factura</span><span class="v num">$ 361.900 → $ 412.300</span></div></div>' });
  }
  function voidIt() {
    if (FB.offline()) return;
    var u = units(), debt = PU.doc === "factura" ? owed() : 0;
    var s = FB.sheet({ icon: "ban", tone: "error", title: "Anular la compra N.º " + PU.id, subtitle: D.sup(PU.sup).name + " · " + D.docLabel(PU), footClass: "stack-foot",
      body: '<div class="stack-lg"><p class="t-body" style="margin:0">La deja sin efecto: resta del stock lo que sumó' + (PU.doc === "factura" ? " y saca su factura de la deuda" : "") + ". Queda en la lista, marcada «Anulada».</p>" +
        (PU.paid ? '<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<div class="grow">Tiene ' + FB.money(PU.paid, { decimals: 2 }) + " pagados: quedan a favor en la cuenta de " + D.sup(PU.sup).name + ".</div></div>" : "") +
        '<div class="field"><label for="pu-why">Motivo <span class="optional">opcional</span></label><input id="pu-why" class="input" placeholder="Ej.: se cargó dos veces"></div></div>',
      foot: '<button class="btn btn-plain" data-close>Volver</button><button class="btn btn-danger" data-a="ok" style="white-space:normal;height:auto;min-height:52px;padding-block:10px">' + FB.icon("ban", "icon-s") + "Anular y restar " + FB.thousands(u) + (u === 1 ? " unidad" : " unidades") + " del stock" + (debt && debtOk() ? " y " + FB.money(debt, { decimals: 2 }) + " de la deuda" : "") + "</button>" });
    FB.decorate(s.el);
    $('[data-a="ok"]', s.el).addEventListener("click", function () {
      FB.busy(this, 600, null, function () {
        s.close("ok"); PU.voided = ["lf", "hoy 11:40", $("#pu-why", s.el).value]; render();
        FB.toast("Anulaste la compra N.º " + PU.id, { ok: true, undo: function () { delete PU.voided; render(); } });
      });
    });
  }
  function joinInvoice() {
    var others = D.purchases.filter(function (x) { return x.sup === PU.sup && x.doc === "remito" && x.id !== PU.id && !x.voided; });
    var s = FB.sheet({ icon: "link", title: "Unirle la factura", subtitle: D.sup(PU.sup).name + " · " + D.docLabel(PU), size: "full",
      body: '<div class="stack-lg"><button class="btn btn-dark block lg" data-a="photo">' + FB.icon("camera", "icon") + 'Sacar foto de la factura</button><div class="t-detail" style="text-align:center">o cargala a mano</div>' +
        '<div class="field"><label>Tipo</label><div class="segmented block" data-t><button class="is-selected">Factura A</button><button>Factura B</button><button>Factura C</button></div></div>' +
        '<div class="field"><label for="pj-n">Número</label><input id="pj-n" class="input num" inputmode="numeric" placeholder="0001-00001234" style="text-align:left"><div class="error-text" data-ne hidden></div></div>' +
        '<div class="rg-two"><div class="field"><label for="pj-d">Fecha</label><input id="pj-d" class="input num" inputmode="numeric" value="08/12/2026" style="text-align:left"></div>' +
        (costs() || debtOk() ? '<div class="field"><label for="pj-tot">Total</label><div class="input-group"><span class="affix">$</span><input id="pj-tot" class="input num" inputmode="decimal" placeholder="0"></div></div>' : "") + "</div>" +
        '<div class="field"><label>¿Qué remitos cubre?</label><div class="card">' + [PU].concat(others).map(function (x, i) { return '<label class="ck"><input type="checkbox" ' + (i === 0 ? "checked disabled" : "") + ' data-rem="' + x.id + '"><span class="grow"><span class="t-row">' + D.docLabel(x) + '</span><span class="t-detail">Compra N.º ' + x.id + " · " + x.date + " · " + x.units + " un.</span></span></label>"; }).join("") + "</div></div>" +
        '<div data-diff></div></div>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok">' + FB.icon("link", "icon-s") + "Unir y sumar a la deuda</button>" });
    FB.decorate(s.el);
    $$("[data-t] button", s.el).forEach(function (b) { b.addEventListener("click", function () { $$("[data-t] button", s.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); }); });
    function diff() {
      var t = $("#pj-tot", s.el), tot = t ? parseFloat(t.value.replace(/\./g, "")) || 0 : 0;
      var picked = $$("[data-rem]:checked", s.el).length;
      $("[data-diff]", s.el).innerHTML = tot ? '<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<div class="grow"><b>Diferencias con lo recibido:</b><br>La factura trae 6 «Tarugo para durlock 8 mm × 50» y en el remito llegaron 5.<br>' + (picked > 1 ? "Los " + picked + " remitos suman " : "El remito suma ") + FB.money(picked > 1 ? 61740 : 43560, { decimals: 2 }) + " a precio de lista; la factura dice " + FB.money(tot, { decimals: 2 }) + ".</div></div>" : "";
      FB.decorate($("[data-diff]", s.el));
    }
    $$("input", s.el).forEach(function (i) { i.addEventListener("input", diff); i.addEventListener("change", diff); });
    $('[data-a="photo"]', s.el).addEventListener("click", function () { FB.busy(this, 1200, "Leyendo la foto…", function () { $("#pj-n", s.el).value = "0001-00004533"; var t = $("#pj-tot", s.el); if (t) t.value = "62.900"; diff(); FB.toast("Se leyó la factura: revisá los datos", { icon: "sparkles" }); }); });
    $('[data-a="ok"]', s.el).addEventListener("click", function () {
      var n = $("#pj-n", s.el).value.trim(), e = $("[data-ne]", s.el);
      if (!n) { e.innerHTML = FB.icon("circle-alert", "icon-s") + "Escribí el número de la factura."; e.hidden = false; return; }
      if (n === "0001-00004509") { e.innerHTML = FB.icon("circle-alert", "icon-s") + "Ya está en la compra N.º 0465."; e.hidden = false; return; }
      s.close("ok"); PU.noInvoice = false; PU.doc = "factura"; PU.type = "A"; PU.number = n; PU.term = 30; PU.due = "07/01"; PU.total = 62900; PU.paid = 0; render();
      FB.toast("Uniste la factura: suma " + FB.money(62900, { decimals: 2 }) + " a la deuda", { ok: true });
    });
  }
  function joinLine(i) {
    var l = PU.lines[i];
    PD.pickFrom({ title: "Unir a su producto", subtitle: FB.esc(l.noProduct) + " · " + FB.qty(l.got, "un."), icon: "link", search: "Buscá el producto",
      intro: "Al unirlo, suma " + FB.qty(l.got, "un.") + " al stock de ese producto. Si no existe, dalo de alta en el catálogo y volvé.",
      items: D.products.filter(function (p) { return !p.gone; }).map(function (p) { return { value: p.id, label: p.desc, sub: p.brand + " · " + p.code, icon: "package" }; }),
      onPick: function (it) { var prev = l.noProduct; l.pid = it.value; l.noProduct = null; l.joined = true; l.fresh = true; render(); FB.toast("Lo uniste: sumó " + FB.qty(l.got, "un.") + " al stock", { ok: true, undo: function () { l.pid = null; l.noProduct = prev; l.joined = false; render(); } }); } });
  }
  function screenMenu() {
    var items = [];
    if (!PU.voided && D.can("receiveGoods")) items.push({ icon: "pencil", label: "Corregir la compra", sub: "Antes de confirmar ves lo que cambia", onClick: function () { PD.go("receive-goods", "rg=correct&pu=" + PU.id); } });
    if (PU.noInvoice && !PU.voided && D.can("receiveGoods")) items.push({ icon: "link", label: "Unirle la factura", net: true, onClick: joinInvoice });
    if (PU.order) items.push({ icon: "clipboard-list", label: "Ver el pedido N.º " + PU.order, onClick: function () { PD.go("purchase-order", "po=" + PU.order); } });
    if (debtOk()) items.push({ icon: "wallet", label: "Ver la cuenta de " + D.sup(PU.sup).name, onClick: function () { PD.go("supplier-account", "sup=" + PU.sup); } });
    if (!PU.voided && D.can("voidPurchases")) items.push("sep", { icon: "ban", label: "Anular la compra", sub: "Resta lo que sumó al stock y a la deuda", danger: true, net: true, onClick: voidIt });
    FB.menu({ title: "Compra N.º " + PU.id, subtitle: D.sup(PU.sup).name, items: items });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    $('[data-act="screen-more"]').addEventListener("click", screenMenu);
    render();
    PD.state("pu", "La compra", "pu", [["0467", "N.º 0467 · Factura, contra pedido"], ["0466", "N.º 0466 · Remito, falta la factura"], ["0463", "N.º 0463 · Corregida y pagada"], ["0459", "N.º 0459 · Pagada en parte"], ["0460", "N.º 0460 · Anulada"]], "0467");
    D.permState([["costs", "Sin «Ver costos»"], ["supplierDebt", "Sin «Ver la deuda con proveedores»"], ["voidPurchases", "Sin «Anular compras»"], ["receiveGoods,voidPurchases,costs,supplierDebt", "Solo mirar"]]);
  });
})();
