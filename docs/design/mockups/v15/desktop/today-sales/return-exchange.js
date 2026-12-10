/* Cambiar o devolver (10 · pantalla 5, R15 y R16), encima de «Ventas del día»:
   RETURNS.open({sale, onDone}) desde una venta, o RETURNS.open({noSale: true, onDone}) para «Cambio sin la venta».
   Tres columnas en un solo paso: qué vuelve, qué se lleva y la diferencia con cómo se arregla. */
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
    var FB = window.FB, $ = FB.$, $$ = FB.$$, TS = window.TODAY_SALES, METHOD = TS.METHOD;
    var sale = o.sale || null, noSale = !!o.noSale;
    var canExchange = noSale ? FB.can("acceptNoSale") : (sale.day === "today" ? FB.can("voidToday") : FB.can("voidAnyDay"));
    var canReturn = noSale ? FB.can("acceptNoSale") : FB.can("registerReturns");
    var late = sale && sale.daysAgo > PLAZO, expired = sale && sale.daysAgo > GARANTIA;
    var factor = sale ? sale.total / TS.sumLines(sale) : 1;
    var back = sale ? sale.lines.map(function (l, i) { var max = l.qty - sale.returned[i]; return { desc: l.desc, brand: l.brand, unit: l.unit, max: max, qty: 0, faulty: false, unitValue: TS.lineNet(l) / l.qty * factor, service: l.service }; }) : [];
    var take = [];
    var st = { how: "refund", pays: null, client: sale && sale.client ? sale.client : null, newName: "", newPhone: "", cur: 0 };

    var body = FB.h('<div style="display:grid;gap:12px">' +
      (noSale ? '<div class="notice urgent">' + FB.icon("shield-alert", "icon") + '<span class="grow"><b>Cambio sin la venta.</b> Lo que vuelve vale su precio de hoy y nunca se devuelve dinero: solo cambio o saldo a favor. Queda en las anomalías con tu nombre.</span></div>' : "") +
      (late && !expired ? '<div class="notice urgent">' + FB.icon("clock", "icon") + '<span class="grow">Pasaron ' + sale.daysAgo + " días: el plazo es " + PLAZO + ". Solo se acepta lo fallado, dentro de la garantía (6 meses). Tildá «Fallado» en lo que vuelve.</span></div>" : "") +
      '<div class="rx">' +
      '<div class="rx-col"><div class="sec-title"><span class="steps"><span class="st on"><b>1</b>Qué vuelve</span></span><span class="grow"></span><span class="t-detail key-only" style="font-weight:600">↑ ↓ y + −</span></div>' +
      (noSale ? '<div class="rx-search"><label class="search" for="rx-back-q"><i class="icon" data-icon="search"></i><input id="rx-back-q" data-key="V" placeholder="Buscá lo que trae, en el catálogo" autocomplete="off"><span class="hint">Enter</span></label><div class="rx-results" data-res="back"></div></div>' : "") +
      '<div class="rx-list" data-back></div></div>' +
      '<div class="rx-col"><div class="sec-title"><span class="steps"><span class="st"><b>2</b>Qué se lleva</span></span><span class="grow"></span><span class="t-detail" style="font-weight:600">si es un cambio</span></div>' +
      (canExchange ? '<div class="rx-search"><label class="search" for="rx-take-q"><i class="icon" data-icon="search"></i><input id="rx-take-q" data-key="L" placeholder="Buscá lo que se lleva" autocomplete="off"><span class="hint">Enter</span></label><div class="rx-results" data-res="take"></div></div><div class="rx-list" data-take></div>'
        : '<div class="notice">' + FB.icon("lock", "icon") + '<span class="grow">Cambiar pide «Anular ventas del día». Podés registrar la devolución.</span></div>') + "</div>" +
      '<div class="rx-sum" data-sum></div></div></div>');
    var foot = FB.h('<div style="display:contents"><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn sm" data-a="faulty" data-key="F">' + FB.icon("triangle-alert", "icon-s") + 'Fallado</button><span class="spacer"></span><span class="foot-why"></span><button class="btn btn-primary lg" data-a="ok" style="min-width:240px"><span class="grow">Confirmar</span><span class="hint">Enter</span></button></div>');
    var d = FB.dialog({ size: "xl", icon: "arrow-up-down", title: noSale ? "Cambio sin la venta" : "Cambiar o devolver",
      subtitle: noSale ? "Con «Aceptar cambios sin la venta» · necesita conexión" : "Venta " + (sale.day === "today" ? "de las " + sale.time : "del " + sale.date) + " · " + (sale.client ? sale.client.name : "consumidor final") + " · " + FB.money(sale.total),
      body: body, foot: foot, focus: noSale ? "#rx-back-q" : null });
    d.el.style.maxHeight = "740px";

    function locked(b) { return expired || (late && !b.faulty); }
    function drawBack() {
      var box = $("[data-back]", d.el);
      if (!back.length) { box.innerHTML = '<div class="t-detail" style="padding:10px 2px">' + (noSale ? "Buscá cada cosa que trae el cliente y elegí cuántas." : "") + "</div>"; return; }
      box.innerHTML = back.map(function (b, i) {
        var val = Math.round(b.unitValue * b.qty);
        var full = b.max <= 0;
        return '<div class="rx-item' + (b.qty ? " is-on" : "") + (full ? " is-locked" : "") + '" data-ri="' + i + '" data-row>' +
          '<div class="top"><div class="grow"><div class="nm">' + FB.esc(b.desc) + '</div><div class="t-detail">' + b.brand + " · " + (noSale ? "hoy " + FB.money(b.unitValue) : full ? "ya volvió todo" : "se pueden devolver " + FB.qty(b.max, b.unit)) + "</div></div>" +
          (noSale ? '<button class="btn btn-plain btn-icon sm" data-rm-back="' + i + '" aria-label="Quitar">' + FB.icon("x", "icon-s") + "</button>" : "") + "</div>" +
          (full ? "" : '<div class="bottom"><span class="qty' + (late && !b.faulty ? " is-disabled" : "") + '"><button data-bq="-" data-i="' + i + '" aria-label="Menos">' + FB.icon("minus", "icon-s") + '</button><input value="' + String(b.qty).replace(".", ",") + '" data-bi="' + i + '" aria-label="Cuántas vuelven"' + (locked(b) ? " disabled" : "") + '><span class="unit">' + b.unit + '</span><button data-bq="+" data-i="' + i + '" aria-label="Más">' + FB.icon("plus", "icon-s") + "</button></span>" +
            '<label class="check" style="font-size:14px"><input type="checkbox" data-bf="' + i + '"' + (b.faulty ? " checked" : "") + (b.service ? " disabled" : "") + "> Fallado</label>" +
            '<span class="val num">' + (b.qty ? FB.money(val) : "") + "</span></div>") +
          (b.faulty && b.qty ? '<div class="t-detail" style="color:var(--urgent-text)">No vuelve al stock: va a «Fallados», con su proveedor, para reclamarle.</div>' : "") +
          "</div>";
      }).join("");
      $$("[data-bq]", box).forEach(function (btn) { btn.addEventListener("click", function () { bump(+btn.dataset.i, btn.dataset.bq === "+" ? 1 : -1); }); });
      $$("[data-bi]", box).forEach(function (inp) { inp.addEventListener("change", function () { var b = back[+inp.dataset.bi]; b.qty = Math.max(0, Math.min(b.max, Math.round(parseFloat(inp.value.replace(",", ".")) || 0))); st.cur = +inp.dataset.bi; draw(); }); });
      $$("[data-bf]", box).forEach(function (c) { c.addEventListener("change", function () { var b = back[+c.dataset.bf]; b.faulty = c.checked; if (late && !b.faulty) b.qty = 0; st.cur = +c.dataset.bf; draw(); }); });
      $$("[data-rm-back]", box).forEach(function (btn) { btn.addEventListener("click", function () { back.splice(+btn.dataset.rmBack, 1); draw(); }); });
      $$("[data-ri]", box).forEach(function (el) { el.addEventListener("mousedown", function () { st.cur = +el.dataset.ri; }); });
    }
    function bump(i, dir) {
      var b = back[i]; if (!b || b.max <= 0) return;
      if (locked(b)) { FB.toast(expired ? "Pasó la garantía: no se acepta" : "Fuera de plazo: tildá «Fallado» si lo está", { icon: "info" }); return; }
      var was = b.qty;
      b.qty = Math.max(0, Math.min(b.max, b.qty + dir)); st.cur = i; draw();
      if (dir > 0 && was === b.max) FB.toast("No quedan más para devolver: se vendieron " + FB.qty(b.max, b.unit) + (sale && sale.returned[i] ? " más las que ya volvieron" : ""), { icon: "info", ms: 2200 });
    }
    function drawTake() {
      var box = $("[data-take]", d.el); if (!box) return;
      box.innerHTML = take.length ? take.map(function (t, i) {
        return '<div class="rx-item is-on"><div class="top"><span class="thumb sm"><img src="../../common/photos/' + t.photo + '.webp" alt=""></span><div class="grow"><div class="nm">' + FB.esc(t.desc) + '</div><div class="t-detail">' + t.brand + " · hoy " + FB.money(t.price) + '</div></div><button class="btn btn-plain btn-icon sm" data-rm-take="' + i + '" aria-label="Quitar">' + FB.icon("x", "icon-s") + "</button></div>" +
          '<div class="bottom"><span class="qty"><button data-tq="-" data-i="' + i + '" aria-label="Menos">' + FB.icon("minus", "icon-s") + '</button><input value="' + t.qty + '" aria-label="Cantidad" readonly><span class="unit">un.</span><button data-tq="+" data-i="' + i + '" aria-label="Más">' + FB.icon("plus", "icon-s") + '</button></span><span class="val num">' + FB.money(t.price * t.qty) + "</span></div></div>";
      }).join("") : '<div class="t-detail" style="padding:10px 2px">Si se lleva otra cosa, buscala como en Vender. Si no, es una devolución.</div>';
      $$("[data-tq]", box).forEach(function (b) { b.addEventListener("click", function () { var t = take[+b.dataset.i]; t.qty = Math.max(1, t.qty + (b.dataset.tq === "+" ? 1 : -1)); draw(); }); });
      $$("[data-rm-take]", box).forEach(function (b) { b.addEventListener("click", function () { take.splice(+b.dataset.rmTake, 1); draw(); }); });
    }
    function totals() {
      var vb = back.reduce(function (a, b) { return a + Math.round(b.unitValue * b.qty); }, 0);
      var vt = take.reduce(function (a, t) { return a + t.price * t.qty; }, 0);
      return { back: vb, take: vt, diff: vt - vb };
    }
    function refundable() { // lo pagado con cada medio menos lo ya reintegrado (R15.7)
      return sale.methods.filter(function (m) { return m.m !== "account" && m.m !== "balance"; }).map(function (m) {
        var done = sale.refunds.filter(function (r) { return r.m === m.m; }).reduce(function (a, r) { return a + r.amount; }, 0);
        return { m: m.m, max: m.amount - done, amount: 0 };
      });
    }
    function propose(R) { // se propone el efectivo primero
      var p = refundable(), left = R;
      p.sort(function (a, b) { return (a.m === "cash" ? 0 : 1) - (b.m === "cash" ? 0 : 1); });
      p.forEach(function (x) { x.amount = Math.min(x.max, left); left -= x.amount; });
      return p;
    }
    function drawSum() {
      var t = totals(), box = $("[data-sum]", d.el), R = -t.diff;
      var html = '<div class="sec-title" style="margin:0"><span class="steps"><span class="st"><b>3</b>La diferencia</span></span></div>' +
        '<div class="kv"><div class="ln"><span>Vale lo que vuelve</span><span class="v num explain" data-a="explain-back">' + FB.money(t.back) + '</span></div><div class="ln"><span>Vale lo que se lleva</span><span class="v num">' + FB.money(t.take) + "</span></div></div>" +
        '<div><div class="t-label">' + (t.diff > 0 ? "Hay que cobrar" : t.diff < 0 ? "Hay que devolver" : "Diferencia") + '</div><div class="result ' + (t.diff > 0 ? "in" : t.diff < 0 ? "out" : "") + ' num">' + FB.money(Math.abs(t.diff)) + "</div></div>";
      if (t.diff > 0) html += '<div class="t-detail">Se cobra con cualquier medio de pago, al confirmar.</div>';
      if (t.diff < 0) {
        var refundOk = !noSale && canRefund();
        if (!refundOk && st.how === "refund") st.how = "credit";
        html += '<div style="display:grid;gap:8px">' +
          '<label class="choice' + (st.how === "refund" ? " is-on" : "") + '"' + (refundOk ? "" : ' aria-disabled="true"') + '><input type="radio" name="rx-how" value="refund"' + (st.how === "refund" ? " checked" : "") + (refundOk ? "" : " disabled") + '><span class="grow"><b>Reintegro</b><span class="t-detail" style="display:block">' + (noSale ? "Sin la venta nunca se devuelve dinero" : !canRefund() ? "Pide «Registrar devoluciones»" : "Por el medio con que pagó, sin pasarse de lo pagado") + "</span></span></label>" +
          '<label class="choice' + (st.how === "credit" ? " is-on" : "") + '"><input type="radio" name="rx-how" value="credit"' + (st.how === "credit" ? " checked" : "") + '><span class="grow"><b>Saldo a favor</b><span class="t-detail" style="display:block">' + (st.client ? "En la ficha de " + FB.esc(st.client.name) : "Hay que dar de alta al cliente") + "</span></span></label></div>";
        if (st.how === "refund" && refundOk) {
          if (!st.pays || st.paysFor !== R) { st.pays = propose(R); st.paysFor = R; }
          html += '<div class="rx-pay">' + st.pays.map(function (p, i) { return '<div class="row"><span class="mp ' + METHOD[p.m][1] + '">' + METHOD[p.m][0] + '</span><span class="t-detail">hasta ' + FB.money(p.max) + '</span><div class="input-group"><span class="affix">$</span><input class="input num" data-pay="' + i + '" value="' + FB.thousands(p.amount) + '" aria-label="Reintegro en ' + METHOD[p.m][0] + '"></div></div>'; }).join("") + "</div>";
        }
        if (st.how === "credit") {
          if (st.client) html += st.client.debt ? '<div class="t-detail">' + FB.esc(st.client.name) + " debe " + FB.money(st.client.debt) + ": primero le baja la deuda y queda a favor solo lo que sobra.</div>" : "";
          else html += '<div class="field"><label for="rx-name">Nombre del cliente</label><input id="rx-name" class="input" value="' + FB.esc(st.newName) + '" placeholder="Nombre y apellido"></div><div class="field"><label for="rx-phone">Teléfono <span class="optional">(opcional)</span></label><input id="rx-phone" class="input" inputmode="tel" value="' + FB.esc(st.newPhone) + '" placeholder="11 5555-0000"></div><div data-dup></div>';
        }
      }
      if (t.diff === 0 && t.take) html += '<div class="t-detail">Vale lo mismo: no se mueve dinero. El stock y la factura sí.</div>';
      html += '<div class="t-detail" style="margin-top:auto">' + (noSale ? "Al precio de hoy de cada producto." : "Lo que vuelve vale lo que se pagó de verdad: con su parte de los descuentos, recargos y redondeo.") + "</div>";
      box.innerHTML = html;
      $$('[name="rx-how"]', box).forEach(function (r) { r.addEventListener("change", function () { st.how = r.value; draw(); }); });
      $$("[data-pay]", box).forEach(function (inp) {
        inp.addEventListener("input", function () { var p = st.pays[+inp.dataset.pay]; p.amount = parseInt(inp.value.replace(/\D/g, ""), 10) || 0; drawFoot(); });
        inp.addEventListener("blur", function () { inp.value = FB.thousands(st.pays[+inp.dataset.pay].amount); });
      });
      var nm = $("#rx-name", box), ph = $("#rx-phone", box);
      if (nm) nm.addEventListener("input", function () { st.newName = nm.value; dup(); drawFoot(); });
      if (ph) ph.addEventListener("input", function () { st.newPhone = ph.value; dup(); });
      var ex = $('[data-a="explain-back"]', box);
      if (ex) ex.addEventListener("click", function () {
        var lines = back.filter(function (b) { return b.qty; }).map(function (b) { return [FB.qty(b.qty, b.unit) + " " + b.desc.split(" ").slice(0, 3).join(" "), FB.money(Math.round(b.unitValue * b.qty))]; });
        FB.explain(ex, { lines: lines.length ? lines : [["Nada todavía", "$ 0"]], total: ["Vale lo que vuelve", FB.money(t.back)], note: noSale ? "Precio de hoy." : "Cada uno por su importe en la venta × " + (Math.round(factor * 10000) / 10000).toString().replace(".", ",") + " (lo cobrado ÷ la suma de los renglones).", alignRight: true });
      });
    }
    function dup() {
      var box = $("[data-dup]", d.el); if (!box) return;
      var n = window.CUSTOMERS.norm, hit = window.CUSTOMERS.all.filter(function (c) { return (st.newName.trim().length > 3 && n(c.name) === n(st.newName.trim())) || (st.newPhone.replace(/\D/g, "").length >= 8 && c.phone.replace(/\D/g, "") === st.newPhone.replace(/\D/g, "")); })[0];
      box.innerHTML = hit ? '<div class="notice urgent inline" style="display:flex">' + FB.icon("user-check", "icon-s") + '<span class="grow">Ya está ' + FB.esc(hit.name) + " · " + hit.phone + '</span><button class="btn sm" data-use>Usar este</button></div>' : "";
      var u = $("[data-use]", box); if (u) u.addEventListener("click", function () { st.client = hit; draw(); });
    }
    function canRefund() { return FB.can("registerReturns") || take.length; }
    function reason() {
      var t = totals();
      if (expired) return "Pasó la garantía de 6 meses: no se acepta nada";
      if (!t.back && !t.take) return "Elegí qué vuelve";
      if (!t.back) return "Elegí qué vuelve: sin eso es una venta";
      if (!take.length && !canReturn) return "Devolver sin llevarse nada pide «Registrar devoluciones»";
      if (!take.length && FB.offline()) return "Devolver sin llevarse nada necesita conexión";
      if (t.diff < 0 && st.how === "refund" && st.pays) {
        var sum = st.pays.reduce(function (a, p) { return a + p.amount; }, 0);
        var over = st.pays.filter(function (p) { return p.amount > p.max; })[0];
        if (over) return "Por " + METHOD[over.m][0] + " se pagaron " + FB.money(over.max) + ": no se devuelve más";
        if (sum !== -t.diff) return "Lo repartido suma " + FB.money(sum) + ": tiene que dar " + FB.money(-t.diff);
      }
      if (t.diff < 0 && st.how === "credit" && !st.client && !st.newName.trim()) return "Falta el nombre del cliente para dejarle el saldo";
      return "";
    }
    function label() {
      var t = totals(), R = -t.diff;
      if (t.diff > 0) return (t.back && take.length ? "Cambiar y cobrar " : "Cobrar ") + FB.money(t.diff);
      if (t.diff === 0) return take.length ? "Cambiar sin mover dinero" : "Confirmar";
      if (st.how === "refund" && st.pays) { var used = st.pays.filter(function (p) { return p.amount; }); return (take.length ? "Cambiar y devolver " : "Devolver ") + used.map(function (p) { return FB.money(p.amount) + (p.m === "cash" ? " en efectivo" : " por " + (p.m === "transfer" ? "transferencia" : METHOD[p.m][0])); }).join(" y "); }
      return (take.length ? "Cambiar y dejar " : "Dejar ") + FB.money(R) + " a favor" + (st.client ? " de " + st.client.name.split(" ")[0] : st.newName.trim() ? " de " + st.newName.trim().split(" ")[0] : "");
    }
    function drawFoot() {
      var r = reason(), b = $('[data-a="ok"]', d.el);
      $(".foot-why", d.el).textContent = r;
      b.classList.toggle("is-disabled", !!r); $(".grow", b).textContent = r ? "Confirmar" : label();
      var f = $('[data-a="faulty"]', d.el); f.hidden = !back.length;
    }
    function draw() { drawBack(); drawTake(); drawSum(); drawFoot(); markCur(); }
    function markCur() { var el = $('[data-ri="' + st.cur + '"]', d.el); if (el && !document.body.classList.contains("mouse-mode")) FB.mark(el, backList); }
    var backList = FB.list($("[data-back]", d.el), { rows: "[data-ri]", onEnter: function (el) { bump(+el.dataset.ri, 1); } });

    /* La búsqueda de productos (qué se lleva y, sin la venta, qué vuelve) */
    function wireSearch(which) {
      var inp = $("#rx-" + which + "-q", d.el), res = $('[data-res="' + which + '"]', d.el); if (!inp) return;
      var found = [], k = 0;
      function paint() {
        var q = window.CUSTOMERS.norm(inp.value.trim());
        found = q ? CATALOG.filter(function (p) { var hay = window.CUSTOMERS.norm(p.desc + " " + p.brand); return q.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; }); }).slice(0, 5) : [];
        k = 0;
        res.classList.toggle("is-open", !!found.length);
        res.innerHTML = found.map(function (p, i) { return '<button data-p="' + i + '"' + (i === k ? ' class="is-marked"' : "") + '><span class="thumb sm"><img src="../../common/photos/' + p.photo + '.webp" alt=""></span><span class="grow">' + FB.esc(p.desc) + '<span class="t-detail" style="display:block;font-weight:600">' + p.brand + '</span></span><b class="num">' + FB.money(p.price) + "</b></button>"; }).join("");
        $$("[data-p]", res).forEach(function (b) { b.addEventListener("mousedown", function (e) { e.preventDefault(); add(found[+b.dataset.p]); }); });
      }
      function add(p) {
        if (which === "take") { var ex = take.filter(function (t) { return t.id === p.id; })[0]; if (ex) ex.qty++; else take.push(Object.assign({ qty: 1 }, p)); }
        else { back.push({ desc: p.desc, brand: p.brand, unit: "un.", max: 99, qty: 1, faulty: false, unitValue: p.price }); st.cur = back.length - 1; }
        inp.value = ""; paint(); draw(); inp.focus();
      }
      inp.addEventListener("input", paint);
      inp.addEventListener("keydown", function (e) {
        if (!found.length) return;
        if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); e.stopPropagation(); k = (k + (e.key === "ArrowDown" ? 1 : found.length - 1)) % found.length; $$("[data-p]", res).forEach(function (b, i) { b.classList.toggle("is-marked", i === k); }); }
        if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); add(found[k]); }
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); inp.value = ""; paint(); }
      }, true);
      inp.addEventListener("blur", function () { setTimeout(function () { res.classList.remove("is-open"); }, 120); });
    }
    wireSearch("take"); wireSearch("back");
    draw();

    $('[data-a="faulty"]', d.el).addEventListener("click", function () {
      var b = back[st.cur]; if (!b || b.max <= 0 || b.service) return;
      b.faulty = !b.faulty; if (b.faulty && !b.qty) b.qty = 1; if (late && !b.faulty) b.qty = 0; draw();
    });
    d.el.addEventListener("keydown", function (e) {
      var ae = document.activeElement;
      if ((e.key === "+" || e.key === "-") && !(ae && ae.matches("input:not([type=checkbox]):not([type=radio])"))) { e.preventDefault(); bump(st.cur, e.key === "+" ? 1 : -1); }
      if (e.key === "Enter" && !e.altKey && ae && ae.tagName !== "BUTTON" && !(ae.id === "rx-take-q" || ae.id === "rx-back-q")) { e.preventDefault(); confirm(); }
    });
    $('[data-a="ok"]', d.el).addEventListener("click", confirm);

    function confirm() {
      if (reason()) { var w = $(".foot-why", d.el); w.classList.remove("fade-in"); void w.offsetWidth; w.classList.add("fade-in"); return; }
      var t = totals(), lbl = label();
      function apply(extra) {
        var gone = back.filter(function (b) { return b.qty; }).map(function (b) { return FB.qty(b.qty, b.unit) + " " + b.desc + (b.faulty ? " (fallado)" : ""); }).join(", ");
        var took = take.map(function (x) { return x.qty + " " + x.desc; }).join(", ");
        if (sale) {
          back.forEach(function (b, i) { sale.returned[i] += b.qty; });
          if (take.length) sale.exchanged = true;
          sale.events.push({ icon: take.length ? "arrow-up-down" : "undo-2", text: "<b>" + (take.length ? "Cambio" : "Devolución") + "</b>: volvió " + gone + " (" + FB.money(t.back) + ")" + (took ? "; se llevó " + took + " (" + FB.money(t.take) + ")" : "") + ". " + (extra || ""), who: FB.person().name, when: "Hoy 12:48" });
        }
        if (o.onDone) o.onDone();
      }
      d.close("ok");
      if (t.diff > 0) {
        FB.openCharge({ mode: "sale", total: t.diff, client: st.client, title: noSale ? "Cobrar la diferencia del cambio" : "Cobrar la diferencia", onCharged: function () { apply("Cobró " + FB.money(t.diff) + "."); FB.toast(noSale ? "Registraste el cambio sin la venta: quedó en las anomalías" : "Cambiaste y cobraste " + FB.money(t.diff), { ok: true }); } });
        return;
      }
      if (t.diff === 0) { apply("Sin diferencia."); FB.toast("Registraste el cambio", { ok: true }); return; }
      if (st.how === "credit") {
        var who = st.client ? st.client.name : st.newName.trim();
        apply("Quedaron " + FB.money(-t.diff) + " a favor de " + who + ".");
        FB.toast((st.client ? "" : "Diste de alta a " + who + ". ") + "Quedaron " + FB.money(-t.diff) + " a favor" + (noSale ? " · quedó en las anomalías" : ""), { ok: true, ms: 5000 });
        return;
      }
      var outside = st.pays.filter(function (p) { return p.amount && p.m !== "cash"; });
      st.pays.forEach(function (p) { if (p.amount && p.m !== "cash") sale.refunds.push({ m: p.m, amount: p.amount, done: false }); });
      apply("Reintegro: " + st.pays.filter(function (p) { return p.amount; }).map(function (p) { return FB.money(p.amount) + " " + (p.m === "cash" ? "en efectivo, de la caja de hoy" : "por " + METHOD[p.m][0]); }).join(" y ") + ".");
      if (!outside.length) { FB.toast(lbl.replace(/^Devolver/, "Devolviste").replace(/^Cambiar y devolver/, "Cambiaste y devolviste") + ": salen de la caja", { ok: true }); return; }
      // R15.7: lo que hay que hacer afuera, con su tilde
      var dd = FB.dialog({ size: "sm", icon: "triangle-alert", tone: "urgent", title: "Falta hacerlo afuera", subtitle: "El sistema no devuelve por tarjeta ni transferencia",
        body: '<div style="display:grid;gap:12px">' + outside.map(function (p, i) {
          return '<div class="notice urgent">' + FB.icon(p.m === "transfer" ? "landmark" : "credit-card", "icon") + '<div class="grow"><b>' + FB.money(p.amount) + " por " + METHOD[p.m][0] + "</b>: " + (p.m === "transfer" ? "hacé la transferencia a la cuenta del cliente." : "anulá la operación en el posnet.") + '<div class="actions"><label class="check"><input type="checkbox" data-done="' + i + '"> Hecho</label></div></div></div>';
        }).join("") + '<div class="t-detail">Si no lo hacés ahora, queda «Reintegro sin hacer» en la venta y sale en el cierre de caja hasta que tenga el tilde.</div></div>',
        foot: '<span class="spacer"></span><button class="btn btn-primary" data-close data-key="L">Listo</button>', onClose: function () {
          var marked = $$("[data-done]", dd.el).filter(function (c) { return c.checked; }).length;
          if (marked) { sale.refunds.slice(-outside.length).forEach(function (r, i) { if ($('[data-done="' + i + '"]', dd.el).checked) r.done = true; }); if (o.onDone) o.onDone(); }
          FB.toast(marked === outside.length ? "Reintegro registrado y hecho" : "Reintegro registrado: falta marcarlo hecho", { ok: marked === outside.length, icon: "triangle-alert" });
        } });
    }
    return d;
  }
  window.RETURNS = { open: open, CATALOG: CATALOG };
})();
