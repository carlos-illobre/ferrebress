/* Cobrar en el celular (10 · pantalla 2, R5 y R10) y Cobrar una cuenta (13 · pantalla 4): el mismo diálogo,
   una hoja que ocupa la pantalla encima de lo que la abrió.
   FB.openCharge({mode: "sale"|"account", total, totals, client, totalDisc, onCharged(r), …opciones})
   r = {final, paid, change, invoiceA}. Opciones, para abrirla desde cualquier pantalla sin tocarla desde afuera:
     title, subtitle            el título y el subtítulo («Cobrar el pedido N.º 0091»)
     note, noteTone, noteIcon   una nota arriba del total (la seña ya descontada, los precios que cambiaron)
     head                       algo más arriba del total (HTML o un elemento)
     toSale(), toSaleText       el recuadro «Llevar a Vender» (10 · R17.8, R18.8): cierra la hoja y llama a toSale
     hide: ["account"]          esconde medios de pago (la seña no va en cuenta corriente, 10 · R18.4); noAccount: true es lo mismo
     unpaid: [{id, date, label, left, days}]   en la forma de cuenta, las ventas impagas de ese cliente
     backToast                  lo que dice al cerrarla sin cobrar. Desde Vender: «Volviste a la venta…»; desde otra
                                pantalla, nada (o el texto que se pase)
     backLabel                  el botón de la izquierda del pie («Volver» en una venta, «Cancelar» en una cuenta) Las cuentas, como en la computadora (desktop/charge/charge.js): el
   recargo va sobre el total antes del redondeo y se redondea una sola vez al final (R5.5, R3.8).
   Estados: ?invoice=dni (el monto de ARCA baja a $ 50.000) · ?race=other (otra persona la cobró antes, R6.6). */
(function () {
  "use strict";
  var STEP = 1000;
  var METHODS = [
    { id: "cash", name: "Efectivo", icon: "banknote", cls: "m-cash", pct: 0 },
    { id: "debit", name: "Débito", icon: "credit-card", cls: "m-debit", pct: 5 },
    { id: "credit", name: "Crédito", icon: "credit-card", cls: "m-credit", cuotas: [[1, 0], [3, 10], [6, 20]] },
    { id: "transfer", name: "Transferencia o QR", icon: "qr-code", cls: "m-transfer", pct: 0 },
    { id: "account", name: "Cuenta corriente", icon: "notebook-pen", cls: "m-account", pct: 0 },
    { id: "balance", name: "Saldo a favor", icon: "wallet", cls: "m-balance", pct: 0 }
  ];
  var q = new URLSearchParams(location.search);
  var ARCA = q.get("invoice") === "dni" ? 50000 : 200000;
  var race = q.get("race") === "other";
  function cuitOk(s) {
    var d = s.replace(/\D/g, ""); if (d.length !== 11) return false;
    var w = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2], sum = 0;
    for (var i = 0; i < 10; i++) sum += +d[i] * w[i];
    var v = 11 - (sum % 11); v = v === 11 ? 0 : v === 10 ? 9 : v;
    return v === +d[10];
  }
  function digits(s) { return parseInt(String(s).replace(/\D/g, ""), 10) || 0; }

  function openCharge(o) {
    var FB = window.FB, $ = FB.$, $$ = FB.$$;
    var mode = o.mode || "sale", sale = mode === "sale";
    var T0 = o.total, client = o.client || null, t0 = o.totals || { roundable: T0, fixed: 0, sum: T0, td: 0, rounding: 0, count: 0 };
    var pre = t0.roundable + t0.fixed || T0;
    var hidden = (o.hide || []).concat(o.noAccount ? ["account"] : []);
    var fromSale = ["sale", "charge"].indexOf(document.body.dataset.screen) >= 0;
    var backToast = o.backToast !== undefined ? o.backToast : (sale && fromSale ? "Volviste a la venta: lo cargado en el cobro sigue ahí" : "");
    /* Las ventas impagas: las del cliente, si se pasan; si no (Vender, con los clientes cortos de phone-data.js), una sola por lo que debe */
    var acct = sale ? null : { debt: client.debt, picked: [], unpaid: (o.unpaid || client.unpaid || [{ id: "s1", date: "02/12", label: "Lo que debe", left: client.debt, days: client.late || 6 }])
      .filter(function (u) { return u.left > 0; }).map(function (u) { return { id: u.id, date: u.date, label: u.label, left: u.left, days: u.days }; })
      .sort(function (a, b) { return b.days - a.days; }) };
    var rows = [{ m: "cash", amount: T0, untouched: true, cuotas: 1, tendered: "" }];
    var inv = { a: false, cuit: "", padron: null, looking: false, dni: "", err: "" };
    if (sale && client && client.doc && client.doc.indexOf("CUIT") === 0) { inv.a = true; inv.cuit = client.doc.replace("CUIT ", ""); inv.padron = { name: client.name, address: "Calle 12 N.º 1450, La Plata", cond: "Responsable inscripto" }; }
    function method(id) { return METHODS.filter(function (m) { return m.id === id; })[0]; }
    function pctOf(r) { if (!sale) return 0; var m = method(r.m); if (m.cuotas) return m.cuotas.filter(function (c) { return c[0] === r.cuotas; })[0][1]; return m.pct; }
    function surcharge(r) { return T0 ? Math.round(r.amount / T0 * pre * pctOf(r) / 100) : 0; }
    function sums() {
      var paid = rows.reduce(function (a, r) { return a + (r.amount || 0); }, 0);
      var S = rows.reduce(function (a, r) { return a + surcharge(r); }, 0);
      var sFixed = pre ? Math.round(S * t0.fixed / pre) : 0;
      var final = S ? Math.ceil((t0.roundable + S - sFixed) / STEP) * STEP + t0.fixed + sFixed : T0;
      var cash = rows.filter(function (r) { return r.m === "cash"; })[0];
      var tendered = cash && cash.tendered ? digits(cash.tendered) : 0;
      return { paid: paid, missing: T0 - paid, S: S, extraRound: final - T0 - S, final: final, cash: cash, change: cash && tendered ? tendered - (cash.amount + surcharge(cash)) : 0, tendered: tendered };
    }
    function availability(m) {
      if (m.id === "account") {
        if (!sale) return "hide";
        // 10 · R5.7: el motivo, en tres o cuatro palabras; el detalle, en la ayuda del medio
        if (!FB.can("sellOnAccount")) return "Falta el permiso|Hace falta «Vender en cuenta corriente».";
        if (!client) return "Elegí un cliente|Cuenta corriente necesita un cliente con la cuenta habilitada.";
        if (!client.account) return "Cuenta no habilitada|" + client.name + " no tiene la cuenta corriente habilitada: se habilita en su ficha, en Clientes.";
      }
      if (m.id === "balance" && (!sale || !client || !client.credit)) return "hide";
      if (hidden.indexOf(m.id) >= 0) return "hide";
      return "";
    }
    function needDni() { return sale && !inv.a && sums().final >= ARCA && !(client && client.doc); }

    var body = FB.h('<div class="ch"><div data-top></div><div><div class="t-label pay-title">Cómo paga <button class="help-q" data-help="#help-pay" data-help-title="Cómo paga" aria-label="Cómo se elige el medio">?</button></div><template id="help-pay"><p><b>Efectivo</b> ya está elegido por todo el total: si paga así, solo cobrá.</p><p>Tocá otro medio para cambiarlo. Para repartir entre varios, tocá uno más: propone lo que falta.</p><p>Lo que no se puede elegir dice por qué.</p></template><div class="ch-methods" data-methods></div></div><div class="ch-pays" data-pays></div><div data-cov></div><div data-cc></div><div data-inv></div><div data-race></div></div>');
    var s = FB.sheet({ title: o.title || (sale ? "Cobrar" : "Cobrar la cuenta"),
      subtitle: o.subtitle || (sale ? (t0.count ? t0.count + (t0.count === 1 ? " renglón · " : " renglones · ") : "") + (client ? FB.esc(client.name) : "sin cliente") : FB.esc(client.name) + " · sin recargos ni factura"),
      icon: sale ? "banknote" : "hand-coins", tone: "action", size: "full", body: body,
      foot: '<button class="btn btn-plain" data-close>' + FB.icon("arrow-left", "icon-s") + (o.backLabel || (sale ? "Volver" : "Cancelar")) + '</button><button class="btn btn-primary lg" data-a="charge"></button><div class="foot-why" data-why hidden></div>',
      onClose: function (why) { if (why !== "charged" && backToast) FB.toast(backToast, { icon: "arrow-left" }); } });
    var el = s.el;
    /* Lo de arriba del total: la nota, lo que pase quien la abre y «Llevar a Vender» */
    if (o.note || o.head || o.toSale) {
      var head = FB.h('<div class="ch-head">' + (o.note ? '<div class="notice ' + (o.noteTone || "info") + '">' + FB.icon(o.noteIcon || "info", "icon") + '<span class="grow">' + o.note + "</span></div>" : "") +
        (typeof o.head === "string" ? o.head : "") +
        (o.toSale ? '<div class="ch-tosale"><span class="t-detail">' + (o.toSaleText || "¿Le cambiás algo antes de cobrar?") + '</span><button class="btn sm" data-tosale>' + FB.icon("shopping-cart", "icon-s") + "Llevar a Vender</button></div>" : "") + "</div>");
      if (o.head && typeof o.head !== "string") head.appendChild(o.head);
      body.insertBefore(head, body.firstChild); FB.decorate(head);
      var tb = $("[data-tosale]", head); if (tb) tb.addEventListener("click", function () { s.close("charged"); setTimeout(o.toSale, 260); });
    }

    function drawTop() {
      var box = $("[data-top]", el), x = sums();
      if (!sale) {
        if (!box.dataset.built) {
          box.dataset.built = "1";
          box.innerHTML = '<div class="ch-total"><label class="t-label" for="ch-amount">Importe del pago</label><div class="input-group lg" style="margin:6px 0 8px"><span class="affix">$</span><input id="ch-amount" class="input num" inputmode="numeric" autocomplete="off" value="' + FB.thousands(T0) + '"></div><div data-acc></div></div>' +
            '<div class="section-title" style="margin-top:14px">Ventas impagas, de la más vieja</div><div class="list ch-unpaid" data-unpaid></div><p class="t-detail" style="margin:8px 4px 0">Tildá las que paga; si no, se cancela lo más viejo primero.</p>';
          var inp = $("#ch-amount", box);
          inp.addEventListener("input", function () { T0 = digits(inp.value); if (rows.length === 1) rows[0].amount = T0; drawAcc(); updatePays(); drawCoverage(); drawFoot(); });
          inp.addEventListener("blur", function () { inp.value = FB.thousands(T0); });
        }
        drawAcc(); return;
      }
      var lines = [["Suma de los renglones", FB.money(t0.sum)]];
      if (t0.td) lines.push(["Descuento " + String(o.totalDisc).replace(".", ",") + " %", "− " + FB.money(t0.td).slice(2)]);
      rows.forEach(function (r) { var v = surcharge(r); if (v) lines.push(["Recargo " + method(r.m).name + (r.m === "credit" ? " " + r.cuotas + " cuotas" : "") + " " + pctOf(r) + " %", FB.money(v), "sur"]); });
      if (t0.rounding + x.extraRound) lines.push(["Redondeo", FB.money(t0.rounding + x.extraRound)]);
      box.innerHTML = '<div class="ch-total"><div class="t-label">Total a cobrar</div><button class="big t-total" data-a="explain">' + FB.moneyHtml(x.final) + "</button>" +
        lines.map(function (l) { return '<div class="line ' + (l[2] || "") + '"><span>' + l[0] + '</span><span class="num">' + l[1] + "</span></div>"; }).join("") + "</div>";
      $('[data-a="explain"]', box).addEventListener("click", function () { FB.explain(null, { title: "El total a cobrar", lines: lines, total: ["Total", FB.money(x.final)], note: "El recargo va antes del redondeo, y se redondea una sola vez." }); });
    }
    function applyTo() {
      var left = T0, out = {};
      var order = acct.picked.length ? acct.unpaid.filter(function (u) { return acct.picked.indexOf(u.id) >= 0; }).concat(acct.unpaid.filter(function (u) { return acct.picked.indexOf(u.id) < 0; })) : acct.unpaid;
      order.forEach(function (u) { var v = Math.min(u.left, Math.max(0, left)); out[u.id] = v; left -= v; });
      return out;
    }
    function drawAcc() {
      var rest = acct.debt - T0, box = $("[data-acc]", el);
      box.innerHTML = '<div class="line"><span>Debe</span><span class="num">' + FB.money(acct.debt) + '</span></div><div class="line"><span>Este pago</span><span class="num">− ' + FB.money(T0).slice(2) + "</span></div>" +
        (rest >= 0 ? '<div class="line" style="color:var(--ink);font-weight:800"><span>' + (rest ? "Sigue debiendo" : "Queda al día") + '</span><span class="num">' + FB.money(rest) + "</span></div>"
          : '<div class="line" style="font-weight:800;color:var(--ink)"><span>Queda a favor</span><span class="num" style="color:var(--credit-balance)">' + FB.money(-rest) + '</span></div><div class="notice success inline fade-in" style="margin-top:6px">' + FB.icon("wallet", "icon") + '<span class="grow">Paga ' + FB.money(-rest) + " de más: queda a favor de " + FB.esc(client.name) + ".</span></div>");
      var ap = applyTo();
      $("[data-unpaid]", el).innerHTML = acct.unpaid.map(function (u) {
        var v = ap[u.id] || 0, on = acct.picked.indexOf(u.id) >= 0;
        return '<label class="check"><input type="checkbox" data-u="' + u.id + '"' + (on ? " checked" : "") + '><span style="flex:1"><span class="t-row" style="font-size:15px;display:block">' + u.date + " · " + u.label + '</span><span class="t-detail">Falta ' + FB.money(u.left) + " · " + u.days + ' días</span></span><span class="paid' + (v ? " on" : "") + '">' + (v ? (v === u.left ? "Se paga" : "Paga " + FB.money(v)) : "Sigue") + "</span></label>";
      }).join("");
      FB.decorate(el);
      $$("[data-u]", el).forEach(function (c) { c.addEventListener("change", function () {
        var i = acct.picked.indexOf(c.dataset.u); if (c.checked && i < 0) acct.picked.push(c.dataset.u); if (!c.checked && i >= 0) acct.picked.splice(i, 1);
        T0 = acct.picked.length ? acct.unpaid.filter(function (u) { return acct.picked.indexOf(u.id) >= 0; }).reduce(function (a, u) { return a + u.left; }, 0) : acct.debt;
        $("#ch-amount", el).value = FB.thousands(T0); if (rows.length === 1) rows[0].amount = T0;
        drawAcc(); updatePays(); drawCoverage(); drawFoot();
      }); });
    }
    function drawMethods() {
      $("[data-methods]", el).innerHTML = METHODS.map(function (m) {
        var why = availability(m); if (why === "hide") return "";
        var used = rows.some(function (r) { return r.m === m.id; });
        var det = why.split("|")[1] || ""; why = why.split("|")[0];
        var sub = why ? why + (det ? ' <span class="help-q" role="button" tabindex="0" data-help="' + FB.esc(det) + '" data-help-title="' + m.name + '" aria-label="Por qué">?</span>' : "") : (m.id === "balance" ? "Tiene " + FB.money(client.credit) : "");
        var tag = !why && sale ? (m.cuotas ? '<span class="tag">Cuotas</span>' : m.pct ? '<span class="tag">+' + m.pct + " %</span>" : "") : "";
        return '<button class="method ' + m.cls + (used ? " is-used" : "") + '" data-m="' + m.id + '"' + (why ? ' aria-disabled="true"' : "") + '><span class="sw">' + FB.icon(m.icon, "icon") + '</span><span style="min-width:0;flex:1"><span class="nm">' + m.name + "</span>" + (sub ? '<span class="why">' + sub + "</span>" : "") + "</span>" + tag + "</button>";
      }).join("");
      $$(".method", el).forEach(function (b) { b.addEventListener("click", function () { if (b.getAttribute("aria-disabled")) return; choose(b.dataset.m); }); });
    }
    function choose(id) {
      var x = sums(), ex = rows.filter(function (r) { return r.m === id; })[0];
      if (ex) return;
      if (rows.length === 1 && rows[0].untouched) { // R5.2: elegir otro medio cambia el efectivo por ese
        rows[0].m = id; rows[0].tendered = "";
        if (id === "balance") { rows[0].amount = Math.min(client.credit, T0); rows[0].untouched = false; }
        if (id === "account") capAccount(rows[0]);
      } else { // R5.3: con el importe tocado, propone lo que falta
        var r = { m: id, amount: Math.max(0, x.missing), cuotas: 1, tendered: "", fresh: true };
        if (id === "balance") r.amount = Math.min(client.credit, Math.max(0, x.missing));
        if (id === "account") capAccount(r);
        rows.push(r);
      }
      FB.vibrate(8); drawAll();
    }
    function capAccount(r) { var left = client.limit - (client.debt || 0); if (!FB.can("overLimit") && r.amount > left) r.amount = Math.max(0, left); }
    function color(r) { return { cash: "m-cash", debit: "m-debit", credit: "m-credit", transfer: "m-transfer", account: "m-account", balance: "m-balance" }[r.m]; }
    function drawPays() {
      $("[data-pays]", el).innerHTML = rows.map(function (r, i) {
        var m = method(r.m);
        return '<div class="pay ' + color(r) + (r.fresh ? " enter-row" : "") + '" data-i="' + i + '"><div class="r1"><span class="nm">' + FB.icon(m.icon, "icon-s") + m.name + '</span><div class="input-group"><span class="affix">$</span><input class="input num" data-f="amount" inputmode="numeric" value="' + FB.thousands(r.amount) + '" aria-label="Importe con ' + m.name + '"></div>' +
          (rows.length > 1 ? '<button class="btn btn-plain btn-icon sm" data-f="rm" aria-label="Quitar ' + m.name + '">' + FB.icon("x", "icon-s") + "</button>" : "") + "</div>" +
          '<div class="r2" data-r2></div></div>';
      }).join("");
      rows.forEach(function (r) { r.fresh = false; });
      $$(".pay", el).forEach(function (p) {
        var r = rows[+p.dataset.i], am = $('[data-f="amount"]', p);
        am.addEventListener("input", function () { r.amount = digits(am.value); r.untouched = false; if (r.m === "balance") r.amount = Math.min(r.amount, client.credit); drawTop(); updatePays(); drawCoverage(); drawInvoice(); drawFoot(); });
        am.addEventListener("blur", function () { am.value = FB.thousands(r.amount); });
        var rm = $('[data-f="rm"]', p); if (rm) rm.addEventListener("click", function () { var i = rows.indexOf(r); p.classList.add("leave-row"); setTimeout(function () { rows.splice(i, 1); drawAll(); }, 180); });
      });
      updatePays();
    }
    function updatePays() {
      $$(".pay", el).forEach(function (p) {
        var r = rows[+p.dataset.i], m = method(r.m), v = surcharge(r), box = $("[data-r2]", p), parts = [];
        if (!sale && r.m !== "cash") { box.hidden = true; return; }
        if (m.cuotas && sale) parts.push('<div class="segmented" data-cuotas>' + m.cuotas.map(function (c) { return '<button data-c="' + c[0] + '"' + (c[0] === r.cuotas ? ' class="is-selected"' : "") + ">" + c[0] + (c[1] ? " · " + c[1] + " %" : "") + "</button>"; }).join("") + "</div>");
        if (sale && (m.pct || m.cuotas)) parts.push("<span>" + (v ? "Recargo " + pctOf(r) + " % · " + FB.money(v) : "Sin recargo") + "</span>");
        if (r.m === "balance") parts.push("<span>No entra en la caja</span>");
        if (r.m === "account") parts.push("<span>Suma a lo que debe</span>");
        if (r.m === "cash") {
          var x = sums(), bad = x.tendered && x.change < 0;
          var keep = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.f === "tendered";
          if (keep && $('[data-f="tendered"]', box)) { var ch = $("[data-change]", box); ch.innerHTML = x.tendered ? (bad ? '<span class="error-text">' + FB.icon("circle-alert", "icon-s") + "Es menos de lo que paga</span>" : 'Vuelto <span class="change num">' + FB.money(x.change) + "</span>") : ""; box.closest(".pay").querySelector(".r2 .input-group").classList.toggle("is-invalid", !!bad); FB.decorate(ch); return; }
          parts.push('<label for="ch-tend" style="color:var(--ink);font-weight:700">Paga con</label><div class="input-group' + (bad ? " is-invalid" : "") + '"><span class="affix">$</span><input id="ch-tend" class="input num" data-f="tendered" inputmode="numeric" placeholder="opcional" value="' + FB.esc(r.tendered) + '"></div><span data-change>' +
            (x.tendered ? (bad ? '<span class="error-text">' + FB.icon("circle-alert", "icon-s") + "Es menos de lo que paga</span>" : 'Vuelto <span class="change num">' + FB.money(x.change) + "</span>") : "") + "</span>");
        }
        box.hidden = !parts.length; box.innerHTML = parts.join("");
        FB.decorate(box);
        $$("[data-c]", box).forEach(function (b) { b.addEventListener("click", function () { r.cuotas = +b.dataset.c; drawAll(); }); });
        var tn = $('[data-f="tendered"]', box); if (tn) tn.addEventListener("input", function () { r.tendered = tn.value; updatePays(); });
      });
    }
    function drawCoverage() {
      var x = sums(), c = $("[data-cov]", el);
      if (x.missing > 0) c.innerHTML = '<div class="coverage urgent">' + FB.icon("circle-alert", "icon") + '<span class="grow">Faltan <span class="num">' + FB.money(x.missing) + "</span></span></div>";
      else if (x.missing < 0) c.innerHTML = '<div class="coverage error">' + FB.icon("circle-x", "icon") + '<span class="grow">Te pasaste <span class="num">' + FB.money(-x.missing) + "</span>: bajá un importe</span></div>";
      else c.innerHTML = '<div class="coverage success">' + FB.icon("circle-check", "icon") + '<span class="grow">Está todo cubierto</span></div>';
      var cc = $("[data-cc]", el), acc = rows.filter(function (r) { return r.m === "account"; })[0];
      if (acc && client) {
        var left = client.limit - (client.debt || 0), over = acc.amount - left, parts = ["Debe " + FB.money(client.debt || 0) + " · límite " + FB.money(client.limit)], tone = "info";
        if (client.late) { parts.push("Atrasada: debe desde hace " + client.late + " días"); tone = "urgent"; }
        if (over > 0) { parts.push(FB.can("overLimit") ? "Se pasa " + FB.money(over) + " del límite: se cobra igual" : "Le quedan " + FB.money(left) + ": lo demás, con otro medio"); tone = "urgent"; }
        cc.innerHTML = '<div class="notice ' + tone + '">' + FB.icon("notebook-pen", "icon") + '<span class="grow">' + parts.join(". ") + ".</span></div>";
      } else cc.innerHTML = "";
    }
    function drawInvoice() {
      var box = $("[data-inv]", el);
      if (!sale) { box.innerHTML = '<div class="notice inline">' + FB.icon("receipt-text", "icon") + '<span class="grow">No se factura: lleva su recibo, que se manda por WhatsApp.</span></div>'; return; }
      var keep = document.activeElement && (document.activeElement.id === "ch-cuit" || document.activeElement.id === "ch-dni") ? document.activeElement.id : null;
      if (keep && !drawInvoice.force) return;
      drawInvoice.force = false;
      var h = '<div class="ch-invoice">';
      if (!inv.a) {
        h += '<div class="kind"><span class="tile muted">' + FB.icon("file-text", "icon") + '</span><span style="flex:1"><span class="t-row" style="display:block">Factura B</span><span class="t-detail">' + (client && client.doc ? FB.esc(client.name) + " · " + client.doc : "A consumidor final") + '</span></span><button class="btn sm" data-a="want-a">Factura A</button></div>';
        if (needDni()) h += '<div class="field"><label for="ch-dni">DNI o CUIT de quien compra</label><input id="ch-dni" class="input' + (inv.err ? " is-invalid" : "") + '" inputmode="numeric" placeholder="Sin puntos" value="' + FB.esc(inv.dni) + '"><div class="help">Pasa los ' + FB.money(ARCA) + ": ARCA pide identificarlo.</div></div>";
      } else {
        h += '<div class="kind"><span class="tile">' + FB.icon("file-text", "icon") + '</span><span class="t-row" style="flex:1">Factura A</span><button class="btn sm btn-plain" data-a="no-a">Volver a B</button></div>' +
          '<div class="field"><label for="ch-cuit">CUIT</label><div class="input-group' + (inv.err ? " is-invalid" : "") + '"><input id="ch-cuit" class="input" inputmode="numeric" placeholder="30-00000000-0" value="' + FB.esc(inv.cuit) + '">' + (inv.looking ? '<span class="affix end"><span class="spinner" style="width:16px;height:16px;border-width:2px"></span></span>' : "") + "</div>" +
          (inv.err ? '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + inv.err + "</div>" : inv.looking ? '<div class="help">Buscando en el padrón de ARCA…</div>' : "") + "</div>";
        if (inv.padron) h += '<div class="ch-padron fade-in"><span class="t-row">' + FB.esc(inv.padron.name) + '</span><span class="t-detail">' + inv.padron.address + '</span><span class="pill success" style="justify-self:start">' + inv.padron.cond + "</span></div>";
        if (inv.manual) h += '<div class="notice urgent">' + FB.icon("wifi-off", "icon") + '<span class="grow">Sin conexión: tipeá los datos. Se verifican cuando vuelva internet.</span></div><div class="field"><label for="ch-rs">Razón social</label><input id="ch-rs" class="input"></div><div class="field"><label for="ch-dom">Domicilio</label><input id="ch-dom" class="input"></div>';
      }
      box.innerHTML = h + "</div>";
      FB.decorate(box);
      var b;
      if ((b = $('[data-a="want-a"]', box))) b.addEventListener("click", function () { inv.a = true; drawInvoice.force = true; drawInvoice(); drawFoot(); });
      if ((b = $('[data-a="no-a"]', box))) b.addEventListener("click", function () { inv.a = false; inv.padron = null; inv.cuit = ""; inv.err = ""; inv.manual = false; drawInvoice.force = true; drawInvoice(); drawFoot(); });
      var dni = $("#ch-dni", box); if (dni) dni.addEventListener("input", function () { inv.dni = dni.value; inv.err = ""; dni.classList.remove("is-invalid"); drawFoot(); });
      var cu = $("#ch-cuit", box);
      if (cu) cu.addEventListener("input", function () {
        inv.cuit = cu.value; inv.err = ""; inv.padron = null;
        var d = cu.value.replace(/\D/g, "");
        if (d.length === 11) {
          cu.blur();
          if (!cuitOk(d)) { inv.err = "El CUIT está mal escrito: revisá los números."; drawInvoice.force = true; drawInvoice(); drawFoot(); return; }
          if (FB.offline()) { inv.manual = true; drawInvoice.force = true; drawInvoice(); drawFoot(); return; }
          inv.looking = true; drawInvoice.force = true; drawInvoice();
          setTimeout(function () { inv.looking = false; inv.padron = { name: "Obras del Oeste SRL", address: "Calle 12 N.º 1450, La Plata", cond: "Responsable inscripto" }; drawInvoice.force = true; drawInvoice(); drawFoot(); }, 900);
        }
        drawFoot();
      });
    }
    function reasons() {
      var x = sums();
      if (x.missing > 0) return "Faltan " + FB.money(x.missing);
      if (x.missing < 0) return "Te pasaste " + FB.money(-x.missing);
      if (!sale && T0 <= 0) return "El importe va mayor que $ 0";
      if (inv.a && !inv.padron && !inv.manual) return "Falta el CUIT de la factura A";
      if (needDni() && inv.dni.replace(/\D/g, "").length < 7) return "Falta el DNI de quien compra";
      if (x.cash && x.tendered && x.change < 0) return "«Paga con» es menos de lo que paga en efectivo";
      return "";
    }
    function drawFoot() {
      var x = sums(), btn = $('[data-a="charge"]', el), why = $("[data-why]", el), r = reasons();
      btn.innerHTML = FB.icon("banknote", "icon") + "Cobrar " + FB.money(sale ? x.final : T0);
      btn.disabled = !!r; why.hidden = !r; why.textContent = r;
    }
    function drawAll() { drawTop(); drawMethods(); drawPays(); drawCoverage(); drawInvoice.force = true; drawInvoice(); drawFoot(); }

    $('[data-a="charge"]', el).addEventListener("click", function () {
      var btn = this; if (reasons()) return;
      if (race && sale) {
        FB.busy(btn, 700, null, function () { $("[data-race]", el).innerHTML = '<div class="notice error fade-in">' + FB.icon("users", "icon") + '<div class="grow"><b>Ya la cobró Lucía Ferreyra, a las 11:40,</b> en la computadora del mostrador. No se cobra dos veces.<div class="actions"><button class="btn sm" data-close>' + (fromSale ? "Volver a Vender" : "Volver") + '</button></div></div></div>'; FB.decorate(el); $("[data-race] [data-close]", el).addEventListener("click", function () { s.close("cancel"); }); btn.disabled = true; });
        return;
      }
      var x = sums();
      FB.busy(btn, 700, "Cobrando…", function () {
        s.close("charged");
        if (sale) FB.toast("Cobraste " + FB.money(x.final) + (x.change > 0 ? " · vuelto " + FB.money(x.change) : ""), { ok: true });
        else FB.toast("Cobraste " + FB.money(T0) + " a " + FB.esc(client.name), { ok: true, undo: function () { FB.toast("Deshiciste el pago"); }, action: { label: "Enviar recibo", fn: function () { FB.openWhatsApp({ title: "Enviar el recibo", what: "Recibo de " + FB.money(T0), whatSub: client.name + " · no es factura", icon: "receipt-text", phone: client.phone, who: client.name, message: "¡Hola! Ferretería El Tornillo te manda el recibo de tu pago de " + FB.money(T0) + ": https://f.ferrebress.ar/r/8Qm2" , pdf: "recibo.pdf" }); } } });
        if (o.onCharged) o.onCharged({ final: x.final, paid: T0, change: x.change > 0 ? x.change : 0, invoiceA: inv.a });
      });
    });
    drawAll();
    return s;
  }
  window.FB_openCharge = openCharge;
  document.addEventListener("fb:ready", function () {
    window.FB.openCharge = openCharge;
    if (document.body.dataset.screen === "charge") {
      var FB = window.FB;
      FB.addState({ id: "invoice", label: "La factura", value: q.get("invoice") || "", options: [["", "Normal (ARCA pide DNI desde $ 200.000)"], ["dni", "Pasa el monto de ARCA: pide DNI"]], onChange: function (v) { FB.reloadWith("invoice", v); } });
      FB.addState({ id: "race", label: "Al cobrar", value: q.get("race") || "", options: [["", "Cobra bien"], ["other", "Otra persona ya la cobró"]], onChange: function (v) { FB.reloadWith("race", v); } });
    }
  });
  document.addEventListener("sale:ready", function () {
    if (document.body.dataset.screen !== "charge") return;
    setTimeout(function () { var b = document.querySelector('[data-act="charge"]'); if (b) b.click(); }, 380);
  });
})();
