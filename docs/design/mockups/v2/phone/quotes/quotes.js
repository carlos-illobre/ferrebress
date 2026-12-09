/* Versión 2 · Vender → Presupuestos en el celular (10 · pantalla 6). El buscador, los estados en pastillas y la lista; al
   tocar uno, ocupa la pantalla con «Mandar» y «Convertir» abajo y lo demás (llevar a Vender, editar, PDF, borrar) en su «…». */
(function () {
  "use strict";
  var D = window.D2, DE = window.DE, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S, C = S["case"];
  var F, q = "", filt = "", list = C === "empty" ? [] : DE.QUOTES.slice();

  FB2.screen({
    id: "quotes", part: "sell", tab: "quotes", title: "Presupuestos", icon: "document-text",
    cases: [["expired", "Uno vencido abierto"], ["empty", "Sin presupuestos"]],
    dots: function () { return [{ label: "Nuevo presupuesto", icon: "add", act: function () { FB2.go("sale"); } }]; },
    render: function (f) { F = f; build(); }
  });
  function who(x) { var c = x.cust ? DE.customer(x.cust) : null; return c ? c.name : x.name || "Sin cliente"; }
  function build() {
    F.page.innerHTML = (FB2.offline() ? '<div class="msgbar warn">' + icon("wifi-off") + '<span class="grow">Necesita conexión · 12:38</span></div>' : "") +
      '<div class="rc-find"><div class="input touch">' + icon("search") + '<input id="q" placeholder="Cliente, producto o número" autocomplete="off"></div></div><div class="rc-chips hidden-scroll"></div><div class="qt-list' + (FB2.offline() ? " net-gray" : "") + '"></div>';
    FB2.iconize(F.page);
    var qi = FB2.$("#q"); qi.oninput = function () { clearTimeout(qi._t); qi._t = setTimeout(function () { q = qi.value; draw(); }, 150); };
    draw();
    if (C === "expired") setTimeout(function () { open(list.filter(function (x) { return x.n === "0144"; })[0]); }, 150);
  }
  function draw() {
    var chips = F.page.querySelector(".rc-chips");
    chips.innerHTML = [["", "Todos"], ["valid", "Vigentes"], ["expired", "Vencidos"], ["converted", "Convertidos"]].map(function (x) { return '<button class="rc-chip" data-f="' + x[0] + '" aria-pressed="' + (filt === x[0]) + '">' + x[1] + "</button>"; }).join("");
    FB2.$$("[data-f]", chips).forEach(function (b) { b.onclick = function () { filt = b.dataset.f; draw(); }; });
    var v = D.norm(q.trim()), ls = list.filter(function (x) { return (!filt || x.state === filt) && (!v || D.norm(x.n + " " + who(x) + " " + x.lines.map(function (l) { return l.desc; }).join(" ")).indexOf(v) >= 0); });
    var box = F.page.querySelector(".qt-list");
    box.innerHTML = !ls.length ? '<div class="empty"><div class="art">' + icon("document-text") + "</div><h3>" + (list.length ? "Nada con eso" : "Sin presupuestos") + "</h3>" + (list.length ? "" : '<p>Se arman en Vender y se guardan con «Guardar como presupuesto».</p><button class="btn touch" data-go="sale">Ir a Vender</button>') + "</div>"
      : '<div class="p-list">' + ls.map(function (x) {
        return '<button class="p-row" data-q="' + x.n + '" style="width:100%;border-left:0;border-right:0;border-top:0;text-align:left"><span class="grow"><span class="t1">' + esc(who(x)) + '</span><span class="t2">N.º ' + x.n + " · " + x.date + " · hasta " + x.until + '</span><span class="tags">' + DE.stateTag(DE.Q_STATE, x.state) + '</span></span><b class="money">' + money(x.total) + "</b></button>";
      }).join("") + "</div>";
    FB2.iconize(box); FB2.wireGo(box);
    FB2.$$("[data-q]", box).forEach(function (b) { b.onclick = function () { open(list.filter(function (x) { return x.n === b.dataset.q; })[0]); }; });
  }
  function open(x) {
    var c = x.cust ? DE.customer(x.cust) : null, conv = x.state === "converted", exp = x.state === "expired";
    var now = exp ? Math.ceil(x.lines.reduce(function (a, l) { return a + l.q * (l.now || l.price); }, 0) / D.STEP) * D.STEP : x.total;
    var l = FB2.sheet({ title: "Presupuesto " + x.n, full: true, back: true, headExtra: conv ? "" : '<button class="p-ib" data-a="dots" aria-label="Más">' + icon("more-horizontal") + "</button>", body: "",
      foot: conv ? '<button class="btn" data-go="today-sales">Ver la venta</button>' : '<button class="btn" data-a="send" data-net>' + icon("send") + 'Mandar</button><button class="btn primary" data-a="convert" data-net>' + icon("money") + "Convertir</button>" });
    l.el.classList.add("rc-sheet");
    l.body.innerHTML = '<div class="rc-hero"><span class="t2">' + x.date + " · " + esc(x.by) + "</span><h2>" + esc(who(x)) + '</h2><div class="tags">' + DE.stateTag(DE.Q_STATE, x.state) + '<span class="tag">Hasta ' + x.until + "</span></div></div>" +
      (exp ? '<div class="msgbar warn">' + icon("clock") + '<span class="grow">Vencido: hoy vale ' + money(now) + "</span></div>" : "") + (conv ? '<div class="msgbar">' + icon("receipt") + '<span class="grow">Convertido · ' + x.sale + "</span></div>" : "") +
      '<div class="rc-big"><div><span class="t2">Total</span><div class="v money">' + money(x.total) + "</div></div></div>" +
      '<div class="rc-lines">' + x.lines.map(function (l2) { return '<div><span class="d"><b>' + esc(l2.desc) + "</b>" + (exp && l2.now && l2.now !== l2.price ? '<span class="hint" style="color:var(--warn-fg)">Hoy ' + money(l2.now) + "</span>" : "") + (l2.gone ? '<span class="hint" style="color:var(--bad-fg)">Dado de baja</span>' : "") + '</span><span class="q">' + FB2.qty(l2.q, l2.unit) + " × " + money(l2.price) + '</span><b class="money">' + money(DE.amount(l2)) + "</b></div>"; }).join("") + "</div>" +
      (c ? '<div class="rc-kv"><span>Cliente</span><b>' + esc(c.phone) + "</b></div>" : x.phone ? '<div class="rc-kv"><span>Teléfono</span><b>' + esc(x.phone) + "</b></div>" : "");
    FB2.iconize(l.body); FB2.iconize(l.el); FB2.wireGo(l.el);
    var b;
    if ((b = l.el.querySelector("[data-a=convert]"))) b.onclick = function () { FB2.openCharge({ mode: "sale", totals: { total: now, count: x.lines.length, sum: x.sum, disc: x.disc, rounding: 0 }, customer: c, onDone: function (r) { x.state = "converted"; x.sale = "Hoy 12:42"; l.close(true); draw(); FB2.toast("Cobrado " + money(r.total), {}); } }); };
    if ((b = l.el.querySelector("[data-a=send]"))) b.onclick = function () { var ph = c ? c.phone : x.phone; if (!ph) { FB2.toast("Sin teléfono: tipealo al mandar", { kind: "warn" }); return; } DE.whatsapp(ph, "Presupuesto " + x.n + " de " + D.BUSINESS.name + ": " + money(x.total) + ", válido hasta el " + x.until + ".\nferrebress.example/p/" + x.n); };
    if ((b = l.el.querySelector("[data-a=dots]"))) b.onclick = function (e) { FB2.menu(e.currentTarget, [
      { label: "Llevar a Vender", icon: "cart", act: function () { FB2.go("sale"); } },
      { label: "Editar", icon: "edit", net: true, disabled: x.state !== "valid", why: x.state !== "valid" ? "Vencido" : null, act: function () { FB2.go("sale"); } },
      { label: "Bajar el PDF", icon: "arrow-download", net: true, act: function () { FB2.toast("Bajando el PDF", { kind: "info" }); } },
      { label: "Borrar", icon: "delete", danger: true, net: true, act: function () { var i = list.indexOf(x); list.splice(i, 1); l.close(true); draw(); FB2.toast("Borrado", { undo: function () { list.splice(i, 0, x); draw(); } }); } }]); };
  }
})();
