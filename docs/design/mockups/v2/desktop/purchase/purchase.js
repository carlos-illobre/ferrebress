/* Versión 2 · La compra en la computadora (11 · pantalla 6). Una compra ya recibida: su comprobante, sus renglones con
   sus marcas y, con «Ver la deuda con proveedores», lo que debe y sus pagos. Unirle la factura a una compra con
   remito, unir un renglón «sin producto» a su producto, corregirla y anularla.
   Letras fijas: Alt + R corrige · Alt + U une la factura. Anular, en el «…» de la compra. */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, qty = FB2.qty, money = FB2.money;
  var Q = new URLSearchParams(location.search), C = S["case"] || "";
  var BY = { remito: "C-0313", cancelled: "C-0308", corrected: "C-0310", unsent: "C-0314", "": "C-0312" };
  var c = JSON.parse(JSON.stringify(DEP.purchase(Q.get("c") || BY[C] || "C-0312") || DEP.purchase("C-0312")));
  var costs = FB2.can("Ver costos"), seeDebt = FB2.can("Ver la deuda con proveedores"), recv = DEP.perm("Recibir mercadería"), canVoid = DEP.perm("Anular compras");
  var F, sup = DEP.sup(c.sid);

  FB2.screen({
    id: "purchase", part: "deposit", tab: "receive", icon: "receipt", title: "Compra " + c.id, back: "receive",
    crumb: "Depósito › Recibir › " + c.id, perm: "Recibir mercadería", permWhat: "ver las compras",
    sub: esc(sup.name) + " · " + esc(c.doc) + " · recibida el " + c.date,
    cases: [["remito", "Con remito: falta la factura"], ["cancelled", "Anulada"], ["corrected", "Corregida"], ["unsent", "Sin mandar"]],
    dots: function () {
      return [{ label: "Anular la compra…", icon: "dismiss-circle", key: "A", danger: true, net: true, perm: "Anular compras", disabled: !!c.cancelled || !canVoid, why: c.cancelled ? "Ya está anulada" : "", act: cancel }];
    },
    render: function (fr) { F = fr; build(); }
  });
  function build() {
    if (recv && !c.cancelled) {
      var fix = FB2.h('<button class="btn" data-key="R" data-net>' + icon("edit") + "Corregir</button>"); fix.onclick = function () { FB2.go("receive-goods", { "case": "correct", c: c.id }); };
      F.actions.insertBefore(fix, F.actions.firstChild);
      if (c.kind === "remito") { var u = FB2.h('<button class="btn primary" data-key="U" data-net>' + icon("link") + "Unir la factura</button>"); u.onclick = join; F.actions.insertBefore(u, F.actions.firstChild); }
    }
    draw();
  }
  function draw() {
    F.page.classList.add("noscroll");
    var marks = (c.cancelled ? '<div class="msgbar bad">' + icon("dismiss-circle") + '<span class="grow"><b>Anulada</b> por ' + esc(c.cancelled.by) + " el " + c.cancelled.at + (c.cancelled.why ? ": «" + esc(c.cancelled.why) + "»" : " (sin motivo)") + ". No suma stock ni deuda.</span></div>" : "") +
      (c.corrected ? '<div class="msgbar info">' + icon("edit") + '<span class="grow"><b>Corregida</b> por ' + esc(c.corrected.by) + " el " + c.corrected.at + ". Lo que había: " + esc(c.corrected.was) + ".</span></div>" : "") +
      (c.kind === "remito" && !c.cancelled ? '<div class="msgbar warn">' + icon("receipt") + '<span class="grow"><b>Falta la factura.</b> Se recibió con remito: no debe nada hasta que se le une la factura.</span></div>' : "") +
      (c.unsent ? '<div class="msgbar warn">' + icon("cloud-off") + '<span class="grow"><b>Sin mandar.</b> Se recibió sin conexión en el celular de ' + esc(c.by) + " y sale sola al volver.</span></div>" : "");
    var cols = "minmax(0,1fr) 90px 80px " + (costs ? "110px 110px " : "") + "32px";
    var lines = '<section class="card"><div class="card-h">' + icon("box") + '<h3>Renglones</h3><span class="count quiet">' + c.lines.length + "</span></div>" +
      '<div class="grid-h" style="grid-template-columns:' + cols + '"><span>Producto</span><span class="r">Llegó</span><span class="r">Roto</span>' + (costs ? '<span class="r">Precio s/IVA</span><span class="r">Importe</span>' : "") + "<span></span></div>" +
      c.lines.map(function (l, i) {
        var p = l.pid ? DEP.P(l.pid) : null;
        var tags = (l.notOrdered ? '<span class="tag">' + icon("add-circle") + "No pedido</span>" : "") + (l.noProduct ? '<span class="tag warn">' + icon("question-circle") + "Sin producto</span>" : "") + (l.broken ? '<span class="tag bad">' + icon("wrench") + l.broken + " a Fallados</span>" : "") +
          (costs && l.priceList && l.priceList !== l.price ? '<span class="tag warn">' + icon("arrow-trending") + "Lista " + money(l.priceList) + " · se pagó " + money(l.price) + "</span>" : "");
        return '<div class="row dp-row" style="grid-template-columns:' + cols + '"><span class="dp-d"><b' + (p ? ' class="dp-link" data-go="products" data-go-params=\'{"case":"selected","p":"' + p.id + '"}\'' : "") + ">" + esc(p ? p.desc : l.desc) + '</b><span class="dp-tags">' + tags + "</span></span>" +
          '<b class="r num">' + qty(l.qty, p ? p.unit : "un.") + '</b><span class="r num">' + (l.broken || "—") + "</span>" + (costs ? '<span class="r num">' + (l.price ? money(l.price) : "—") + '</span><b class="r num">' + (l.price ? money(l.price * l.qty) : "—") + "</b>" : "") +
          (l.noProduct && recv && !c.cancelled ? '<button class="dots-btn" data-dots="row" data-i="' + i + '" aria-label="Más">' + icon("more-horizontal") + "</button>" : "<span></span>") + "</div>";
      }).join("") + "</section>";
    var o = c.order ? DEP.order(c.order) : null;
    var data = '<section class="card"><div class="card-h">' + icon("receipt") + "<h3>Comprobante</h3></div><div class=\"dp-card-b\"><dl class=\"dp-kv pu-kv4\">" +
      kv("Proveedor", '<a href="#" class="dp-link" data-go="supplier-account" data-go-params=\'{"s":"' + c.sid + '"}\'>' + esc(sup.name) + "</a>") + kv("Comprobante", esc(c.doc)) + kv("Fecha", c.date) +
      (c.kind === "invoice" ? kv("Plazo", (c.terms || sup.terms || 0) + " días") + kv("Vence", c.due || "—") : "") +
      kv("Recibió", esc(c.by) + " · " + c.at) + kv("Pedido", o ? '<a href="#" class="dp-link" data-go="purchase-order" data-go-params=\'{"o":"' + o.id + '"}\'>' + o.id + "</a>" : "Sin pedido") + "</dl>" +
      (amountsShown() && c.total ? '<dl class="dp-kv pu-kv4 pu-tots">' + (c.net ? kv("Neto", money(c.net)) + kv("IVA 21 %", money(c.vat["21"])) : "") + (c.other ? kv("Otros impuestos y percepciones", money(c.other)) : "") + (c.discount ? kv("Descuento al pie", "− " + money(c.discount)) : "") + kv("<b>Total</b>", "<b>" + money(c.total) + "</b>") + "</dl>" : "") + "</div></section>";
    F.page.innerHTML = marks + '<div class="dp"><div class="dp-main scroll-thin" style="overflow:auto">' + data + lines + '</div><aside class="dp-side scroll-thin">' + side() + "</aside></div>";
    FB2.iconize(F.page); FB2.wireGo(F.page);
    FB2.$$("[data-dots][data-i]", F.page).forEach(function (b) { b.onclick = function () { FB2.setMark(b.closest(".dp-row")); FB2.menu(b, [{ label: "Unirlo a su producto…", icon: "link", key: "U", net: true, act: function () { joinProduct(+b.dataset.i); } }]); }; });
    var j = FB2.$("[data-a=join]", F.page); if (j) j.onclick = join;
  }
  function clearActs() { FB2.$$("[data-key=R],[data-key=U]", F.actions).forEach(function (b) { b.parentNode.removeChild(b); }); }
  function amountsShown() { return costs || seeDebt; }
  function kv(k, v) { return "<dt>" + k + "</dt><dd>" + v + "</dd>"; }
  function side() {
    if (c.kind === "remito" && !c.cancelled) return '<div class="coach">' + icon("receipt") + "<b>Cuando llegue la factura</b><p>Tocá «Unir la factura» (Alt + U): cargás sus datos, a mano o con la foto, y tildás las otras compras con remito de " + esc(sup.name) + " que cubre. No vuelve a sumar stock: si trae otras cantidades, se ven las diferencias.</p></div>";
    if (!seeDebt || c.kind !== "invoice") return '<div class="coach">' + icon("lightbulb") + "<b>Corregir o anular</b><p>Corregir cambia renglones o comprobante y mueve el stock y la deuda por la diferencia. Anular resta todo lo que sumó y no se deshace.</p></div>";
    var pays = c.sid === "ace" ? [{ date: "5/12", amount: 200000, how: "Transferencia", by: "Lucía Ferreyra" }] : [];
    var paid = c.paid || 0, left = c.cancelled ? 0 : c.total - paid;
    return '<section class="card"><div class="card-h">' + icon("money") + "<h3>Lo que debe</h3></div><div class=\"dp-card-b\"><dl class=\"dp-kv\">" + kv("Total", money(c.total)) + kv("Pagado", money(paid)) + kv("<b>Falta</b>", "<b>" + money(left) + "</b>") + kv("Vence", c.due || "—") + "</dl>" +
      (c.cancelled ? '<p class="hint">Anulada: no debe nada.</p>' : pays.length ? '<div class="dp-tl">' + pays.map(function (p) { return "<div>" + icon("payment") + "<span><b>" + money(p.amount) + " · " + p.how + '</b><span class="hint">' + p.date + " · " + esc(p.by) + "</span></span></div>"; }).join("") + "</div>" : '<p class="hint">Todavía no tiene pagos ni notas de crédito.</p>') +
      '<a href="#" class="dp-link" data-go="supplier-account" data-go-params=\'{"s":"' + c.sid + '"}\'>Ver la cuenta de ' + esc(sup.name) + icon("chevron-right") + "</a></div></section>";
  }
  /* Unir la factura a compras con remito (R6.5) */
  function join() {
    var others = [{ id: c.id, doc: c.doc, date: c.date, on: true }, { id: "C-0306", doc: "Remito 0001-00004498", date: "1/12", on: false }];
    var L = FB2.sheet({ title: "Unir la factura", wide: true, body: '<div style="display:grid;gap:14px"><div class="rg-pick"><button class="btn" data-net>' + icon("phone") + 'Sacar con el celular</button><button class="btn">' + icon("arrow-upload") + 'Elegir un archivo</button><span class="hint">O cargala a mano:</span></div>' +
      '<div class="rg-fields"><div class="field"><label>Tipo</label><div class="dp-seg"><button aria-checked="true">A</button><button>B</button><button>C</button></div></div><div class="field"><label for="jn">Número</label><div class="input"><input id="jn" value="0002-00088140" autofocus></div></div><div class="field"><label>Fecha</label><div class="input"><input value="8/12"></div></div></div>' +
      '<div class="rg-fields"><div class="field"><label>Neto</label><div class="input"><input value="140.400"></div></div><div class="field"><label>IVA 21 %</label><div class="input"><input value="29.484"></div></div><div class="field"><label>Total</label><div class="input"><input value="172.900"></div></div></div>' +
      '<div class="field"><span class="label">¿Qué remitos de ' + esc(sup.name) + ' cubre?</span>' + others.map(function (o) { return '<label class="rg-radio"><input type="checkbox" class="dp-check"' + (o.on ? " checked" : "") + "><span><b>" + o.id + "</b> · " + esc(o.doc) + " · " + o.date + "</span></label>"; }).join("") + "</div>" +
      '<div class="msgbar warn">' + icon("warning") + '<span class="grow"><b>La factura trae otras cantidades:</b> tornillos autoperforantes 14 (se recibieron 12) · arandela plana: no viene. El stock no cambia: si hace falta, corregí la compra.</span></div></div>',
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok">Unir y sumar $ 172.900 a la deuda</button>' });
    L.el.querySelector("[data-a=ok]").onclick = function (e) { FB2.busy(e.currentTarget, { ms: 900 }).then(function () { L.close(true); c.kind = "invoice"; c.doc = "Factura A 0002-00088140"; c.total = 172900; c.paid = 0; c.due = "7/1"; clearActs(); build(); FB2.toast("Factura unida a " + c.id + ": suma $ 172.900 a la deuda.", { kind: "ok" }); }); };
  }
  /* Unir un renglón «sin producto» (R2.5) */
  function joinProduct(i) {
    var l = c.lines[i];
    var L = FB2.sheet({ title: "Unir a su producto", body: '<p class="hint">«' + esc(l.desc) + '». Al unirlo suma ' + l.qty + ' al stock del producto y sale de las anomalías.</p><div class="input lg" style="margin-top:12px">' + icon("search") + '<input id="jq" placeholder="Buscá el producto" autofocus></div><div class="p-list" id="jr" style="margin-top:8px"></div>' });
    var q = L.el.querySelector("#jq"), out = L.el.querySelector("#jr");
    q.oninput = function () { out.innerHTML = D.search(q.value, D.PRODUCTS).slice(0, 6).map(function (p) { return '<button class="po-sup" style="width:100%;margin-bottom:6px" data-id="' + p.id + '"><span><b>' + esc(p.desc) + '</b><span class="hint">' + esc(p.brand || "") + "</span></span></button>"; }).join(""); FB2.$$("[data-id]", out).forEach(function (b) { b.onclick = function () { L.close(true); l.pid = b.dataset.id; delete l.noProduct; draw(); FB2.toast("Unido: suma " + l.qty + " al stock de «" + DEP.P(l.pid).desc + "».", { kind: "ok" }); }; }); };
  }
  /* Anular (R10.1 a R10.4) */
  function cancel() {
    var units = c.lines.reduce(function (a, l) { return a + (l.pid ? l.qty - (l.broken || 0) : 0); }, 0);
    var effects = c.lines.filter(function (l) { return l.pid; }).map(function (l) { var p = DEP.P(l.pid), sub = l.qty - (l.broken || 0), left = p.stock == null ? null : p.stock - sub;
      return "<div>" + icon("arrow-down") + "<span><b>" + esc(p.desc) + '</b><span class="hint">' + (p.stock == null ? "Sin contar: resta " + sub + " de lo que entró" : "Resta " + sub + (left < 0 ? ": hay " + p.stock + ", queda en 0 y va a las anomalías" : " (hay " + p.stock + ", queda " + left + ")")) + (l.broken ? " · se quitan " + l.broken + " de Fallados" : "") + "</span></span></div>"; }).join("");
    var d = FB2.dialog({ title: "¿Anular la compra " + c.id + "?", icon: "dismiss-circle", body: '<div style="display:grid;gap:12px"><div class="dp-tl">' + effects +
      (c.kind === "invoice" && seeDebt ? "<div>" + icon("money") + "<span><b>Su factura deja de deber " + money(c.total - (c.paid || 0)) + '</b><span class="hint">' + (c.paid ? "Lo pagado (" + money(c.paid) + ") queda como saldo a favor." : "No tenía pagos.") + "</span></span></div>" : "") +
      (c.order ? "<div>" + icon("clipboard-text-ltr") + "<span><b>" + c.order + ' vuelve a esperar lo que recibió esta compra</b><span class="hint">Salvo que esté cerrado.</span></span></div>' : "") +
      (c.lines.some(function (l) { return l.pid === "paint"; }) ? "<div>" + icon("person") + '<span><b>Graciela Benítez vuelve a esperar 2 látex</b><span class="hint">Su pedido vuelve a «Pendiente».</span></span></div>' : "") + "</div>" +
      '<div class="field"><label for="why">Motivo (opcional)</label><div class="input"><input id="why" placeholder="Por qué se anula"></div></div><p class="hint">No se deshace. La compra queda a la vista, anulada.</p></div>',
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary danger" data-ok style="background:var(--bad)">Anular y restar ' + units + " unidades del stock</button>" });
    d.el.querySelector("[data-ok]").onclick = function (e) { FB2.busy(e.currentTarget, { ms: 900 }).then(function () { var w = d.el.querySelector("#why").value.trim(); d.close(); c.cancelled = { by: FB2.PEOPLE[S.who].name, at: "Hoy 12:10", why: w }; clearActs(); build(); FB2.toast("Compra " + c.id + " anulada.", { kind: "ok" }); }); };
  }
})();
