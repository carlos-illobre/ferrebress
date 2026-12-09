/* Versión 2 · La compra en el celular (11 · pantalla 6). Su comprobante, sus renglones y lo que debe. Corregir, unir la
   factura o un renglón «sin producto», y anular, en el «…». */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, qty = FB2.qty, money = FB2.money;
  var Q = new URLSearchParams(location.search), C = S["case"] || "";
  var BY = { remito: "C-0313", cancelled: "C-0308", corrected: "C-0310", unsent: "C-0314", "": "C-0312" };
  var c = JSON.parse(JSON.stringify(DEP.purchase(Q.get("c") || BY[C] || "C-0312") || DEP.purchase("C-0312")));
  var costs = FB2.can("Ver costos"), seeDebt = FB2.can("Ver la deuda con proveedores"), recv = DEP.perm("Recibir mercadería");
  var F, sup = DEP.sup(c.sid);
  FB2.screen({
    id: "purchase", part: "deposit", tab: "receive", icon: "receipt", title: c.id, back: "receive", noTabs: true, dock: recv && c.kind === "remito" && !c.cancelled,
    perm: "Recibir mercadería", permWhat: "ver las compras",
    cases: [["remito", "Falta la factura"], ["cancelled", "Anulada"], ["corrected", "Corregida"], ["unsent", "Sin mandar"]],
    dots: function () {
      return [{ label: "Corregir", icon: "edit", net: true, perm: "Recibir mercadería", disabled: !!c.cancelled, why: c.cancelled ? "Está anulada" : "", act: function () { FB2.go("receive-goods", { "case": "correct", c: c.id }); } },
        { label: "Anular…", icon: "dismiss-circle", danger: true, net: true, disabled: !!c.cancelled || !DEP.perm("Anular compras"), why: c.cancelled ? "Ya está anulada" : "Pide «Anular compras»", act: cancel }];
    },
    render: function (fr) { F = fr; draw(); }
  });
  function draw() {
    var o = c.order ? DEP.order(c.order) : null;
    F.page.innerHTML = (c.cancelled ? '<div class="msgbar bad">' + icon("dismiss-circle") + '<span class="grow">Anulada · ' + esc(c.cancelled.by.split(" ")[0]) + " · " + c.cancelled.at + (c.cancelled.why ? ": " + esc(c.cancelled.why) : "") + "</span></div>" : "") +
      (c.corrected ? '<div class="msgbar info">' + icon("edit") + '<span class="grow">Corregida · antes: ' + esc(c.corrected.was) + "</span></div>" : "") +
      (c.kind === "remito" && !c.cancelled ? '<div class="msgbar warn">' + icon("receipt") + '<span class="grow">Falta la factura: no debe nada todavía.</span></div>' : "") +
      (c.unsent ? '<div class="msgbar warn">' + icon("cloud-off") + '<span class="grow">Sin mandar: sale sola al volver.</span></div>' : "") +
      '<div class="p-list"><button class="p-row dp-prow" data-go="supplier-account" data-go-params=\'{"s":"' + c.sid + '"}\'><span class="grow"><span class="t1">' + esc(sup.name) + '</span><span class="t2">' + esc(c.doc) + " · " + c.date + "</span></span>" + icon("chevron-right", "dp-chev") + "</button>" +
      '<div class="p-row"><span class="grow">Recibió</span><span class="t2">' + esc(c.by.split(" ")[0]) + " · " + c.at + "</span></div>" +
      (o ? '<button class="p-row dp-prow" data-go="purchase-order" data-go-params=\'{"o":"' + o.id + '"}\'><span class="grow">Pedido</span><b>' + o.id + "</b>" + icon("chevron-right", "dp-chev") + "</button>" : "") +
      (c.kind === "invoice" ? '<div class="p-row"><span class="grow">Vence</span><b>' + (c.due || "—") + "</b></div>" : "") + "</div>" +
      (seeDebt && c.kind === "invoice" ? '<div class="dp-pband"><span class="t2">' + (c.cancelled ? "Anulada: no debe" : "Falta pagar") + '</span><b class="big">' + money(c.cancelled ? 0 : c.total - (c.paid || 0)) + '</b><span class="t2">Total ' + money(c.total) + " · pagado " + money(c.paid || 0) + "</span></div>" : "") +
      '<div class="p-section">Renglones</div><div class="p-list">' + c.lines.map(function (l, i) { var p = l.pid ? DEP.P(l.pid) : null;
        return '<div class="p-row dp-prow"' + (l.noProduct && recv && !c.cancelled ? ' data-i="' + i + '" role="button"' : "") + '><span class="grow"><span class="t1">' + esc(p ? p.desc : l.desc) + '</span><span class="dp-tags">' + (l.notOrdered ? '<span class="tag">No pedido</span>' : "") + (l.noProduct ? '<span class="tag warn">Sin producto</span>' : "") + (l.broken ? '<span class="tag bad">' + l.broken + " rotos</span>" : "") + (costs && l.priceList && l.priceList !== l.price ? '<span class="tag warn">Lista ' + money(l.priceList) + "</span>" : "") + "</span></span>" +
          '<span class="dp-pq"><b class="num">' + qty(l.qty, p ? p.unit : "un.") + "</b>" + (costs && l.price ? '<span class="hint">' + money(l.price) + "</span>" : "") + "</span></div>"; }).join("") + "</div>";
    FB2.iconize(F.page); FB2.wireGo(F.page);
    FB2.$$("[data-i]", F.page).forEach(function (r) { r.onclick = function () { var l = c.lines[+r.dataset.i]; FB2.menu(null, [{ label: "Unirlo a su producto", icon: "link", net: true, act: function () { l.pid = "screws"; delete l.noProduct; draw(); FB2.toast("Unido: suma " + l.qty + " al stock", { kind: "ok" }); } }]); }; });
    if (F.dock) { F.dock.innerHTML = '<button class="btn touch primary" data-net>' + icon("link", "ic-24") + "Unir la factura</button>"; FB2.iconize(F.dock); F.dock.firstChild.onclick = join; }
  }
  function join() {
    var L = FB2.sheet({ title: "Unir la factura", body: '<div style="display:grid;gap:12px"><button class="btn touch">' + icon("camera", "ic-24") + 'Sacar foto</button><label class="field"><span class="label">Número</span><span class="input touch"><input value="0002-00088140"></span></label><label class="field"><span class="label">Total</span><span class="input touch"><input value="172.900"></span></label>' +
      '<span class="label">Remitos que cubre</span><label class="rg-radio"><input type="checkbox" class="dp-check" checked><span>' + c.id + " · " + c.date + '</span></label><label class="rg-radio"><input type="checkbox" class="dp-check"><span>C-0306 · 1/12</span></label>' +
      '<div class="msgbar warn">' + icon("warning") + '<span class="grow">Trae 14 tornillos (llegaron 12).</span></div></div>', foot: '<button class="btn touch primary" data-a="ok">Unir y sumar $ 172.900</button>' });
    L.el.querySelector("[data-a=ok]").onclick = function () { L.close(true); c.kind = "invoice"; c.doc = "Factura A 0002-00088140"; c.total = 172900; c.paid = 0; c.due = "7/1"; F.dock.innerHTML = ""; draw(); FB2.toast("Factura unida", { kind: "ok" }); };
  }
  function cancel() {
    var units = c.lines.reduce(function (a, l) { return a + (l.pid ? l.qty - (l.broken || 0) : 0); }, 0);
    var L = FB2.sheet({ title: "¿Anular " + c.id + "?", body: '<div style="display:grid;gap:12px"><p>Resta ' + units + " un. del stock" + (c.kind === "invoice" ? " y la factura deja de deber" : "") + (c.order ? "; " + c.order + " vuelve a esperar" : "") + '. No se deshace.</p><div class="input touch"><input id="why" placeholder="Motivo (opcional)"></div></div>',
      foot: '<button class="btn touch primary" data-a="ok" style="background:var(--bad)">Anular y restar ' + units + " un.</button>" });
    L.el.querySelector("[data-a=ok]").onclick = function () { var w = L.el.querySelector("#why").value; L.close(true); c.cancelled = { by: FB2.PEOPLE[S.who].name, at: "Hoy 12:10", why: w }; draw(); FB2.toast("Anulada", { kind: "ok" }); };
  }
})();
