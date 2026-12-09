/* El proveedor en el celular (11 · pantalla 8, secciones 8 y 9). Arriba su contacto y lo que se le debe; después
   «Facturas» o «Pagos y notas de crédito»; abajo, «Nota de crédito» y «Anotar un pago». El plazo, en «…».
   Estados: ?sup=bul|hid|pin|ele|her|r3 · ?tab=invoices|payments · ?credit=f1 (viene de Fallados, «Lo pagó»). */
(function () {
  "use strict";
  var D = window.DEPOT, PD = window.PD;
  var SUP = D.sup(D.q.get("sup") || "bul") || D.sup("bul");
  document.body.dataset.title = SUP.name;
  var DUE_IN = { "0465": 20, "0464": 48, "0462": -20, "0461": 9, "0459": -5, "0467": 27, "0463": 12 };
  var INV = D.purchases.filter(function (p) { return p.sup === SUP.id && p.doc === "factura" && !p.voided; }).map(function (p) { return { id: p.id, label: "Factura " + p.type + " " + p.number, date: p.date, total: p.total, paid: p.paid, due: p.due, dueIn: DUE_IN[p.id] }; });
  if (SUP.id === "bul") INV.push({ id: "0441", label: "Factura A 0001-00004471", date: "02/10", total: 120000, paid: 120000, due: "01/11", dueIn: -37 });
  INV.sort(function (a, b) { var oa = a.total - a.paid > 0 ? 0 : 1, ob = b.total - b.paid > 0 ? 0 : 1; return oa - ob || a.dueIn - b.dueIn; });
  var NOINV = D.purchases.filter(function (p) { return p.sup === SUP.id && p.noInvoice; });
  var PAY = {
    bul: [
      { id: "p4", kind: "pay", date: "20/11", amount: 50000, how: "Efectivo", to: [["Factura A 0001-00004488", 50000]], who: "lf" },
      { id: "n2", kind: "credit", date: "12/11", amount: 8400, number: "NC A 0001-00000212", faulty: "3 tarugos S8 × 100 fallados", to: [["Factura A 0001-00004471", 8400]], who: "lf" },
      { id: "p3", kind: "pay", date: "10/11", amount: 30000, how: "Transferencia", to: [], who: "ag", voided: ["lf", "10/11 18:20", "Se cargó dos veces"] },
      { id: "p2", kind: "pay", date: "28/10", amount: 116000, how: "Transferencia", discount: 4000, to: [["Factura A 0001-00004471", 111600]], favor: 4400, favorUsed: "Factura A 0001-00004488", who: "lf" }
    ],
    pin: [{ id: "p9", kind: "pay", date: "05/12", amount: 430300, how: "Transferencia", to: [["Factura A 0007-00002291", 412300]], favor: 18000, who: "lf" }],
    hid: [], ele: [], her: [], r3: []
  }[SUP.id] || [];
  var FAULTY = { bul: [["f1", "plugs", 2, "02/12"], ["f2", "screws", 1, "28/11"]], hid: [["f3", "faucet", 2, "20/11"], ["f4", "valve", 1, "01/12"]], ele: [["f5", "lamp", 4, "30/11"]], her: [["f6", "tape", 1, "06/12"]] }[SUP.id] || [];
  var S = { tab: D.q.get("tab") === "payments" ? "payments" : "invoices", favor: SUP.id === "pin" ? 18000 : 0 };

  PD.scaffold({ head: PD.MORE_BTN, bar: '<div data-bar></div>', main: '<div class="sa" data-top></div><div class="segmented block sa-tabs" data-tabs><button data-tab="invoices">Facturas</button><button data-tab="payments">Pagos y notas</button></div><div data-body></div>' });

  var FB, $, $$;
  function canPay() { return D.can("supplierPayments"); }
  function owed() { return INV.reduce(function (a, i) { return a + i.total - i.paid; }, 0); }
  function overdue() { return INV.filter(function (i) { return i.dueIn < 0 && i.total > i.paid; }).reduce(function (a, i) { return a + i.total - i.paid; }, 0); }
  function num(v) { return parseFloat(String(v).replace(/\./g, "").replace(",", ".")) || 0; }

  function renderBar() {
    var bar = $("[data-bar]");
    bar.innerHTML = canPay() ? '<div class="dp-ab-acts"><button class="btn" data-act="credit" data-net>' + FB.icon("receipt", "icon-s") + 'Nota de crédito</button><button class="btn btn-primary" data-act="pay" data-net style="flex:1.3">' + FB.icon("hand-coins", "icon-s") + "Anotar un pago</button></div>" : "";
    bar.hidden = !canPay(); FB.decorate(bar);
    var b;
    if ((b = $('[data-act="pay"]', bar))) b.addEventListener("click", pay);
    if ((b = $('[data-act="credit"]', bar))) b.addEventListener("click", function () { credit(); });
  }
  function renderTop() {
    var t = $("[data-top]"), o = owed(), ov = overdue();
    t.innerHTML = '<div class="dp-hero"><div class="t-label">' + (o ? "Se le debe" : "No se le debe nada") + '</div><div class="n num">' + FB.money(o, { decimals: 2 }) + '</div></div>' +
      '<div class="sd-sub">' + (ov ? '<span class="pill error">' + FB.icon("clock", "icon-s") + FB.money(ov, { decimals: 2 }) + " vencido</span>" : "") +
      (S.favor ? '<span class="quiet">A favor <b class="num">' + FB.money(S.favor, { decimals: 2 }) + '</b> · sobró del pago del 05/12 <button class="help-q" data-help="Se aplica solo a sus facturas, de la más vieja a la más nueva, y a las que se carguen después." data-help-title="Saldo a favor">?</button></span>' : "") + "</div>" +
      '<section class="card sa-card"><div class="po-sup"><span class="tile">' + FB.icon("truck", "icon") + '</span><span class="grow"><span class="t-row num">' + SUP.phone + '</span><span class="quieter">' + (SUP.contact ? SUP.contact + " · " : "") + "plazo " + D.termLabel(SUP.term).toLowerCase() + '</span></span><a class="btn btn-soft btn-icon" href="#" data-act="call" aria-label="Llamar">' + FB.icon("phone", "icon") + "</a></div></section>";
    FB.decorate(t);
    $('[data-act="call"]', t).addEventListener("click", function (e) { e.preventDefault(); FB.toast("Llamando a " + SUP.name + "…", { icon: "phone" }); });
  }
  function renderBody() {
    $$("[data-tab]").forEach(function (b) { b.classList.toggle("is-selected", b.dataset.tab === S.tab); });
    var body = $("[data-body]"), html;
    if (S.tab === "invoices") {
      html = INV.length ? '<div class="list">' + INV.map(function (i) {
        var left = i.total - i.paid;
        return '<button class="item sa-row" data-pu="' + i.id + '"><span class="main"><span class="t-row num">' + i.label.replace("Factura ", "Fact. ") + '</span><span class="t-detail">Del ' + i.date + " · vence " + i.due + (left && i.dueIn < 0 ? ' · <b class="sa-late">vencida</b>' : "") + "</span>" + (i.paid && left ? '<span class="t-detail">Pagado ' + FB.money(i.paid, { decimals: 2 }) + " de " + FB.money(i.total, { decimals: 2 }) + "</span>" : "") + '</span><span class="end">' + (left ? '<span class="num sa-amt">' + FB.money(left, { decimals: 2 }) + "</span>" : '<span class="pill sm success">' + FB.icon("check", "icon-s") + "Pagada</span>") + "</span>" + FB.icon("chevron-right", "icon chev") + "</button>";
      }).join("") + "</div>" : PD.empty("receipt", "Sin facturas", "");
      if (NOINV.length) html += '<div class="po-lh"><span class="t-section">Con remito, sin factura</span><button class="help-q" data-help="Llegaron con remito: suman stock pero todavía no suman deuda. Al unirle la factura, empiezan a deber." data-help-title="Sin factura">?</button></div><div class="list">' + NOINV.map(function (p) { return '<button class="item sa-row" data-pu="' + p.id + '"><span class="main"><span class="t-row num">' + D.docLabel(p) + '</span><span class="t-detail">' + p.date + " · " + p.units + ' un.</span></span><span class="end"><span class="pill sm urgent">' + FB.icon("file-text", "icon-s") + "Falta la factura</span></span>" + FB.icon("chevron-right", "icon chev") + "</button>"; }).join("") + "</div>";
    } else {
      html = PAY.length ? '<div class="list">' + PAY.map(function (p) {
        return '<div class="item sa-pay' + (p.voided ? " is-voided" : "") + '"><span class="tile ' + (p.kind === "pay" ? "" : "muted") + '">' + FB.icon(p.kind === "pay" ? "hand-coins" : "receipt", "icon") + '</span><span class="main"><span class="t-row">' + (p.kind === "pay" ? "Pago · " + p.how : "Nota de crédito") + '</span><span class="t-detail">' + p.date + " · " + D.person(p.who).short + (p.number ? " · " + p.number.replace("NC ", "") : "") + "</span>" +
          '<span class="t-detail">' + (p.to.length ? "A " + p.to.map(function (x) { return x[0].replace("Factura ", "fact. ") + " (" + FB.money(x[1], { decimals: 2 }) + ")"; }).join(", ") : "No se aplicó a ninguna factura") + (p.discount ? " · desc. pronto pago " + FB.money(p.discount, { decimals: 2 }) : "") + (p.favor ? " · " + FB.money(p.favor, { decimals: 2 }) + " a favor" + (p.favorUsed ? ", ya usado" : "") : "") + (p.faulty ? " · por " + p.faulty : "") + "</span>" +
          (p.voided ? '<span class="pills"><span class="pill sm error">' + FB.icon("ban", "icon-s") + "Anulado</span></span><span class=\"t-detail\">" + D.person(p.voided[0]).name.split(" ")[0] + " el " + p.voided[1] + ": «" + FB.esc(p.voided[2]) + "»</span>" : "") + "</span>" +
          '<span class="end"><span class="num sa-amt">' + FB.money(p.amount, { decimals: 2 }) + "</span>" + (canPay() && !p.voided ? '<button class="btn btn-icon btn-plain sm" data-void="' + p.id + '" aria-label="Más acciones">' + FB.icon("ellipsis", "icon") + "</button>" : "") + "</span></div>";
      }).join("") + "</div>" : PD.empty("hand-coins", "Todavía no hay pagos ni notas de crédito", "");
    }
    body.innerHTML = html; FB.decorate(body);
    $$("[data-pu]", body).forEach(function (b) { b.addEventListener("click", function () { PD.go("purchase", "pu=" + (b.dataset.pu === "0441" ? "0459" : b.dataset.pu)); }); });
    $$("[data-void]", body).forEach(function (b) { b.addEventListener("click", function () { var p = PAY.filter(function (x) { return x.id === b.dataset.void; })[0]; FB.menu({ title: (p.kind === "pay" ? "Pago del " : "Nota de crédito del ") + p.date, subtitle: FB.money(p.amount, { decimals: 2 }), items: [{ icon: "ban", label: "Anular " + (p.kind === "pay" ? "el pago" : "la nota de crédito"), danger: true, net: true, onClick: function () { voidPay(p.id); } }] }); }); });
  }
  function render() { renderBar(); renderTop(); renderBody(); }

  /* ---------------- Anotar un pago (R8.4 a R8.7) ---------------- */
  function pay() {
    var open_ = INV.filter(function (i) { return i.total > i.paid; }), how = "Transferencia";
    var s = FB.sheet({ icon: "hand-coins", title: "Anotar un pago", subtitle: SUP.name + " · se le debe " + FB.money(owed(), { decimals: 2 }), size: "full",
      body: '<div class="stack-lg"><div class="field"><label for="pp-a">Importe</label><div class="input-group lg sa-big"><span class="affix">$</span><input id="pp-a" class="input num" inputmode="decimal" placeholder="0"></div><div class="error-text" data-ae hidden></div></div>' +
        '<div class="field"><label>Medio</label><div class="segmented block" data-how><button class="is-selected" data-h="Transferencia">Transferencia</button><button data-h="Efectivo">Efectivo</button><button data-h="Cheque">Cheque</button></div></div>' +
        '<div class="sd-two"><div class="field"><label for="pp-d">Fecha</label><input id="pp-d" class="input num" inputmode="numeric" value="08/12/2026" style="text-align:left"></div><div class="field"><label for="pp-x">Desc. pronto pago <span class="optional">opc.</span></label><div class="input-group"><span class="affix">$</span><input id="pp-x" class="input num" inputmode="decimal" placeholder="0"></div></div></div>' +
        '<div class="field"><label>Facturas</label><div class="help" style="margin:0 0 6px">Sin tildar ninguna, va a las más viejas.</div><div class="card">' +
        open_.map(function (i) { return '<label class="ck"><input type="checkbox" data-inv="' + i.id + '"><span class="grow"><span class="t-row num">' + i.label.replace("Factura ", "Fact. ") + '</span><span class="t-detail">Vence ' + i.due + (i.dueIn < 0 ? " · vencida" : "") + '</span><span class="t-detail sa-after" data-after="' + i.id + '"></span></span><span class="end"><b class="num">' + FB.money(i.total - i.paid, { decimals: 2 }) + "</b></span></label>"; }).join("") + "</div></div>" +
        '<div data-pnotes class="stack"></div><div class="field"><label for="pp-n">Nota <span class="optional">opcional</span></label><input id="pp-n" class="input" placeholder="Ej.: número de la transferencia"></div></div>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok">' + FB.icon("check", "icon-s") + '<span data-oklabel>Anotar el pago</span></button>' });
    FB.decorate(s.el);
    setTimeout(function () { $("#pp-a", s.el).focus(); }, 320);
    function plan() {
      var amt = num($("#pp-a", s.el).value) + num($("#pp-x", s.el).value), picked = $$("[data-inv]:checked", s.el).map(function (c) { return c.dataset.inv; });
      var target = picked.length ? open_.filter(function (i) { return picked.indexOf(i.id) >= 0; }) : open_.slice().sort(function (a, b) { return a.dueIn - b.dueIn; });
      var left = amt, res = {};
      target.forEach(function (i) { var o = i.total - i.paid, ap = Math.min(o, left); left -= ap; res[i.id] = { ap: ap, rest: o - ap }; });
      $$("[data-after]", s.el).forEach(function (x) { var r = res[x.dataset.after]; x.innerHTML = amt && r && r.ap ? "→ " + (r.rest ? "queda " + FB.money(r.rest, { decimals: 2 }) : '<b style="color:var(--success-text)">queda pagada</b>') : ""; });
      var notes = "";
      if (how === "Efectivo" && amt) notes += '<div class="notice urgent">' + FB.icon("banknote", "icon") + '<div class="grow">En efectivo: sale de la caja como «Pago a proveedor».</div></div>';
      if (amt && left > 0) notes += '<div class="notice info">' + FB.icon("piggy-bank", "icon") + '<div class="grow">Es más de lo que se debe' + (picked.length ? " en las tildadas" : "") + ": quedan <b>" + FB.money(left, { decimals: 2 }) + "</b> a favor de la ferretería.</div></div>";
      $("[data-pnotes]", s.el).innerHTML = notes; FB.decorate($("[data-pnotes]", s.el));
      $("[data-oklabel]", s.el).textContent = amt ? "Anotar " + FB.money(num($("#pp-a", s.el).value), { decimals: 2 }) : "Anotar el pago";
      return { amt: num($("#pp-a", s.el).value), res: res, left: left };
    }
    $$("input", s.el).forEach(function (i) { i.addEventListener("input", plan); i.addEventListener("change", plan); });
    $$("[data-h]", s.el).forEach(function (b) { b.addEventListener("click", function () { how = b.dataset.h; $$("[data-h]", s.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); plan(); }); });
    $('[data-a="ok"]', s.el).addEventListener("click", function () {
      var p = plan(), e = $("[data-ae]", s.el);
      if (!p.amt) { e.innerHTML = FB.icon("circle-alert", "icon-s") + "Escribí el importe del pago."; e.hidden = false; $("#pp-a", s.el).focus(); return; }
      var snap = INV.map(function (i) { return i.paid; }), favor0 = S.favor, to = [];
      INV.forEach(function (i) { var r = p.res[i.id]; if (r && r.ap) { i.paid += r.ap; to.push([i.label, r.ap]); } });
      S.favor += Math.max(0, p.left);
      var rec = { id: "pn", kind: "pay", date: "08/12", amount: p.amt, how: how, to: to, favor: Math.max(0, p.left), who: "lf" };
      PAY.unshift(rec); s.close("ok"); render();
      FB.toast("Anotaste un pago de " + FB.money(p.amt, { decimals: 2 }), { ok: true, undo: function () { INV.forEach(function (i, k) { i.paid = snap[k]; }); S.favor = favor0; PAY.splice(PAY.indexOf(rec), 1); render(); } });
    });
  }

  /* ---------------- Nota de crédito (sección 9) ---------------- */
  function credit(pre) {
    var on = !!(pre || (FAULTY.length && D.q.get("credit")));
    var s = FB.sheet({ icon: "receipt", title: "Cargar una nota de crédito", subtitle: SUP.name, size: "full",
      body: '<div class="stack-lg"><button class="btn btn-dark block lg" data-a="photo">' + FB.icon("camera", "icon") + 'Sacar foto de la nota</button><div class="t-detail" style="text-align:center">o cargala a mano</div>' +
        '<div class="field"><label for="nc-n">Número</label><input id="nc-n" class="input num" inputmode="numeric" placeholder="0001-00000001" style="text-align:left"></div>' +
        '<div class="sd-two"><div class="field"><label for="nc-d">Fecha</label><input id="nc-d" class="input num" inputmode="numeric" value="08/12/2026" style="text-align:left"></div><div class="field"><label for="nc-a">Importe</label><div class="input-group"><span class="affix">$</span><input id="nc-a" class="input num" inputmode="decimal" placeholder="0"></div><div class="error-text" data-ae hidden></div></div></div>' +
        '<label class="ck card"><input type="checkbox" data-isfaulty' + (on ? " checked" : "") + '><span class="grow"><span class="t-row">Es por fallados</span><span class="t-detail">Se cierran como «Lo pagó el proveedor»</span></span></label>' +
        '<div data-flist' + (on ? "" : " hidden") + ">" + (FAULTY.length ? '<div class="card">' + FAULTY.map(function (f) { var p = D.prod(f[1]); return '<div class="ck"><input type="checkbox" data-f="' + f[0] + '"' + (D.q.get("credit") === f[0] || pre === f[0] ? " checked" : "") + ' aria-label="Incluirlo"><span class="grow"><span class="t-row clamp-2">' + FB.esc(p.desc) + '</span><span class="t-detail">' + FB.qty(f[2], p.unit) + " desde el " + f[3] + '</span></span><span class="qty sa-fq"><input class="num" inputmode="numeric" data-fq="' + f[0] + '" value="' + f[2] + '" aria-label="Cuántos"></span></div>'; }).join("") + "</div>" : '<p class="t-detail" style="margin:0">' + SUP.name + " no tiene fallados abiertos.</p>") + "</div>" +
        '<p class="t-detail" style="margin:0">Se aplica a las facturas más viejas; lo que sobre queda a favor.</p></div>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok">' + FB.icon("check", "icon-s") + "Cargarla</button>" });
    FB.decorate(s.el);
    $("[data-isfaulty]", s.el).addEventListener("change", function () { $("[data-flist]", s.el).hidden = !this.checked; });
    $('[data-a="photo"]', s.el).addEventListener("click", function () { FB.busy(this, 1100, "Leyendo la foto…", function () { $("#nc-n", s.el).value = "0001-00000219"; $("#nc-a", s.el).value = "7.000"; FB.toast("Se leyó la nota de crédito: revisá los datos", { icon: "sparkles" }); }); });
    $('[data-a="ok"]', s.el).addEventListener("click", function () {
      var a = num($("#nc-a", s.el).value), e = $("[data-ae]", s.el);
      if (!a) { e.innerHTML = FB.icon("circle-alert", "icon-s") + "Escribí el importe."; e.hidden = false; return; }
      var fs = $("[data-isfaulty]", s.el).checked ? $$("[data-f]:checked", s.el).length : 0;
      var snap = INV.map(function (i) { return i.paid; }), left = a, to = [];
      INV.slice().sort(function (x, y) { return x.dueIn - y.dueIn; }).forEach(function (i) { var o = i.total - i.paid, ap = Math.min(o, left); if (ap > 0) { i.paid += ap; left -= ap; to.push([i.label, ap]); } });
      var rec = { id: "nn", kind: "credit", date: "08/12", amount: a, number: "NC " + ($("#nc-n", s.el).value || "sin número"), faulty: fs ? fs + (fs === 1 ? " fallado" : " fallados") : null, to: to, favor: left, who: "lf" };
      PAY.unshift(rec); S.favor += left; s.close("ok"); S.tab = "payments"; render();
      FB.toast("Cargaste la nota de crédito" + (fs ? ": se cerraron " + fs + (fs === 1 ? " fallado" : " fallados") : ""), { ok: true, undo: function () { INV.forEach(function (i, k) { i.paid = snap[k]; }); S.favor -= left; PAY.splice(PAY.indexOf(rec), 1); render(); } });
    });
  }

  /* ---------------- Anular un pago o una nota (R8.11 a R8.13) ---------------- */
  function voidPay(id) {
    var p = PAY.filter(function (x) { return x.id === id; })[0];
    if (p.favorUsed) {
      FB.sheet({ icon: "lock", title: "No se puede anular", body: '<p class="t-body" style="margin:0">Su saldo a favor de ' + FB.money(p.favor, { decimals: 2 }) + " ya se usó en la " + p.favorUsed + ". Para anularlo, primero anulá lo que lo usó.</p>", foot: '<button class="btn btn-primary block" data-close>Entendido</button>' });
      return;
    }
    var eff = (p.to.length ? p.to.map(function (x) { return x[0] + " vuelve a deber " + FB.money(x[1], { decimals: 2 }); }).join("<br>") : "No había ninguna factura pagada con esto.") +
      (p.faulty ? "<br>Se reabren: " + p.faulty + "." : "") + (p.favor ? "<br>Se quita el saldo a favor de " + FB.money(p.favor, { decimals: 2 }) + "." : "") +
      (p.how === "Efectivo" ? "<br>Fue en efectivo: vuelve a la caja como «Ajuste de caja», porque la caja de ese día ya se cerró." : "");
    var s = FB.sheet({ icon: "ban", tone: "error", title: "Anular " + (p.kind === "pay" ? "el pago del " + p.date : "la nota de crédito"), subtitle: FB.money(p.amount, { decimals: 2 }) + " · " + SUP.name,
      body: '<div class="stack-lg"><div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<div class="grow">' + eff + '</div></div><div class="field"><label for="vp-w">Motivo</label><input id="vp-w" class="input" placeholder="Ej.: se cargó dos veces"><div class="error-text" data-we hidden></div></div></div>',
      foot: '<button class="btn btn-plain" data-close>Volver</button><button class="btn btn-danger" data-a="ok">' + FB.icon("ban", "icon-s") + "Anular</button>" });
    FB.decorate(s.el);
    $('[data-a="ok"]', s.el).addEventListener("click", function () {
      var w = $("#vp-w", s.el).value.trim(), e = $("[data-we]", s.el);
      if (!w) { e.innerHTML = FB.icon("circle-alert", "icon-s") + "El motivo es obligatorio: queda a la vista en lo anulado."; e.hidden = false; $("#vp-w", s.el).focus(); return; }
      var snap = INV.map(function (i) { return i.paid; }), favor0 = S.favor;
      p.to.forEach(function (x) { INV.forEach(function (i) { if (i.label === x[0]) i.paid -= x[1]; }); });
      S.favor = Math.max(0, S.favor - (p.favor || 0)); p.voided = ["lf", "hoy 11:45", w]; s.close("ok"); render();
      FB.toast("Anulaste " + (p.kind === "pay" ? "el pago" : "la nota de crédito"), { ok: true, undo: function () { INV.forEach(function (i, k) { i.paid = snap[k]; }); S.favor = favor0; delete p.voided; render(); } });
    });
  }
  function term() {
    var s = FB.sheet({ icon: "calendar", title: "Plazo de pago", subtitle: SUP.name,
      body: '<div class="stack-lg"><div class="opts">' + [0, 15, 30, 45, 60].map(function (t) { return '<button class="opt' + (t === SUP.term ? " is-selected" : "") + '" data-t="' + t + '"><span class="radio"></span><span class="grow"><span class="t-row">' + D.termLabel(t) + "</span></span></button>"; }).join("") + '</div><p class="t-detail" style="margin:0">Vale para las facturas que se carguen de ahora en más. Las que ya están mantienen su vencimiento.</p></div>' });
    FB.decorate(s.el);
    $$("[data-t]", s.el).forEach(function (b) { b.addEventListener("click", function () { var prev = SUP.term; SUP.term = +b.dataset.t; s.close("ok"); renderTop(); FB.toast("Plazo de pago: " + D.termLabel(SUP.term), { ok: true, undo: function () { SUP.term = prev; renderTop(); } }); }); });
  }
  function screenMenu() {
    FB.menu({ title: SUP.name, subtitle: SUP.phone, items: [
      { icon: "calendar", label: "Plazo de pago", sub: D.termLabel(SUP.term), disabled: !D.can("manageSuppliers"), why: D.can("manageSuppliers") ? null : "Pide «Administrar proveedores»", net: true, onClick: term },
      { icon: "truck", label: "Ver su ficha", sub: "Sus listas y cómo cobra", onClick: function () { PD.go("supplier"); } },
      canPay() ? "sep" : null,
      canPay() ? { icon: "receipt", label: "Cargar una nota de crédito", net: true, onClick: function () { credit(); } } : null
    ] });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    $$("[data-tab]").forEach(function (b) { b.addEventListener("click", function () { S.tab = b.dataset.tab; renderBody(); }); });
    $('[data-act="screen-more"]').addEventListener("click", screenMenu);
    render();
    if (D.q.get("credit") && canPay()) credit(D.q.get("credit"));
    PD.state("sa-sup", "El proveedor", "sup", D.suppliers.map(function (s) { return [s.id, s.name]; }), "bul");
    PD.state("sa-tab", "La parte", "tab", [["invoices", "Facturas"], ["payments", "Pagos y notas de crédito"]], "invoices");
    D.permState([["supplierPayments", "Sin «Registrar pagos a proveedores»"], ["manageSuppliers", "Sin «Administrar proveedores»"]]);
  });
})();
