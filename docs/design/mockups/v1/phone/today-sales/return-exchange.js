/* Cambiar o devolver en el celular (10 · pantalla 5, R15 y R16): una hoja entera encima de la venta.
   RETURNS.open({sale, onDone}) desde una venta, o RETURNS.open({noSale: true, onDone}) para «Cambio sin la venta».
   Los tres pasos uno debajo del otro: qué vuelve, qué se lleva y la diferencia, con cómo se arregla; el botón
   de abajo dice lo que va a pasar. Las mismas cuentas que desktop/today-sales/return-exchange.js. */
(function () {
  "use strict";
  var CATALOG = [
    { id: "hammer", desc: "Martillo carpintero 27 mm mango de fibra", brand: "Bahco · BAH-428", price: 24000, photo: "hammer" },
    { id: "pliers", desc: "Pinza universal 8\"", brand: "Bahco · BAH-2678", price: 19000, photo: "pliers" },
    { id: "tape", desc: "Cinta métrica 5 m", brand: "Stanley · ST-5M", price: 11000, photo: "measuring-tape" },
    { id: "screws", desc: "Tornillos autoperforantes 8 × 1\" × 100", brand: "Fixser · FX-AP81", price: 8000, photo: "screws" },
    { id: "wrench", desc: "Llave combinada 13 mm", brand: "Bremen · BR-LC13", price: 7000, photo: "combination-wrench" },
    { id: "wrench17", desc: "Llave combinada 17 mm", brand: "Bremen · BR-LC17", price: 9000, photo: "combination-wrench" },
    { id: "bit8", desc: "Mecha acero rápido HSS 8 mm", brand: "Ezeta · EZ-HSS8", price: 6000, photo: "drill-bit" },
    { id: "bit10", desc: "Mecha acero rápido HSS 10 mm", brand: "Ezeta · EZ-HSS10", price: 8000, photo: "drill-bit" },
    { id: "plugs", desc: "Tarugos nylon S8 con tope × 100", brand: "Fischer · FI-S8T", price: 6000, photo: "wall-plugs" },
    { id: "bits", desc: "Puntas Phillips PH2 × 10", brand: "Tramontina · TR-PH2", price: 5000, photo: "screwdriver-bits" },
    { id: "lamp", desc: "Lámpara LED 12 W luz fría", brand: "Macroled · ML-12F", price: 3000, photo: "lamp" },
    { id: "paint", desc: "Látex interior blanco mate 4 L", brand: "Alba · AL-LI4", price: 38000, photo: "paint" }
  ];
  var PLAZO = 15, GARANTIA = 180;

  function open(o) {
    var FB = window.FB, $ = FB.$, $$ = FB.$$, TS = window.TODAY_SALES, METHOD = TS.METHOD, N = window.CUSTOMERS.norm;
    var sale = o.sale || null, noSale = !!o.noSale;
    if (noSale && FB.offline()) { FB.toast("El cambio sin la venta necesita conexión", { icon: "wifi-off" }); return; }
    var canExchange = noSale ? FB.can("exchangeNoSale") : (sale.day === "today" ? FB.can("voidToday") : FB.can("voidAny"));
    var canReturn = noSale ? FB.can("exchangeNoSale") : FB.can("returns");
    var late = sale && sale.daysAgo > PLAZO, expired = sale && sale.daysAgo > GARANTIA;
    var factor = sale ? sale.total / TS.sumLines(sale) : 1;
    var back = sale ? sale.lines.map(function (l, i) { return { desc: l.desc, brand: l.brand, unit: l.unit, max: l.qty - sale.returned[i], qty: 0, faulty: false, unitValue: TS.lineNet(l) / l.qty * factor, service: l.service }; }) : [];
    var take = [];
    var st = { how: "refund", pays: null, client: sale && sale.client ? sale.client : null, newName: "", newPhone: "" };

    var body = FB.h('<div class="rx">' +
      (noSale ? '<div class="notice urgent">' + FB.icon("shield-alert", "icon") + '<span class="grow"><b>Sin la venta</b>: vale el precio de hoy y nunca se devuelve dinero. Queda en las anomalías con tu nombre.</span></div>' : "") +
      (late && !expired ? '<div class="notice urgent">' + FB.icon("clock", "icon") + '<span class="grow">Pasaron ' + sale.daysAgo + " días (el plazo es " + PLAZO + "): solo lo fallado, dentro de la garantía.</span></div>" : "") +
      '<section><div class="step-title"><b>1</b>Qué vuelve</div>' +
      (noSale ? '<label class="search" for="rx-back-q"><i class="icon" data-icon="search"></i><input id="rx-back-q" placeholder="Buscá lo que trae" autocomplete="off"></label><div class="list sc-results" data-res="back"></div>' : "") +
      '<div class="list" data-back style="margin-top:8px"></div></section>' +
      '<section><div class="step-title"><b>2</b>Qué se lleva<span class="t-detail">si es un cambio</span></div>' +
      (canExchange ? '<label class="search" for="rx-take-q"><i class="icon" data-icon="search"></i><input id="rx-take-q" placeholder="Buscá lo que se lleva" autocomplete="off"></label><div class="list sc-results" data-res="take"></div><div data-take style="margin-top:8px"></div>'
        : '<div class="notice">' + FB.icon("lock", "icon") + '<span class="grow">Cambiar pide «Anular ventas del día». Podés registrar la devolución.</span></div>') + "</section>" +
      '<section><div class="step-title"><b>3</b>La diferencia</div><div class="card sc-box" data-sum></div></section></div>');
    var d = FB.sheet({ icon: "arrow-up-down", title: noSale ? "Cambio sin la venta" : "Cambiar o devolver", size: "full",
      subtitle: noSale ? "Con «Aceptar cambios sin la venta»" : "Venta " + (sale.day === "today" ? "de las " + sale.time : "del " + sale.date) + " · " + FB.money(sale.total),
      body: body, footClass: "stack-foot", foot: '<div class="foot-why" data-why></div><button class="btn btn-primary lg wrap" data-a="ok">Confirmar</button><button class="btn btn-plain" data-close>Cancelar</button>' });

    function locked(b) { return expired || (late && !b.faulty); }
    function drawBack() {
      var box = $("[data-back]", d.el);
      if (!back.length) { box.innerHTML = '<div class="item"><span class="t-detail">' + (noSale ? "Buscá cada cosa que trae y elegí cuántas." : "Nada para devolver.") + "</span></div>"; return; }
      box.innerHTML = back.map(function (b, i) {
        var full = b.max <= 0, val = Math.round(b.unitValue * b.qty);
        return '<div class="rx-item' + (b.qty ? " is-on" : "") + (full ? " is-locked" : "") + '"><div class="top"><div class="grow"><div class="t-row">' + FB.esc(b.desc) + '</div><div class="t-detail">' + (noSale ? "hoy " + FB.money(b.unitValue) : full ? "ya volvió todo" : "se pueden devolver " + FB.qty(b.max, b.unit)) + "</div></div>" +
          (noSale ? '<button class="btn btn-plain btn-icon sm" data-rmb="' + i + '" aria-label="Quitar">' + FB.icon("x", "icon-s") + "</button>" : "") + "</div>" +
          (full ? "" : '<div class="bottom"><div class="qty' + (locked(b) ? " is-disabled" : "") + '"><button data-bq="-" data-i="' + i + '" aria-label="Uno menos">' + FB.icon("minus", "icon-s") + '</button><input class="num" value="' + String(b.qty).replace(".", ",") + '" readonly aria-label="Cuántas vuelven"><button data-bq="+" data-i="' + i + '" aria-label="Uno más">' + FB.icon("plus", "icon-s") + "</button></div>" +
            '<label class="check"><input type="checkbox" data-bf="' + i + '"' + (b.faulty ? " checked" : "") + (b.service ? " disabled" : "") + "> Fallado</label>" + '<span class="val num">' + (b.qty ? FB.money(val) : "") + "</span></div>") +
          (b.faulty && b.qty ? '<div class="t-detail" style="color:var(--urgent-text)">No vuelve al stock: va a «Fallados», con su proveedor.</div>' : "") + "</div>";
      }).join("");
      $$("[data-bq]", box).forEach(function (btn) { btn.addEventListener("click", function () { bump(+btn.dataset.i, btn.dataset.bq === "+" ? 1 : -1); }); });
      $$("[data-bf]", box).forEach(function (c) { c.addEventListener("change", function () { var b = back[+c.dataset.bf]; b.faulty = c.checked; if (late && !b.faulty) b.qty = 0; draw(); }); });
      $$("[data-rmb]", box).forEach(function (btn) { btn.addEventListener("click", function () { back.splice(+btn.dataset.rmb, 1); draw(); }); });
    }
    function bump(i, dir) {
      var b = back[i]; if (!b || b.max <= 0) return;
      if (locked(b)) { FB.toast(expired ? "Pasó la garantía: no se acepta" : "Fuera de plazo: tildá «Fallado» si lo está", { icon: "info" }); return; }
      var was = b.qty; b.qty = Math.max(0, Math.min(b.max, b.qty + dir)); FB.vibrate(8); draw();
      if (dir > 0 && was === b.max) FB.toast("No quedan más para devolver: se vendieron " + FB.qty(b.max, b.unit), { icon: "info", ms: 2200 });
    }
    function drawTake() {
      var box = $("[data-take]", d.el); if (!box) return;
      box.innerHTML = take.length ? '<div class="list">' + take.map(function (t, i) {
        return '<div class="rx-item is-on"><div class="top"><span class="thumb sm"><img src="../../common/photos/' + t.photo + '.webp" alt=""></span><div class="grow"><div class="t-row">' + FB.esc(t.desc) + '</div><div class="t-detail">hoy ' + FB.money(t.price) + '</div></div><button class="btn btn-plain btn-icon sm" data-rmt="' + i + '" aria-label="Quitar">' + FB.icon("x", "icon-s") + "</button></div>" +
          '<div class="bottom"><div class="qty"><button data-tq="-" data-i="' + i + '" aria-label="Uno menos">' + FB.icon("minus", "icon-s") + '</button><input class="num" value="' + t.qty + '" readonly aria-label="Cantidad"><button data-tq="+" data-i="' + i + '" aria-label="Uno más">' + FB.icon("plus", "icon-s") + '</button></div><span class="val num">' + FB.money(t.price * t.qty) + "</span></div></div>";
      }).join("") + "</div>" : '<p class="t-detail" style="margin:0 4px">Si se lleva otra cosa, buscala. Si no, es una devolución.</p>';
      $$("[data-tq]", box).forEach(function (b) { b.addEventListener("click", function () { var t = take[+b.dataset.i]; t.qty = Math.max(1, t.qty + (b.dataset.tq === "+" ? 1 : -1)); draw(); }); });
      $$("[data-rmt]", box).forEach(function (b) { b.addEventListener("click", function () { take.splice(+b.dataset.rmt, 1); draw(); }); });
    }
    function totals() {
      var vb = back.reduce(function (a, b) { return a + Math.round(b.unitValue * b.qty); }, 0), vt = take.reduce(function (a, t) { return a + t.price * t.qty; }, 0);
      return { back: vb, take: vt, diff: vt - vb };
    }
    function refundable() {
      return sale.methods.filter(function (m) { return m.m !== "account" && m.m !== "balance"; }).map(function (m) {
        var done = sale.refunds.filter(function (r) { return r.m === m.m; }).reduce(function (a, r) { return a + r.amount; }, 0);
        return { m: m.m, max: m.amount - done, amount: 0 };
      });
    }
    function propose(R) { var p = refundable(), left = R; p.sort(function (a, b) { return (a.m === "cash" ? 0 : 1) - (b.m === "cash" ? 0 : 1); }); p.forEach(function (x) { x.amount = Math.min(x.max, left); left -= x.amount; }); return p; }
    function canRefund() { return FB.can("returns") || take.length; }
    function drawSum() {
      var t = totals(), box = $("[data-sum]", d.el), R = -t.diff;
      var html = window.SC.kv([["Vale lo que vuelve", '<span class="explain" data-a="explain">' + FB.money(t.back) + "</span>"], ["Vale lo que se lleva", FB.money(t.take)]]) +
        '<div><div class="t-label">' + (t.diff > 0 ? "Hay que cobrar" : t.diff < 0 ? "Hay que devolver" : "Diferencia") + '</div><div class="result num ' + (t.diff > 0 ? "in" : t.diff < 0 ? "out" : "") + '">' + FB.money(Math.abs(t.diff)) + "</div></div>";
      if (t.diff > 0) html += '<p class="t-detail" style="margin:0">Se cobra con cualquier medio, al confirmar.</p>';
      if (t.diff < 0) {
        var refundOk = !noSale && canRefund();
        if (!refundOk && st.how === "refund") st.how = "credit";
        html += '<div class="sc-stack" style="gap:8px"><label class="choice' + (st.how === "refund" ? " is-on" : "") + '"' + (refundOk ? "" : ' aria-disabled="true"') + '><input type="radio" name="rx-how" value="refund"' + (st.how === "refund" ? " checked" : "") + (refundOk ? "" : " disabled") + '><span class="grow"><b>Reintegro</b><span class="t-detail" style="display:block">' + (noSale ? "Sin la venta no se devuelve dinero" : !canRefund() ? "Pide «Registrar devoluciones»" : "Por el medio con que pagó") + "</span></span></label>" +
          '<label class="choice' + (st.how === "credit" ? " is-on" : "") + '"><input type="radio" name="rx-how" value="credit"' + (st.how === "credit" ? " checked" : "") + '><span class="grow"><b>Saldo a favor</b><span class="t-detail" style="display:block">' + (st.client ? "En la ficha de " + FB.esc(st.client.name) : "Hay que dar de alta al cliente") + "</span></span></label></div>";
        if (st.how === "refund" && refundOk) {
          if (!st.pays || st.paysFor !== R) { st.pays = propose(R); st.paysFor = R; }
          html += '<div class="rx-pay">' + st.pays.map(function (p, i) { return '<div class="row"><span class="grow">' + window.CUSTOMERS.mp(p.m, METHOD[p.m]) + '<span class="t-detail">hasta ' + FB.money(p.max) + '</span></span><div class="input-group"><span class="affix">$</span><input class="input num" data-pay="' + i + '" inputmode="numeric" value="' + FB.thousands(p.amount) + '" aria-label="Reintegro en ' + METHOD[p.m] + '"></div></div>'; }).join("") + "</div>";
        }
        if (st.how === "credit") {
          if (st.client) html += st.client.debt ? '<p class="t-detail" style="margin:0">' + FB.esc(st.client.name) + " debe " + FB.money(st.client.debt) + ": primero le baja la deuda.</p>" : "";
          else html += '<div class="field"><label for="rx-name">Nombre del cliente</label><input id="rx-name" class="input" value="' + FB.esc(st.newName) + '" placeholder="Nombre y apellido"></div><div class="field"><label for="rx-phone">Teléfono <span class="optional">opcional</span></label><input id="rx-phone" class="input" inputmode="tel" value="' + FB.esc(st.newPhone) + '" placeholder="11 5555-0000"></div><div data-dup></div>';
        }
      }
      if (t.diff === 0 && t.take) html += '<p class="t-detail" style="margin:0">Vale lo mismo: no se mueve dinero.</p>';
      box.innerHTML = html; FB.decorate(box);
      $$('[name="rx-how"]', box).forEach(function (r) { r.addEventListener("change", function () { st.how = r.value; draw(); }); });
      $$("[data-pay]", box).forEach(function (inp) { inp.addEventListener("input", function () { st.pays[+inp.dataset.pay].amount = parseInt(inp.value.replace(/\D/g, ""), 10) || 0; drawFoot(); }); inp.addEventListener("blur", function () { inp.value = FB.thousands(st.pays[+inp.dataset.pay].amount); }); });
      var nm = $("#rx-name", box), ph = $("#rx-phone", box);
      if (nm) nm.addEventListener("input", function () { st.newName = nm.value; dup(); drawFoot(); });
      if (ph) ph.addEventListener("input", function () { st.newPhone = ph.value; dup(); });
      var ex = $('[data-a="explain"]', box);
      if (ex) ex.addEventListener("click", function () {
        var lines = back.filter(function (b) { return b.qty; }).map(function (b) { return [FB.qty(b.qty, b.unit) + " " + b.desc.split(" ").slice(0, 3).join(" "), FB.money(Math.round(b.unitValue * b.qty))]; });
        FB.explain(ex, { title: "Vale lo que vuelve", lines: lines.length ? lines : [["Nada todavía", "$ 0"]], total: ["Total", FB.money(t.back)], note: noSale ? "Precio de hoy." : "Lo que se pagó de verdad: con su parte de los descuentos, recargos y redondeo." });
      });
    }
    function dup() {
      var box = $("[data-dup]", d.el); if (!box) return;
      var hit = window.CUSTOMERS.all.filter(function (c) { return (st.newName.trim().length > 3 && N(c.name) === N(st.newName.trim())) || (st.newPhone.replace(/\D/g, "").length >= 8 && c.phone.replace(/\D/g, "") === st.newPhone.replace(/\D/g, "")); })[0];
      box.innerHTML = hit ? '<div class="notice urgent inline">' + FB.icon("user-check", "icon") + '<span class="grow">Ya está ' + FB.esc(hit.name) + " · " + hit.phone + '</span><button class="btn sm" data-use>Usar este</button></div>' : "";
      FB.decorate(box);
      var u = $("[data-use]", box); if (u) u.addEventListener("click", function () { st.client = hit; draw(); });
    }
    function reason() {
      var t = totals();
      if (expired) return "Pasó la garantía de 6 meses: no se acepta nada";
      if (!t.back) return "Elegí qué vuelve";
      if (!take.length && !canReturn) return "Devolver sin llevarse nada pide «Registrar devoluciones»";
      if (!take.length && FB.offline()) return "Devolver sin llevarse nada necesita conexión";
      if (t.diff < 0 && st.how === "refund" && st.pays) {
        var sum = st.pays.reduce(function (a, p) { return a + p.amount; }, 0), over = st.pays.filter(function (p) { return p.amount > p.max; })[0];
        if (over) return "Por " + METHOD[over.m] + " se pagaron " + FB.money(over.max) + ": no se devuelve más";
        if (sum !== -t.diff) return "Lo repartido suma " + FB.money(sum) + ": tiene que dar " + FB.money(-t.diff);
      }
      if (t.diff < 0 && st.how === "credit" && !st.client && !st.newName.trim()) return "Falta el nombre para dejarle el saldo";
      return "";
    }
    function label() {
      var t = totals(), R = -t.diff;
      if (t.diff > 0) return (take.length ? "Cambiar y cobrar " : "Cobrar ") + FB.money(t.diff);
      if (t.diff === 0) return take.length ? "Cambiar sin mover dinero" : "Confirmar";
      if (st.how === "refund" && st.pays) return (take.length ? "Cambiar y devolver " : "Devolver ") + st.pays.filter(function (p) { return p.amount; }).map(function (p) { return FB.money(p.amount) + (p.m === "cash" ? " en efectivo" : " por " + (p.m === "transfer" ? "transferencia" : METHOD[p.m])); }).join(" y ");
      return (take.length ? "Cambiar y dejar " : "Dejar ") + FB.money(R) + " a favor";
    }
    function drawFoot() { var r = reason(), b = $('[data-a="ok"]', d.el); $("[data-why]", d.el).textContent = r; $("[data-why]", d.el).hidden = !r; b.disabled = !!r; b.textContent = r ? "Confirmar" : label(); }
    function draw() { drawBack(); drawTake(); drawSum(); drawFoot(); FB.decorate(d.el); }

    function wireSearch(which) {
      var inp = $("#rx-" + which + "-q", d.el), res = $('[data-res="' + which + '"]', d.el); if (!inp) return;
      function paint() {
        var q = N(inp.value.trim()), found = q ? CATALOG.filter(function (p) { var hay = N(p.desc + " " + p.brand); return q.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; }); }).slice(0, 4) : [];
        res.innerHTML = found.map(function (p, i) { return '<button class="item has-thumb" data-p="' + i + '"><span class="thumb sm"><img src="../../common/photos/' + p.photo + '.webp" alt=""></span><div class="main"><div class="t-row" style="font-size:15px">' + FB.esc(p.desc) + '</div><div class="t-detail">' + p.brand + '</div></div><div class="end"><b class="num">' + FB.money(p.price) + "</b></div></button>"; }).join("");
        $$("[data-p]", res).forEach(function (b) { b.addEventListener("click", function () { add(found[+b.dataset.p]); }); });
      }
      function add(p) {
        if (which === "take") { var ex = take.filter(function (t) { return t.id === p.id; })[0]; if (ex) ex.qty++; else take.push(Object.assign({ qty: 1 }, p)); }
        else back.push({ desc: p.desc, brand: p.brand, unit: "un.", max: 99, qty: 1, faulty: false, unitValue: p.price });
        inp.value = ""; inp.blur(); paint(); draw(); FB.vibrate(8);
      }
      inp.addEventListener("input", paint);
    }
    wireSearch("back"); wireSearch("take");

    $('[data-a="ok"]', d.el).addEventListener("click", function () {
      if (reason()) return;
      var t = totals(), btn = this, text = label();
      function finish() {
        if (sale) {
          back.forEach(function (b, i) { sale.returned[i] += b.qty; });
          if (take.length) sale.exchanged = true;
          if (t.diff < 0 && st.how === "refund") st.pays.forEach(function (p) { if (p.amount && p.m !== "cash") sale.refunds.push({ m: p.m, amount: p.amount, done: false }); });
          sale.events.push({ icon: take.length ? "arrow-up-down" : "undo-2", text: "<b>" + (take.length ? "Cambio" : "Devolución") + "</b>: " + text + ".", who: FB.person().name, when: "Hoy 12:48" });
        }
        if (o.onDone) o.onDone();
        var nonCash = t.diff < 0 && st.how === "refund" && st.pays.some(function (p) { return p.amount && p.m !== "cash"; });
        FB.toast(nonCash ? "Listo. Falta el reintegro afuera: quedó para marcar «hecho»" : "Listo: " + text.charAt(0).toLowerCase() + text.slice(1), { ok: true, ms: 4500 });
      }
      if (t.diff > 0) { d.close("ok"); setTimeout(function () { FB.openCharge({ mode: "sale", total: t.diff, client: st.client, totals: { roundable: t.diff, fixed: 0, sum: t.diff, td: 0, rounding: 0, count: take.length }, onCharged: finish }); }, 260); return; }
      FB.busy(btn, 700, null, function () { d.close("ok"); finish(); });
    });
    draw();
    return d;
  }
  window.RETURNS = { open: open };
})();
