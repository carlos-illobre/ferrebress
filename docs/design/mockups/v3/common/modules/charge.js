/* charge · Cobrar (10 · pantalla 2): la caja registradora abierta encima de la venta.
   Arriba, el visor verde de la registradora con el total y lo que falta o el vuelto. A la izquierda, los medios
   de pago como objetos que se tocan (los billetes, las tarjetas, el cartelito del QR, la libreta del fiado, el
   vale); a la derecha, la bandeja con lo que se va cargando. Al cobrar, todo cae en el cajón y se cierra.
   V3.openCharge({ total, client, onPaid, preset }) */
(function () {
  "use strict";
  var V3 = window.V3, D = window.D2, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, money = V3.money, esc = V3.esc, PH = V3.device === "phone";
  var ORDER = ["cash", "debit", "credit", "transfer", "account", "credit_bal"];
  var STEP = 100;

  V3.openCharge = function (o) {
    var base = o.total.total, client = o.client, PAY = D.PAY;
    var st = { means: [{ id: "cash", amount: base, plan: 1, touched: false }], paysWith: null, facA: false, cuit: "", dni: "" };
    if (o.preset === "split") { st.means = [{ id: "cash", amount: 20000, plan: 1, touched: true }, { id: "debit", amount: base - 20000, plan: 1, touched: true }]; st.paysWith = 20000; }
    if (o.preset === "credit") st.means = [{ id: "credit", amount: base, plan: 3, touched: true }];
    if (o.preset === "account") st.means = [{ id: "account", amount: base, plan: 1, touched: true }];
    if (o.preset === "facA") { st.facA = true; st.cuit = "30-11111111-8"; }
    if (o.preset === "cash") st.paysWith = 50000;
    var needDni = base >= D.BUSINESS.dniFrom && !(client && client.doc);

    function why(id) {
      if (id === "account") { if (!client) return "Elegí un cliente con cuenta"; if (!client.account) return "Este cliente no tiene cuenta corriente"; if (!V3.can("Vender en cuenta corriente")) return "Hace falta «Vender en cuenta corriente»"; }
      if (id === "credit_bal" && !(client && client.credit)) return null;
      if (!V3.online() && (id === "account")) return "Necesita conexión";
      return "";
    }
    function pctOf(m) { var P = PAY[m.id]; if (m.id === "credit") { var pl = P.plans.filter(function (x) { return x[0] === m.plan; })[0]; return pl ? pl[1] : 0; } return P.pct; }
    function adj(m) { var p = pctOf(m); if (!p) return 0; var v = m.amount * p / 100; return p > 0 ? Math.ceil((m.amount + v) / STEP) * STEP - m.amount : Math.round(v); }
    function calc() {
      var loaded = st.means.reduce(function (a, m) { return a + m.amount; }, 0);
      var extra = st.means.reduce(function (a, m) { return a + adj(m); }, 0);
      var due = base + extra, missing = base - loaded;
      var cash = st.means.filter(function (m) { return m.id === "cash"; })[0];
      var cashDue = cash ? cash.amount + adj(cash) : 0;
      var change = cash && st.paysWith ? st.paysWith - cashDue : null;
      var acc = st.means.filter(function (m) { return m.id === "account"; })[0];
      var over = acc && client && client.limit != null && (client.debt + acc.amount > client.limit) && !V3.can("Vender sobre el límite");
      var ok = missing === 0 && (change == null || change >= 0) && !over && (!st.facA || st.cuit.length >= 11) && (!needDni || st.dni.length >= 7 || st.facA);
      return { loaded: loaded, extra: extra, due: due, missing: missing, change: change, ok: ok, over: over, acc: acc };
    }

    var objs = ORDER.map(function (id) {
      var w = why(id); if (w === null) return "";
      return '<button class="pay-obj' + (w ? " is-off" : "") + '" data-pay="' + id + '" data-key="' + PAY[id].key + '" style="--pc:var(--pay-' + id.replace("_", "-") + ')"' + (w ? ' aria-disabled="true"' : "") + ">" +
        V3.art.pay(id) + "<b>" + PAY[id].name + "</b>" + (PAY[id].pct ? '<span class="pct">' + (PAY[id].pct > 0 ? "+" : "−") + Math.abs(PAY[id].pct) + " %</span>" : id === "credit" ? '<span class="pct">en cuotas</span>' : "") +
        (w ? '<small class="why">' + w + "</small>" : "") + "</button>";
    }).join("");

    var body = h('<div class="charge">' +
      '<div class="vfd"><div class="vfd-l"><span>TOTAL</span><b class="num" id="vfd-total"></b><small id="vfd-calc"></small></div><div class="vfd-r" id="vfd-r"></div></div>' +
      '<div class="charge-grid"><div class="pay-objs"><h3 class="hand">¿Con qué paga?</h3><div class="objs">' + objs + "</div></div>" +
      '<div class="tray-col"><h3 class="hand">La bandeja</h3><div class="pay-tray" id="tray"></div></div></div>' +
      '<div class="charge-bottom" id="cbot"></div>' +
      '<div class="register-drawer"><div class="rd-slots"><span></span><span></span><span></span><span></span></div></div></div>');
    var foot = h('<div class="charge-foot"><button class="btn" data-back>' + icon("back") + 'Volver a la venta</button><span class="flex"></span><button class="btn main lg" data-pay-now><span class="busy-nut"></span>' + icon("check") + '<span id="pay-label">Cobrar</span></button></div>');
    var s = V3.sheet({ title: "Cobrar", width: 1000, cls: "charge-sheet", body: body, foot: foot });
    s.el.addEventListener("click", function (e) {
      var ob = e.target.closest("[data-pay]");
      if (ob) { if (ob.classList.contains("is-off")) { V3.note($(".why", ob).textContent + "."); return; } pick(ob.getAttribute("data-pay")); ob.classList.remove("anim-pop"); void ob.offsetWidth; ob.classList.add("anim-pop"); }
    });
    $("[data-back]", s.el).onclick = function () { s.close("back"); };
    $("[data-pay-now]", s.el).onclick = pay;
    s.el.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.target.matches("textarea")) { e.preventDefault(); pay(); } });

    function pick(id) {
      var ex = st.means.filter(function (m) { return m.id === id; })[0];
      if (ex) { var inp = $('[data-amt="' + id + '"]', s.el); if (inp) inp.focus(); return; }
      var only = st.means.length === 1 && st.means[0].id === "cash" && !st.means[0].touched && !st.paysWith;
      var c = calc();
      if (only) st.means = [{ id: id, amount: base, plan: id === "credit" ? 1 : 1, touched: true }];
      else st.means.push({ id: id, amount: Math.max(0, c.missing), plan: 1, touched: true });
      draw(id);
    }
    function draw(fresh) {
      var c = calc();
      $("#vfd-total", s.el).textContent = money(c.due);
      $("#vfd-calc", s.el).textContent = c.extra ? "Venta " + money(base) + (c.extra > 0 ? " + recargo " : " − descuento ") + money(Math.abs(c.extra)).replace("$ ", "$ ") : "";
      $("#vfd-r", s.el).innerHTML = c.missing > 0 ? '<span class="red">FALTAN</span><b class="num red">' + money(c.missing) + "</b>" : c.missing < 0 ? '<span class="red">SOBRAN</span><b class="num red">' + money(-c.missing) + "</b>" :
        c.change != null ? "<span>VUELTO</span><b class=\"num\">" + money(Math.max(0, c.change)) + "</b>" : '<span>LISTO</span><b class="num">✓</b>';
      $$(".pay-obj", s.el).forEach(function (b) { b.classList.toggle("in-tray", st.means.some(function (m) { return m.id === b.getAttribute("data-pay"); })); });
      var tray = $("#tray", s.el);
      tray.innerHTML = st.means.map(function (m) {
        var P = PAY[m.id], a = adj(m);
        var extra = "";
        if (m.id === "credit") extra = '<div class="dial-row"><span class="muted small">Cuotas</span>' + P.plans.map(function (pl) { return '<button class="dial-stop' + (pl[0] === m.plan ? " is-on" : "") + '" data-plan="' + pl[0] + '"><b>' + pl[0] + "</b><small>" + (pl[1] ? "+" + pl[1] + " %" : "sin recargo") + "</small></button>"; }).join("") + "</div>";
        if (m.id === "cash") extra = '<div class="payswith"><span class="muted small">Paga con</span><div class="bills">' + [1000, 2000, 10000, 20000].map(function (b) { return '<button class="bill" data-bill="' + b + '">' + money(b) + "</button>"; }).join("") + '</div><label class="field sm" data-key="P"><span class="muted">$</span><input inputmode="numeric" data-payswith placeholder="con cuánto paga" value="' + (st.paysWith ? V3.num(st.paysWith) : "") + '"></label></div>';
        if (m.id === "account" && client) extra = '<div class="acc-info"><span>Debe ' + money(client.debt) + (client.limit != null ? " · límite " + money(client.limit) : "") + "</span>" + (client.late ? '<span class="mark">Atrasado ' + client.late + " días</span>" : "") +
          (c.over ? '<div class="alert red">' + icon("warning") + "<span>Se pasa del límite. Así se pueden cobrar hasta " + money(Math.max(0, client.limit - client.debt)) + ".</span></div>" : "") + "</div>";
        return '<div class="tray-item' + (m.id === fresh ? " anim-drop" : "") + '" style="--pc:var(--pay-' + m.id.replace("_", "-") + ')"><div class="ti-h"><span class="ti-dot"></span><b>' + P.name + '</b><label class="field sm amt"><span class="muted">$</span><input inputmode="numeric" data-amt="' + m.id + '" value="' + V3.num(m.amount) + '"></label>' +
          (st.means.length > 1 || m.id !== "cash" ? '<button class="btn icon sm round" data-rm="' + m.id + '" title="Quitar">' + icon("x") + "</button>" : "") + "</div>" +
          (a ? '<div class="ti-adj">' + (a > 0 ? "Recargo " + pctOf(m) + " %: + " : "Descuento " + Math.abs(pctOf(m)) + " %: − ") + money(Math.abs(a)) + " · paga " + money(m.amount + a) + "</div>" : "") + extra + "</div>";
      }).join("");
      $$("[data-amt]", tray).forEach(function (i) { i.addEventListener("change", function () { var m = st.means.filter(function (x) { return x.id === i.getAttribute("data-amt"); })[0]; m.amount = parseInt(i.value.replace(/\D/g, ""), 10) || 0; m.touched = true; draw(); }); });
      $$("[data-rm]", tray).forEach(function (b) { b.onclick = function () { st.means = st.means.filter(function (x) { return x.id !== b.getAttribute("data-rm"); }); if (!st.means.length) st.means = [{ id: "cash", amount: base, plan: 1, touched: false }]; draw(); }; });
      $$("[data-plan]", tray).forEach(function (b) { b.onclick = function () { st.means.filter(function (x) { return x.id === "credit"; })[0].plan = +b.getAttribute("data-plan"); draw(); }; });
      $$("[data-bill]", tray).forEach(function (b) { b.onclick = function () { st.paysWith = (st.paysWith || 0) + (+b.getAttribute("data-bill")); b.classList.add("anim-pop"); draw(); }; });
      var pw = $("[data-payswith]", tray); if (pw) pw.addEventListener("change", function () { st.paysWith = parseInt(pw.value.replace(/\D/g, ""), 10) || null; draw(); });
      /* Factura A y el DNI (10 · R10.3, R10.4) */
      var cb = $("#cbot", s.el);
      cb.innerHTML = '<button class="stamp fac-a' + (st.facA ? " is-on" : "") + '" data-key="A" data-faca><span class="big-a">A</span>Factura A</button>' +
        (st.facA ? '<label class="field sm cuit"><span class="muted">CUIT</span><input inputmode="numeric" data-cuit value="' + esc(st.cuit) + '" placeholder="30-12345678-9"></label>' + (st.cuit.length >= 11 ? (V3.online() ? '<span class="padron">' + icon("check") + " Obras del Oeste SRL · Responsable inscripto · Av. 44 N.º 1550</span>" : '<span class="padron off">Sin conexión: tipeá la razón social y la dirección</span>') : "") :
          needDni ? '<label class="field sm cuit"><span class="muted">DNI</span><input inputmode="numeric" data-dni value="' + esc(st.dni) + '" placeholder="Hace falta: venta de más de ' + money(D.BUSINESS.dniFrom) + '"></label>' : '<span class="muted small">Sale factura B a consumidor final' + (client ? " · " + esc(client.name) : "") + "</span>");
      $("[data-faca]", cb).onclick = function () { st.facA = !st.facA; draw(); var ci = $("[data-cuit]", s.el); if (ci) ci.focus(); };
      var ci = $("[data-cuit]", cb); if (ci) ci.addEventListener("change", function () { st.cuit = ci.value; draw(); });
      var di = $("[data-dni]", cb); if (di) di.addEventListener("change", function () { st.dni = di.value; draw(); });
      var btn = $("[data-pay-now]", s.el);
      btn.classList.toggle("is-off", !c.ok);
      $("#pay-label", s.el).textContent = "Cobrar " + money(c.due);
      V3.addChips && document.body.classList.contains("alt-on") && V3.addChips();
    }
    function pay() {
      var c = calc(); if (!c.ok) { V3.note(c.missing > 0 ? "Faltan " + money(c.missing) + ": cargalo en otro medio." : c.change != null && c.change < 0 ? "Con eso no alcanza para el efectivo." : c.over ? "Se pasa del límite de la cuenta." : st.facA ? "Falta el CUIT." : "Falta el DNI."); return; }
      if (o.preset === "already") { s.close(); var x = V3.sheet({ title: "Ya estaba cobrada", width: 440, body: "<p>Esta venta la cobró <b>Ana Núñez</b> desde el celular, hoy a las 11:57. No se cobró dos veces.</p>", foot: '<button class="btn main" data-ok>Entendido</button>' }); $("[data-ok]", x.el).onclick = function () { x.close(); }; return; }
      var b = $("[data-pay-now]", s.el);
      s.el.classList.add("paying");
      $$(".tray-item", s.el).forEach(function (t, i) { t.style.animation = "into-drawer .45s " + (i * 80) + "ms ease-in forwards"; });
      setTimeout(function () { s.el.classList.add("paid"); }, 520);
      setTimeout(function () { s.close("paid"); var cash = st.means.filter(function (m) { return m.id === "cash"; })[0]; if (o.onPaid) o.onPaid({ total: c.due, paid: cash ? st.paysWith : null, change: c.change, facA: st.facA }); V3.done("¡Cobrada! " + (c.change ? "Vuelto " + money(c.change) + "." : "")); }, 1250);
    }
    draw();
    if (!PH) setTimeout(function () { $("[data-pay-now]", s.el).focus(); }, 80);
    return s;
  };
})();
