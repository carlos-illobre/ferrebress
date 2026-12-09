/* Versión 2 · Vender → Ventas del día en el celular (10 · pantalla 4). Arriba los números del día en chico, el buscador y
   la lista; al tocar una venta, ocupa la pantalla con «Factura» y «Cambiar» abajo y lo demás en su «…». Actualizar, el
   día y «Cambio sin la venta», en el «…» de arriba. */
(function () {
  "use strict";
  var D = window.D2, DE = window.DE, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var all = FB2.can("Ver las ventas del día"), profit = FB2.can("Ver la ganancia"), me = FB2.PEOPLE[S.who].name;
  var C = S["case"], F, q = C === "old" ? "taladro" : "";
  var sales = C === "empty" ? [] : DE.SALES.filter(function (s) { return all || s.by === me; });
  if (!FB2.offline()) DE.SALES.forEach(function (s) { s.marks = s.marks.filter(function (m) { return m !== "unsent"; }); });

  FB2.screen({
    id: "today-sales", part: "sell", tab: "today-sales", title: "Ventas del día", icon: "receipt",
    cases: [["refund", "Reintegro sin hacer"], ["rejected", "Factura rechazada"], ["old", "Buscar una vieja"], ["empty", "Sin ventas"]],
    dots: function () { return [
      { label: "Actualizar · 12:40", icon: "arrow-clockwise", net: true, act: function () { FB2.toast("Al día: 12:41.", { kind: "info", icon: "arrow-clockwise" }); } },
      { label: "Otro día", icon: "calendar", perm: "Ver ventas de otros días", act: function () { FB2.toast("Se elige en el calendario.", { kind: "info" }); } },
      { label: "Cambio sin la venta", icon: "arrow-swap", perm: "Aceptar cambios sin la venta", net: true, act: function () { FB2.openReturn({ withoutSale: true }); } }]; },
    render: function (f) { F = f; build(); }
  });
  function build() {
    var s = sales.length ? DE.daySummary(sales) : null;
    F.page.innerHTML = (all && s ? '<div class="kpis" style="--n:2">' + kpi("Vendido", money(s.total)) + kpi("Ventas", s.n, "", "Promedio " + money(s.avg)) + (profit ? kpi("Ganancia", money(s.profit), "ok") : "") + kpi("Aparte", "− " + money(s.returned + s.annulled).replace("$ ", "$"), "", "Devuelto y anulado") + "</div>" : !all ? '<div class="msgbar">' + icon("info") + '<span class="grow">Solo tus ventas de hoy</span></div>' : "") +
      '<div class="rc-find"><div class="input touch">' + icon("search") + '<input id="q" placeholder="Producto, cliente, $ o factura" value="' + esc(q) + '" autocomplete="off"></div></div><div class="ts-list"></div>';
    FB2.iconize(F.page);
    var qi = FB2.$("#q"); qi.oninput = function () { clearTimeout(qi._t); qi._t = setTimeout(function () { q = qi.value; draw(); }, 150); };
    draw();
    var open = C === "refund" ? "s9" : C === "rejected" ? "s11" : null; if (open) setTimeout(function () { openSale(DE.sale(open)); }, 150);
  }
  function kpi(k, v, tone, s) { return '<div class="kpi ' + (tone || "") + '"><span class="kpi-l">' + k + '</span><span class="kpi-v">' + v + "</span>" + (s ? '<span class="kpi-s">' + s + "</span>" : "") + "</div>"; }
  function draw() {
    var v = D.norm(q.trim()), num = v.replace(/\D/g, "");
    var ls = !q ? sales : sales.concat(DE.OLD_SALES).filter(function (s) { return D.norm(DE.custName(s) + " " + s.inv + " " + s.lines.map(function (l) { return l.desc; }).join(" ")).indexOf(v) >= 0 || (num.length >= 3 && String(s.total).indexOf(num) >= 0); });
    var box = F.page.querySelector(".ts-list");
    if (!ls.length) { box.innerHTML = '<div class="empty"><div class="art">' + icon(q ? "search" : "receipt") + "</div><h3>" + (q ? "Nada con «" + esc(q) + "»" : "Todavía no hay ventas hoy") + "</h3></div>"; FB2.iconize(box); return; }
    box.innerHTML = '<div class="p-list">' + ls.map(function (s) {
      var tags = (s.date && s.days > DE.TERM ? '<span class="tag warn">Fuera de plazo</span>' : "") + DE.saleMarks(s) + (s.invState !== "issued" ? DE.invTag(s) : "");
      return '<button class="p-row' + (s.annulled ? " dim" : "") + '" data-s="' + s.id + '" style="width:100%;border-left:0;border-right:0;border-top:0;text-align:left"><span class="ts-h"><b>' + s.time + "</b>" + (s.date ? '<span class="t2">' + s.date + "</span>" : "") + '</span><span class="grow"><span class="t1">' + esc(DE.custName(s)) + '</span><span class="t2">' + esc(s.by.split(" ")[0]) + " · " + s.pays.map(function (p) { return p[0].split(" · ")[0]; }).join(" + ") + "</span>" + (tags ? '<span class="tags">' + tags + "</span>" : "") + '</span><b class="money">' + money(s.total) + "</b></button>";
    }).join("") + "</div>";
    FB2.iconize(box);
    FB2.$$("[data-s]", box).forEach(function (b) { b.onclick = function () { openSale(DE.sale(b.dataset.s)); }; });
  }
  function openSale(s) {
    var cust = s.cust ? DE.customer(s.cust) : null;
    var l = FB2.sheet({ title: "Venta " + (s.date ? s.date + " " : "") + s.time, full: true, back: true, headExtra: '<button class="p-ib" data-a="dots" aria-label="Más">' + icon("more-horizontal") + "</button>", body: "",
      foot: s.annulled ? "" : '<button class="btn" data-a="return">' + icon("arrow-swap") + 'Cambiar</button><button class="btn primary" data-a="send" data-net>' + icon("send") + "Factura</button>" });
    l.el.classList.add("rc-sheet");
    function render() {
      l.body.innerHTML = '<div class="rc-hero"><span class="t2">' + esc(s.by) + " · " + esc(s.inv) + "</span><h2>" + esc(DE.custName(s)) + '</h2><div class="tags">' + DE.invTag(s) + DE.saleMarks(s) + "</div></div>" +
        (s.refundPending ? '<div class="msgbar warn">' + icon("money-hand") + '<span class="grow">' + s.refundPending.what + " " + money(s.refundPending.amount) + '</span><button class="btn" data-a="done">Hecho</button></div>' : "") +
        (s.invState === "rejected" ? '<div class="msgbar bad">' + icon("error-circle") + '<span class="grow">Factura rechazada por ARCA</span></div>' : "") +
        (s.date && s.days > DE.TERM ? '<div class="msgbar warn">' + icon("clock") + '<span class="grow">' + s.days + " días: solo lo fallado</span></div>" : "") +
        '<div class="rc-big"><div><span class="t2">Total</span><div class="v money">' + money(s.total) + "</div></div></div>" +
        '<div class="rc-lines">' + s.lines.map(function (x) { return '<div><span class="d"><b>' + esc(x.desc) + '</b></span><span class="q">' + FB2.qty(x.q, x.unit) + " × " + money(x.price) + '</span><b class="money">' + money(DE.amount(x)) + "</b></div>"; }).join("") + "</div>" +
        '<div class="p-section">Cobro</div><div>' + s.pays.map(function (p) { return '<div class="rc-kv"><span>' + esc(p[0]) + '</span><b class="money">' + money(p[1]) + "</b></div>"; }).join("") + "</div>" +
        (s.history.length ? '<div class="p-section">Después</div><div class="rc-tl">' + s.history.map(function (h) { return "<div>" + icon("history") + "<span>" + esc(h[2]) + '<span class="t2">' + h[0] + "</span></span></div>"; }).join("") + "</div>" : "");
      FB2.iconize(l.body);
      var d = l.body.querySelector("[data-a=done]"); if (d) d.onclick = function () { var r = s.refundPending; s.refundPending = null; s.marks = s.marks.filter(function (m) { return m !== "refund"; }); render(); draw(); FB2.toast("Reintegro hecho", { undo: function () { s.refundPending = r; s.marks.push("refund"); render(); draw(); } }); };
    }
    render();
    var b;
    if ((b = l.el.querySelector("[data-a=send]"))) b.onclick = function () { FB2.openSendInvoice({ sale: { total: s.total, inv: s.inv, time: s.time }, customer: cust, state: s.invState }); };
    if ((b = l.el.querySelector("[data-a=return]"))) b.onclick = function () { FB2.openReturn({ sale: s, onDone: function () { render(); draw(); } }); };
    l.el.querySelector("[data-a=dots]").onclick = function (e) { FB2.menu(e.currentTarget, [{ head: "La venta" },
      { label: "Anular", icon: "dismiss-circle", danger: true, perm: "Anular ventas del día", disabled: s.annulled, act: function () { FB2.openAnnul(s, function () { s.annulled = true; s.marks.unshift("annulled"); render(); draw(); }); } },
      { label: "Corregir", icon: "edit", perm: "Anular ventas del día", disabled: s.annulled || !!s.date, act: function () { FB2.openCorrect(s, function () { render(); draw(); }); } },
      { sep: true }, { head: "La factura" },
      { label: "Reintentar la factura", icon: "arrow-sync", net: true, disabled: s.invState !== "rejected", act: function () { FB2.toast("Reintentando con los datos del padrón…", { kind: "info" }); } },
      { label: "Emitir con fecha de hoy", icon: "calendar", net: true, disabled: true }]); };
  }
})();
