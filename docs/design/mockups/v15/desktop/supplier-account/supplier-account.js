/* El proveedor: deuda, facturas y pagos (11 · pantalla 8, secciones 8 y 9). Sus datos de contacto y el plazo;
   lo que se le debe; las facturas; los pagos y las notas de crédito. Anotar un pago, cargar una nota de crédito
   (también por fallados), anular uno y cambiar el plazo.
   Estados: ?sup=bul|hid|pin|ele|her|r3 · ?tab=invoices|payments · ?credit=f1 (viene de Fallados, «Lo pagó»). */
(function () {
  "use strict";
  var D = window.DEPOT;
  var SUP = D.sup(D.q.get("sup") || "bul") || D.sup("bul");
  document.body.dataset.title = SUP.name;
  var DUE_IN = { "0465": 20, "0464": 48, "0462": -20, "0461": 9, "0459": -5, "0467": 27, "0463": 12 };
  var INV = D.purchases.filter(function (p) { return p.sup === SUP.id && p.doc === "factura" && !p.voided; }).map(function (p) { return { id: p.id, label: "Factura " + p.type + " " + p.number, date: p.date, total: p.total, paid: p.paid, due: p.due, dueIn: DUE_IN[p.id] }; });
  if (SUP.id === "bul") INV.push({ id: "0441", label: "Factura A 0001-00004471", date: "02/10", total: 120000, paid: 120000, due: "01/11", dueIn: -37 });
  INV.sort(function (a, b) { var oa = a.total - a.paid > 0 ? 0 : 1, ob = b.total - b.paid > 0 ? 0 : 1; return oa - ob || a.dueIn - b.dueIn; });
  var NOINV = D.purchases.filter(function (p) { return p.sup === SUP.id && p.noInvoice; });
  var PAY = {
    bul: [
      { id: "p4", kind: "pay", date: "20/11", amount: 50000, how: "Efectivo", to: [["Factura A 0001-00004488", 50000]], note: "Con los $ 4.400 a favor del 28/10 quedó en $ 54.400 pagados", who: "lf" },
      { id: "n2", kind: "credit", date: "12/11", amount: 8400, number: "NC A 0001-00000212", faulty: "3 tarugos S8 × 100 fallados", to: [["Factura A 0001-00004471", 8400]], who: "lf" },
      { id: "p3", kind: "pay", date: "10/11", amount: 30000, how: "Transferencia", to: [], who: "ag", voided: ["lf", "10/11 18:20", "Se cargó dos veces"] },
      { id: "p2", kind: "pay", date: "28/10", amount: 116000, how: "Transferencia", discount: 4000, to: [["Factura A 0001-00004471", 111600]], favor: 4400, favorUsed: "Factura A 0001-00004488", who: "lf" }
    ],
    pin: [{ id: "p9", kind: "pay", date: "05/12", amount: 430300, how: "Transferencia", to: [["Factura A 0007-00002291", 412300]], favor: 18000, who: "lf" }],
    hid: [], ele: [], her: [], r3: []
  }[SUP.id] || [];
  var FAULTY = { bul: [["f1", "plugs", 2, "02/12"], ["f2", "screws", 1, "28/11"]], hid: [["f3", "faucet", 2, "20/11"], ["f4", "valve", 1, "01/12"]], ele: [["f5", "lamp", 4, "30/11"]], her: [["f6", "tape", 1, "06/12"]] }[SUP.id] || [];
  var S = { tab: D.q.get("tab") === "payments" ? "payments" : "invoices", favor: SUP.id === "pin" ? 18000 : 0 };

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<span data-head style="display:contents"></span>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="sa"><div class="sa-top" data-top></div><div class="dp-bar"><div class="segmented" data-tabs><button data-tab="invoices" data-key="1">Facturas</button><button data-tab="payments" data-key="2">Pagos y notas de crédito</button></div></div><div data-body></div></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  var FB, $, $$, listCtx;
  function canPay() { return D.can("supplierPayments"); }
  function owed() { return INV.reduce(function (a, i) { return a + i.total - i.paid; }, 0); }
  function overdue() { return INV.filter(function (i) { return i.dueIn < 0 && i.total > i.paid; }).reduce(function (a, i) { return a + i.total - i.paid; }, 0); }
  function renderHead() {
    var h = $("[data-head]");
    h.innerHTML = canPay() ? '<button class="btn sm btn-plain" data-act="credit" data-key="N"><i class="icon-s" data-icon="receipt"></i>Nota de crédito</button><button class="btn btn-primary" data-act="pay" data-key="G"><i class="icon-s" data-icon="hand-coins"></i>Anotar un pago</button>' : "";
    FB.decorate(h);
    var b;
    if ((b = $('[data-act="pay"]', h))) b.addEventListener("click", pay);
    if ((b = $('[data-act="credit"]', h))) b.addEventListener("click", function () { credit(); });
  }
  function renderTop() {
    var t = $("[data-top]"), o = owed(), ov = overdue();
    // 1.5: lo que se le debe, grande; el contacto y el plazo, chicos al lado
    t.innerHTML = '<div class="card sa-hero"><div class="card-body"><div class="t-label">' + (o ? "Se le debe" : "No se le debe nada") + '</div><div class="dp-hero-n num">' + FB.money(o, { decimals: 2 }) + "</div>" +
      '<div class="sa-hero-sub">' + (ov ? '<span class="pill error">' + FB.icon("clock", "icon-s") + FB.money(ov, { decimals: 2 }) + " vencido</span>" : "") +
      // 11 · R8.10: el saldo a favor, solo si lo tiene, con de dónde sale en una línea corta y el detalle en su «?»
      (S.favor ? '<span class="quiet">' + FB.icon("piggy-bank", "icon-s") + " A favor <b class=\"num\">" + FB.money(S.favor, { decimals: 2 }) + '</b> <span class="quieter">· sobró del pago del 05/12</span> <button class="help-q" data-help="Se aplica solo a sus facturas, de la más vieja a la más nueva, y a las que se carguen después." data-help-title="Saldo a favor">?</button></span>' : "") + "</div></div></div>" +
      '<div class="card"><div class="card-body sa-contact"><div class="quiet">' + FB.icon("phone", "icon-s") + ' <span class="num" style="color:var(--ink)">' + SUP.phone + "</span>" + (SUP.contact ? ' · <span class="quieter">' + SUP.contact + "</span>" : "") + "</div>" +
      '<div class="quiet">Plazo <b data-term style="color:var(--ink)">' + D.termLabel(SUP.term) + "</b>" + (D.can("manageSuppliers") ? ' <button class="btn sm btn-plain" data-act="term" data-key="Z">Cambiar</button>' : "") + "</div>" +
      '<a class="link quieter" href="#" data-go="supplier">Su ficha y sus listas</a></div></div>';
    FB.decorate(t);
    var b = $('[data-act="term"]', t); if (b) b.addEventListener("click", term);
  }
  function renderBody() {
    $$("[data-tab]").forEach(function (b) { b.classList.toggle("is-selected", b.dataset.tab === S.tab); });
    var body = $("[data-body]");
    if (S.tab === "invoices") {
      var rows = INV.map(function (i) {
        var left = i.total - i.paid;
        return '<tr data-row data-pu="' + i.id + '"><td><span class="t-row num">' + i.label + '</span></td><td class="num">' + i.date + '</td><td class="r num">' + FB.money(i.total, { decimals: 2 }) + '</td><td class="r num">' + (i.paid ? FB.money(i.paid, { decimals: 2 }) : '<span class="t-muted">—</span>') + '</td><td class="r">' + (left ? '<span class="num" style="font-weight:800">' + FB.money(left, { decimals: 2 }) + "</span>" : '<span class="pill success">' + FB.icon("check", "icon-s") + "Pagada</span>") + "</td>" +
          '<td><span class="num">' + i.due + "</span> " + (left && i.dueIn < 0 ? '<span class="pill error">Vencida</span>' : "") + '</td><td class="go">' + FB.icon("chevron-right", "icon-s") + "</td></tr>";
      }).join("");
      body.innerHTML = (INV.length ? '<div class="table-wrap"><table class="table"><thead><tr><th>Factura</th><th>Fecha</th><th class="r">Total</th><th class="r">Pagado</th><th class="r">Falta</th><th>Vence</th><th class="go"></th></tr></thead><tbody data-list>' + rows + "</tbody></table></div>"
        : '<div class="empty"><div class="badge">' + FB.icon("receipt", "icon-xl") + '</div><div class="t-section">Sin facturas</div></div>') +
        (NOINV.length ? '<div class="dp-group-head" style="margin-top:16px"><span class="t-section">Con remito, sin factura</span><button class="help-q" data-help="Suman stock, todavía no suman deuda: suman cuando se les une la factura." data-help-title="Sin factura">?</button></div><div class="table-wrap"><table class="table"><tbody>' + NOINV.map(function (p) { return '<tr data-row data-pu="' + p.id + '"><td><span class="t-row num">' + D.docLabel(p) + '</span></td><td class="num">' + p.date + '</td><td>' + p.units + ' un.</td><td><span class="pill urgent">' + FB.icon("file-text", "icon-s") + 'Falta la factura</span></td><td class="go">' + FB.icon("chevron-right", "icon-s") + "</td></tr>"; }).join("") + "</tbody></table></div>" : "");
    } else {
      body.innerHTML = PAY.length ? '<div class="sa-pays" data-list>' + PAY.map(function (p) {
        return '<div class="card sa-pay' + (p.voided ? " is-voided" : "") + '" data-row data-pay="' + p.id + '" tabindex="-1"><div class="ico">' + FB.icon(p.kind === "pay" ? "hand-coins" : "receipt", "icon") + "</div>" +
          '<div class="grow"><div class="sa-pay-line"><span class="t-row">' + (p.kind === "pay" ? "Pago · " + p.how : "Nota de crédito " + p.number) + '</span><span class="quieter num">' + p.date + " · " + D.person(p.who).short + "</span>" + (p.voided ? '<span class="pill error">' + FB.icon("ban", "icon-s") + "Anulado</span>" : "") + "</div>" +
          '<div class="quiet">' + (p.to.length ? "Se aplicó a " + p.to.map(function (x) { return x[0] + " (" + FB.money(x[1], { decimals: 2 }) + ")"; }).join(", ") : "No se aplicó a ninguna factura") + (p.discount ? " · descuento por pronto pago " + FB.money(p.discount, { decimals: 2 }) : "") + (p.favor ? " · quedó " + FB.money(p.favor, { decimals: 2 }) + " a favor" + (p.favorUsed ? ", ya usado en " + p.favorUsed : "") : "") + (p.faulty ? " · por " + p.faulty : "") + "</div>" +
          (p.voided ? '<div class="quieter">Lo anuló ' + D.person(p.voided[0]).name + " el " + p.voided[1] + ": «" + FB.esc(p.voided[2]) + "»</div>" : "") + "</div>" +
          '<div class="sa-pay-amt num' + (p.voided ? " t-muted" : "") + '">' + FB.money(p.amount, { decimals: 2 }) + "</div>" +
          (canPay() && !p.voided ? '<button class="btn sm btn-plain" data-void="' + p.id + '">' + FB.icon("ban", "icon-s") + "Anular</button>" : '<span style="width:86px"></span>') + "</div>";
      }).join("") + "</div>" : '<div class="empty"><div class="badge">' + FB.icon("hand-coins", "icon-xl") + '</div><div class="t-section">Todavía no hay pagos ni notas de crédito</div></div>';
    }
    FB.decorate(body);
    $$("tr[data-pu]", body).forEach(function (tr) { tr.addEventListener("click", function () { open(tr); }); });
    $$("[data-void]", body).forEach(function (b) { b.addEventListener("click", function (e) { e.stopPropagation(); voidPay(b.dataset.void); }); });
    var list = $("[data-list]", body);
    if (list) listCtx = FB.list(list, { rows: "[data-row]", onEnter: open });
  }
  function open(el) { if (el.dataset.pu) D.goWith("purchase", "pu=" + (el.dataset.pu === "0441" ? "0459" : el.dataset.pu)); else if (el.dataset.pay) { var b = $('[data-void="' + el.dataset.pay + '"]'); if (b) b.click(); } }
  function render() { renderHead(); renderTop(); renderBody(); }

  /* ---------------- Anotar un pago (R8.4 a R8.7) ---------------- */
  function pay() {
    var open_ = INV.filter(function (i) { return i.total > i.paid; });
    var body = FB.h('<div class="sa-pay-form"><div class="sa-fields"><div class="field"><label for="pp-a">Importe</label><div class="input-group lg"><span class="affix">$</span><input id="pp-a" class="input num" inputmode="decimal" placeholder="0"></div><div class="error-text" data-ae hidden></div></div>' +
      '<div class="field"><label for="pp-d">Fecha</label><input id="pp-d" class="input num" value="08/12/2026"></div>' +
      '<div class="field"><label for="pp-x">Descuento por pronto pago <span class="optional">opcional</span></label><div class="input-group"><span class="affix">$</span><input id="pp-x" class="input num" placeholder="0"></div></div></div>' +
      '<div class="field"><div class="label">Medio</div><div class="segmented" data-how><button class="is-selected" data-h="Transferencia">Transferencia</button><button data-h="Efectivo">Efectivo</button><button data-h="Cheque">Cheque</button></div></div>' +
      '<div class="field"><div class="label">Facturas <span class="optional">sin tildar ninguna, va a las más viejas</span></div><div class="sa-invs">' +
      open_.map(function (i) { return '<label class="check check-row"><input type="checkbox" data-inv="' + i.id + '"><span style="flex:1"><span class="t-row">' + i.label + '</span><span class="t-detail"> · vence ' + i.due + (i.dueIn < 0 ? " · vencida" : "") + '</span></span><span class="num" style="font-weight:700">' + FB.money(i.total - i.paid, { decimals: 2 }) + '</span><span class="sa-after t-detail" data-after="' + i.id + '"></span></label>'; }).join("") + "</div></div>" +
      '<div data-pnotes></div><div class="field"><label for="pp-n">Nota <span class="optional">opcional</span></label><input id="pp-n" class="input" placeholder="Por ejemplo: número de la transferencia"></div></div>');
    var d = FB.dialog({ size: "lg", icon: "hand-coins", title: "Anotar un pago", subtitle: SUP.name + " · se le debe " + FB.money(owed(), { decimals: 2 }), body: body, focus: "#pp-a",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-act="ok" data-key="G">' + FB.icon("check", "icon-s") + '<span data-oklabel>Anotar el pago</span></button>' });
    var how = "Transferencia";
    function num(v) { return parseFloat(String(v).replace(/\./g, "").replace(",", ".")) || 0; }
    function plan() {
      var amt = num($("#pp-a", d.el).value) + num($("#pp-x", d.el).value), picked = $$("[data-inv]:checked", d.el).map(function (c) { return c.dataset.inv; });
      var target = (picked.length ? open_.filter(function (i) { return picked.indexOf(i.id) >= 0; }) : open_.slice().sort(function (a, b) { return a.dueIn - b.dueIn; }));
      var left = amt, res = {};
      target.forEach(function (i) { var o = i.total - i.paid, ap = Math.min(o, left); left -= ap; res[i.id] = { ap: ap, rest: o - ap }; });
      $$("[data-after]", d.el).forEach(function (s) { var r = res[s.dataset.after]; s.innerHTML = amt && r && r.ap ? "→ " + (r.rest ? "queda " + FB.money(r.rest, { decimals: 2 }) : '<b style="color:var(--success-text)">queda pagada</b>') : ""; });
      var notes = "";
      if (how === "Efectivo" && amt) notes += '<div class="notice urgent">' + FB.icon("banknote", "icon") + '<div class="grow">En efectivo: sale de la caja como «Pago a proveedor».</div></div>';
      if (amt && left > 0) notes += '<div class="notice info">' + FB.icon("piggy-bank", "icon") + '<div class="grow">Es más de lo que se debe' + (picked.length ? " en las facturas tildadas" : "") + ": quedan <b>" + FB.money(left, { decimals: 2 }) + "</b> como saldo a favor de la ferretería.</div></div>";
      $("[data-pnotes]", d.el).innerHTML = notes;
      $("[data-oklabel]", d.el).textContent = amt ? "Anotar el pago de " + FB.money(num($("#pp-a", d.el).value), { decimals: 2 }) : "Anotar el pago";
      return { amt: num($("#pp-a", d.el).value), res: res, left: left };
    }
    $$("input", d.el).forEach(function (i) { i.addEventListener("input", plan); i.addEventListener("change", plan); });
    $$("[data-h]", d.el).forEach(function (b) { b.addEventListener("click", function () { how = b.dataset.h; $$("[data-h]", d.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); plan(); }); });
    $('[data-act="ok"]', d.el).addEventListener("click", function () {
      var p = plan(), e = $("[data-ae]", d.el);
      if (!p.amt) { e.innerHTML = FB.icon("circle-alert", "icon-s") + "Escribí el importe del pago."; e.hidden = false; $("#pp-a", d.el).closest(".input-group").classList.add("is-invalid"); return; }
      var snap = INV.map(function (i) { return i.paid; }), favor0 = S.favor;
      var to = [];
      INV.forEach(function (i) { var r = p.res[i.id]; if (r && r.ap) { i.paid += r.ap; to.push([i.label, r.ap]); } });
      S.favor += Math.max(0, p.left);
      var rec = { id: "pn", kind: "pay", date: "08/12", amount: p.amt, how: how, to: to, favor: Math.max(0, p.left), who: "lf" };
      PAY.unshift(rec); d.close("ok"); render();
      FB.toast("Anotaste un pago de " + FB.money(p.amt, { decimals: 2 }) + " a " + SUP.name, { ok: true, undo: function () { INV.forEach(function (i, k) { i.paid = snap[k]; }); S.favor = favor0; PAY.splice(PAY.indexOf(rec), 1); render(); } });
    });
  }

  /* ---------------- Nota de crédito (sección 9) ---------------- */
  function credit(pre) {
    var body = FB.h('<div style="display:grid;gap:14px"><div class="pu-join-photo"><button class="btn" data-act="photo">' + FB.icon("camera", "icon-s") + 'Con la foto</button><span class="t-detail">o cargala a mano:</span></div>' +
      '<div class="sa-fields"><div class="field"><label for="nc-n">Número</label><input id="nc-n" class="input num" placeholder="0001-00000001"></div><div class="field"><label for="nc-d">Fecha</label><input id="nc-d" class="input num" value="08/12/2026"></div><div class="field"><label for="nc-a">Importe</label><div class="input-group"><span class="affix">$</span><input id="nc-a" class="input num" placeholder="0"></div><div class="error-text" data-ae hidden></div></div></div>' +
      '<label class="check"><input type="checkbox" data-isfaulty' + (pre || FAULTY.length && D.q.get("credit") ? " checked" : "") + '> Es por fallados</label>' +
      '<div data-flist' + (pre || D.q.get("credit") ? "" : " hidden") + ' class="sa-invs">' + (FAULTY.length ? FAULTY.map(function (f) { var p = D.prod(f[1]); return '<div class="check-row sa-frow"><label class="check" style="flex:1"><input type="checkbox" data-f="' + f[0] + '"' + (D.q.get("credit") === f[0] ? " checked" : "") + '><span><span class="t-row">' + FB.esc(p.desc) + '</span><span class="t-detail"> · ' + FB.qty(f[2], p.unit) + " abiertos desde el " + f[3] + '</span></span></label><span class="t-detail">Cuántos</span><input class="input num sm" style="width:64px" data-fq="' + f[0] + '" value="' + f[2] + '"></div>'; }).join("") : '<div class="t-detail">' + SUP.name + " no tiene fallados abiertos.</div>") + "</div>" +
      '<div class="quieter">Va a las facturas más viejas <button class="help-q" data-help="Se aplica a las facturas más viejas; lo que sobre queda como saldo a favor. Los fallados elegidos se cierran como «Lo pagó el proveedor».">?</button></div></div>');
    var d = FB.dialog({ size: "lg", icon: "receipt", title: "Cargar una nota de crédito", subtitle: SUP.name, body: body, focus: "#nc-n",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-act="ok" data-key="G">' + FB.icon("check", "icon-s") + "Cargar la nota de crédito</button>" });
    $("[data-isfaulty]", d.el).addEventListener("change", function () { $("[data-flist]", d.el).hidden = !this.checked; });
    $('[data-act="photo"]', d.el).addEventListener("click", function () { var b = this; FB.busy(b, 1100, "Leyendo…", function () { $("#nc-n", d.el).value = "0001-00000219"; $("#nc-a", d.el).value = "7.000"; FB.toast("Se leyó la nota de crédito: revisá los datos", { icon: "sparkles" }); }); });
    $('[data-act="ok"]', d.el).addEventListener("click", function () {
      var a = parseFloat($("#nc-a", d.el).value.replace(/\./g, "")) || 0, e = $("[data-ae]", d.el);
      if (!a) { e.innerHTML = FB.icon("circle-alert", "icon-s") + "Escribí el importe."; e.hidden = false; return; }
      var fs = $$("[data-f]:checked", d.el).length;
      var snap = INV.map(function (i) { return i.paid; }), left = a, to = [];
      INV.slice().sort(function (x, y) { return x.dueIn - y.dueIn; }).forEach(function (i) { var o = i.total - i.paid, ap = Math.min(o, left); if (ap > 0) { i.paid += ap; left -= ap; to.push([i.label, ap]); } });
      var rec = { id: "nn", kind: "credit", date: "08/12", amount: a, number: "NC " + ($("#nc-n", d.el).value || "sin número"), faulty: fs ? fs + (fs === 1 ? " fallado" : " fallados") : null, to: to, favor: left, who: "lf" };
      PAY.unshift(rec); S.favor += left; d.close("ok"); S.tab = "payments"; render();
      FB.toast("Cargaste la nota de crédito" + (fs ? ": se cerraron " + fs + (fs === 1 ? " fallado" : " fallados") : ""), { ok: true, undo: function () { INV.forEach(function (i, k) { i.paid = snap[k]; }); S.favor -= left; PAY.splice(PAY.indexOf(rec), 1); render(); } });
    });
  }

  /* ---------------- Anular un pago o una nota (R8.11 a R8.13) ---------------- */
  function voidPay(id) {
    var p = PAY.filter(function (x) { return x.id === id; })[0];
    if (p.favorUsed) {
      FB.dialog({ size: "sm", icon: "lock", title: "No se puede anular", body: '<p class="t-body" style="margin:0">Su saldo a favor de ' + FB.money(p.favor, { decimals: 2 }) + " ya se usó en la " + p.favorUsed + ". Para anularlo, primero anulá lo que lo usó.</p>", foot: '<span class="spacer"></span><button class="btn btn-primary" data-close>Entendido</button>' });
      return;
    }
    var eff = (p.to.length ? p.to.map(function (x) { return x[0] + " vuelve a deber " + FB.money(x[1], { decimals: 2 }); }).join("<br>") : "No había ninguna factura pagada con esto.") +
      (p.faulty ? "<br>Se reabren: " + p.faulty + "." : "") + (p.favor ? "<br>Se quita el saldo a favor de " + FB.money(p.favor, { decimals: 2 }) + "." : "") +
      (p.how === "Efectivo" ? "<br>Fue en efectivo: vuelve a la caja como «Ajuste de caja», porque la caja de ese día ya se cerró." : "");
    var body = FB.h('<div style="display:grid;gap:12px"><div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<div class="grow">' + eff + '</div></div><div class="field"><label for="vp-w">Motivo</label><input id="vp-w" class="input" placeholder="Por ejemplo: se cargó dos veces"><div class="error-text" data-we hidden></div></div></div>');
    var d = FB.dialog({ size: "", icon: "ban", tone: "error", title: "Anular " + (p.kind === "pay" ? "el pago del " + p.date : "la nota de crédito"), subtitle: FB.money(p.amount, { decimals: 2 }) + " · " + SUP.name, body: body, focus: "#vp-w",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Volver <span class="hint">Esc</span></button><button class="btn btn-danger" data-act="ok" data-key="A">' + FB.icon("ban", "icon-s") + "Anular</button>" });
    $('[data-act="ok"]', d.el).addEventListener("click", function () {
      var w = $("#vp-w", d.el).value.trim(), e = $("[data-we]", d.el);
      if (!w) { e.innerHTML = FB.icon("circle-alert", "icon-s") + "El motivo es obligatorio: queda a la vista en el pago anulado."; e.hidden = false; return; }
      var snap = INV.map(function (i) { return i.paid; }), favor0 = S.favor;
      p.to.forEach(function (x) { INV.forEach(function (i) { if (i.label === x[0]) i.paid -= x[1]; }); });
      S.favor = Math.max(0, S.favor - (p.favor || 0)); p.voided = ["lf", "hoy 11:45", w]; d.close("ok"); render();
      FB.toast("Anulaste " + (p.kind === "pay" ? "el pago" : "la nota de crédito"), { ok: true, undo: function () { INV.forEach(function (i, k) { i.paid = snap[k]; }); S.favor = favor0; delete p.voided; render(); } });
    });
  }
  function term() {
    var opts = [0, 15, 30, 45, 60];
    var body = FB.h('<div style="display:grid;gap:8px">' + opts.map(function (t, i) { return '<button class="motive' + (t === SUP.term ? " is-selected" : "") + '" data-t="' + t + '" data-key="' + (i + 1) + '"><span class="n">' + (i + 1) + "</span>" + D.termLabel(t) + "</button>"; }).join("") + '<div class="quieter">Para las facturas nuevas <button class="help-q" data-help="Vale para las facturas que se carguen de ahora en más. Las que ya están mantienen su vencimiento.">?</button></div></div>');
    var d = FB.dialog({ size: "sm", icon: "calendar", title: "Plazo de pago", subtitle: SUP.name, body: body, foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button>' });
    $$("[data-t]", d.el).forEach(function (b) { b.addEventListener("click", function () { var prev = SUP.term; SUP.term = +b.dataset.t; d.close("ok"); renderTop(); FB.toast("Plazo de pago: " + D.termLabel(SUP.term), { ok: true, undo: function () { SUP.term = prev; renderTop(); } }); }); });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    $$("[data-tab]").forEach(function (b) { b.addEventListener("click", function () { S.tab = b.dataset.tab; renderBody(); }); });
    render();
    if (D.q.get("credit") && canPay()) credit(D.q.get("credit"));
    D.urlState("sa-sup", "El proveedor", "sup", D.suppliers.map(function (s) { return [s.id, s.name]; }), "bul");
    D.urlState("sa-tab", "La parte", "tab", [["invoices", "Facturas"], ["payments", "Pagos y notas de crédito"]], "invoices");
    D.permState([["supplierPayments", "Sin «Registrar pagos a proveedores»"], ["manageSuppliers", "Sin «Administrar proveedores»"]]);
  });
})();
