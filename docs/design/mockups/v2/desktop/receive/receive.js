/* Versión 2 · Depósito → Recibir en la computadora (11 · pantalla 4). La entrada para recibir: lo que quedó a medio
   cargar, los pedidos que esperan mercadería (para recibir contra uno) y las compras ya recibidas, con su buscador.
   Letras fijas: Alt + R «Recibir mercadería» · Alt + B busca. ↑ ↓ recorren; Enter abre. */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, money = FB2.money;
  var recv = DEP.perm("Recibir mercadería"), debt = FB2.can("Ver la deuda con proveedores");
  var F, q = "", drafts = S["case"] === "empty" ? [] : DEP.DRAFTS.slice(), waiting = S["case"] === "empty" ? [] : DEP.ORDERS.filter(DEP.waiting), done = S["case"] === "empty" ? [] : DEP.PURCHASES;

  FB2.screen({
    id: "receive", part: "deposit", tab: "receive", title: "Recibir", icon: "vehicle-truck",
    sub: "Lo que llega de los proveedores: recibilo contra su pedido o sin pedido. Las compras ya recibidas quedan abajo.",
    cases: [["empty", "Todavía no se recibió nada"]],
    dots: function () { return [{ label: "Recibir sin pedido", icon: "add", key: "S", perm: "Recibir mercadería", net: "work", act: function () { FB2.go("receive-goods", { "case": "manual" }); } }]; },
    onKey: onKey,
    render: function (fr) { F = fr; build(); }
  });
  function build() {
    if (recv) { var b = FB2.h('<button class="btn primary" data-key="R" data-net="work">' + icon("vehicle-truck") + "Recibir mercadería</button>"); F.actions.insertBefore(b, F.actions.firstChild); b.onclick = function () { FB2.go("receive-goods", FB2.offline() ? { "case": "manual" } : null); }; }
    F.page.classList.add("noscroll");
    F.page.innerHTML = (FB2.offline() && S.ow ? '<div class="msgbar warn">' + icon("cloud-off") + '<span class="grow"><b>Sin conexión: se puede recibir sin pedido y a mano.</b> Queda guardado en este dispositivo y se manda solo al volver. La foto, los pedidos y las compras de otros esperan a la conexión.</span></div>' : "") +
      '<div class="dp"><div class="dp-main scroll-thin" style="overflow:auto"></div><aside class="dp-side scroll-thin"></aside></div>';
    draw(); side();
  }
  function draw() {
    var m = FB2.$(".dp-main", F.page), html = "";
    if (drafts.length) html += '<section class="card"><div class="card-h">' + icon("edit") + '<h3>A medio cargar</h3><span class="count quiet">' + drafts.length + '</span><span class="hint" style="margin-left:8px">Se guardan solas: retomalas o descartalas</span></div>' +
      drafts.map(function (r, i) { var o = r.order ? DEP.order(r.order) : null;
        return '<div class="row dp-row" data-row data-d="' + i + '" style="grid-template-columns:minmax(0,1fr) 180px 120px 32px"><span class="dp-d"><b>' + (r.sid ? esc(DEP.sup(r.sid).name) : "Proveedor sin elegir") + (o ? " · contra " + o.id : " · sin pedido") + '</b><span class="hint">' + (r.photo ? "Con foto · " : "") + r.lines + " de " + r.of + " renglones cargados</span></span>" +
          '<span class="hint">Empezó ' + esc(r.by) + "<br>" + r.at + '</span><button class="btn" data-a="resume">' + icon("arrow-right") + 'Retomar</button><button class="dots-btn" data-dots="row" aria-label="Más">' + icon("more-horizontal") + "</button></div>"; }).join("") + "</section>";
    html += '<section class="card" data-net><div class="card-h">' + icon("clipboard-text-ltr") + '<h3>Pedidos que esperan mercadería</h3><span class="count quiet">' + waiting.length + "</span></div>" +
      (waiting.length ? waiting.map(function (o) { var miss = o.lines.filter(function (l) { return (l.got || 0) < l.qty; }).length;
        return '<div class="row dp-row" data-row data-o="' + o.id + '" style="grid-template-columns:70px minmax(0,1fr) 150px 120px"><b class="num">' + o.id + '</b><span class="dp-d"><b>' + esc(DEP.sup(o.sid).name) + '</b><span class="hint">Faltan ' + miss + " de " + o.lines.length + " renglones · enviado " + o.date + '</span></span><span class="dp-tags">' + (DEP.late(o) ? '<span class="tag bad">' + icon("clock") + o.days + " días · atrasado</span>" : '<span class="tag">' + o.days + " días</span>") + "</span>" +
          (recv ? '<button class="btn" data-a="against">' + icon("vehicle-truck") + "Recibir</button>" : "<span></span>") + "</div>"; }).join("") : '<p class="hint" style="padding:0 16px 16px">No hay pedidos esperando. Lo que llegue se recibe sin pedido.</p>') + "</section>";
    var ps = done.filter(function (c) { if (!q) return true; return D.norm(DEP.sup(c.sid).name + " " + c.doc + " " + c.id + " " + c.lines.map(function (l) { return l.pid ? D.product(l.pid).desc : l.desc; }).join(" ")).indexOf(D.norm(q)) >= 0; });
    html += '<section class="card"><div class="card-h">' + icon("receipt") + '<h3>Compras recibidas</h3><span style="flex:1"></span><div class="input" style="width:300px" data-key="B">' + icon("search") + '<input id="q" placeholder="Proveedor, número de comprobante o producto" value="' + esc(q) + '" autocomplete="off"></div></div>' +
      (ps.length ? '<div class="grid-h" style="grid-template-columns:64px minmax(0,1fr) 200px 118px ' + (debt ? "96px " : "") + '24px"><span>Compra</span><span>Proveedor y comprobante</span><span>Marcas</span><span>Recibió</span>' + (debt ? '<span class="r">Total</span>' : "") + "<span></span></div>" + ps.map(function (c) {
        return '<div class="row dp-row" data-row data-c="' + c.id + '" style="grid-template-columns:64px minmax(0,1fr) 200px 118px ' + (debt ? "96px " : "") + '24px"' + (c.unsent ? "" : " data-net") + '><b class="num">' + c.id + '</b><span class="dp-d"><b>' + esc(DEP.sup(c.sid).name) + '</b><span class="hint">' + esc(c.doc) + " · " + c.date + "</span></span>" +
          '<span class="dp-tags">' + (c.cancelled ? '<span class="tag bad">' + icon("dismiss-circle") + "Anulada</span>" : "") + (c.corrected ? '<span class="tag">' + icon("edit") + "Corregida</span>" : "") + (c.kind === "remito" ? '<span class="tag warn">' + icon("receipt") + "Falta la factura</span>" : "") + (c.unsent ? '<span class="tag warn">' + icon("cloud-off") + "Sin mandar</span>" : "") + (c.lines.some(function (l) { return l.noProduct; }) ? '<span class="tag">Sin producto</span>' : "") + "</span>" +
          '<span class="hint">' + esc(c.by) + "<br>" + c.at + "</span>" + (debt ? '<b class="r num">' + (c.total ? money(c.total) : "—") + "</b>" : "") + icon("chevron-right", "ic-16") + "</div>"; }).join("")
        : '<div class="empty"><div class="art">' + icon(done.length ? "search" : "vehicle-truck") + "</div><h3>" + (done.length ? "Ninguna compra con «" + esc(q) + "»" : "Todavía no se recibió nada") + "</h3><p>" + (done.length ? "Se busca por proveedor, número de comprobante o producto." : "Cuando llegue mercadería, tocá «Recibir mercadería»: sacás una foto del remito o la factura y se carga sola.") + "</p></div>") + "</section>";
    m.innerHTML = html; FB2.iconize(m);
    var qi = FB2.$("#q", m); qi.oninput = function () { q = qi.value; var p = qi.selectionStart; draw(); var n = FB2.$("#q"); n.focus(); n.setSelectionRange(p, p); };
    FB2.$$("[data-d]", m).forEach(function (r) { var i = +r.dataset.d, d = drafts[i];
      r.querySelector("[data-a=resume]").onclick = function () { FB2.go("receive-goods", d.order ? { o: d.order, "case": "resume" } : { "case": "resume" }); };
      r.querySelector("[data-dots]").onclick = function (e) { FB2.setMark(r); FB2.menu(e.currentTarget, [{ label: "Descartarla", icon: "delete", danger: true, key: "D", act: function () { drafts.splice(i, 1); draw(); FB2.toast("Recepción descartada: no se movió nada.", { undo: function () { drafts.splice(i, 0, d); draw(); } }); } }]); }; });
    FB2.$$("[data-o]", m).forEach(function (r) { r.onclick = function (e) { if (e.target.closest("[data-a=against]") || !e.target.closest("button")) { if (recv) FB2.go("receive-goods", { o: r.dataset.o }); else FB2.go("purchase-order", { o: r.dataset.o }); } }; });
    FB2.$$("[data-c]", m).forEach(function (r) { r.onclick = function () { FB2.go("purchase", { c: r.dataset.c }); }; });
  }
  function side() {
    var s = FB2.$(".dp-side", F.page);
    s.innerHTML = '<div class="coach">' + icon("lightbulb") + "<b>Recibir, paso a paso</b><div class=\"dp-steps\" style=\"margin-top:8px\">" +
      [["camera", "La foto", "Del remito o la factura, con el celular. La IA lee el proveedor, el número y los renglones."], ["building-retail", "De quién es", "Sale de la foto o del pedido."], ["receipt", "El comprobante", "Factura, remito o sin comprobante."], ["box", "Los renglones", "Cuánto llegó, cuánto roto. Escaneá para confirmar."], ["checkmark-circle", "Confirmar", "El botón dice qué va a pasar."]]
        .map(function (x, i) { return '<div class="dp-step"><span class="bul">' + (i + 1) + "</span><span><b>" + x[1] + '</b><span class="t2">' + x[2] + "</span></span></div>"; }).join("") + "</div><p>Si te interrumpen, queda a medio cargar y la retomás desde acá.</p></div>" +
      '<div class="coach">' + icon("wrench") + "<b>Lo que llega roto</b><p>Se recibe igual y va directo a Fallados, sin sumar stock, para reclamárselo al proveedor.</p></div>";
    FB2.iconize(s);
  }
  function onKey(e) {
    if (document.activeElement && document.activeElement.id === "q" && e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Enter") return false;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { var rs = FB2.$$(".dp-row", F.page).filter(function (x) { return x.offsetParent; }), m = FB2.marked(), i = rs.indexOf(m), dir = e.key === "ArrowDown" ? 1 : -1; if (!rs.length) return false; FB2.setMark(rs[i < 0 ? 0 : Math.max(0, Math.min(rs.length - 1, i + dir))]); return true; }
    if (e.key === "Enter") { var mk = FB2.marked(); if (mk && mk.classList.contains("dp-row")) { var b = mk.querySelector("[data-a=resume],[data-a=against]"); (b || mk).click(); return true; } }
    return false;
  }
})();
