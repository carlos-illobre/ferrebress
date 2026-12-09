/* Versión 2 · Depósito → Recibir en el celular (11 · pantalla 4). Lo que quedó a medio cargar, los pedidos que esperan y
   las compras recibidas; abajo, «Recibir mercadería», a un toque. */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var recv = DEP.perm("Recibir mercadería");
  var F, q = "", empty = S["case"] === "empty", drafts = empty ? [] : DEP.DRAFTS.slice(), waiting = empty ? [] : DEP.ORDERS.filter(DEP.waiting), done = empty ? [] : DEP.PURCHASES;
  FB2.screen({
    id: "receive", part: "deposit", tab: "receive", title: "Recibir", icon: "vehicle-truck", dock: recv,
    cases: [["empty", "Nada recibido"]],
    render: function (fr) { F = fr; build(); }
  });
  function build() {
    if (F.dock) { F.dock.innerHTML = '<button class="btn touch primary" data-net="work">' + icon("camera", "ic-24") + "Recibir mercadería</button>"; FB2.iconize(F.dock); F.dock.firstChild.onclick = function () { FB2.go("receive-goods", FB2.offline() ? { "case": "manual" } : null); }; }
    draw();
  }
  function draw() {
    var html = FB2.offline() && S.ow ? '<div class="msgbar warn">' + icon("cloud-off") + '<span class="grow">Sin conexión: solo sin pedido y a mano.</span></div>' : "";
    if (drafts.length) html += '<div class="p-section">A medio cargar</div><div class="p-list">' + drafts.map(function (r, i) { return '<button class="p-row dp-prow" data-d="' + i + '">' + icon("edit") + '<span class="grow"><span class="t1">' + (r.sid ? esc(DEP.sup(r.sid).name) : "Sin proveedor") + '</span><span class="t2">' + r.lines + "/" + r.of + " · " + esc(r.by.split(" ")[0]) + " · " + r.at + "</span></span>" + icon("chevron-right", "dp-chev") + "</button>"; }).join("") + "</div>";
    if (waiting.length) html += '<div class="p-section" data-net>Pedidos que esperan</div><div class="p-list" data-net>' + waiting.map(function (o) { return '<button class="p-row dp-prow" data-o="' + o.id + '"><span class="grow"><span class="t1">' + esc(DEP.sup(o.sid).name) + '</span><span class="t2">' + o.id + " · " + o.days + ' días</span></span><span class="dp-pq">' + (DEP.late(o) ? '<span class="tag bad">Atrasado</span>' : "") + "</span>" + icon("chevron-right", "dp-chev") + "</button>"; }).join("") + "</div>";
    html += '<div class="p-section">Recibidas</div><div class="input touch">' + icon("search") + '<input id="q" placeholder="Proveedor, número o producto" value="' + esc(q) + '"></div>';
    var ps = done.filter(function (c) { return !q || D.norm(DEP.sup(c.sid).name + " " + c.doc).indexOf(D.norm(q)) >= 0; });
    html += ps.length ? '<div class="p-list">' + ps.map(function (c) { return '<button class="p-row dp-prow" data-c="' + c.id + '"' + (c.unsent ? "" : " data-net") + '><span class="grow"><span class="t1">' + esc(DEP.sup(c.sid).name) + '</span><span class="t2">' + esc(c.doc.replace("Factura ", "Fact. ")) + " · " + c.date + "</span></span>" +
      '<span class="dp-pq">' + (c.cancelled ? '<span class="tag bad">Anulada</span>' : c.kind === "remito" ? '<span class="tag warn">Sin factura</span>' : c.unsent ? '<span class="tag warn">Sin mandar</span>' : "") + "</span></button>"; }).join("") + "</div>"
      : '<div class="empty"><div class="art">' + icon("vehicle-truck") + "</div><h3>" + (done.length ? "Sin resultados" : "Nada recibido todavía") + "</h3></div>";
    F.page.innerHTML = html; FB2.iconize(F.page);
    var qi = FB2.$("#q"); qi.oninput = function () { q = qi.value; draw(); var n = FB2.$("#q"); n.focus(); n.setSelectionRange(q.length, q.length); };
    FB2.$$("[data-d]", F.page).forEach(function (b) { b.onclick = function () { var d = drafts[b.dataset.d];
      FB2.menu(null, [{ label: "Retomar", icon: "arrow-right", act: function () { FB2.go("receive-goods", d.order ? { o: d.order, "case": "resume" } : { "case": "resume" }); } }, { label: "Descartar", icon: "delete", danger: true, act: function () { var i = drafts.indexOf(d); drafts.splice(i, 1); draw(); FB2.toast("Descartada", { undo: function () { drafts.splice(i, 0, d); draw(); } }); } }]); }; });
    FB2.$$("[data-o]", F.page).forEach(function (b) { b.onclick = function () { FB2.go(recv ? "receive-goods" : "purchase-order", { o: b.dataset.o }); }; });
    FB2.$$("[data-c]", F.page).forEach(function (b) { b.onclick = function () { FB2.go("purchase", { c: b.dataset.c }); }; });
  }
})();
