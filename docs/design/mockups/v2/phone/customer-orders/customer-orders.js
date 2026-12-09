/* Versión 2 · Vender → Pedidos de clientes en el celular (10 · pantalla 7). Tres pastillas con la cuenta (pendientes,
   llegaron, sin retirar) que filtran, el buscador y la lista; al tocar uno ocupa la pantalla con «Avisar» y «Convertir»
   abajo y «Cancelar» en su «…». «Tomar un pedido» es el botón de abajo. */
(function () {
  "use strict";
  var D = window.D2, DE = window.DE, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S, C = S["case"];
  var F, q = "", stat = C === "unclaimed" ? "unclaimed" : null, list = C === "empty" ? [] : DE.ORDERS.slice();

  FB2.screen({
    id: "customer-orders", part: "sell", tab: "customer-orders", title: "Pedidos de clientes", icon: "clipboard-task", dock: true,
    cases: [["partial", "Llegó en parte abierto"], ["unclaimed", "Sin retirar"], ["take", "Tomando uno"], ["empty", "Sin pedidos"]],
    dots: function () { return [{ label: "Ver los retirados", icon: "checkmark", act: function () { stat = "taken"; draw(); } }, { label: "Ver los cancelados", icon: "dismiss-circle", act: function () { stat = "cancelled"; draw(); } }]; },
    render: function (f) { F = f; build(); }
  });
  function build() {
    F.page.innerHTML = (FB2.offline() ? '<div class="msgbar warn">' + icon("wifi-off") + '<span class="grow">Necesita conexión · 12:38</span></div>' : "") +
      '<div class="kpis co-kpis" style="--n:3"></div><div class="rc-find"><div class="input touch">' + icon("search") + '<input id="q" placeholder="Nombre, teléfono o producto" autocomplete="off"></div></div><div class="co-list' + (FB2.offline() ? " net-gray" : "") + '"></div>';
    if (F.dock) { F.dock.innerHTML = '<button class="btn primary touch block" data-a="take" data-net>' + icon("add") + "Tomar un pedido</button>"; FB2.iconize(F.dock); F.dock.querySelector("[data-a=take]").onclick = take; }
    FB2.iconize(F.page);
    var qi = FB2.$("#q"); qi.oninput = function () { clearTimeout(qi._t); qi._t = setTimeout(function () { q = qi.value; draw(); }, 150); };
    draw();
    if (C === "partial") setTimeout(function () { open(find("0090")); }, 150);
    if (C === "take") setTimeout(take, 200);
  }
  function find(n) { return list.filter(function (o) { return o.n === n; })[0]; }
  function draw() {
    var n = function (f) { return list.filter(f).length; };
    var k = [["pending", "Pendientes", n(function (o) { return o.state === "pending"; })], ["arrived", "Llegaron", n(function (o) { return o.state === "arrived" || o.state === "partial"; })], ["unclaimed", "Sin retirar", n(function (o) { return o.state === "unclaimed"; })]];
    var kb = F.page.querySelector(".co-kpis");
    kb.innerHTML = k.map(function (x) { return '<button class="kpi' + (x[0] === "unclaimed" && x[2] ? " bad" : "") + '" data-k="' + x[0] + '" aria-pressed="' + (stat === x[0]) + '"><span class="kpi-l">' + x[1] + '</span><span class="kpi-v">' + x[2] + "</span></button>"; }).join("");
    FB2.$$("[data-k]", kb).forEach(function (b) { b.onclick = function () { stat = stat === b.dataset.k ? null : b.dataset.k; draw(); }; });
    var v = D.norm(q.trim());
    var ls = list.filter(function (o) {
      if (stat === "arrived" ? !(o.state === "arrived" || o.state === "partial") : stat ? o.state !== stat : (o.state === "taken" || o.state === "cancelled")) return false;
      return !v || D.norm(o.name + " " + o.phone + " " + o.lines.map(function (l) { return l.desc; }).join(" ")).indexOf(v) >= 0;
    });
    var box = F.page.querySelector(".co-list");
    box.innerHTML = (stat ? '<div class="co-f"><span class="grow">' + { pending: "Pendientes", arrived: "Llegaron", unclaimed: "Sin retirar", taken: "Retirados", cancelled: "Cancelados" }[stat] + '</span><button class="link" data-a="clear">Ver los abiertos</button></div>' : "") +
      (!ls.length ? '<div class="empty"><div class="art">' + icon("clipboard-task") + "</div><h3>" + (list.length ? "Nada con eso" : "Sin pedidos") + "</h3>" + (list.length ? "" : "<p>Cuando falta algo, tomale el pedido.</p>") + "</div>"
        : '<div class="p-list">' + ls.map(function (o) {
          return '<button class="p-row' + (o.state === "cancelled" ? " dim" : "") + '" data-o="' + o.n + '" style="width:100%;border-left:0;border-right:0;border-top:0;text-align:left"><span class="grow"><span class="t1">' + esc(o.name) + '</span><span class="t2">' + esc(o.lines.map(function (l) { return l.q + " × " + l.desc; }).join(" · ")) + '</span><span class="tags">' + DE.stateTag(DE.O_STATE, o.state) + (o.late ? '<span class="tag bad">Pasó el ' + o.promised + "</span>" : o.promised && o.state === "pending" ? '<span class="tag">' + o.promised + "</span>" : "") + '</span></span><span class="amt"><span class="t2">N.º ' + o.n + "</span>" + (o.deposit ? '<b class="money">' + money(o.deposit) + "</b>" : "") + "</span></button>";
        }).join("") + "</div>");
    FB2.iconize(box);
    var cl = box.querySelector("[data-a=clear]"); if (cl) cl.onclick = function () { stat = null; draw(); };
    FB2.$$("[data-o]", box).forEach(function (b) { b.onclick = function () { open(find(b.dataset.o)); }; });
  }
  function open(o) {
    var c = o.cust ? DE.customer(o.cust) : null, closed = o.state === "taken" || o.state === "cancelled", any = o.lines.some(function (l) { return l.arrived > l.taken; });
    var due = o.lines.reduce(function (a, l) { return a + (l.arrived - l.taken) * (l.price || 0); }, 0), toPay = Math.max(0, due - o.deposit);
    var l = FB2.sheet({ title: "Pedido " + o.n, full: true, back: true, headExtra: closed ? "" : '<button class="p-ib" data-a="dots" aria-label="Más">' + icon("more-horizontal") + "</button>", body: "",
      foot: closed ? "" : '<button class="btn" data-a="tell" data-net' + (any ? "" : " disabled") + ">" + icon("chat") + 'Avisar</button><button class="btn primary" data-a="sell" data-net' + (any ? "" : " disabled") + ">" + icon("money") + (any ? "Cobrar " + money(toPay) : "Convertir") + "</button>" });
    l.el.classList.add("rc-sheet");
    l.body.innerHTML = '<div class="rc-hero"><span class="t2">' + o.date + " · " + esc(o.by) + "</span><h2>" + esc(o.name) + '</h2><div class="tags">' + DE.stateTag(DE.O_STATE, o.state) + (o.late ? '<span class="tag bad">Pasó el ' + o.promised + "</span>" : "") + "</div></div>" +
      (o.state === "unclaimed" ? '<div class="msgbar bad">' + icon("warning") + '<span class="grow">Avisado el ' + o.notified + ", no vino. Se liberó.</span></div>" : "") +
      (!any && !closed ? '<div class="msgbar">' + icon("clock") + '<span class="grow">Todavía no llegó nada</span></div>' : "") +
      '<div class="rc-lines">' + o.lines.map(function (x) { var miss = x.q - x.arrived; return '<div><span class="d"><b>' + esc(x.desc) + '</b><span class="hint">Llegó ' + x.arrived + " de " + x.q + (x.taken ? " · retiró " + x.taken : "") + (miss ? ' · <b style="color:var(--warn-fg)">faltan ' + miss + "</b>" : "") + '</span></span><b class="money">' + (x.price ? money(x.price * x.q) : "—") + "</b></div>"; }).join("") + "</div>" +
      (any && !closed ? '<div class="re-sum"><div><span>Llegó</span><b class="money">' + money(due) + '</b></div><div><span>− Seña</span><b class="money">' + money(Math.min(o.deposit, due)) + '</b></div><div><span>A cobrar</span><b class="money">' + money(toPay) + "</b></div></div>" : "") +
      '<div class="rc-kv"><span>Teléfono</span><b>' + esc(o.phone) + '</b></div><div class="rc-kv"><span>Prometido</span><b>' + (o.promised || "Sin día") + '</b></div><div class="rc-kv"><span>Seña</span><b class="money">' + (o.deposit ? money(o.deposit) : "Sin seña") + "</b></div>" +
      (c ? '<button class="btn touch" data-go="customer" data-go-params=\'{"c":"' + c.id + '"}\'>' + icon("person") + "Ver su ficha</button>" : "");
    FB2.iconize(l.body); FB2.iconize(l.el); FB2.wireGo(l.el);
    var b;
    if ((b = l.el.querySelector("[data-a=tell]"))) b.onclick = function () { DE.whatsapp(o.phone, "Hola " + esc(o.name.split(" ")[0]) + ", ya llegó tu pedido a " + D.BUSINESS.name + ". Lo tenemos apartado." + (o.deposit ? " Tu seña ya está descontada." : ""), function () { o.notified = "Hoy 12:43"; }); };
    if ((b = l.el.querySelector("[data-a=sell]"))) b.onclick = function () {
      FB2.openCharge({ mode: "sale", totals: { total: toPay, count: o.lines.length, sum: due, disc: Math.min(o.deposit, due), rounding: 0 }, customer: c, onDone: function (r) {
        o.lines.forEach(function (x) { x.taken = x.arrived; }); o.state = o.lines.every(function (x) { return x.taken >= x.q; }) ? "taken" : "pending"; o.deposit = 0; l.close(true); draw(); FB2.toast("Cobrado " + money(r.total), {}); } });
    };
    if ((b = l.el.querySelector("[data-a=dots]"))) b.onclick = function (e) { FB2.menu(e.currentTarget, [
      { label: "Llevar a Vender", icon: "cart", disabled: !any, why: any ? null : "No llegó nada", act: function () { FB2.go("sale"); } },
      { sep: true },
      { label: "Cancelar el pedido…", icon: "dismiss-circle", danger: true, net: true, act: function () {
        FB2.confirm({ title: "¿Cancelar el pedido " + o.n + "?", text: "Se libera lo apartado." + (o.deposit ? " La seña de " + money(o.deposit) + " queda como saldo a favor; no se devuelve dinero." : ""), ok: "Cancelar el pedido", danger: true, cancel: "Volver" }).then(function (y) { if (!y) return; o.state = "cancelled"; l.close(true); draw(); FB2.toast("Pedido cancelado", {}); });
      } }]); };
  }
  function take() {
    if (!FB2.netOk()) { FB2.toast("Necesita conexión", { kind: "warn" }); return; }
    var lines = C === "take" ? [{ p: D.product("disc"), desc: D.product("disc").desc, q: 20 }] : [];
    var l = FB2.sheet({ title: "Tomar un pedido", full: true, back: true, body: "", foot: '<button class="btn primary touch block" data-a="ok">Tomar el pedido</button>' });
    l.el.classList.add("rc-sheet");
    function render() {
      var keep = {}; ["tp-n", "tp-t", "tp-d", "tp-dep"].forEach(function (id) { var e = l.body.querySelector("#" + id); if (e) keep[id] = e.value; });
      l.body.innerHTML = '<div class="input touch">' + icon("search") + '<input id="tp-q" placeholder="Producto o descripción" autocomplete="off"></div><div class="re-pick" id="tp-pk"></div>' +
        lines.map(function (x, i) { return '<div class="re-ln on"><div class="d"><b>' + esc(x.desc) + '</b><span class="hint">' + (x.p ? money(x.p.p) + " c/u" : "Libre") + '</span></div><span class="stepper"><button data-m="' + i + '">' + icon("subtract", "ic-16") + "</button><span>" + x.q + '</span><button data-p="' + i + '">' + icon("add", "ic-16") + "</button></span></div>"; }).join("") +
        '<div class="field"><label for="tp-n">Nombre</label><div class="input touch"><input id="tp-n" value="' + esc(keep["tp-n"] != null ? keep["tp-n"] : C === "take" ? "Taller Los Hornos" : "") + '"></div></div><div class="field"><label for="tp-t">Teléfono</label><div class="input touch"><input id="tp-t" inputmode="tel" value="' + esc(keep["tp-t"] != null ? keep["tp-t"] : C === "take" ? "221 555-0131" : "") + '"></div></div>' +
        '<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px"><div class="field"><label for="tp-d">Para el</label><div class="input touch"><input id="tp-d" value="' + esc(keep["tp-d"] != null ? keep["tp-d"] : "15/12") + '"></div></div><div class="field"><label for="tp-dep">Seña</label><div class="input touch">$<input id="tp-dep" inputmode="numeric" placeholder="Opcional" value="' + esc(keep["tp-dep"] || "") + '"></div></div></div>';
      FB2.iconize(l.body);
      var qi = l.body.querySelector("#tp-q"), pk = l.body.querySelector("#tp-pk");
      qi.oninput = function () { var v = qi.value.trim(); pk.innerHTML = v.length < 2 ? "" : D.search(v).slice(0, 3).map(function (p) { return '<button data-pid="' + p.id + '">' + D.thumb(p) + '<span class="grow"><b>' + esc(p.desc) + '</b></span><b class="money">' + money(p.p) + "</b></button>"; }).join("") + '<button data-free>' + icon("edit") + '<span class="grow">Anotar «' + esc(v) + '» como libre</span></button>'; FB2.iconize(pk);
        FB2.$$("[data-pid]", pk).forEach(function (b) { b.onclick = function () { var p = D.product(b.dataset.pid); lines.push({ p: p, desc: p.desc, q: 1 }); render(); }; });
        var fr = pk.querySelector("[data-free]"); if (fr) fr.onclick = function () { lines.push({ p: null, desc: v, q: 1 }); render(); }; };
      FB2.$$("[data-m]", l.body).forEach(function (b) { b.onclick = function () { var x = lines[+b.dataset.m]; if (x.q > 1) x.q--; else lines.splice(+b.dataset.m, 1); render(); }; });
      FB2.$$("[data-p]", l.body).forEach(function (b) { b.onclick = function () { lines[+b.dataset.p].q++; render(); }; });
      var dp = l.body.querySelector("#tp-dep"); dp.oninput = lab; lab();
    }
    function lab() { var dep = +(l.body.querySelector("#tp-dep").value.replace(/\D/g, "")) || 0; l.el.querySelector("[data-a=ok]").textContent = dep ? "Tomar y cobrar " + money(dep) : "Tomar el pedido"; }
    l.el.querySelector("[data-a=ok]").onclick = function () {
      var name = l.body.querySelector("#tp-n").value.trim(), phone = l.body.querySelector("#tp-t").value.trim(), dep = +(l.body.querySelector("#tp-dep").value.replace(/\D/g, "")) || 0;
      if (!lines.length) { FB2.toast("Falta qué pide", { kind: "warn" }); return; }
      if (!name || !phone) { FB2.toast("Faltan nombre y teléfono", { kind: "warn" }); return; }
      function done() { l.close(true); list.unshift({ n: "0093", date: "08/12", by: FB2.PEOPLE[S.who].name, cust: null, name: name, phone: phone, promised: l.body.querySelector("#tp-d").value, deposit: dep, state: "pending", lines: lines.map(function (x) { return { pid: x.p ? x.p.id : null, desc: x.desc, unit: "un.", q: x.q, arrived: 0, taken: 0, price: x.p ? x.p.p : null }; }) }); draw(); FB2.toast("Pedido 0093 tomado", {}); }
      if (dep) FB2.openCharge({ mode: "sale", totals: { total: dep, count: 1, sum: dep, disc: 0, rounding: 0 }, customer: null, onDone: done }); else done();
    };
    render();
  }
})();
