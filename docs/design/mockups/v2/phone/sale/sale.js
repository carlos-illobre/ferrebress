/* Versión 2 · Vender en el celular (10 · pantalla 1). También lo cargan ../charge/ y ../send-invoice/.
   A la vista, siempre: el cliente, el buscador, «Escanear» y «Cobrar» con el total; el buscador, «Escanear» y
   «Cobrar», abajo, a mano del pulgar. Lo demás de la venta, en el «…» de arriba; lo de cada renglón, en su «…». */
(function () {
  "use strict";
  var D = window.D2, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var OPEN = window.SALE_OPEN || "";
  var sale = new window.SaleModel.Sale(S["case"] === "charged" || OPEN === "send-invoice" ? "empty" : S["case"]);
  var held = D.HELD.slice();
  var last = S["case"] === "charged" || OPEN === "send-invoice" ? { total: 101000, change: 4000, inv: "B 0003-00012432", state: "issued", time: "12:04", methods: ["Efectivo"] } : null;
  var costs = FB2.can("Ver costos"), F;

  var CASES = [["empty", "Vacía"], ["charged", "Recién cobrada"], ["warnings", "Renglones con avisos"], ["late-customer", "Cliente atrasado"], ["customer", "Cliente con descuento"], ["other-charged", "Ya la cobró otro"], ["nocamera", "Sin cámara"]];
  if (OPEN === "charge") CASES = [["", "Cobrar una venta"], ["account", "Cobrar una cuenta"], ["customer", "Con cliente y saldo a favor"], ["late-customer", "Cuenta corriente, se pasa"], ["other-charged", "Ya la cobró otro"]];
  if (OPEN === "send-invoice") CASES = [["", "Factura emitida"], ["pending", "Factura pendiente"], ["rejected", "Factura rechazada"], ["many", "Con nota de crédito"], ["nophone", "Sin teléfono"]];

  FB2.screen({
    id: OPEN || "sale", part: "sell", tab: "sale", title: "Vender", icon: "cart", cases: CASES, dock: true,
    dots: function () {
      return [
        { label: "Ítem libre", icon: "note", act: freeItem },
        { label: "Dejar en espera", icon: "pause-circle", act: hold, disabled: !sale.lines.length, why: sale.lines.length ? "" : "Vacía" },
        { label: "Retomar (" + held.length + " en espera)", icon: "arrow-reply", act: pickHeld, disabled: !held.length },
        { label: "Pasar a la caja", icon: "desktop", act: passToDesk, net: true, disabled: !sale.lines.length },
        { label: "Cobrar cuenta", icon: "receipt-money", perm: "Cobrar cuentas corrientes", act: collect },
        { label: "Sacar el cliente", icon: "person", act: function () { sale.customer = null; draw(); }, disabled: !sale.customer },
        { label: "No llevó", icon: "arrow-trending-down", act: function () { FB2.toast("Anotado en Lo que no se vendió.", {}); } },
        { label: "Guardar como presupuesto", icon: "document-text", act: saveQuote, net: true, disabled: !sale.lines.length },
        { label: "Vaciar", icon: "delete", danger: true, act: empty, disabled: !sale.lines.length }
      ];
    },
    render: function (f) { F = f; build(); }
  });

  function build() {
    F.page.innerHTML = '<div class="ps-last"></div><button class="ps-cust"></button><div class="ps-lines"></div>';
    F.dock.innerHTML =
      '<div class="ps-find"><button class="input touch ps-q" data-a="search">' + icon("search") + '<span>Buscar</span></button><span class="ps-photo"></span><button class="btn touch primary icon ps-scan" data-a="scan" aria-label="Escanear" data-net="work">' + icon("barcode-scanner", "ic-24") + "</button></div>" +
      '<div class="ps-pay"><div class="ps-tot"><span class="ps-n"></span><b class="money ps-t"></b></div><button class="btn primary ps-go" data-a="charge" data-net="work">' + icon("money", "ic-24") + "Cobrar</button></div>";
    FB2.iconize(F.dock);
    F.dock.querySelector("[data-a=search]").onclick = function () { openSearch(); };
    /* «Buscar con una foto», al lado de la búsqueda (07 · pantalla 7): abre la búsqueda y la cámara */
    var cam = FB2.photoButton(document.createElement("input")); F.dock.querySelector(".ps-photo").replaceWith(cam);
    cam.onclick = function () { if (cam.getAttribute("aria-disabled")) { FB2.toast(cam.title, { kind: "warn", icon: "camera" }); return; } FB2.photoSearch(openSearch()); };
    F.dock.querySelector("[data-a=scan]").onclick = scan;
    F.dock.querySelector("[data-a=charge]").onclick = charge;
    draw();
    if (OPEN === "charge") setTimeout(function () { S["case"] === "account" ? collect(D.customer("rq")) : charge(); }, 250);
    if (OPEN === "send-invoice") setTimeout(sendInvoice, 250);
  }
  function initials(n) { return n.split(" ").map(function (w) { return w[0]; }).slice(0, 2).join(""); }
  function draw() {
    var t = sale.totals(), why = sale.canCharge();
    var lb = F.page.querySelector(".ps-last");
    lb.innerHTML = last ? '<div class="ps-done">' + icon("checkmark-circle-f", "ic-24") + '<div style="flex:1;min-width:0"><b>Cobrada · ' + money(last.total) + '</b><span class="t2">' + (last.change ? "Vuelto " + money(last.change) + " · " : "") + "Factura " + (last.state === "issued" ? "emitida" : "pendiente") + '</span></div><button class="btn" data-a="send" data-net>' + icon("send") + "Factura</button></div>" : "";
    if (last) lb.querySelector("[data-a=send]").onclick = sendInvoice;
    var c = sale.customer, cb = F.page.querySelector(".ps-cust");
    cb.innerHTML = c ? '<span class="avatar">' + initials(c.name) + '</span><span class="grow"><b>' + esc(c.name) + '</b><span class="t2">' + (c.debt ? "Debe " + money(c.debt) : c.credit ? "A favor " + money(c.credit) : c.phone) + (c.discount ? " · " + c.discount + " % menos" : "") + "</span></span>" + (c.late ? '<span class="tag bad">' + icon("warning") + c.late + " días</span>" : "") + icon("chevron-right", "ic-16")
      : '<span class="ps-ci">' + icon("person-add") + '</span><span class="grow"><b>Cliente</b><span class="t2">Opcional</span></span>' + icon("chevron-right", "ic-16");
    cb.onclick = pickCustomer;
    var lines = F.page.querySelector(".ps-lines");
    if (!sale.lines.length) {
      lines.innerHTML = '<div class="empty" style="padding:48px 16px"><div class="art">' + icon("barcode-scanner") + "</div><h3>" + (last ? "Lista para la siguiente" : "Escaneá o buscá") + "</h3></div>";
    } else {
      lines.innerHTML = '<div class="p-list">' + sale.lines.map(function (l) {
        var p = l.p, u = sale.unitPrice(l), a = sale.amount(l), w = sale.warnings(l);
        return '<div class="p-row ps-row" data-id="' + l.id + '">' + D.thumb(p) + '<div class="grow"><span class="t1">' + esc(p.desc) + '</span><span class="t2"><b class="ps-q">' + FB2.qty(l.q, p.unit) + "</b> × " + (u == null ? "sin precio" : money(u)) + (costs && p.c != null ? " · costo " + money(p.c) : "") + "</span>" +
          (w.length || l.disc ? '<span class="sl-w">' + w.map(function (x) { return '<span class="tag ' + x[0] + '">' + icon(x[1]) + esc(x[2]) + "</span>"; }).join("") + (l.disc ? '<span class="tag ok">' + icon("savings") + "− " + l.disc + " %</span>" : "") + "</span>" : "") +
          '</div><div class="ps-r"><b class="money">' + (a == null ? "—" : money(a)) + '</b><button class="p-ib" data-dots="row" aria-label="Acciones del renglón">' + icon("more-vertical") + "</button></div></div>";
      }).join("") + "</div>" + (t.disc || t.rounding ? '<div class="ps-sum"><span>Suma ' + money(t.sum) + "</span>" + (t.disc ? "<span>Desc. − " + money(t.disc) + "</span>" : "") + "<span>Redondeo " + money(t.rounding) + "</span></div>" : "");
    }
    FB2.iconize(F.page);
    FB2.$$(".ps-row", lines).forEach(function (r) { r.querySelector("[data-dots]").onclick = function (e) { FB2.menu(e.currentTarget, rowDots(sale.lines.filter(function (l) { return l.id === r.dataset.id; })[0])); }; });
    F.dock.querySelector(".ps-n").textContent = t.count ? "Total · " + t.count + (t.count === 1 ? " renglón" : " renglones") : "Total";
    F.dock.querySelector(".ps-t").textContent = money(t.total);
    F.dock.querySelector(".ps-go").disabled = !!why;
  }
  function rowDots(l) {
    return [
      { label: "Cantidad", icon: "number-symbol", act: function () { editQty(l); } },
      { label: "Precio a mano", icon: "tag", act: function () { editPrice(l); } },
      { label: "Descuento", icon: "savings", act: function () { editDisc(l); } },
      { label: "Volver al precio calculado", icon: "arrow-undo", act: function () { l.manual = null; draw(); }, disabled: l.manual == null },
      { label: "Cambiar el margen", icon: "data-trending", perm: "Cambiar márgenes", act: function () { FB2.toast("Margen: se elige de los cinco rápidos.", { kind: "info" }); }, disabled: !!l.p.kind },
      { label: "Abrir el combo", icon: "box-multiple", act: function () {}, disabled: l.p.kind !== "combo" },
      { label: "Tomar un pedido de cliente", icon: "clipboard-task", act: function () { FB2.toast("Se toma en Pedidos de clientes.", { kind: "info" }); }, net: true },
      { label: "Quitar", icon: "delete", danger: true, act: function () { remove(l); } }
    ];
  }
  function numberSheet(title, value, suffix, cb, extra) {
    var l = FB2.sheet({ title: title, body: (extra || "") + '<div class="input touch" style="height:56px;font-size:22px;font-weight:700">' + (suffix === "$" ? "$" : "") + '<input id="ns" inputmode="decimal" value="' + value + '" style="text-align:right">' + (suffix !== "$" ? '<span class="hint" style="font-size:16px">' + suffix + "</span>" : "") + "</div>",
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok">Listo</button>' });
    l.el.querySelector("[data-a=ok]").onclick = function () { var v = parseFloat(String(l.el.querySelector("#ns").value).replace(/\./g, "").replace(",", ".")); if (!(v >= 0)) return; l.close(); cb(v); };
    return l;
  }
  function editQty(l) { numberSheet("Cantidad", String(l.q).replace(".", ","), l.p.unit, function (v) { if (v <= 0) { remove(l); return; } l.q = v; draw(); }); }
  function editPrice(l) { numberSheet("Precio a mano", sale.unitPrice(l) || "", "$", function (v) { l.manual = v; draw(); }, '<p class="t2" style="margin-bottom:10px">Calculado: ' + money(l.p.p) + "</p>"); }
  function editDisc(l) { numberSheet("Descuento", l.disc || "", "%", function (v) { l.disc = Math.min(100, v); draw(); }); }
  function remove(l) { var r = sale.remove(l.id); draw(); FB2.toast("Quitado.", { undo: function () { sale.lines.splice(r.i, 0, r.line); draw(); } }); }
  function openSearch() {
    var l = FB2.sheet({ title: "Buscar", full: true, back: true, body: '<div class="input touch" style="margin-bottom:12px">' + icon("search") + '<input id="pq" placeholder="Nombre, marca o código" autocomplete="off"></div><div class="ps-res"></div>' });
    var inp = l.el.querySelector("#pq");
    function go() {
      var v = inp.value.trim(), box = l.el.querySelector(".ps-res"), rs = v ? D.search(v).slice(0, 12) : [];
      box.innerHTML = !v ? '<p class="t2" style="text-align:center;padding:24px">Escribí para buscar</p>' : !rs.length ? '<p class="t2" style="text-align:center;padding:24px">Sin resultados</p>' : '<div class="p-list">' + rs.map(function (p) {
        return '<button class="p-row" data-p="' + p.id + '" style="width:100%;border-left:0;border-right:0;border-top:0;text-align:left">' + D.thumb(p) + '<span class="grow"><span class="t1">' + esc(p.desc) + '</span><span class="t2">' + esc(p.brand) + (p.stock != null ? " · " + FB2.qty(p.stock, p.unit) : "") + '</span></span><b class="money">' + (p.p == null ? "—" : money(p.p)) + "</b></button>"; }).join("") + "</div>";
      FB2.iconize(box);
      FB2.$$("[data-p]", box).forEach(function (b) { b.onclick = function () { sale.add(b.dataset.p, 1); l.close(); draw(); FB2.toast("Agregado.", { ms: 1500 }); }; });
    }
    inp.oninput = function () { clearTimeout(inp._t); inp._t = setTimeout(go, 150); }; go();
    return inp;
  }
  function scan() {
    FB2.scanner({ continuous: true, purpose: "la venta", onRead: function (code) {
      var p = sale.byCode(code);
      if (p) { sale.add(p.id, 1); draw(); FB2.toast(esc(p.desc), { icon: "barcode-scanner", ms: 1300 }); }
      else FB2.toast("Código sin producto", { kind: "warn", ms: 5000, action: ["Ítem libre", freeItem] });
    } });
  }
  function pickCustomer() {
    var l = FB2.sheet({ title: "Cliente", full: true, back: true, body: '<div class="input touch" style="margin-bottom:12px">' + icon("search") + '<input id="pc" placeholder="Nombre o teléfono"></div><div class="pc"></div><button class="btn touch" data-a="new" style="width:100%;margin-top:12px">' + icon("person-add") + "Cliente nuevo</button>" });
    var inp = l.el.querySelector("#pc");
    function list() {
      var v = D.norm(inp.value), cs = D.CUSTOMERS.filter(function (c) { return !v || D.norm(c.name + " " + c.phone).indexOf(v) >= 0; });
      l.el.querySelector(".pc").innerHTML = '<div class="p-list">' + cs.map(function (c) { return '<button class="p-row" data-c="' + c.id + '" style="width:100%;border-left:0;border-right:0;border-top:0;text-align:left"><span class="avatar">' + initials(c.name) + '</span><span class="grow"><span class="t1">' + esc(c.name) + '</span><span class="t2">' + (c.phone || "Sin teléfono") + "</span></span>" + (c.debt ? '<span class="money t2">' + money(c.debt) + "</span>" : "") + "</button>"; }).join("") + "</div>";
      FB2.iconize(l.el); FB2.$$("[data-c]", l.el).forEach(function (b) { b.onclick = function () { sale.customer = D.customer(b.dataset.c); l.close(); draw(); }; });
    }
    inp.oninput = list; list();
  }
  function hold() { var t = sale.totals(), snap = sale.clear(); held.unshift({ id: "x", time: "12:07", by: FB2.PEOPLE[S.who].name, cust: null, lines: [], total: t.total, snap: snap }); draw(); FB2.toast("En espera.", { icon: "pause-circle" }); }
  function pickHeld() {
    FB2.menu(null, held.map(function (x) { return { label: (x.cust ? D.customer(x.cust).name : "Sin cliente") + " · " + money(x.total) + " · " + x.time, icon: "pause-circle", act: function () {
      held = held.filter(function (h) { return h !== x; }); if (x.snap) sale.restore(x.snap); else { sale.lines = []; x.lines.forEach(function (a) { sale.add(a[0], a[1]); }); sale.customer = x.cust ? D.customer(x.cust) : null; } draw(); } }; }));
  }
  function passToDesk() { var snap = sale.clear(); draw(); FB2.toast("Pasada a la caja (Computadora del mostrador).", { icon: "desktop", undo: function () { sale.restore(snap); draw(); } }); }
  function empty() { var snap = sale.clear(); draw(); FB2.toast("Venta vaciada.", { undo: function () { sale.restore(snap); draw(); } }); }
  function freeItem() { FB2.toast("Ítem libre: descripción, precio e IVA.", { kind: "info", icon: "note" }); }
  function saveQuote() { var snap = sale.clear(); draw(); FB2.toast("Presupuesto P-0218 guardado.", { undo: function () { sale.restore(snap); draw(); } }); }
  function collect(c) { var cust = c && c.id ? c : D.customer("rq"); FB2.openCharge({ mode: "account", customer: cust, onDone: function (r) { FB2.toast("Cobrado " + money(r.total) + ".", { undo: function () {} }); } }); }
  function charge() {
    var why = sale.canCharge(); if (why) { FB2.toast(why, { kind: "warn" }); return; }
    FB2.openCharge({ mode: "sale", totals: sale.totals(), customer: sale.customer, otherCharged: S["case"] === "other-charged", onDone: function (r) {
      sale.clear(); last = { total: r.total, change: r.change, inv: "B 0003-00012432", state: FB2.offline() ? "pending" : "issued", time: "12:07", methods: r.methods }; draw();
      FB2.toast(r.other ? "Ya estaba cobrada." : "Cobrada " + money(r.total), {});
    } });
  }
  function sendInvoice() {
    var st = S["case"] === "pending" ? "pending" : S["case"] === "rejected" ? "rejected" : "issued";
    FB2.openSendInvoice({ sale: { total: last ? last.total : 101000, inv: "B 0003-00012432", time: "12:04", docs: S["case"] === "many" ? [{ name: "Factura B 0003-00012432", when: "Hoy 12:04" }, { name: "Nota de crédito B 0003-00000311", when: "Hoy 12:20" }] : null },
      customer: S["case"] === "nophone" ? null : D.customer("rq"), state: st });
  }
})();
