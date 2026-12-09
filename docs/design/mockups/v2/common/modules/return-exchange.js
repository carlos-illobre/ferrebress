/* Versión 2 · Cambiar o devolver (10 · pantalla 5, R15 y R16), en los dos dispositivos. En la computadora, una hoja
   ancha que entra por la derecha encima de Ventas del día; en el celular, a pantalla completa.
     FB2.openReturn({ sale, withoutSale, onDone(result) })
   Los pasos, en una sola hoja que se lee de arriba abajo: el plazo, qué vuelve, qué se lleva, la diferencia y cómo se
   arregla; el botón dice lo que va a pasar. Teclado (computadora): ↑ ↓ entre lo que vuelve, Alt + F marca «Fallado» el
   renglón marcado, Alt + L pasa a lo que se lleva, Enter confirma. Necesita sales-records.js y charge.js. */
(function () {
  "use strict";
  var D = window.D2, DE = window.DE, DEV = FB2.device, money = FB2.money, icon = FB2.icon, esc = FB2.esc, big = DEV === "desktop";

  function openReturn(o) {
    var s = o.sale || null, noSale = !!o.withoutSale || !s;
    var out = s && s.days > DE.TERM, beyond = s && s.days > DE.WARRANTY;
    var back = {}, free = [], take = [], settle = noSale ? "credit" : "refund", method = null, done = false, mark = 0;
    var ratio = s ? s.total / s.sum : 1;
    if (s) s.lines.forEach(function (l, i) { back[i] = { q: 0, faulty: out }; });
    var cust = s && s.cust ? DE.customer(s.cust) : null;

    function unitPaid(l) { return Math.round(DE.amount(l) / l.q * ratio); }
    function backVal() {
      if (noSale) return free.reduce(function (a, x) { return a + x.q * (x.p.p || 0); }, 0);
      return s.lines.reduce(function (a, l, i) { return a + back[i].q * unitPaid(l); }, 0);
    }
    function takeVal() { return take.reduce(function (a, x) { return a + x.q * (x.p.p || 0); }, 0); }
    function anyBack() { return noSale ? free.some(function (x) { return x.q > 0; }) : Object.keys(back).some(function (k) { return back[k].q > 0; }); }
    function cashLike() { return s ? s.pays.map(function (p) { return p[0].split(" · ")[0]; }) : []; }

    var l = FB2.sheet({ title: noSale ? "Cambio sin la venta" : "Cambiar o devolver", wide: true, full: !big, back: !big, body: "", foot: "" });
    l.el.classList.add("rc-sheet");
    var foot = FB2.h('<footer class="sheet-f"></footer>'); l.el.appendChild(foot);

    function lineRow(l2, i) {
      var b = back[i], max = l2.q - (l2.returned || 0), u = unitPaid(l2), on = b.q > 0;
      return '<div class="re-ln' + (on ? " on" : "") + (i === mark && big ? " is-marked" : "") + '" data-i="' + i + '"><div class="d"><b>' + esc(l2.desc) + '</b><span class="hint">Se llevó ' + FB2.qty(l2.q, l2.unit) + " · vale " + money(u) + (l2.unit === "un." ? " cada uno" : " por " + l2.unit) + (l2.returned ? " · ya volvieron " + l2.returned : "") + "</span>" +
        '<label class="check" style="margin-top:4px"><input type="checkbox" data-f="' + i + '"' + (b.faulty ? " checked" : "") + (out ? " disabled" : "") + '><span>Fallado' + (big ? " (no vuelve al stock: va a Fallados)" : "") + "</span></label></div>" +
        '<span class="stepper"><button data-m="' + i + '" aria-label="Uno menos">' + icon("subtract", "ic-16") + "</button><span>" + (l2.unit === "un." ? b.q : String(b.q).replace(".", ",")) + '</span><button data-p="' + i + '" aria-label="Uno más"' + (b.q >= max ? " disabled" : "") + ">" + icon("add", "ic-16") + "</button></span>" +
        '<b class="money">' + (on ? money(b.q * u) : "") + "</b></div>";
    }
    function render() {
      var bv = backVal(), tv = takeVal(), diff = tv - bv, html = '<div class="nsteps">';
      if (s) html += '<div class="msgbar' + (beyond ? " bad" : out ? " warn" : "") + '">' + icon(beyond ? "error-circle" : out ? "warning" : "receipt") + '<span class="grow"><b>' + (s.date ? "Venta del " + s.date : "Venta de hoy") + " " + s.time + " · " + esc(DE.custName(s)) + " · " + money(s.total) + "</b>" +
        (beyond ? "<br>Pasó la garantía de lo fallado (6 meses): no se puede cambiar ni devolver." : out ? "<br>Pasaron " + s.days + " días: el plazo es " + DE.TERM + ". Solo se acepta lo fallado, dentro de la garantía." : big ? "<br>Dentro del plazo: quedan " + (DE.TERM - s.days) + " días para cambiar o devolver." : "") + "</span></div>";
      else html += '<div class="msgbar warn">' + icon("warning") + '<span class="grow"><b>Sin la venta, vale al precio de hoy y nunca se devuelve dinero.</b>' + (big ? " Si lo que se lleva vale menos, la diferencia queda como saldo a favor del cliente. Queda en Anomalías como «Cambio sin la venta»." : "") + "</span></div>";
      if (beyond) { l.body.innerHTML = html + "</div>"; FB2.iconize(l.body); foot.innerHTML = '<button class="btn" data-close>Cerrar</button>'; foot.querySelector("[data-close]").onclick = l.close; return; }
      // 1. Qué vuelve
      html += '<section class="nstep"><h3><span class="nstep-n">1</span>Qué vuelve' + (big && s && !out ? '<span style="flex:1"></span><button class="btn subtle" data-key="F" data-a="faulty">' + icon("wrench") + "Fallado, el marcado</button>" : "") + "</h3>";
      if (noSale) {
        html += '<div class="input ' + (big ? "" : "touch") + '">' + icon("search") + '<input id="re-qb" placeholder="Buscá en el catálogo lo que trae" autocomplete="off"></div><div class="re-pick" id="re-pb"></div>' +
          free.map(function (x, i) { return '<div class="re-ln on"><div class="d"><b>' + esc(x.p.desc) + '</b><span class="hint">Hoy ' + money(x.p.p) + '</span><label class="check" style="margin-top:4px"><input type="checkbox" data-ff="' + i + '"' + (x.faulty ? " checked" : "") + "><span>Fallado</span></label></div>" +
            '<span class="stepper"><button data-fm="' + i + '">' + icon("subtract", "ic-16") + "</button><span>" + x.q + '</span><button data-fp="' + i + '">' + icon("add", "ic-16") + '</button></span><b class="money">' + money(x.q * x.p.p) + "</b></div>"; }).join("");
      } else {
        if (big && !out) html += '<p class="hint">Elegí cuánto vuelve de cada renglón. Vale lo que se pagó de verdad: con los descuentos, los recargos y el redondeo de la venta, en proporción.</p>';
        html += s.lines.map(lineRow).join("");
      }
      html += "</section>";
      // 2. Qué se lleva
      html += '<section class="nstep' + (anyBack() ? "" : " off") + '"><h3><span class="nstep-n">2</span>Qué se lleva <span class="hint" style="font-weight:400">' + (take.length ? "" : big ? "si es un cambio; si no, seguí" : "opcional") + "</span></h3>" +
        '<div class="input ' + (big ? "" : "touch") + '" data-key="L">' + icon("search") + '<input id="re-q" placeholder="' + (big ? "Buscá lo que se lleva, como en Vender" : "Buscar") + '" autocomplete="off"></div><div class="re-pick" id="re-pk"></div>' +
        take.map(function (x, i) { return '<div class="re-ln on"><div class="d"><b>' + esc(x.p.desc) + '</b><span class="hint">Precio de hoy ' + money(x.p.p) + "</span></div>" +
          '<span class="stepper"><button data-tm="' + i + '">' + icon("subtract", "ic-16") + "</button><span>" + x.q + '</span><button data-tp="' + i + '">' + icon("add", "ic-16") + '</button></span><b class="money">' + money(x.q * x.p.p) + "</b></div>"; }).join("") + "</section>";
      // 3. La diferencia
      html += '<section class="nstep' + (anyBack() ? "" : " off") + '"><h3><span class="nstep-n">3</span>La diferencia</h3><div class="re-sum"><div><span>Vuelve</span><b class="money">' + money(bv) + "</b></div><div><span>Se lleva</span><b class=\"money\">" + money(tv) + "</b></div>" +
        "<div><span>" + (diff > 0 ? "Paga" : diff < 0 ? (noSale ? "Queda a favor" : "Hay que devolver") : "Sin diferencia") + '</span><b class="money">' + money(Math.abs(diff)) + "</b></div></div></section>";
      // 4. Cómo se arregla
      if (anyBack() && diff < 0) {
        var meths = cashLike(), refundable = !noSale;
        if (refundable && !method) method = meths.indexOf("Efectivo") >= 0 ? "Efectivo" : meths[0];
        html += '<section class="nstep"><h3><span class="nstep-n">4</span>Cómo se arregla</h3><div class="re-opts">' +
          (refundable ? meths.map(function (m) { return '<button class="re-opt" role="radio" data-s="refund" data-meth="' + esc(m) + '" aria-checked="' + (settle === "refund" && method === m) + '">' + icon(m === "Efectivo" ? "money" : m === "Débito" ? "payment" : m === "Crédito" ? "wallet-credit-card" : m === "Cuenta corriente" ? "receipt" : "qr-code") +
            '<span class="grow"><b>' + (m === "Cuenta corriente" ? "Baja la deuda del cliente" : "Reintegro en " + esc(m.toLowerCase())) + "</b>" + (big ? '<span class="hint">' + (m === "Efectivo" ? "Sale de la caja de hoy" : m === "Cuenta corriente" ? "Lo que no alcance a bajar queda a favor" : "Se registra y te digo qué hacer en el posnet o el banco") + "</span>" : "") + "</span></button>"; }).join("") : "") +
          '<button class="re-opt" role="radio" data-s="credit" aria-checked="' + (settle === "credit") + '">' + icon("savings") + '<span class="grow"><b>Saldo a favor' + (cust ? " de " + esc(cust.name) : "") + "</b>" + (big ? '<span class="hint">' + (cust ? (cust.debt ? "Primero le baja la deuda de " + money(cust.debt) + "; queda a favor lo que sobra" : "Lo usa en la próxima compra; no vence") : "La venta no tiene cliente: se lo da de alta con nombre y teléfono") + "</span>" : "") + "</span></button></div>" +
          (settle === "credit" && !cust ? '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div class="field"><label for="re-n">Nombre</label><div class="input' + (big ? "" : " touch") + '"><input id="re-n" placeholder="Nombre"></div></div><div class="field"><label for="re-t">Teléfono</label><div class="input' + (big ? "" : " touch") + '"><input id="re-t" inputmode="tel" placeholder="11 5555-0000"></div></div></div>' : "") + "</section>";
      }
      if (!anyBack() && big) html += '<div class="coach">' + icon("lightbulb") + "<b>Cambio o devolución</b><p>Si se lleva otra cosa es un <b>cambio</b>: paga la diferencia o se le devuelve. Si no se lleva nada es una <b>devolución</b>: elige reintegro por el medio con que pagó o saldo a favor.</p></div>";
      html += "</div>";
      l.body.innerHTML = html; FB2.iconize(l.body);
      wire(diff);
    }
    function wire(diff) {
      FB2.$$("[data-m]", l.body).forEach(function (b) { b.onclick = function () { var i = +b.dataset.m; back[i].q = Math.max(0, +(back[i].q - step(i)).toFixed(3)); mark = i; render(); }; });
      FB2.$$("[data-p]", l.body).forEach(function (b) { b.onclick = function () { var i = +b.dataset.p, max = s.lines[i].q - (s.lines[i].returned || 0); back[i].q = Math.min(max, +(back[i].q + step(i)).toFixed(3)); mark = i; render(); }; });
      var fb = l.body.querySelector("[data-a=faulty]"); if (fb) fb.onclick = function () { back[mark].faulty = !back[mark].faulty; render(); };
      FB2.$$("[data-f]", l.body).forEach(function (c) { c.onchange = function () { back[+c.dataset.f].faulty = c.checked; render(); }; });
      FB2.$$("[data-ff]", l.body).forEach(function (c) { c.onchange = function () { free[+c.dataset.ff].faulty = c.checked; }; });
      FB2.$$("[data-fm]", l.body).forEach(function (b) { b.onclick = function () { var x = free[+b.dataset.fm]; x.q--; if (!x.q) free.splice(+b.dataset.fm, 1); render(); }; });
      FB2.$$("[data-fp]", l.body).forEach(function (b) { b.onclick = function () { free[+b.dataset.fp].q++; render(); }; });
      FB2.$$("[data-tm]", l.body).forEach(function (b) { b.onclick = function () { var x = take[+b.dataset.tm]; x.q--; if (!x.q) take.splice(+b.dataset.tm, 1); render(); }; });
      FB2.$$("[data-tp]", l.body).forEach(function (b) { b.onclick = function () { take[+b.dataset.tp].q++; render(); }; });
      FB2.$$("[data-s]", l.body).forEach(function (b) { b.onclick = function () { settle = b.dataset.s; if (b.dataset.meth) method = b.dataset.meth; render(); }; });
      finder("#re-q", "#re-pk", function (p) { var x = take.filter(function (t) { return t.p.id === p.id; })[0]; if (x) x.q++; else take.push({ p: p, q: 1 }); render(); });
      if (noSale) finder("#re-qb", "#re-pb", function (p) { free.push({ p: p, q: 1, faulty: false }); render(); });
      // El botón dice lo que va a pasar (R15.6)
      var needsNet = noSale || (!take.length && !noSale);
      var label, ok = anyBack(), why = "";
      if (!ok) label = "Elegí qué vuelve";
      else if (diff > 0) label = "Cambiar y cobrar " + money(diff);
      else if (diff === 0) label = "Cambiar sin diferencia";
      else if (settle === "credit") label = (take.length ? "Cambiar y dejar " : "Dejar ") + money(-diff) + " a favor";
      else label = (take.length ? "Cambiar y devolver " : "Devolver ") + money(-diff) + (method === "Cuenta corriente" ? " de la deuda" : " en " + String(method).toLowerCase());
      if (ok && !take.length && !noSale && !FB2.can("Registrar devoluciones")) { ok = false; why = "Devolver sin llevarse nada pide «Registrar devoluciones»"; }
      if (ok && needsNet && FB2.offline()) { ok = false; why = noSale ? "El cambio sin la venta necesita conexión" : "La devolución sin llevarse nada necesita conexión"; }
      foot.innerHTML = (why ? '<span class="hint" style="flex:1;align-self:center">' + icon("info", "ic-16") + " " + esc(why) + "</span>" : "") + (big ? '<button class="btn" data-a="x">Cancelar</button>' : "") + '<button class="btn primary' + (big ? " lg" : "") + '" data-a="ok"' + (ok ? "" : " disabled") + ">" + esc(label) + "</button>";
      FB2.iconize(foot);
      var x = foot.querySelector("[data-a=x]"); if (x) x.onclick = l.close;
      foot.querySelector("[data-a=ok]").onclick = function () { confirm(diff); };
    }
    function step(i) { return s.lines[i].unit === "un." ? 1 : 0.5; }
    function finder(inSel, boxSel, pick) {
      var inp = l.body.querySelector(inSel), box = l.body.querySelector(boxSel); if (!inp) return;
      inp.oninput = function () {
        var v = inp.value.trim(); if (v.length < 2) { box.innerHTML = ""; return; }
        box.innerHTML = D.search(v).filter(function (p) { return p.p != null && !p.discontinued; }).slice(0, 5).map(function (p) { return '<button data-pid="' + p.id + '">' + D.thumb(p) + '<span class="grow"><b>' + esc(p.desc) + '</b><span class="hint">' + esc(p.brand) + "</span></span><b class=\"money\">" + money(p.p) + "</b></button>"; }).join("") || '<span class="hint">Nada con eso</span>';
        FB2.iconize(box); FB2.$$("[data-pid]", box).forEach(function (b) { b.onclick = function () { pick(D.product(b.dataset.pid)); }; });
      };
      inp.onkeydown = function (e) { if (e.key === "Enter") { var f = box.querySelector("[data-pid]"); if (f) { e.preventDefault(); f.click(); } } };
    }
    function confirm(diff) {
      if (settle === "credit" && !cust && diff < 0) { var n = l.body.querySelector("#re-n"); if (n && !n.value.trim()) { n.closest(".input").classList.add("invalid"); n.focus(); FB2.toast("Para dejar saldo a favor hacen falta el nombre y el teléfono.", { kind: "warn" }); return; } }
      if (diff > 0) {
        FB2.openCharge({ mode: "sale", totals: { total: diff, count: take.length, sum: diff, disc: 0, rounding: 0 }, customer: cust, onDone: function () { finish("Cambio hecho: se cobraron " + money(diff) + "."); } });
        return;
      }
      if (diff < 0 && settle === "refund" && method && method !== "Efectivo" && method !== "Cuenta corriente") {
        var todo = method === "Transferencia o QR" ? "Hacer la transferencia" : "Anular en el posnet";
        var d = FB2.dialog({ title: "Falta hacerlo afuera", icon: "money-hand", body: "<p>" + todo + " por <b>" + money(-diff) + "</b> (" + esc(method) + "). Cuando esté hecho, tildalo: mientras tanto queda en la lista del cierre de caja.</p>" +
          '<label class="check" style="margin-top:12px"><input type="checkbox" id="re-done"><span>Hecho</span></label>', foot: '<button class="btn primary" data-ok>Listo</button>' });
        d.el.querySelector("[data-ok]").onclick = function () { var h = d.el.querySelector("#re-done").checked; d.close(); finish("Devolución registrada." + (h ? " Reintegro hecho." : " Reintegro sin hacer: queda marcado.")); };
        return;
      }
      finish(diff < 0 ? (settle === "credit" ? "Quedaron " + money(-diff) + " a favor." : "Devolución hecha: " + money(-diff) + (method === "Efectivo" ? " en efectivo, de la caja de hoy." : " menos de deuda.")) : "Cambio hecho.");
    }
    function finish(msg) { if (done) return; done = true; l.close(true); FB2.toast(msg + (FB2.offline() ? " Sale cuando vuelva la conexión." : ""), {}); if (o.onDone) o.onDone({ msg: msg }); }
    l.key = function () { return false; };
    render();
    setTimeout(function () { var f = big && l.body.querySelector(noSale ? "#re-qb" : "#re-q"); if (f && noSale) f.focus(); }, 80);
    /* El teclado de la hoja: ↑ ↓ entre lo que vuelve; Alt + F, «Fallado» del marcado */
    if (big && s) {
      var kh = function (e) {
        if (FB2.topLayer() !== l || l.closed) { if (l.closed) document.removeEventListener("keydown", kh, true); return; }
        if (/INPUT/.test(document.activeElement.tagName) && document.activeElement.type !== "checkbox") return;
        if (e.key === "ArrowDown" || e.key === "ArrowUp") { mark = Math.max(0, Math.min(s.lines.length - 1, mark + (e.key === "ArrowDown" ? 1 : -1))); render(); e.preventDefault(); e.stopPropagation(); }
        else if (e.key === "ArrowRight" || e.key === "+") { var b = l.body.querySelector('[data-p="' + mark + '"]'); if (b) b.click(); e.preventDefault(); e.stopPropagation(); }
        else if (e.key === "ArrowLeft" || e.key === "-") { var m = l.body.querySelector('[data-m="' + mark + '"]'); if (m) m.click(); e.preventDefault(); e.stopPropagation(); }
        else if (e.key === "Enter") { var ok = foot.querySelector("[data-a=ok]"); if (ok && !ok.disabled) ok.click(); e.preventDefault(); e.stopPropagation(); }
      };
      document.addEventListener("keydown", kh, true);
    }
    return l;
  }
  FB2.openReturn = openReturn;

  /* ---------------- Anular (R13): muestra lo que va a pasar y pide confirmar; el motivo es opcional ---------------- */
  function openAnnul(s, onDone) {
    var today = !s.days, perm = today ? "Anular ventas del día" : "Anular ventas de cualquier día";
    var back = s.pays.map(function (p) { var m = p[0].split(" · ")[0]; return money(p[1]) + (m === "Efectivo" ? " en efectivo, de la caja de hoy" : m === "Cuenta corriente" ? " menos de la deuda de " + esc(DE.custName(s)) : " por " + m.toLowerCase() + (big ? " (hay que anularlo afuera)" : "")); });
    var d = FB2.dialog({ title: "Anular la venta de las " + s.time, icon: "dismiss-circle", body:
      (big ? '<p class="muted" style="margin-bottom:12px">Deja sin efecto la venta entera. Esto pasa al anular:</p>' : "") +
      '<div class="rc-tl" style="margin-bottom:12px">' + [["box", "Vuelve al stock lo que la venta había descontado"], ["document-text", s.invState === "issued" ? "Se emite la nota de crédito por toda la factura" : "La factura pendiente no se emite"], ["money-hand", "Vuelve " + back.join(" y ")]].map(function (x) { return "<div>" + icon(x[0]) + "<span>" + x[1] + "</span></div>"; }).join("") + "</div>" +
      '<div class="field"><label for="an-why">Motivo <span class="hint" style="font-weight:400">(opcional)</span></label><div class="input' + (big ? "" : " touch") + '"><input id="an-why" placeholder="Por ejemplo: se equivocó de modelo"></div></div>',
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-ok>Anular y devolver ' + money(s.total) + "</button>" });
    d.el.querySelector(".sheet-h .ic").style.color = "var(--bad)"; d.el.querySelector("[data-ok]").style.background = "var(--bad)";
    d.el.querySelector("[data-ok]").onclick = function () { d.close(); FB2.toast("Venta anulada. " + (s.invState === "issued" ? "Nota de crédito emitida." : ""), {}); if (onDone) onDone(); };
    void perm;
  }

  /* ---------------- Corregir (R14): como en Vender, y antes de guardar el total anterior, el nuevo y la diferencia ---------------- */
  function openCorrect(s, onDone) {
    var qs = s.lines.map(function (l2) { return l2.q; });
    var l = FB2.sheet({ title: "Corregir la venta de las " + s.time, wide: true, full: !big, back: !big, body: "", foot: "" });
    l.el.classList.add("rc-sheet");
    var foot = FB2.h('<footer class="sheet-f"></footer>'); l.el.appendChild(foot);
    function render() {
      var now = Math.ceil(s.lines.reduce(function (a, l2, i) { return a + Math.round(qs[i] * l2.price * (1 - (l2.disc || 0) / 100)); }, 0) / D.STEP) * D.STEP, diff = now - s.total;
      l.body.innerHTML = '<div class="nsteps">' + (big ? '<div class="msgbar">' + icon("info") + '<span class="grow">Se corrige hasta el cierre de la caja. El stock y la factura se mueven solo por la diferencia; la venta queda marcada «Corregida» con lo que había antes.</span></div>' : "") +
        s.lines.map(function (l2, i) { return '<div class="re-ln' + (qs[i] !== l2.q ? " on" : "") + '"><div class="d"><b>' + esc(l2.desc) + '</b><span class="hint">' + money(l2.price) + (l2.unit === "un." ? " cada uno" : " por " + l2.unit) + (qs[i] !== l2.q ? " · antes " + FB2.qty(l2.q, l2.unit) : "") + "</span></div>" +
          '<span class="stepper"><button data-m="' + i + '">' + icon("subtract", "ic-16") + "</button><span>" + String(qs[i]).replace(".", ",") + '</span><button data-p="' + i + '">' + icon("add", "ic-16") + '</button></span><b class="money">' + money(Math.round(qs[i] * l2.price)) + "</b></div>"; }).join("") +
        '<div class="re-sum"><div><span>Total anterior</span><b class="money">' + money(s.total) + '</b></div><div><span>Total nuevo</span><b class="money">' + money(now) + "</b></div><div><span>" + (diff > 0 ? "A cobrar" : diff < 0 ? "A devolver" : "Diferencia") + '</span><b class="money">' + money(Math.abs(diff)) + "</b></div></div></div>";
      FB2.iconize(l.body);
      FB2.$$("[data-m]", l.body).forEach(function (b) { b.onclick = function () { var i = +b.dataset.m; qs[i] = Math.max(0, qs[i] - (s.lines[i].unit === "un." ? 1 : 0.5)); render(); }; });
      FB2.$$("[data-p]", l.body).forEach(function (b) { b.onclick = function () { var i = +b.dataset.p; qs[i] = qs[i] + (s.lines[i].unit === "un." ? 1 : 0.5); render(); }; });
      var empty = !qs.some(function (q) { return q > 0; });
      foot.innerHTML = (empty ? '<span class="hint" style="flex:1;align-self:center">Una venta no queda sin renglones: para eso, anulala.</span>' : "") + (big ? '<button class="btn" data-a="x">Cancelar</button>' : "") +
        '<button class="btn primary" data-a="ok"' + (diff === 0 && !empty ? " disabled" : empty ? " disabled" : "") + ">" + (diff > 0 ? "Guardar y cobrar " + money(diff) : diff < 0 ? "Guardar y devolver " + money(-diff) : "Sin cambios") + "</button>";
      var x = foot.querySelector("[data-a=x]"); if (x) x.onclick = l.close;
      foot.querySelector("[data-a=ok]").onclick = function () {
        if (diff > 0) FB2.openCharge({ mode: "sale", totals: { total: diff, count: 1, sum: diff, disc: 0, rounding: 0 }, customer: s.cust ? DE.customer(s.cust) : null, onDone: function () { l.close(true); FB2.toast("Corregida: se cobraron " + money(diff) + ".", {}); if (onDone) onDone(); } });
        else { l.close(true); FB2.toast("Corregida: se devolvieron " + money(-diff) + " en efectivo.", {}); if (onDone) onDone(); }
      };
    }
    render();
  }
  FB2.openAnnul = openAnnul; FB2.openCorrect = openCorrect;
})();
