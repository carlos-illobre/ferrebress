/* Depósito → Recibir en el celular (11 · pantalla 4, R5.14). Arriba, lo que quedó a medio cargar; después, los pedidos
   que esperan mercadería; al final, las compras recibidas. Abajo, el buscador de compras y «Recibir mercadería».
   Estados: ?receive=list|empty. Sin conexión (panel «Estados»): solo recibir sin pedido y a mano, y lo propio sin
   mandar (11 · R11.1); lo demás, gris. */
(function () {
  "use strict";
  var D = window.DEPOT, PD = window.PD;
  var empty = (D.q.get("receive") || "list") === "empty";
  var DRAFTS = empty ? [] : [
    { id: "d1", sup: "hid", po: "0141", by: "ag", when: "hoy 9:40", done: 2, total: 4, own: false },
    { id: "d2", sup: "ele", po: null, photo: true, by: "lf", when: "ayer 18:10", done: 6, total: 6, own: true }
  ];
  var PURCHASES = empty ? [] : D.purchases.slice();
  var S = { text: "" };

  PD.scaffold({
    head: PD.MORE_BTN,
    bar: PD.searchBar("rc-q", "Buscá una compra", { acts: '<button class="btn btn-primary" data-act="receive" data-offline-ok>' + '<i class="icon-s" data-icon="package-plus"></i>Recibir mercadería</button>' }),
    main: '<div class="rc" data-top></div><div class="po-lh rc-lh"><span class="t-section">Compras recibidas</span><span class="t-detail">De la más nueva</span></div><div data-list></div>'
  });

  var FB, $, $$;
  function canReceive() { return D.can("receiveGoods"); }
  function marks(pu) {
    var m = "";
    if (pu.voided) m += '<span class="pill sm error">' + FB.icon("ban", "icon-s") + "Anulada</span>";
    if (pu.corrected) m += '<span class="pill sm outline">' + FB.icon("pencil", "icon-s") + "Corregida</span>";
    if (pu.noInvoice) m += '<span class="pill sm urgent">' + FB.icon("file-text", "icon-s") + "Falta la factura</span>";
    if (pu.offlineOnly) m += '<span class="pill sm urgent">' + FB.icon("wifi-off", "icon-s") + "Sin mandar</span>";
    return m;
  }
  function hit(pu) {
    if (!S.text) return true;
    var t = D.norm(S.text);
    if (D.norm(D.sup(pu.sup).name).indexOf(t) >= 0) return true;
    if (pu.number && pu.number.replace(/\D/g, "").indexOf(S.text.replace(/\D/g, "") || "x") >= 0) return true;
    return (pu.lines || []).some(function (l) { var p = l.pid && D.anyProd(l.pid); return p ? D.matches(p, S.text) : l.noProduct && D.norm(l.noProduct).indexOf(t) >= 0; });
  }
  function renderTop() {
    var off = FB.offline(), top = $("[data-top]"), html = "";
    var drafts = DRAFTS.filter(function (d) { return !off || d.own; });
    if (drafts.length && !S.text) html += '<div class="po-lh"><span class="t-section">A medio cargar</span><button class="help-q" data-help="Recepciones que alguien empezó y no terminó. Retomala para seguir donde quedó, o descartala." data-help-title="A medio cargar">?</button></div>' + drafts.map(function (d) {
      return '<section class="card rc-draft"><div class="rc-dh"><span class="tile action">' + FB.icon("hourglass", "icon") + '</span><span class="grow"><span class="t-row">' + D.sup(d.sup).name + '</span><span class="t-detail">' + (d.po ? "Contra el pedido N.º " + d.po : d.photo ? "Sin pedido · de la foto" : "Sin pedido · a mano") + "</span></span></div>" +
        '<div class="meter" aria-hidden="true"><b style="transform:scaleX(' + (d.done / d.total) + ')"></b></div>' +
        '<div class="t-detail">La empezó ' + D.person(d.by).name.split(" ")[0] + " · " + d.when + " · " + d.done + " de " + d.total + " renglones</div>" +
        (canReceive() ? '<div class="rc-da"><button class="btn btn-plain" data-discard="' + d.id + '">' + FB.icon("trash-2", "icon-s") + 'Descartar</button><button class="btn btn-dark" data-resume="' + d.id + '">' + FB.icon("play", "icon-s") + "Retomar</button></div>" : "") + "</section>";
    }).join("");
    var waiting = empty ? [] : D.orders.filter(function (o) { return o.status === "sent" || o.status === "partial"; });
    if (waiting.length && !S.text) html += '<div class="po-lh"><span class="t-section">Pedidos que esperan</span>' + (off ? '<span class="pill sm outline">' + FB.icon("wifi-off", "icon-s") + "Necesita conexión</span>" : '<button class="help-q" data-help="Pedidos enviados que todavía esperan mercadería. Tocá uno para recibir contra él." data-help-title="Pedidos que esperan">?</button>') + "</div>" +
      '<div class="list' + (off ? " is-offline-dim" : "") + '">' + waiting.map(function (o) {
        var miss = o.lines.filter(function (l) { return l.got < l.qty; }).length;
        return '<button class="item" data-po="' + o.id + '"' + (canReceive() && !off ? "" : " disabled") + '><span class="tile">' + FB.icon("truck", "icon") + '</span><span class="main"><span class="t-row">' + D.sup(o.sup).name + '</span><span class="t-detail num">N.º ' + o.id + " · " + D.status[o.status].name.toLowerCase() + " · falta" + (miss === 1 ? " 1 renglón" : "n " + miss) + '</span></span><span class="end"><span class="num rc-days' + (o.late ? " is-late" : "") + '">' + o.days + ' días</span></span>' + (canReceive() ? FB.icon("chevron-right", "icon chev") : "") + "</button>";
      }).join("") + "</div>";
    top.innerHTML = html; FB.decorate(top);
    $$("[data-resume]", top).forEach(function (b) { b.addEventListener("click", function () { var d = DRAFTS.filter(function (x) { return x.id === b.dataset.resume; })[0]; PD.go("receive-goods", d.po ? "rg=order&po=" + d.po + "&resume=1" : "rg=photo&resume=1"); }); });
    $$("[data-discard]", top).forEach(function (b) { b.addEventListener("click", function () { discard(b.dataset.discard); }); });
    $$("[data-po]", top).forEach(function (b) { b.addEventListener("click", function () { PD.go("receive-goods", "rg=order&po=" + b.dataset.po); }); });
  }
  function discard(id) {
    var dr = DRAFTS.filter(function (x) { return x.id === id; })[0], i = DRAFTS.indexOf(dr);
    var s = FB.sheet({ icon: "trash-2", tone: "error", title: "Descartar lo cargado", subtitle: D.sup(dr.sup).name,
      body: '<p class="t-body" style="margin:0">Se borran los ' + dr.done + " renglones que cargó " + D.person(dr.by).name.split(" ")[0] + ". No se movió nada del stock ni de la deuda.</p>",
      foot: '<button class="btn btn-plain" data-close>Volver</button><button class="btn btn-danger" data-a="ok">' + FB.icon("trash-2", "icon-s") + "Descartar</button>" });
    FB.decorate(s.el);
    FB.$('[data-a="ok"]', s.el).addEventListener("click", function () {
      s.close("ok"); DRAFTS.splice(i, 1); renderTop();
      FB.toast("Descartaste lo cargado de " + D.sup(dr.sup).name, { ok: true, undo: function () { DRAFTS.splice(i, 0, dr); renderTop(); } });
    });
  }
  function renderList() {
    var off = FB.offline(), el = $("[data-list]");
    var rows = PURCHASES.filter(function (pu) { return (!off || pu.offlineOnly) && hit(pu); });
    $(".rc-lh").hidden = !PURCHASES.length;
    if (!PURCHASES.length) {
      el.innerHTML = PD.empty("package", "Todavía no se recibió nada", "");
      FB.decorate(el); return;
    }
    if (!rows.length) { el.innerHTML = PD.empty("search-x", "Ninguna compra con «" + FB.esc(S.text) + "» <button class=\"help-q\" data-help=\"Se busca por proveedor, número de comprobante o producto.\" aria-label=\"Cómo se busca\">?</button>", ""); FB.decorate(el); return; }
    el.innerHTML = '<div class="list">' + rows.map(function (pu) {
      var m = marks(pu);
      return '<button class="item rc-pu' + (pu.voided ? " is-voided" : "") + '" data-pu="' + pu.id + '"><span class="main"><span class="t-row">' + D.sup(pu.sup).name + '</span><span class="t-detail num">' + D.docLabel(pu) + '</span><span class="t-detail">N.º ' + pu.id + (pu.order ? " · pedido " + pu.order : "") + " · " + D.person(pu.by).name.split(" ")[0] + "</span>" + (m ? '<span class="pills">' + m + "</span>" : "") + '</span><span class="end"><span class="num t-detail">' + pu.date + "</span></span>" + FB.icon("chevron-right", "icon chev") + "</button>";
    }).join("") + "</div>" + (off ? '<p class="t-detail rc-off">' + FB.icon("wifi-off", "icon-s") + " Sin conexión: solo las recepciones de este celular que no salieron. Las demás vuelven con la conexión.</p>" : "");
    FB.decorate(el);
    $$("[data-pu]", el).forEach(function (b) { b.addEventListener("click", function () { PD.go("purchase", "pu=" + b.dataset.pu); }); });
  }
  function receive() {
    if (!canReceive()) return;
    if (FB.offline()) { PD.go("receive-goods", "rg=blank"); return; }
    var waiting = D.orders.filter(function (o) { return o.status === "sent" || o.status === "partial"; });
    var s = FB.sheet({ icon: "package-plus", title: "Recibir mercadería", subtitle: "¿Viene de un pedido?",
      body: '<div class="list">' +
        '<button class="item" data-pick="blank"><span class="tile action">' + FB.icon("camera", "icon") + '</span><span class="main"><span class="t-row">Sin pedido</span><span class="t-detail">Sacás la foto del comprobante o cargás a mano</span></span>' + FB.icon("chevron-right", "icon chev") + "</button>" +
        waiting.map(function (o) { return '<button class="item" data-pick="' + o.id + '"><span class="tile">' + FB.icon("clipboard-list", "icon") + '</span><span class="main"><span class="t-row">Pedido N.º ' + o.id + " · " + D.sup(o.sup).name + '</span><span class="t-detail">' + D.status[o.status].name + " · lleva " + o.days + " días</span></span>" + FB.icon("chevron-right", "icon chev") + "</button>"; }).join("") + "</div>" });
    FB.decorate(s.el);
    $$("[data-pick]", s.el).forEach(function (b) { b.addEventListener("click", function () { s.close("ok"); PD.go("receive-goods", b.dataset.pick === "blank" ? "rg=blank" : "rg=order&po=" + b.dataset.pick); }); });
  }
  function screenMenu() {
    FB.menu({ title: "Recibir", items: [
      { icon: "package-plus", label: "Recibir mercadería", disabled: !canReceive(), why: canReceive() ? null : "Pide «Recibir mercadería»", onClick: receive },
      { icon: "clipboard-list", label: "Ver los pedidos", onClick: function () { PD.go("purchase-orders"); } }
    ] });
  }
  function render() { renderTop(); renderList(); }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    PD.wireSearch("rc-q", function (t) { S.text = t; render(); });
    $('[data-act="screen-more"]').addEventListener("click", screenMenu);
    var rb = $('[data-act="receive"]');
    if (!canReceive()) rb.closest(".dp-ab-acts").remove(); else rb.addEventListener("click", receive);
    render();
    FB.on(render);
    PD.state("receive", "La lista", "receive", [["list", "Con compras y a medio cargar"], ["empty", "Todavía no se recibió nada"]]);
    D.permState([["receiveGoods", "Solo «Anular compras»"]]);
  });
})();
