/* Versión 2 · Vender → Pedidos de clientes en la computadora (10 · pantalla 7, R18). Arriba, cuántos están pendientes,
   cuántos llegaron y cuántos están sin retirar (filtran al tocarlos); abajo, la lista y el pedido elegido. Letras fijas:
   T toma un pedido · B busca · A avisa por WhatsApp · V lo convierte en venta. Cancelar, en el «…» del pedido; los
   filtros, en el de la pantalla. */
(function () {
  "use strict";
  var D = window.D2, DE = window.DE, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S, C = S["case"];
  var F, q = "", stat = null, view = "open", list = C === "empty" ? [] : DE.ORDERS.slice();
  var sel = C === "empty" ? null : C === "partial" ? "0090" : C === "unclaimed" ? "0085" : "0091";

  FB2.screen({
    id: "customer-orders", part: "sell", tab: "customer-orders", title: "Pedidos de clientes", icon: "clipboard-task",
    sub: "Lo que un cliente encargó porque no había. Cuando llega con una compra queda apartado y se le avisa; al retirarlo se convierte en venta.",
    cases: [["partial", "Llegó en parte"], ["unclaimed", "Sin retirar"], ["take", "Tomando uno"], ["empty", "Sin pedidos"]],
    dots: function () {
      return [{ head: "Ver" }].concat([["open", "Abiertos"], ["taken", "Retirados"], ["cancelled", "Cancelados"], ["all", "Todos"]].map(function (x) { return { label: x[1] + (view === x[0] ? " · elegido" : ""), icon: view === x[0] ? "checkmark" : "filter", act: function () { view = x[0]; stat = null; drawAll(); } }; }));
    },
    onKey: onKey,
    render: function (f) { F = f; build(); }
  });

  function build() {
    F.page.classList.add("noscroll");
    var tb = FB2.h('<button class="btn" data-key="T" data-a="take" data-net>' + icon("add") + "Tomar un pedido</button>");
    F.actions.insertBefore(tb, F.actions.firstChild); tb.onclick = take;
    F.aside.innerHTML = '<span class="hint">' + icon("info", "ic-16") + " Se apartan solos al cargar la compra que los trae</span>";
    F.page.innerHTML = (FB2.offline() ? '<div class="msgbar warn">' + icon("wifi-off") + '<span class="grow"><b>Los pedidos necesitan conexión.</b> Se ve lo último, de las 12:38.</span></div>' : "") +
      '<div class="kpis co-kpis" style="--n:3"></div><div class="rc-split wide-list net-gray"><section class="card rc-list"><div class="rc-top"><div class="input lg" data-key="B">' + icon("search") + '<input id="q" placeholder="Buscá por nombre, teléfono o producto" autocomplete="off"><span class="kbd">↑ ↓</span></div></div>' +
      '<div class="rc-sum"></div><div class="rc-rows scroll-thin"></div></section><section class="card rc-detail scroll-thin"></section></div>';
    FB2.iconize(F.page);
    var qi = FB2.$("#q"); qi.oninput = function () { clearTimeout(qi._t); qi._t = setTimeout(function () { q = qi.value; drawList(); }, 120); };
    drawAll(); setTimeout(function () { qi.focus(); }, 40);
    if (C === "take") setTimeout(take, 300);
  }
  function drawAll() { drawKpis(); drawList(); drawDetail(); }
  function drawKpis() {
    var n = function (f) { return list.filter(f).length; };
    var k = [["pending", "Pendientes", n(function (o) { return o.state === "pending"; }), "clock", "Todavía no llegó nada" + (n(function (o) { return o.late; }) ? " · " + n(function (o) { return o.late; }) + " pasaron su día" : "")],
      ["arrived", "Llegaron", n(function (o) { return o.state === "arrived" || o.state === "partial"; }), "box-checkmark", "Enteros o en parte, apartados"],
      ["unclaimed", "Sin retirar", n(function (o) { return o.state === "unclaimed"; }), "warning", "Se avisó y no vinieron"]];
    var box = FB2.$(".co-kpis");
    box.innerHTML = k.map(function (x) { return '<button class="kpi ' + (x[0] === "unclaimed" && x[2] ? "bad" : "") + '" data-k="' + x[0] + '" aria-pressed="' + (stat === x[0]) + '"><span class="kpi-l">' + icon(x[3], "ic-16") + x[1] + '</span><span class="kpi-v">' + x[2] + '</span><span class="kpi-s">' + x[4] + "</span>" + (stat === x[0] ? '<span class="check">' + icon("checkmark-circle-f") + "</span>" : "") + "</button>"; }).join("");
    FB2.iconize(box);
    FB2.$$("[data-k]", box).forEach(function (b) { b.onclick = function () { stat = stat === b.dataset.k ? null : b.dataset.k; view = "open"; drawAll(); }; });
  }
  function listed() {
    var v = D.norm(q.trim());
    return list.filter(function (o) {
      if (stat === "arrived" ? !(o.state === "arrived" || o.state === "partial") : stat && o.state !== stat) return false;
      if (!stat && view === "open" && (o.state === "taken" || o.state === "cancelled")) return false;
      if (view === "taken" && o.state !== "taken") return false; if (view === "cancelled" && o.state !== "cancelled") return false;
      return !v || D.norm(o.name + " " + o.phone + " " + o.lines.map(function (l) { return l.desc; }).join(" ")).indexOf(v) >= 0;
    }).sort(function (a, b) { return a.n.localeCompare(b.n); });
  }
  function what(o) { return o.lines.map(function (l) { return l.q + " × " + l.desc; }).join(" · "); }
  function drawList() {
    var ls = listed(), rows = FB2.$(".rc-rows"), sum = FB2.$(".rc-sum");
    sum.innerHTML = "<span class=\"grow\"><b>" + ls.length + "</b> " + (ls.length === 1 ? "pedido" : "pedidos") + " · " + (stat ? { pending: "pendientes", arrived: "que llegaron", unclaimed: "sin retirar" }[stat] : { open: "sin los retirados ni los cancelados", taken: "retirados", cancelled: "cancelados", all: "todos" }[view]) + ", del más viejo al más nuevo</span>" +
      (stat || view !== "open" ? '<button class="link" data-a="clear">Ver los abiertos</button>' : "");
    var cl = sum.querySelector("[data-a=clear]"); if (cl) cl.onclick = function () { stat = null; view = "open"; drawAll(); };
    if (!ls.length) {
      rows.innerHTML = !list.length ? '<div class="empty"><div class="art">' + icon("clipboard-task") + '</div><h3>No hay pedidos de clientes</h3><p>Cuando un cliente pide algo que no hay, tomale el pedido con <b>Tomar un pedido</b> (Alt + T) o desde Vender, con el producto a la vista. Aparece en Para comprar y, cuando llega, se aparta solo.</p></div>'
        : '<div class="empty"><div class="art">' + icon("search") + "</div><h3>No hay pedidos con eso</h3><p>Probá con otro nombre, teléfono o producto.</p></div>";
      FB2.iconize(rows); return;
    }
    rows.innerHTML = '<div class="grid-h rc-gh co-grid"><span>N.º</span><span>Quién lo pidió · qué</span><span>Prometido</span><span>Estado</span><span class="r">Seña</span></div>' + ls.map(function (o) {
      return '<div class="row rc-row co-grid' + (o.n === sel ? " sel" : "") + (o.state === "cancelled" ? " dim" : "") + '" data-row data-o="' + o.n + '"><span class="qt-n"><b>' + o.n + '</b><span class="hint">' + o.date + '</span></span><div class="t"><b>' + esc(o.name) + '</b><span class="hint">' + esc(what(o)) + "</span></div>" +
        '<span class="co-p">' + (o.promised ? o.promised : '<span class="hint">Sin día</span>') + (o.late ? '<span class="tag bad">' + icon("warning") + "Pasó</span>" : "") + "</span><span>" + DE.stateTag(DE.O_STATE, o.state) + '</span><span class="amt"><b class="money">' + (o.deposit ? money(o.deposit) : '<span class="hint">—</span>') + "</b></span></div>";
    }).join("");
    FB2.iconize(rows);
    FB2.$$(".rc-row", rows).forEach(function (r) { r.onclick = function () { choose(r.dataset.o); }; });
  }
  function choose(n) { sel = n; FB2.$$(".rc-row").forEach(function (r) { r.classList.toggle("sel", r.dataset.o === n); }); drawDetail(); }
  function order(n) { return list.filter(function (o) { return o.n === n; })[0] || null; }
  function ready(o) { return o.lines.reduce(function (a, l) { return a + (l.arrived - l.taken) * (l.price || 0); }, 0); }

  function drawDetail() {
    var box = FB2.$(".rc-detail"), o = sel ? order(sel) : null;
    if (!o) {
      box.innerHTML = '<div class="empty"><div class="art">' + icon("clipboard-task") + '</div><h3>Elegí un pedido</h3><p>Se ve qué pidió, cuánto llegó y cuánto retiró, la seña y su historia.</p></div>' +
        '<div class="coach">' + icon("lightbulb") + "<b>Cómo sigue un pedido</b><ul><li><b>Pendiente</b>: está en Para comprar.</li><li><b>Llegó</b> o <b>Llegó en parte</b>: quedó apartado al cargar la compra. Avisale por WhatsApp.</li><li>Al retirarlo se cobra lo que llegó, con la seña descontada.</li><li>Si pasan 30 días desde el aviso, queda <b>Sin retirar</b> y se libera lo apartado.</li></ul></div>";
      FB2.iconize(box); return;
    }
    var c = o.cust ? DE.customer(o.cust) : null, closed = o.state === "taken" || o.state === "cancelled", any = o.lines.some(function (l) { return l.arrived > l.taken; });
    var due = ready(o), toPay = Math.max(0, due - o.deposit);
    var html = '<header class="rc-dh"><span class="rc-ic">' + icon("clipboard-task") + '</span><div class="grow"><h2>Pedido ' + o.n + '</h2><span class="hint">Lo tomó ' + esc(o.by) + " el " + o.date + '</span><div class="tags">' + DE.stateTag(DE.O_STATE, o.state) + (o.late ? '<span class="tag bad">' + icon("warning") + "Pasó el día prometido</span>" : "") + "</div></div>" +
      (closed ? "" : '<button class="dots-btn boxed" data-dots="card" aria-label="Más acciones del pedido" title="Más (Alt + .)">' + icon("more-horizontal") + "</button>") + "</header>";
    html += '<div class="co-who"><div class="rc-kv"><span>Quién</span><b>' + (c ? '<button class="link" data-go="customer" data-go-params=\'{"c":"' + c.id + '"}\'>' + esc(o.name) + "</button>" : esc(o.name) + ' <span class="hint">(no guardado)</span>') + '</b></div><div class="rc-kv"><span>Teléfono</span><b>' + esc(o.phone) + '</b></div><div class="rc-kv"><span>Prometido</span><b>' + (o.promised || "Sin día: no vence") + '</b></div><div class="rc-kv"><span>Seña</span><b class="money">' + (o.deposit ? money(o.deposit) + " (facturada)" : "Sin seña") + "</b></div></div>";
    if (o.state === "unclaimed") html += '<div class="msgbar bad">' + icon("warning") + '<span class="grow"><b>Sin retirar:</b> se avisó el ' + o.notified + " y pasaron 30 días. Lo apartado se liberó; si todavía hay, se puede retirar igual, o cancelar.</span></div>";
    if (o.state === "cancelled") html += '<div class="msgbar">' + icon("dismiss-circle") + '<span class="grow">Cancelado el ' + esc(o.cancelled) + ". La seña quedó como saldo a favor.</span></div>";
    if (!closed) html += '<div class="rc-acts"><button class="btn primary" data-key="V" data-a="sell" data-net' + (any ? "" : " disabled") + ">" + icon("money") + (any ? "Convertir en venta · " + money(toPay) : "Convertir en venta") + '</button><button class="btn" data-key="A" data-a="tell" data-net' + (any ? "" : " disabled") + ">" + icon("chat") + "Avisar por WhatsApp</button></div>" +
      (any ? "" : '<p class="hint">' + icon("info", "ic-16") + " Todavía no llegó nada: se convierte y se avisa cuando llegue.</p>");
    html += '<div class="rc-sec"><h3>Qué pidió</h3><div class="rc-lines co-lines"><div class="co-lh"><span>Producto</span><span>Pidió</span><span>Llegó</span><span>Retiró</span><span>Falta</span></div>' + o.lines.map(function (l) {
      var miss = l.q - l.arrived;
      return '<div><span class="d"><b>' + esc(l.desc) + "</b>" + (l.pid ? '<span class="hint">' + (l.price ? money(l.price) + " c/u, el precio del día del pedido" : "Sin precio") + "</span>" : '<span class="hint">Descripción libre: se vende como ítem libre</span>') + "</span><span>" + l.q + "</span><span>" + l.arrived + "</span><span>" + l.taken + "</span><span>" + (miss ? '<b style="color:var(--warn-fg)">' + miss + "</b>" : "—") + "</span></div>";
    }).join("") + "</div></div>";
    if (any && !closed) html += '<div class="re-sum"><div><span>Lo que llegó</span><b class="money">' + money(due) + "</b></div><div><span>− Seña</span><b class=\"money\">" + money(Math.min(o.deposit, due)) + "</b></div><div><span>A cobrar al retirar</span><b class=\"money\">" + money(toPay) + "</b></div></div>";
    html += '<div class="rc-sec"><h3>Lo que le pasó</h3><div class="rc-tl"><div>' + icon("clipboard-task") + "<span>Tomado por " + esc(o.by) + (o.deposit ? ", con " + money(o.deposit) + " de seña" : "") + '<span class="hint">' + o.date + "</span></span></div>" +
      (o.arrivedAt ? "<div>" + icon("vehicle-truck") + "<span>Llegó con la compra a Aceros Litoral y quedó apartado" + '<span class="hint">' + o.arrivedAt + "</span></span></div>" : "") +
      (o.notified ? "<div>" + icon("chat") + "<span>Se le avisó por WhatsApp al " + esc(o.phone) + '<span class="hint">' + o.notified + "</span></span></div>" : "") +
      (o.sales ? "<div>" + icon("receipt") + "<span>Retirado: venta " + o.sales[0] + '<span class="hint">24/11</span></span></div>' : "") + "</div></div>";
    box.innerHTML = html; FB2.iconize(box); FB2.wireGo(box);
    var b;
    if ((b = box.querySelector("[data-dots=card]"))) b.onclick = function (e) { FB2.menu(e.currentTarget, [{ head: "El pedido" },
      { label: "Llevar a Vender", icon: "cart", key: "L", disabled: !any, why: any ? null : "Todavía no llegó nada", act: function () { FB2.toast("Lo que llegó pasó a Vender, con la seña descontada.", { kind: "info", action: ["Ir a Vender", function () { FB2.go("sale"); }] }); } },
      { sep: true },
      { label: "Cancelar el pedido…", icon: "dismiss-circle", key: "C", danger: true, net: true, act: function () { cancel(o); } }]); };
    if ((b = box.querySelector("[data-a=sell]"))) b.onclick = function () { sell(o, toPay); };
    if ((b = box.querySelector("[data-a=tell]"))) b.onclick = function () { var got = o.lines.filter(function (l) { return l.arrived > l.taken; }); DE.whatsapp(o.phone, "Hola " + esc(o.name.split(" ")[0]) + ", te escribimos de " + D.BUSINESS.name + ". Ya llegó " + got.map(function (l) { return (l.arrived - l.taken) + " × " + esc(l.desc); }).join(" y ") + (got.length < o.lines.length ? " (falta el resto)" : "") + ". Lo tenemos apartado para vos." + (o.deposit ? " Tu seña de " + money(o.deposit) + " ya está descontada." : ""), function () { o.notified = "Hoy 12:43"; drawDetail(); }); };
  }
  function sell(o, toPay) {
    if (!toPay) { o.lines.forEach(function (l) { l.taken = l.arrived; }); o.state = o.lines.every(function (l) { return l.taken >= l.q; }) ? "taken" : "pending"; drawAll(); FB2.toast("Retirado: la seña cubría todo, no se cobró nada.", {}); return; }
    FB2.openCharge({ mode: "sale", totals: { total: toPay, count: o.lines.length, sum: toPay + o.deposit, disc: o.deposit, rounding: 0 }, customer: o.cust ? DE.customer(o.cust) : null, onDone: function (r) {
      o.lines.forEach(function (l) { l.taken = l.arrived; }); var all = o.lines.every(function (l) { return l.taken >= l.q; }); o.state = all ? "taken" : "pending"; o.deposit = 0;
      drawAll(); FB2.toast("Cobrado " + money(r.total) + ". " + (all ? "El pedido quedó Retirado." : "El pedido sigue abierto con lo que falta."), {});
    } });
  }
  function cancel(o) {
    var d = FB2.dialog({ title: "Cancelar el pedido " + o.n, icon: "dismiss-circle", body: '<div class="rc-tl" style="margin-bottom:12px">' +
      [["box", "Lo apartado se libera y lo que faltaba sale de Para comprar"]].concat(o.deposit ? [["savings", "Se emite la nota de crédito de la seña y los " + money(o.deposit) + " quedan como saldo a favor de " + esc(o.name) + (o.cust ? "" : " (se lo da de alta con su nombre y teléfono)") + ". No se devuelve dinero."]] : []).map(function (x) { return "<div>" + icon(x[0]) + "<span>" + x[1] + "</span></div>"; }).join("") + "</div>" +
      '<div class="field"><label for="cc-why">Motivo <span class="hint" style="font-weight:400">(opcional)</span></label><div class="input"><input id="cc-why" placeholder="Por ejemplo: lo consiguió en otro lado"></div></div>',
      foot: '<button class="btn" data-close>Volver</button><button class="btn primary" data-ok>Cancelar el pedido</button>' });
    d.el.querySelector("[data-ok]").style.background = "var(--bad)";
    d.el.querySelector("[data-ok]").onclick = function () { d.close(); o.state = "cancelled"; o.cancelled = "08/12 · «" + (d.el.querySelector("#cc-why").value || "sin motivo") + "»"; drawAll(); FB2.toast("Pedido cancelado." + (o.deposit ? " " + money(o.deposit) + " quedaron a favor." : ""), {}); };
  }

  /* ---------------- Tomar un pedido (R18.2) ---------------- */
  function take() {
    if (!FB2.netOk()) { FB2.toast("Tomar un pedido necesita conexión.", { kind: "warn" }); return; }
    var lines = [], cust = null, promised = "15/12";
    var l = FB2.sheet({ title: "Tomar un pedido", wide: true, body: "", foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok"></button>' });
    function render() {
      var dep = +(String((l.body.querySelector("#tp-dep") || {}).value || "").replace(/\D/g, "")) || 0;
      l.body.innerHTML = '<div class="nsteps"><section class="nstep"><h3><span class="nstep-n">1</span>Qué pide</h3><div class="input">' + icon("search") + '<input id="tp-q" placeholder="Buscá el producto; si no está en el catálogo, escribilo y Enter" autocomplete="off"></div><div class="re-pick" id="tp-pk"></div>' +
        lines.map(function (x, i) { return '<div class="re-ln on"><div class="d"><b>' + esc(x.desc) + '</b><span class="hint">' + (x.p ? money(x.p.p) + " c/u · " + (x.p.stock > 0 ? "hay " + FB2.qty(x.p.stock, x.p.unit) : "no hay") : "Descripción libre") + '</span></div><span class="stepper"><button data-m="' + i + '">' + icon("subtract", "ic-16") + "</button><span>" + x.q + '</span><button data-p="' + i + '">' + icon("add", "ic-16") + '</button></span><button class="btn subtle icon" data-x="' + i + '" aria-label="Quitar">' + icon("dismiss") + "</button></div>"; }).join("") +
        '</section><section class="nstep"><h3><span class="nstep-n">2</span>Quién lo pide</h3>' + (cust ? '<div class="re-ln on"><div class="d"><b>' + esc(cust.name) + '</b><span class="hint">' + esc(cust.phone) + '</span></div><span></span><button class="btn subtle" data-a="uncust">Cambiar</button></div>'
          : '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div class="field"><label for="tp-n">Nombre</label><div class="input"><input id="tp-n" placeholder="Nombre o un cliente guardado" autocomplete="off"></div></div><div class="field"><label for="tp-t">Teléfono</label><div class="input"><input id="tp-t" inputmode="tel" placeholder="11 5555-0000"></div></div></div><div class="re-pick" id="tp-cs"></div>') +
        '</section><section class="nstep"><h3><span class="nstep-n">3</span>Cuándo y la seña</h3><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div class="field"><label for="tp-d">Día prometido</label><div class="input">' + icon("calendar") + '<input id="tp-d" value="' + promised + '" placeholder="Sin día"></div><span class="hint">De arranque, a una semana. Borralo y no vence.</span></div>' +
        '<div class="field"><label for="tp-dep">Seña</label><div class="input">$<input id="tp-dep" inputmode="numeric" placeholder="Opcional" value="' + (dep || "") + '"></div><span class="hint">Se cobra ahora y se factura como adelanto</span></div></div></section></div>';
      FB2.iconize(l.body);
      var qi = l.body.querySelector("#tp-q"), pk = l.body.querySelector("#tp-pk");
      qi.oninput = function () { var v = qi.value.trim(); pk.innerHTML = v.length < 2 ? "" : D.search(v).slice(0, 4).map(function (p) { return '<button data-pid="' + p.id + '">' + D.thumb(p) + '<span class="grow"><b>' + esc(p.desc) + '</b><span class="hint">' + (p.stock > 0 ? "Hay " + FB2.qty(p.stock, p.unit) : "No hay") + '</span></span><b class="money">' + money(p.p) + "</b></button>"; }).join(""); FB2.iconize(pk);
        FB2.$$("[data-pid]", pk).forEach(function (b) { b.onclick = function () { var p = D.product(b.dataset.pid); lines.push({ p: p, desc: p.desc, q: 1 }); render(); l.body.querySelector("#tp-q").focus(); }; }); };
      qi.onkeydown = function (e) { if (e.key === "Enter" && qi.value.trim()) { e.preventDefault(); var f = pk.querySelector("[data-pid]"); if (f && D.norm(qi.value).length < 4) f.click(); else { lines.push({ p: null, desc: qi.value.trim(), q: 1 }); render(); l.body.querySelector("#tp-q").focus(); } } };
      FB2.$$("[data-m]", l.body).forEach(function (b) { b.onclick = function () { var x = lines[+b.dataset.m]; x.q = Math.max(1, x.q - 1); render(); }; });
      FB2.$$("[data-p]", l.body).forEach(function (b) { b.onclick = function () { lines[+b.dataset.p].q++; render(); }; });
      FB2.$$("[data-x]", l.body).forEach(function (b) { b.onclick = function () { lines.splice(+b.dataset.x, 1); render(); }; });
      var n = l.body.querySelector("#tp-n"); if (n) n.oninput = function () { var v = D.norm(n.value), cs = l.body.querySelector("#tp-cs"); cs.innerHTML = v.length < 2 ? "" : DE.CUSTOMERS.filter(function (c) { return !c.gone && D.norm(c.name).indexOf(v) >= 0; }).slice(0, 3).map(function (c) { return '<button data-c="' + c.id + '"><span class="avatar sm">' + DE.initials(c.name) + '</span><span class="grow"><b>' + esc(c.name) + '</b><span class="hint">' + esc(c.phone) + "</span></span></button>"; }).join(""); FB2.$$("[data-c]", cs).forEach(function (b) { b.onclick = function () { cust = DE.customer(b.dataset.c); render(); }; }); };
      var uc = l.body.querySelector("[data-a=uncust]"); if (uc) uc.onclick = function () { cust = null; render(); };
      var dp = l.body.querySelector("#tp-dep"); dp.oninput = label; label();
    }
    function label() { var dep = +(l.body.querySelector("#tp-dep").value.replace(/\D/g, "")) || 0; var ok = l.el.querySelector("[data-a=ok]"); ok.textContent = dep ? "Tomar y cobrar la seña de " + money(dep) : "Tomar el pedido"; }
    l.el.querySelector("[data-a=ok]").onclick = function () {
      var name = cust ? cust.name : (l.body.querySelector("#tp-n") || {}).value, phone = cust ? cust.phone : (l.body.querySelector("#tp-t") || {}).value, dep = +(l.body.querySelector("#tp-dep").value.replace(/\D/g, "")) || 0;
      if (!lines.length) { FB2.toast("Agregá qué pide: un producto o una descripción.", { kind: "warn" }); l.body.querySelector("#tp-q").focus(); return; }
      if (!name || !phone) { FB2.toast("Faltan el nombre y el teléfono: son obligatorios.", { kind: "warn" }); return; }
      function done() { l.close(true); list.unshift({ n: "0093", date: "08/12", by: FB2.PEOPLE[S.who].name, cust: cust ? cust.id : null, name: name, phone: phone, promised: l.body.querySelector("#tp-d").value, deposit: dep, state: "pending", lines: lines.map(function (x) { return { pid: x.p ? x.p.id : null, desc: x.desc, unit: "un.", q: x.q, arrived: 0, taken: 0, price: x.p ? x.p.p : null }; }) }); sel = "0093"; drawAll(); FB2.toast("Pedido 0093 tomado. Lo que falta ya está en Para comprar.", {}); }
      if (dep) FB2.openCharge({ mode: "sale", totals: { total: dep, count: 1, sum: dep, disc: 0, rounding: 0 }, customer: cust, onDone: done }); else done();
    };
    render();
    if (C === "take") { lines.push({ p: D.product("disc"), desc: D.product("disc").desc, q: 20 }); cust = DE.customer("lh"); render(); }
    setTimeout(function () { var f = l.body.querySelector("#tp-q"); if (f) f.focus(); }, 60);
  }
  function onKey(e) {
    var qi = FB2.$("#q");
    if (e.key === "Escape" && document.activeElement === qi && qi.value) { qi.value = q = ""; drawList(); return true; }
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && (document.activeElement === qi || !/INPUT/.test(document.activeElement.tagName))) {
      var rows = FB2.$$(".rc-row"); if (!rows.length) return false;
      var i = rows.findIndex(function (r) { return r.dataset.o === sel; });
      i = i < 0 ? 0 : Math.max(0, Math.min(rows.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)));
      choose(rows[i].dataset.o); rows[i].scrollIntoView({ block: "nearest" }); return true;
    }
    return false;
  }
})();
