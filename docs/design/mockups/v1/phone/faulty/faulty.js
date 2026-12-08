/* Depósito → Fallados en el celular (09 · pantalla 5). Lo fallado que espera al proveedor, agrupado por proveedor,
   con su teléfono para reclamarle. Tocar un fallado (o su «…») abre las tres formas de cerrarlo y cambiarle el
   proveedor, con «Ajustar stock». «Cerrados» en el segmentado de arriba. Abajo, el buscador.
   Estados: ?faulty=list|empty · ?sin=adjustStock. */
(function () {
  "use strict";
  var D = window.DEPOT, PD = window.PD;
  var scenario = D.q.get("faulty") || "list";
  var FORMS = {
    swap: { name: "Lo cambió el proveedor", short: "Lo cambió", icon: "refresh-cw", pill: "success" },
    paid: { name: "Lo pagó el proveedor", short: "Lo pagó", icon: "receipt", pill: "pine" },
    drop: { name: "Se descartó", short: "Se descartó", icon: "trash-2", pill: "" }
  };
  var OPEN = scenario === "empty" ? [] : [
    { id: "f3", pid: "faucet", sup: "hid", qty: 3, closed: [{ form: "swap", qty: 1, who: "lf", when: "05/12 10:40" }], from: ["Ajuste «Sacar N»", "stock", "faucet"], who: "lf", when: "20/11 16:05", date: 1120, note: "Pierde por la base del vástago" },
    { id: "f2", pid: "screws", sup: "bul", qty: 1, closed: [], from: ["Devolución · venta 0003-00012398", "today-sales"], who: "tr", when: "28/11 17:10", date: 1128, note: "Caja abierta, faltan la mitad" },
    { id: "f5", pid: "lamp", sup: "ele", qty: 4, closed: [], from: ["Compra · Factura A 0004-00018790", "purchase"], who: "ag", when: "30/11 9:20", date: 1130, reopened: "Se reabrió el 06/12: se anuló la nota de crédito que lo había cerrado" },
    { id: "f4", pid: "valve", sup: "hid", qty: 1, closed: [], from: ["Devolución · venta 0003-00012410", "today-sales"], who: "tr", when: "01/12 11:25", date: 1201, note: "Gotea cerrada" },
    { id: "f1", pid: "plugs", sup: "bul", qty: 2, closed: [], from: ["Compra · Remito 0001-00004512", "purchase"], who: "ag", when: "02/12 9:40", date: 1202, note: "Llegaron con las cajas aplastadas" },
    { id: "f6", pid: "tape", sup: "her", qty: 1, closed: [], from: ["Ajuste «Sacar N»", "stock", "tape"], who: "lf", when: "06/12 12:15", date: 1206, note: "No traba" }
  ];
  var CLOSED = scenario === "empty" ? [] : [
    { pid: "faucet", sup: "hid", qty: 1, form: "swap", who: "lf", when: "05/12 10:40", note: "Cambiada por el viajante", partOf: "quedan 2 abiertas" },
    { pid: "pliers", sup: "her", qty: 1, form: "drop", who: "lf", when: "25/11 18:30", note: "No tenía arreglo y el proveedor no la cambia" },
    { pid: "paint", sup: "pin", qty: 2, form: "paid", who: "lf", when: "18/11 11:02", note: "Nota de crédito A 0007-00000871", link: true },
    { pid: "cable", sup: "ele", qty: 3, form: "swap", who: "ag", when: "15/11 9:12", note: "" }
  ];
  var S = { view: "open", text: "" };

  PD.scaffold({
    bar: PD.searchBar("fa-q", "Buscá producto o proveedor"),
    main: '<div class="segmented block fa-seg" data-views><button data-view="open">Abiertos <span class="count" data-n-open></span></button><button data-view="closed">Cerrados</button></div><div class="dp-count" data-sum></div><div data-list></div>'
  });

  var FB, $, $$;
  function canClose() { return D.can("adjustStock"); }
  function openUnits(f) { return f.qty - f.closed.reduce(function (a, c) { return a + c.qty; }, 0); }
  function hit(pid, sup) { return !S.text || D.matches(D.prod(pid), S.text) || D.norm(D.sup(sup).name).indexOf(D.norm(S.text)) >= 0; }
  function visibleOpen() { return OPEN.filter(function (f) { return openUnits(f) > 0 && hit(f.pid, f.sup); }); }
  function groupsOf(items) {
    var order = [], by = {};
    items.slice().sort(function (a, b) { return a.date - b.date; }).forEach(function (f) { if (!by[f.sup]) { by[f.sup] = []; order.push(f.sup); } by[f.sup].push(f); });
    return order.map(function (id) { return { sup: D.sup(id), items: by[id] }; });
  }
  function fromLink(f) {
    if (f.from[1] === "stock") return '<a class="link" href="#" data-stock="' + f.from[2] + '">' + f.from[0] + "</a>";
    return '<a class="link" href="#" data-go="' + f.from[1] + '">' + f.from[0] + "</a>";
  }
  function render() {
    var el = $("[data-list]");
    var totalOpen = OPEN.filter(function (f) { return openUnits(f) > 0; }).length;
    var n = $("[data-n-open]"); n.textContent = totalOpen; n.hidden = !totalOpen;
    $$("[data-view]").forEach(function (b) { b.classList.toggle("is-selected", b.dataset.view === S.view); });
    if (S.view === "open") {
      var items = visibleOpen(), groups = groupsOf(items), units = items.reduce(function (a, f) { return a + openUnits(f); }, 0);
      $("[data-sum]").innerHTML = items.length ? "<b>" + items.length + "</b> abiertos · " + units + " un. · " + groups.length + " proveedores" : "";
      if (!totalOpen) { el.innerHTML = PD.empty("shield-alert", "No hay nada fallado", "Llega acá lo que devuelve un cliente fallado, lo que llega roto en una compra o lo que se saca con «Sacar N» y el motivo «Fallado»."); FB.decorate(el); return; }
      if (!items.length) { el.innerHTML = noMatch(); wireClear(el); return; }
      el.innerHTML = groups.map(function (g) {
        var u = g.items.reduce(function (a, f) { return a + openUnits(f); }, 0);
        return '<section class="dp-group card"><div class="dp-ghead"><span class="tile">' + FB.icon("truck", "icon") + '</span><div class="grow"><div class="t-section">' + g.sup.name + '</div><div class="t-detail">' + g.items.length + (g.items.length === 1 ? " fallado" : " fallados") + " · " + u + " un. para reclamar</div></div></div>" +
          g.items.map(function (f) {
            var p = D.prod(f.pid), op = openUnits(f), done = f.qty - op;
            return '<div class="fa-item' + (f.fresh ? " enter-row" : "") + '" data-fid="' + f.id + '"><button class="fa-tap" data-open="' + f.id + '">' + D.thumb(p, "sm") + '<div class="main"><div class="t-row clamp-2">' + FB.esc(p.desc) + '</div><div class="t-detail">' + D.person(f.who).short + " · " + f.when + "</div></div>" +
              '<div class="end"><b class="dp-q num">' + FB.qty(op, p.unit) + "</b>" + (done ? "<small>ya se cerró " + FB.qty(done, p.unit) + "</small>" : "") + "</div></button>" +
              '<div class="fa-more">' + (f.reopened ? '<span class="pill urgent">' + FB.icon("rotate-ccw", "icon-s") + "Reabierto</span>" : "") +
              '<div class="t-detail">' + fromLink(f) + "</div>" + (f.reopened ? '<div class="t-detail" style="color:var(--urgent-text)">' + f.reopened + "</div>" : f.note ? '<div class="t-detail fa-note">«' + FB.esc(f.note) + "»</div>" : "") + "</div>" +
              (canClose() ? '<button class="go" data-row-more="' + f.id + '" aria-label="Cerrar o cambiar el proveedor">' + FB.icon("ellipsis", "icon") + "</button>" : "") + "</div>";
          }).join("") +
          '<div class="dp-gfoot"><a class="btn sm" href="#" data-call="' + g.sup.id + '">' + FB.icon("phone", "icon-s") + g.sup.phone + "</a>" + (D.can("supplierDebt") ? '<span class="grow"></span><button class="btn sm btn-plain" data-acct="' + g.sup.id + '">Su cuenta' + FB.icon("chevron-right", "icon-s") + "</button>" : "") + "</div></section>";
      }).join("");
      OPEN.forEach(function (f) { delete f.fresh; });
    } else {
      var rows = CLOSED.filter(function (c) { return hit(c.pid, c.sup); });
      $("[data-sum]").innerHTML = rows.length ? "<b>" + rows.length + "</b> cierres · del más nuevo al más viejo" : "";
      if (!CLOSED.length) { el.innerHTML = PD.empty("circle-check", "Todavía no se cerró ninguno", "Cuando el proveedor cambie, pague o se descarte algo, queda acá con quién y cuándo."); FB.decorate(el); return; }
      if (!rows.length) { el.innerHTML = noMatch(); wireClear(el); return; }
      el.innerHTML = '<div class="list">' + rows.map(function (c) {
        var p = D.prod(c.pid), fm = FORMS[c.form];
        return '<div class="item has-thumb dp-row">' + D.thumb(p, "sm") + '<div class="main"><div class="t-row clamp-2">' + FB.esc(p.desc) + '</div><div class="t-detail">' + D.sup(c.sup).name + " · " + D.person(c.who).short + " · " + c.when + '</div><div class="pills"><span class="pill ' + fm.pill + '">' + FB.icon(fm.icon, "icon-s") + fm.name + "</span></div>" +
          (c.note ? '<div class="t-detail">' + (c.link ? '<a class="link" href="#" data-acct="' + c.sup + '" data-tab="payments">' + FB.esc(c.note) + "</a>" : "«" + FB.esc(c.note) + "»") + "</div>" : "") + "</div>" +
          '<div class="end"><b class="dp-q num">' + FB.qty(c.qty, p.unit) + "</b>" + (c.partOf ? "<small>" + c.partOf + "</small>" : "") + "</div></div>";
      }).join("") + '</div><p class="t-detail" style="margin:12px 4px 0">Un fallado cerrado no se reabre; solo si se anula la nota de crédito que lo cerró.</p>';
    }
    FB.decorate(el);
    $$("[data-open]", el).forEach(function (b) { b.addEventListener("click", function () { rowMenu(b.dataset.open); }); });
    $$("[data-row-more]", el).forEach(function (b) { b.addEventListener("click", function () { rowMenu(b.dataset.rowMore); }); });
    $$("[data-stock]", el).forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); PD.go("stock", "open=" + a.dataset.stock); }); });
    $$("[data-acct]", el).forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); PD.go("supplier-account", "sup=" + a.dataset.acct + (a.dataset.tab ? "&tab=" + a.dataset.tab : "")); }); });
    $$("[data-call]", el).forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); FB.toast("Llamando a " + D.sup(a.dataset.call).name, { icon: "phone" }); }); });
  }
  function noMatch() { return PD.empty("search-x", "Nada con «" + FB.esc(S.text) + "»", "Se busca por el producto, su código o el proveedor.", '<button class="btn" data-act="clear">Sacar la búsqueda</button>'); }
  function wireClear(el) { FB.decorate(el); var b = $('[data-act="clear"]', el); if (b) b.addEventListener("click", function () { search.set(""); }); }
  var search;

  /* Las acciones de un fallado (09 · pantalla 5): las tres formas de cerrarlo y el proveedor */
  function rowMenu(id) {
    var f = OPEN.filter(function (x) { return x.id === id; })[0], p = D.prod(f.pid);
    if (!canClose()) { FB.toast("Cerrarlo pide «Ajustar stock»", { icon: "lock" }); return; }
    var off = FB.offline();
    FB.menu({ title: p.desc, subtitle: D.sup(f.sup).name + " · " + FB.qty(openUnits(f), p.unit) + " abiertos", items: [
      { icon: FORMS.swap.icon, label: FORMS.swap.name, sub: "Lo nuevo entra al stock", disabled: off, onClick: function () { closeIt(f, "swap"); } },
      { icon: FORMS.paid.icon, label: FORMS.paid.name, sub: "Con su nota de crédito", disabled: off, onClick: function () { closeIt(f, "paid"); } },
      { icon: FORMS.drop.icon, label: FORMS.drop.name, sub: "No vuelve al stock", disabled: off, onClick: function () { closeIt(f, "drop"); } },
      "sep",
      { icon: "truck", label: "Cambiar el proveedor", disabled: off, onClick: function () { changeSupplier(f); } }
    ] });
  }
  function closeIt(f, form) {
    var p = D.prod(f.pid), op = openUnits(f), fm = FORMS[form], sup = D.sup(f.sup);
    if (form === "paid") {
      var s = FB.sheet({ title: fm.name, subtitle: p.desc, icon: fm.icon, body: '<div class="notice info">' + FB.icon("receipt", "icon") + '<div class="grow">Se cierra al cargar la nota de crédito de ' + sup.name + ": ahí se elige este fallado y cuántos cubre. No mueve stock.</div></div>",
        foot: '<button class="btn btn-plain" data-close>Cancelar</button>' + (D.can("supplierPayments") ? '<button class="btn btn-primary" data-a="nc">' + FB.icon("receipt", "icon-s") + "Cargar la nota</button>" : '<span class="t-detail" style="flex:1">La carga quien tiene «Registrar pagos a proveedores».</span>') });
      var b = $('[data-a="nc"]', s.el); if (b) b.addEventListener("click", function () { s.close("ok"); PD.go("supplier-account", "sup=" + f.sup + "&credit=" + f.id); });
      return;
    }
    PD.askQty({ title: fm.name, subtitle: p.desc + " · " + sup.name, icon: fm.icon, label: "Cuántos cerrás", unit: p.unit, value: op,
      help: "Vienen todos los abiertos. Bajalo para cerrar una parte.",
      extra: '<div class="field"><label for="fc-note">Nota <span class="optional">opcional</span></label><input id="fc-note" class="input" placeholder="Por ejemplo: lo cambió el viajante" autocomplete="off"></div>',
      parse: function (v) {
        var r = D.parseQty(v, p.unit, { positive: true });
        if (r.error && r.error.indexOf("mayor que 0") < 0) return r;
        if (r.error || r.value > op) return { error: "Quedan " + FB.qty(op, p.unit) + " abiertos: va de 1 a " + String(op).replace(".", ",") + "." };
        return r;
      },
      calc: function (r) {
        if (r.error) return "";
        var n = r.value, rest = op - n;
        return '<div class="calc-line">' + FB.icon(form === "swap" ? "truck" : "info", "icon-s") + "<span>" + (form === "swap" ? (p.stock == null ? "Entran " + FB.qty(n, p.unit) + "; sigue sin contar" : "Hay " + FB.qty(p.stock, p.unit) + ": pasan a " + FB.qty(p.stock + n, p.unit)) : "No mueve stock") + (rest ? " · siguen " + FB.qty(rest, p.unit) + " abiertos" : " · queda cerrado") + "</span></div>";
      },
      label2: function (r) { return r.error ? "Cerrar" : "Cerrar " + FB.qty(r.value, p.unit); },
      onOk: function (r, s) {
        var n = r.value, note = $("#fc-note", s.el).value;
        FB.busy($('[data-a="ok"]', s.el), 350, null, function () {
          var entry = { form: form, qty: n, who: "lf", when: "hoy 11:34" }; f.closed.push(entry); f.fresh = true;
          var prevStock = p.stock; if (form === "swap" && p.stock != null) p.stock += n;
          CLOSED.unshift({ pid: f.pid, sup: f.sup, qty: n, form: form, who: "lf", when: "hoy 11:34", note: note });
          s.close("ok"); render();
          FB.toast("Cerraste " + FB.qty(n, p.unit) + " · " + fm.short.toLowerCase() + (openUnits(f) ? " · siguen " + FB.qty(openUnits(f), p.unit) : ""), { ok: true, undo: function () { f.closed.splice(f.closed.indexOf(entry), 1); p.stock = prevStock; CLOSED.shift(); render(); } });
        });
      } });
  }
  function changeSupplier(f) {
    var p = D.prod(f.pid), opts = [p.sup].concat((p.alt || []).map(function (a) { return a[0]; }));
    if (opts.length === 1) {
      FB.sheet({ title: "Cambiar el proveedor", subtitle: p.desc, icon: "truck", body: '<div class="notice">' + FB.icon("info", "icon") + '<div class="grow">Lo vende un solo proveedor: no hay otro a quien pasárselo.</div></div>', foot: '<button class="btn btn-primary" data-close>Entendido</button>' });
      return;
    }
    PD.pickFrom({ title: "Cambiar el proveedor", subtitle: p.desc, icon: "truck", intro: "Solo los que venden este producto.", current: f.sup, items: opts.map(function (id) { var s = D.sup(id); return { value: id, label: s.name, sub: s.phone + (id === p.sup ? " · en uso" : ""), icon: "truck" }; }),
      onPick: function (it) {
        if (it.value === f.sup) return;
        var prev = f.sup; f.sup = it.value; f.fresh = true; render();
        FB.toast("Ahora se le reclama a " + it.label, { ok: true, undo: function () { f.sup = prev; render(); } });
      } });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    search = PD.wireSearch("fa-q", function (t) { S.text = t; render(); });
    $$("[data-view]").forEach(function (b) { b.addEventListener("click", function () { S.view = b.dataset.view; render(); }); });
    render();
    PD.state("faulty", "La lista", "faulty", [["list", "Con fallados"], ["empty", "Sin nada fallado"]]);
    D.permState([["adjustStock", "Sin «Ajustar stock»: solo mira"]]);
  });
})();
