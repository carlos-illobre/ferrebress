/* Versión 2 · Vender → Presupuestos en la computadora (10 · pantalla 6, R17). La lista y el presupuesto elegido, lado a
   lado. Letras fijas: B busca · V lo convierte en venta · M lo manda. En el «…» del presupuesto (Alt + .): llevarlo a
   Vender, editarlo, bajar el PDF y borrarlo; en el de la pantalla, el filtro por estado y empezar uno nuevo. */
(function () {
  "use strict";
  var D = window.D2, DE = window.DE, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S, C = S["case"];
  var F, q = "", filt = C === "expired" ? "expired" : "", list = C === "empty" ? [] : DE.QUOTES.slice();
  var sel = C === "empty" ? null : C === "expired" ? "0144" : C === "converted" ? "0145" : "0148";

  FB2.screen({
    id: "quotes", part: "sell", tab: "quotes", title: "Presupuestos", icon: "document-text",
    sub: "Lo que se le pasó a un cliente sin cobrarlo. Vale el precio del presupuesto hasta su vencimiento; convertirlo lo cobra ahí mismo.",
    cases: [["expired", "Uno vencido, con precios que cambiaron"], ["converted", "Uno convertido"], ["empty", "Sin presupuestos"]],
    dots: function () {
      return [{ head: "Estado" }].concat([["", "Todos"], ["valid", "Vigentes"], ["expired", "Vencidos"], ["converted", "Convertidos"]].map(function (x) { return { label: x[1] + (filt === x[0] ? " · elegido" : ""), icon: filt === x[0] ? "checkmark" : "filter", act: function () { setFilt(x[0]); } }; }))
        .concat([{ sep: true }, { label: "Empezar uno nuevo", icon: "add", key: "N", act: function () { FB2.go("sale"); } }]);
    },
    onKey: onKey,
    render: function (f) { F = f; build(); }
  });

  function build() {
    F.page.classList.add("noscroll");
    F.actions.insertBefore(FB2.h('<button class="btn" data-go="sale" title="Un presupuesto se arma en Vender y se guarda con «Guardar como presupuesto»">' + icon("add") + "Nuevo presupuesto</button>"), F.actions.firstChild);
    F.aside.innerHTML = '<span class="hint">' + icon("info", "ic-16") + " Vigencia de arranque: 7 días</span>";
    F.page.innerHTML = (FB2.offline() ? '<div class="msgbar warn">' + icon("wifi-off") + '<span class="grow"><b>Los presupuestos necesitan conexión.</b> Se ve lo último que se cargó, a las 12:38; convertir, mandar y editar vuelven con la conexión.</span></div>' : "") +
      '<div class="rc-split wide-list' + (FB2.offline() ? " net-gray" : "") + '"><section class="card rc-list"><div class="rc-top"><div class="input lg" data-key="B">' + icon("search") + '<input id="q" placeholder="Buscá por cliente, producto o número" autocomplete="off"><span class="kbd">↑ ↓</span></div></div>' +
      '<div class="rc-chips"></div><div class="rc-rows scroll-thin"></div></section><section class="card rc-detail scroll-thin"></section></div>';
    FB2.iconize(F.page); FB2.wireGo(F.app);
    var qi = FB2.$("#q"); qi.oninput = function () { clearTimeout(qi._t); qi._t = setTimeout(function () { q = qi.value; drawList(); }, 120); };
    drawList(); drawDetail(); setTimeout(function () { qi.focus(); }, 40);
  }
  function setFilt(k) { filt = k; drawList(); }
  function listed() {
    var v = D.norm(q.trim());
    return list.filter(function (x) {
      if (filt && x.state !== filt) return false;
      if (!v) return true;
      return D.norm(x.n + " " + who(x) + " " + x.lines.map(function (l) { return l.desc; }).join(" ")).indexOf(v) >= 0;
    });
  }
  function who(x) { var c = x.cust ? DE.customer(x.cust) : null; return c ? c.name : x.name || "Sin cliente"; }
  function drawList() {
    var chips = FB2.$(".rc-chips");
    chips.innerHTML = [["", "Todos"], ["valid", "Vigentes"], ["expired", "Vencidos"], ["converted", "Convertidos"]].map(function (x) { var n = list.filter(function (y) { return !x[0] || y.state === x[0]; }).length; return '<button class="rc-chip" data-f="' + x[0] + '" aria-pressed="' + (filt === x[0]) + '">' + x[1] + ' <span class="n">' + n + "</span></button>"; }).join("");
    FB2.$$("[data-f]", chips).forEach(function (b) { b.onclick = function () { setFilt(b.dataset.f); }; });
    var ls = listed(), rows = FB2.$(".rc-rows");
    if (!ls.length) {
      rows.innerHTML = !list.length ? '<div class="empty"><div class="art">' + icon("document-text") + '</div><h3>Todavía no hay presupuestos</h3><p>Un presupuesto se arma en Vender, como una venta, y se guarda con «Guardar como presupuesto» en lugar de cobrarlo.</p><button class="btn" data-go="sale">' + icon("cart") + "Ir a Vender</button></div>"
        : '<div class="empty"><div class="art">' + icon("search") + '</div><h3>No hay presupuestos con eso</h3><p>Probá con otro cliente, producto o número, o mirá todos los estados.</p><button class="btn" data-a="clear">Ver todos</button></div>';
      FB2.iconize(rows); FB2.wireGo(rows); var c = rows.querySelector("[data-a=clear]"); if (c) c.onclick = function () { filt = ""; FB2.$("#q").value = q = ""; drawList(); };
      return;
    }
    rows.innerHTML = '<div class="grid-h rc-gh qt-grid"><span>N.º</span><span>Cliente · quién lo hizo</span><span>Vale hasta</span><span>Estado</span><span class="r">Total</span></div>' + ls.map(function (x) {
      return '<div class="row rc-row qt-grid' + (x.n === sel ? " sel" : "") + '" data-row data-q="' + x.n + '"><span class="qt-n"><b>' + x.n + '</b><span class="hint">' + x.date + '</span></span><div class="t"><b>' + esc(who(x)) + '</b><span class="hint">' + esc(x.by) + " · " + x.lines.length + (x.lines.length === 1 ? " renglón" : " renglones") + "</span></div>" +
        '<span class="hint">' + x.until + '</span><span>' + DE.stateTag(DE.Q_STATE, x.state) + '</span><span class="amt"><b class="money">' + money(x.total) + "</b></span></div>";
    }).join("");
    FB2.iconize(rows);
    FB2.$$(".rc-row", rows).forEach(function (r) { r.onclick = function () { choose(r.dataset.q); }; });
  }
  function choose(n) { sel = n; FB2.$$(".rc-row").forEach(function (r) { r.classList.toggle("sel", r.dataset.q === n); }); drawDetail(); }
  function quote(n) { return list.filter(function (x) { return x.n === n; })[0] || null; }
  function todayTotal(x) { var s = x.lines.reduce(function (a, l) { return a + Math.round(l.q * (l.now || l.price) * (1 - l.disc / 100)); }, 0); return Math.ceil(s * (1 - (x.totalDisc || 0) / 100) / D.STEP) * D.STEP; }

  function drawDetail() {
    var box = FB2.$(".rc-detail"), x = sel ? quote(sel) : null;
    if (!x) {
      box.innerHTML = '<div class="empty"><div class="art">' + icon("document-text") + '</div><h3>Elegí un presupuesto</h3><p>Se ven sus renglones con el precio que se le pasó al cliente, hasta cuándo vale y cómo convertirlo en venta.</p></div>' +
        '<div class="coach">' + icon("lightbulb") + "<b>Vigente o vencido</b><p>Mientras está vigente vale el precio del presupuesto, aunque el producto haya subido. Vencido, se cobra al precio de hoy y se ve la diferencia antes de cobrar.</p></div>";
      FB2.iconize(box); return;
    }
    var c = x.cust ? DE.customer(x.cust) : null, exp = x.state === "expired", conv = x.state === "converted", now = exp ? todayTotal(x) : x.total;
    var html = '<header class="rc-dh"><span class="rc-ic">' + icon("document-text") + '</span><div class="grow"><h2>Presupuesto ' + x.n + '</h2><span class="hint">Lo hizo ' + esc(x.by) + " el " + x.date + " · vale hasta el " + x.until + (x.note ? " · " + esc(x.note) : "") + '</span><div class="tags">' + DE.stateTag(DE.Q_STATE, x.state) + "</div></div>" +
      (conv ? "" : '<button class="dots-btn boxed" data-dots="card" aria-label="Más acciones del presupuesto" title="Más (Alt + .)">' + icon("more-horizontal") + "</button>") + "</header>";
    html += '<div class="rc-kv"><span>' + icon("person", "ic-16") + " Cliente</span><b>" + (c ? '<button class="link" data-go="customer" data-go-params=\'{"c":"' + c.id + '"}\'>' + esc(c.name) + "</button> · " + esc(c.phone) + (c.discount ? " · " + c.discount + " % de descuento" : "") : x.name ? esc(x.name) + " · " + esc(x.phone) + ' <span class="hint">(no guardado)</span>' : '<span class="hint">Sin cliente</span>') + "</b></div>";
    if (exp) html += '<div class="msgbar warn">' + icon("clock") + '<span class="grow"><b>Venció el ' + x.until + ".</b> Al convertirlo vale el precio de hoy: " + money(now) + " en lugar de " + money(x.total) + " (" + (now > x.total ? "+ " : "") + money(now - x.total) + ").</span></div>";
    if (conv) html += '<div class="msgbar">' + icon("receipt") + '<span class="grow"><b>Convertido en venta</b> (' + x.sale + "). Ya no se convierte, no se edita ni se borra.</span>" + '<button class="btn" data-go="today-sales">Ver la venta</button></div>';
    html += '<div class="rc-big"><div><span class="hint">' + (exp ? "Total del presupuesto" : "Total") + '</span><div class="v money">' + money(x.total) + "</div></div>" + (exp ? '<div class="k"><span class="hint">Hoy</span><b class="money">' + money(now) + "</b></div>" : "") + "</div>";
    if (!conv) html += '<div class="rc-acts"><button class="btn primary" data-key="V" data-a="convert" data-net>' + icon("money") + "Convertir en venta" + (exp ? " · " + money(now) : "") + '</button><button class="btn" data-key="M" data-a="send" data-net>' + icon("send") + "Mandar</button></div>";
    html += '<div class="rc-sec"><h3>Renglones</h3><div class="rc-lines">' + x.lines.map(function (l) {
      var changed = exp && l.now && l.now !== l.price;
      return '<div><span class="d"><b>' + esc(l.desc) + "</b>" + (l.gone ? '<span class="hint" style="color:var(--bad-fg)">Dado de baja y sin stock: se puede quitar o vender igual</span>' : changed ? '<span class="hint" style="color:var(--warn-fg)">Hoy ' + money(l.now) + " (" + (l.now > l.price ? "+ " : "") + money(l.now - l.price) + ")</span>" : l.disc ? '<span class="hint">Con ' + l.disc + " % de descuento</span>" : "") +
        '</span><span class="q">' + FB2.qty(l.q, l.unit) + " × " + money(l.price) + '</span><b class="money">' + money(DE.amount(l)) + "</b></div>";
    }).join("") + (x.disc ? '<div class="sub"><span class="d">Descuento sobre el total (' + x.totalDisc + ' %)</span><span></span><b class="money">− ' + money(x.disc) + "</b></div>" : "") +
      '<div class="sub"><span class="d">Redondeo</span><span></span><b class="money">' + money(x.rounding) + '</b></div><div class="tot"><span class="d">Total</span><span></span><b class="money">' + money(x.total) + "</b></div></div></div>";
    if (!conv) html += '<div class="coach">' + icon("lightbulb") + "<b>¿Quiere sacar o agregar algo?</b><p>«Convertir en venta» cobra el presupuesto tal cual. Para cambiar cantidades o sumar algo, usá <b>Llevar a Vender</b> en el «…»: queda convertido recién cuando esa venta se cobra.</p></div>";
    box.innerHTML = html; FB2.iconize(box); FB2.wireGo(box);
    var b;
    if ((b = box.querySelector("[data-dots=card]"))) b.onclick = function (e) { FB2.menu(e.currentTarget, quoteDots(x)); };
    if ((b = box.querySelector("[data-a=convert]"))) b.onclick = function () { convert(x); };
    if ((b = box.querySelector("[data-a=send]"))) b.onclick = function () { send(x); };
  }
  function quoteDots(x) {
    var valid = x.state === "valid";
    return [
      { label: "Llevar a Vender", icon: "cart", key: "L", act: function () { FB2.toast("Pasó a Vender con sus renglones: cambialo y cobralo ahí.", { kind: "info", icon: "cart", action: ["Ir a Vender", function () { FB2.go("sale"); }] }); } },
      { label: "Editar", icon: "edit", key: "E", net: true, disabled: !valid, why: valid ? null : "Vencido: se convierte o se hace otro", act: function () { FB2.toast("Se abre en Vender y se guarda con el mismo número (" + x.n + ").", { kind: "info", action: ["Ir a Vender", function () { FB2.go("sale"); }] }); } },
      { label: "Bajar el PDF", icon: "arrow-download", key: "P", net: true, act: function () { FB2.toast("Bajando «Presupuesto " + x.n + ".pdf»: dice «No válido como factura».", { kind: "info", icon: "document-pdf" }); } },
      { sep: true },
      { label: "Borrar", icon: "delete", key: "R", danger: true, net: true, act: function () { var i = list.indexOf(x); list.splice(i, 1); sel = null; drawList(); drawDetail(); FB2.toast("Presupuesto " + x.n + " borrado. Su enlace al PDF dejó de andar.", { undo: function () { list.splice(i, 0, x); sel = x.n; drawList(); drawDetail(); } }); } }
    ];
  }
  function convert(x) {
    var exp = x.state === "expired", total = exp ? todayTotal(x) : x.total;
    FB2.openCharge({ mode: "sale", totals: { total: total, count: x.lines.length, sum: x.sum, disc: x.disc, rounding: total - (x.sum - x.disc) }, customer: x.cust ? DE.customer(x.cust) : null,
      onDone: function (r) { x.state = "converted"; x.sale = "Hoy 12:42"; drawList(); drawDetail(); FB2.toast("Cobrado: " + money(r.total) + ". El presupuesto " + x.n + " quedó convertido.", {}); } });
  }
  function send(x) {
    var c = x.cust ? DE.customer(x.cust) : null, phone = c ? c.phone : x.phone || "";
    var l = FB2.sheet({ title: "Mandar el presupuesto " + x.n, body: '<div style="display:grid;gap:14px"><div class="pdf"><div style="display:flex;justify-content:space-between"><h4>' + esc(D.BUSINESS.name) + " · Presupuesto " + x.n + '</h4><span class="tag bad">No válido como factura</span></div><span class="hint">' + x.date + " · vale hasta el " + x.until + " · " + esc(who(x)) + "</span>" +
      x.lines.map(function (l2) { return '<div class="rc-kv"><span>' + FB2.qty(l2.q, l2.unit) + " × " + esc(l2.desc) + '</span><b class="money">' + money(DE.amount(l2)) + "</b></div>"; }).join("") + '<div class="rc-kv"><span><b>Total</b></span><b class="money">' + money(x.total) + "</b></div></div>" +
      '<div class="field"><label for="sq-ph">Al teléfono</label><div class="input"><input id="sq-ph" value="' + esc(phone) + '" inputmode="tel" placeholder="11 5555-0000"></div><span class="hint">' + (phone ? "El del presupuesto; podés tipear otro" : "No tiene teléfono: tipeá uno") + "</span></div></div>",
      foot: '<button class="btn" data-a="pdf">' + icon("arrow-download") + 'Bajar el PDF</button><button class="btn primary" data-a="wa">' + icon("chat") + "Abrir WhatsApp</button>" });
    l.el.querySelector("[data-a=pdf]").onclick = function () { FB2.toast("Bajando «Presupuesto " + x.n + ".pdf».", { kind: "info", icon: "document-pdf" }); };
    l.el.querySelector("[data-a=wa]").onclick = function () { var t = l.el.querySelector("#sq-ph").value.trim(); if (t.replace(/\D/g, "").length < 8) { FB2.toast("Falta un teléfono válido.", { kind: "warn" }); return; } DE.whatsapp(t, "Hola, te paso el presupuesto " + x.n + " de " + D.BUSINESS.name + " por " + money(x.total) + ", válido hasta el " + x.until + ".\nferrebress.example/p/" + x.n, function () { l.close(true); }); };
  }
  function onKey(e) {
    var qi = FB2.$("#q");
    if (e.key === "Escape" && document.activeElement === qi && qi.value) { qi.value = q = ""; drawList(); return true; }
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && (document.activeElement === qi || !/INPUT/.test(document.activeElement.tagName))) {
      var rows = FB2.$$(".rc-row"); if (!rows.length) return false;
      var i = rows.findIndex(function (r) { return r.dataset.q === sel; });
      i = i < 0 ? 0 : Math.max(0, Math.min(rows.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)));
      choose(rows[i].dataset.q); rows[i].scrollIntoView({ block: "nearest" }); return true;
    }
    if (e.key === "Enter" && sel && document.activeElement === qi) { var b = FB2.$("[data-a=convert]"); if (b) { qi.blur(); FB2.setMark(b); } return true; }
    return false;
  }
})();
