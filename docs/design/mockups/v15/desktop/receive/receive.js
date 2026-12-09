/* Depósito → Recibir (11 · pantalla 4, R5.14). La entrada para recibir: lo que quedó a medio cargar, los
   pedidos que esperan mercadería y las compras ya recibidas, de la más nueva a la más vieja.
   Estados: ?receive=list|empty. Sin conexión (panel de la maqueta, «Conexión»): solo recibir sin pedido y a
   mano, y las recepciones propias sin mandar; lo demás, gris. */
(function () {
  "use strict";
  var D = window.DEPOT;
  var scenario = D.q.get("receive") || "list";
  var empty = scenario === "empty";
  var DRAFTS = empty ? [] : [
    { id: "d1", sup: "hid", po: "0141", by: "ag", when: "hoy 9:40", done: 2, total: 4, own: false },
    { id: "d2", sup: "ele", po: null, photo: true, by: "lf", when: "ayer 18:10", done: 6, total: 6, own: true }
  ];
  var PURCHASES = empty ? [] : D.purchases.slice();
  var S = { text: "" };

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn btn-primary rc-cta" data-act="receive" data-key="R" data-offline-ok><i class="icon-s" data-icon="package-plus"></i>Recibir mercadería</button>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="dp-list rc">' +
    '<div data-top></div>' +
    '<div class="dp-group-head" style="margin-top:4px"><span class="t-section">Compras recibidas</span><span class="spacer"></span>' +
    '<label class="search rc-search" for="rc-q"><i class="icon" data-icon="search"></i><input id="rc-q" data-key="B" placeholder="Buscá una compra" autocomplete="off" spellcheck="false"><span class="hint">↑ ↓</span></label></div>' +
    '<div class="table-wrap"><table class="table"><thead><tr><th>Compra</th><th>Proveedor</th><th>Comprobante</th><th>Fecha</th><th>La recibió</th><th>Marcas</th><th class="go"></th></tr></thead><tbody data-body></tbody></table></div>' +
    "</div>";
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  var FB, $, $$, listCtx;
  function canReceive() { return D.can("receiveGoods"); }
  function marks(pu) {
    var m = "";
    if (pu.voided) m += '<span class="pill error">' + FB.icon("ban", "icon-s") + "Anulada</span>";
    if (pu.corrected) m += '<span class="pill outline">' + FB.icon("pencil", "icon-s") + "Corregida</span>";
    if (pu.noInvoice) m += '<span class="pill urgent">' + FB.icon("file-text", "icon-s") + "Falta la factura</span>";
    if (pu.offlineOnly) m += '<span class="pill urgent">' + FB.icon("wifi-off", "icon-s") + "Sin mandar</span>";
    return m || '<span class="t-muted">—</span>';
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
    if (drafts.length) html += '<section class="rc-block"><div class="dp-group-head"><span class="t-section">A medio cargar</span><button class="help-q" data-help="Se empezaron y no se confirmaron: no movieron stock ni deuda. Se retoman desde cualquier dispositivo, o se descartan." data-help-title="A medio cargar">?</button></div><div class="rc-drafts">' + drafts.map(function (d) {
      var sup = D.sup(d.sup), who = D.person(d.by);
      return '<div class="card rc-draft" data-draft="' + d.id + '"><div class="card-body"><div class="rc-draft-head"><span class="ico">' + FB.icon("hourglass", "icon") + '</span><div style="min-width:0;flex:1"><div class="t-row">' + sup.name + '</div><div class="quiet">' + (d.po ? "Pedido N.º " + d.po : d.photo ? "Sin pedido · de la foto" : "Sin pedido · a mano") + " · " + d.done + " de " + d.total + " renglones</div>" +
        '<div class="quieter">' + who.short + " · " + d.when + "</div></div></div>" +
        (canReceive() ? '<div class="rc-draft-actions"><button class="btn sm btn-plain" data-discard="' + d.id + '">' + FB.icon("trash-2", "icon-s") + 'Descartar</button><button class="btn sm" data-resume="' + d.id + '">' + FB.icon("play", "icon-s") + "Retomar</button></div>" : "") + "</div></div>";
    }).join("") + "</div></section>";
    var waiting = empty ? [] : D.orders.filter(function (o) { return o.status === "sent" || o.status === "partial"; });
    if (waiting.length) html += '<section class="rc-block' + (off ? " is-offline-dim" : "") + '"><div class="dp-group-head"><span class="t-section">Pedidos que esperan</span><button class="help-q" data-help="Tocá uno para recibir contra ese pedido: se ve lo pedido y lo que falta." data-help-title="Recibir contra un pedido">?</button>' + (off ? '<span class="pill outline">' + FB.icon("wifi-off", "icon-s") + "Necesita conexión</span>" : "") + '</div><div class="rc-orders">' + waiting.map(function (o) {
      var miss = o.lines.filter(function (l) { return l.got < l.qty; }).length;
      return '<button class="card rc-order" data-po="' + o.id + '"' + (canReceive() ? "" : " disabled") + '><span class="t-row">' + D.sup(o.sup).name + '</span><span class="quieter num">N.º ' + o.id + " · " + D.status[o.status].name.toLowerCase() + '</span><span class="rc-order-foot"><span class="num' + (o.late ? " is-late" : "") + '">' + FB.icon("clock", "icon-s") + o.days + " días</span><span>falta" + (miss === 1 ? " 1 renglón" : "n " + miss + " renglones") + "</span>" + (canReceive() ? '<span class="spacer"></span>' + FB.icon("arrow-right", "icon-s") : "") + "</span></button>";
    }).join("") + "</div></section>";
    top.innerHTML = html; FB.decorate(top);
    $$("[data-resume]", top).forEach(function (b) { b.addEventListener("click", function () { var d = DRAFTS.filter(function (x) { return x.id === b.dataset.resume; })[0]; D.goWith("receive-goods", d.po ? "rg=order&po=" + d.po + "&resume=1" : "rg=photo&resume=1"); }); });
    $$("[data-discard]", top).forEach(function (b) { b.addEventListener("click", function () { discard(b.dataset.discard); }); });
    $$("[data-po]", top).forEach(function (b) { b.addEventListener("click", function () { D.goWith("receive-goods", "rg=order&po=" + b.dataset.po); }); });
  }
  function discard(id) {
    var dr = DRAFTS.filter(function (x) { return x.id === id; })[0], i = DRAFTS.indexOf(dr);
    var d = FB.dialog({ size: "sm", icon: "trash-2", tone: "error", title: "Descartar lo cargado", subtitle: D.sup(dr.sup).name,
      body: '<p class="t-body" style="margin:0">Se borran los ' + dr.done + " renglones que cargó " + D.person(dr.by).name + '. <button class="help-q" data-help="No se movió nada del stock ni de la deuda: no hay nada que deshacer ahí.">?</button></p>',
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Volver <span class="hint">Esc</span></button><button class="btn btn-danger" data-act="ok" data-key="D">' + FB.icon("trash-2", "icon-s") + "Descartar</button>" });
    $('[data-act="ok"]', d.el).addEventListener("click", function () {
      d.close("ok"); DRAFTS.splice(i, 1); renderTop();
      FB.toast("Descartaste lo cargado de " + D.sup(dr.sup).name, { ok: true, undo: function () { DRAFTS.splice(i, 0, dr); renderTop(); } });
    });
  }
  function renderList() {
    var off = FB.offline(), body = $("[data-body]");
    var rows = PURCHASES.filter(function (pu) { return (!off || pu.offlineOnly) && hit(pu); });
    if (!PURCHASES.length) {
      body.innerHTML = '<tr><td colspan="7" style="border:0"><div class="empty"><div class="badge">' + FB.icon("package", "icon-xl") + '</div><div class="t-section">Todavía no se recibió nada</div>' + (canReceive() ? '<button class="btn btn-primary" data-act="receive2">' + FB.icon("package-plus", "icon-s") + "Recibir mercadería</button>" : "") + "</div></td></tr>";
      var b = $('[data-act="receive2"]'); if (b) b.addEventListener("click", receive); return;
    }
    if (!rows.length) {
      body.innerHTML = '<tr><td colspan="7" style="border:0"><div class="empty"><div class="badge">' + FB.icon("search", "icon-xl") + '</div><div class="t-section">Ninguna compra con «' + FB.esc(S.text) + '»</div></div></td></tr>';
      return;
    }
    body.innerHTML = rows.map(function (pu) {
      return '<tr data-row data-pu="' + pu.id + '"' + (pu.voided ? ' class="is-voided"' : "") + '><td><span class="quiet num">N.º ' + pu.id + '</span></td><td><span class="t-row">' + D.sup(pu.sup).name + '</span></td><td><span class="num">' + D.docLabel(pu) + "</span>" + (pu.order ? '<small class="quieter" style="display:block">Pedido N.º ' + pu.order + "</small>" : "") + '</td><td><span class="quiet num">' + pu.date + '</span></td><td><span class="quiet">' + D.person(pu.by).name + '</span></td><td><div class="dp-marks">' + marks(pu) + '</div></td><td class="go">' + FB.icon("chevron-right", "icon-s") + "</td></tr>";
    }).join("") + (off ? '<tr><td colspan="7"><div class="t-detail" style="display:flex;gap:8px;align-items:center;padding:6px 0">' + FB.icon("wifi-off", "icon-s") + 'Sin conexión: solo las de este dispositivo <button class="help-q" data-help="Se ven solo las recepciones de este dispositivo que no salieron. Las demás vuelven con la conexión.">?</button></div></td></tr>' : "");
    $$("tr[data-pu]", body).forEach(function (tr) { tr.addEventListener("click", function () { open(tr); }); });
  }
  function open(tr) { D.goWith("purchase", "pu=" + tr.dataset.pu); }
  function receive() {
    if (!canReceive()) return;
    if (FB.offline()) { D.goWith("receive-goods", "rg=blank"); return; }
    var waiting = D.orders.filter(function (o) { return o.status === "sent" || o.status === "partial"; });
    var body = FB.h('<div style="display:grid;gap:8px">' +
      '<button class="motive" data-pick="blank" data-key="1"><span class="n">1</span><span style="flex:1"><span class="t-row" style="display:block">Sin pedido</span><span class="quieter">A mano o con la foto del comprobante</span></span></button>' +
      waiting.map(function (o, i) { return '<button class="motive" data-pick="' + o.id + '" data-key="' + (i + 2) + '"><span class="n">' + (i + 2) + '</span><span style="flex:1"><span class="t-row" style="display:block">Contra el pedido N.º ' + o.id + " · " + D.sup(o.sup).name + '</span><span class="quieter">' + D.status[o.status].name + " · " + o.days + " días</span></span></button>"; }).join("") + "</div>");
    var d = FB.dialog({ size: "", icon: "package-plus", title: "Recibir mercadería", subtitle: "¿Viene de un pedido?", body: body, foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button>' });
    $$("[data-pick]", d.el).forEach(function (b) { b.addEventListener("click", function () { d.close("ok"); D.goWith("receive-goods", b.dataset.pick === "blank" ? "rg=blank" : "rg=order&po=" + b.dataset.pick); }); });
  }
  function render() { renderTop(); renderList(); var off = FB.offline(); $("#rc-q").closest(".search").classList.toggle("is-offline-dim", off); }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    var input = $("#rc-q");
    input.addEventListener("input", function () { S.text = input.value.trim(); renderList(); var f = $("tr[data-pu]"); if (f && S.text) FB.mark(f, listCtx); });
    listCtx = FB.list($("[data-body]"), { rows: "tr[data-pu]", input: input, onEnter: open });
    var rb = $('[data-act="receive"]');
    if (!canReceive()) rb.remove(); else rb.addEventListener("click", receive);
    render();
    FB.on(function () { render(); });
    D.urlState("receive", "La lista", "receive", [["list", "Con compras y recepciones a medio cargar"], ["empty", "Todavía no se recibió nada"]]);
    D.permState([["receiveGoods", "Solo «Anular compras» (sin «Recibir mercadería»)"]]);
    input.focus();
  });
})();
