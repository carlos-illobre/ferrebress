/* Cobrar (10 · pantalla 2, R5 y R10): FB.openCharge({mode, total, totals, client, title, onCharged}).
   mode «sale» (una venta; con o.backLabel y o.extra, un presupuesto o un pedido que se cobra en su lista), «deposit» (la seña de un pedido, sin cuenta corriente) o «account» (cobrar una
   cuenta: sin recargos ni descuentos, 13 · pantalla 4). Lo pueden usar otras pantallas tal cual. */
(function () {
  "use strict";
  var STEP = 1000;
  var METHODS = [
    { id: "cash", name: "Efectivo", icon: "banknote", key: "E", cls: "m-cash", pct: 0 },
    { id: "debit", name: "Débito", icon: "credit-card", key: "D", cls: "m-debit", pct: 5 },
    { id: "credit", name: "Crédito", icon: "credit-card", key: "C", cls: "m-credit", cuotas: [[1, 0], [3, 10], [6, 20]] },
    { id: "transfer", name: "Transferencia o QR", icon: "qr-code", key: "T", cls: "m-transfer", pct: 0 },
    { id: "account", name: "Cuenta corriente", icon: "notebook-pen", key: "U", cls: "m-account", pct: 0 },
    { id: "balance", name: "Saldo a favor", icon: "wallet", key: "S", cls: "m-balance", pct: 0 }
  ];
  var arcaMode = new URLSearchParams(location.search).get("invoice") || "normal"; // normal | dni
  var whenCharging = new URLSearchParams(location.search).get("race") || "ok";    // ok | other
  var ARCA_AMOUNT = function () { return arcaMode === "dni" ? 50000 : 200000; };

  function cuitOk(s) {
    var d = s.replace(/\D/g, ""); if (d.length !== 11) return false;
    var w = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2], sum = 0;
    for (var i = 0; i < 10; i++) sum += +d[i] * w[i];
    var v = 11 - (sum % 11); v = v === 11 ? 0 : v === 10 ? 9 : v;
    return v === +d[10];
  }

  function openCharge(o) {
    var FB = window.FB, $ = FB.$, $$ = FB.$$;
    var mode = o.mode || "sale";
    var T0 = o.total, client = o.client || null;
    /* Cobrar una cuenta (13 · pantalla 4): el importe se cambia (R7.2), se eligen ventas (R7.4) y lo que pasa
       la deuda queda a favor (R7.6). o.unpaid = [{id, date, label, left, days}], de la más vieja a la más nueva. */
    var acct = mode === "account" ? { debt: client.debt || 0, picked: [], unpaid: o.unpaid || [
      { id: "s1", date: "22/10", label: "Venta 0003-00011902", left: 40000, days: 47 },
      { id: "s2", date: "14/11", label: "Venta 0003-00012088", left: 30000, days: 24 },
      { id: "s3", date: "02/12", label: "Venta 0003-00012390", left: 15000, days: 6 }] } : null;
    var rows = [{ m: "cash", amount: T0, untouched: true, cuotas: 1, tendered: "" }];
    var invoice = { a: false, cuit: "", padron: null, looking: false, manual: { name: "", address: "", cond: "Responsable inscripto" }, dni: "" };
    if (client && client.doc && client.doc.indexOf("CUIT") === 0) { invoice.a = true; invoice.cuit = client.doc.replace("CUIT ", ""); invoice.padron = { name: client.name, address: "Calle 12 N.º 1450, La Plata", cond: "Responsable inscripto" }; }
    function method(id) { return METHODS.filter(function (m) { return m.id === id; })[0]; }
    function pctOf(r) { if (mode !== "sale") return 0; var m = method(r.m); if (m.cuotas) return m.cuotas.filter(function (c) { return c[0] === r.cuotas; })[0][1]; return m.pct; }
    // R5.5 y R3.8: el recargo va sobre el total antes del redondeo, y se redondea una sola vez al final
    // (los servicios y lo que no se redondea siguen exactos, con su parte del recargo).
    var t0 = o.totals || { roundable: T0, fixed: 0 };
    var pre = t0.roundable + t0.fixed || T0;
    function surcharge(r) { return Math.round(r.amount / T0 * pre * pctOf(r) / 100); }
    function sums() {
      var paid = rows.reduce(function (a, r) { return a + (r.amount || 0); }, 0);
      var S = rows.reduce(function (a, r) { return a + surcharge(r); }, 0);
      var sFixed = Math.round(S * t0.fixed / pre);
      var final = S ? Math.ceil((t0.roundable + S - sFixed) / STEP) * STEP + t0.fixed + sFixed : T0;
      var cash = rows.filter(function (r) { return r.m === "cash"; })[0];
      var tendered = cash && cash.tendered ? parseInt(cash.tendered.replace(/\D/g, ""), 10) : 0;
      return { paid: paid, missing: T0 - paid, S: S, extraRound: final - T0 - S, final: final, cash: cash, change: cash && tendered ? tendered - (cash.amount + surcharge(cash)) : 0, tendered: tendered };
    }
    function availability(m) {
      if (m.id === "account") {
        if (mode === "account") return "hide"; // 13 · R7.3: Efectivo, Débito, Crédito y Transferencia o QR
        if (mode !== "sale") return "No va para una seña";
        // 10 · R5.7: el motivo, en tres o cuatro palabras; el detalle, en la ayuda del medio
        if (!FB.can("salesOnAccount")) return "Falta el permiso|Hace falta «Vender en cuenta corriente».";
        if (!client) return "Elegí un cliente|Cuenta corriente necesita un cliente con la cuenta habilitada.";
        if (!client.account) return "Cuenta no habilitada|" + client.name + " no tiene la cuenta corriente habilitada: se habilita en su ficha, en Clientes.";
      }
      if (m.id === "balance") { if (!client || !client.credit) return "hide"; if (mode === "account") return "hide"; }
      return "";
    }
    function needDni() { return mode === "sale" && !invoice.a && sums().final >= ARCA_AMOUNT() && !(client && client.doc); }

    /* ---------- marcado ---------- */
    var body = FB.h('<div class="charge"><div class="charge-sum"></div><div class="charge-pay"><div class="t-label pay-title">Cómo paga <button class="help-q" data-help="#help-pay" data-help-title="Cómo paga" aria-label="Cómo se elige el medio">?</button></div><template id="help-pay"><p><b>Efectivo</b> ya está elegido por todo el total: si paga así, solo cobrá.</p><p>Tocá otro medio para cambiarlo. Para repartir entre varios, tocá uno más: propone lo que falta.</p><p>Los recargos y las cuotas salen de Administración. Lo que no se puede elegir dice por qué.</p></template><div class="methods"></div><div class="pays"></div><div class="cc-note"></div><div class="coverage"></div><div class="race"></div></div></div>');
    var foot = FB.h('<div style="display:contents"><button class="btn btn-plain" data-close>' + FB.icon("arrow-left", "icon-s") + (o.backLabel || "Volver a la venta") + ' <span class="hint">Esc</span></button>' + (o.extra ? '<button class="btn" data-a="extra" data-key="' + (o.extra.key || "L") + '">' + FB.icon(o.extra.icon || "shopping-cart", "icon-s") + o.extra.label + "</button>" : "") + '<span class="spacer"></span><span class="charge-foot-why"></span><button class="btn btn-primary lg" data-a="charge" style="min-width:250px"><span class="grow">Cobrar</span><span class="hint">Enter</span></button></div>');
    var d = FB.dialog({ size: "xl", icon: mode === "account" ? "hand-coins" : "banknote", title: o.title || "Cobrar",
      subtitle: mode === "sale" ? (o.totals ? o.totals.count + (o.totals.count === 1 ? " renglón" : " renglones") : "") + (client ? " · " + client.name : " · sin cliente") : mode === "deposit" ? "Se cobra ahora y se factura como adelanto" : "Sin recargos ni descuentos · lleva su recibo",
      body: body, foot: foot, focus: mode === "account" ? "#ch-amount" : '[data-a="charge"]', onClose: function (why) { if (why !== "charged" && why !== "extra" && mode === "sale" && !o.backLabel) FB.toast("Volviste a la venta: lo que cargaste en el cobro sigue ahí", { icon: "arrow-left" }); } });
    d.el.style.maxHeight = "740px";

    /* Cobrar una cuenta: el importe arriba (se escribe sin redibujar la caja), la cuenta y las ventas impagas */
    function applyTo() { // a qué ventas va el pago: las elegidas primero y después lo más viejo (R7.4)
      var left = T0, out = {};
      var order = acct.picked.length ? acct.unpaid.filter(function (u) { return acct.picked.indexOf(u.id) >= 0; }).concat(acct.unpaid.filter(function (u) { return acct.picked.indexOf(u.id) < 0; })) : acct.unpaid;
      order.forEach(function (u) { var x = Math.min(u.left, Math.max(0, left)); out[u.id] = x; left -= x; });
      return out;
    }
    function drawAccountSum() {
      var box = $(".charge-sum", d.el);
      if (!box.dataset.built) {
        box.dataset.built = "1";
        box.innerHTML = '<label class="t-label" for="ch-amount">Importe del pago</label>' +
          '<div class="input-group lg acct-amount"><span class="affix">$</span><input id="ch-amount" class="input num" data-key="I" inputmode="numeric" autocomplete="off" value="' + FB.thousands(T0) + '"></div>' +
          '<div class="acct-lines"></div><div class="invoice-box"><div class="t-label">Ventas impagas, de la más vieja</div><div class="acct-unpaid"></div><div class="t-detail">Tildá las que paga; si no, se cancela lo más viejo primero. No se factura: lleva su recibo.</div></div>';
        var inp = $("#ch-amount", box);
        inp.addEventListener("input", function () {
          T0 = parseInt(inp.value.replace(/\D/g, ""), 10) || 0;
          if (rows.length === 1) rows[0].amount = T0;
          drawAccountParts(); drawRows(); drawCoverage(); drawFoot();
        });
        inp.addEventListener("blur", function () { inp.value = FB.thousands(T0); });
      }
      drawAccountParts();
    }
    function drawAccountParts() {
      var box = $(".charge-sum", d.el), rest = acct.debt - T0;
      $(".acct-lines", box).innerHTML = '<div class="acc-line"><span>Debe</span><span class="v num">' + FB.money(acct.debt) + '</span></div><div class="acc-line"><span>Este pago</span><span class="v num">− ' + FB.money(T0).slice(2) + "</span></div>" +
        (rest >= 0 ? '<div class="acc-line tot"><span>' + (rest ? "Sigue debiendo" : "Queda al día") + '</span><span class="v num">' + FB.money(rest) + "</span></div>"
          : '<div class="acc-line tot"><span>Queda a favor</span><span class="v num" style="color:var(--credit-balance)">' + FB.money(-rest) + "</span></div>" +
            '<div class="notice success fade-in" style="margin-top:6px">' + FB.icon("wallet", "icon") + '<span class="grow">Paga ' + FB.money(-rest) + " más de lo que debe: queda como saldo a favor de " + FB.esc(client.name) + ".</span></div>");
      var ap = applyTo(), focused = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.u;
      $(".acct-unpaid", box).innerHTML = acct.unpaid.map(function (u) {
        var x = ap[u.id] || 0, on = acct.picked.indexOf(u.id) >= 0;
        return '<label class="check acct-u"><input type="checkbox" data-u="' + u.id + '"' + (on ? " checked" : "") + '><span class="grow"><span class="nm">' + u.date + " · " + u.label + '</span><span class="t-detail" style="display:block">Falta ' + FB.money(u.left) + " · " + u.days + " días</span></span>" +
          '<span class="paid' + (x ? " on" : "") + '">' + (x ? (x === u.left ? "Se paga" : "Paga " + FB.money(x)) : "Sigue") + "</span></label>";
      }).join("");
      FB.$$("[data-u]", box).forEach(function (c) {
        c.addEventListener("change", function () {
          var i = acct.picked.indexOf(c.dataset.u); if (c.checked && i < 0) acct.picked.push(c.dataset.u); if (!c.checked && i >= 0) acct.picked.splice(i, 1);
          T0 = acct.picked.length ? acct.unpaid.filter(function (u) { return acct.picked.indexOf(u.id) >= 0; }).reduce(function (a, u) { return a + u.left; }, 0) : acct.debt;
          $("#ch-amount", box).value = FB.thousands(T0); if (rows.length === 1) rows[0].amount = T0;
          drawAccountParts(); drawRows(); drawCoverage(); drawFoot();
          var again = $('[data-u="' + c.dataset.u + '"]', box); if (again) again.focus();
        });
      });
      if (focused) { var f = $('[data-u="' + focused + '"]', box); if (f) f.focus(); }
    }
    function drawSum() {
      if (mode === "account") { drawAccountSum(); return; }
      var s = sums(), box = $(".charge-sum", d.el), t = o.totals, lines = [];
      if (mode === "sale" && t) {
        lines.push(["Suma de los renglones", FB.money(t.sum)]);
        if (t.td) lines.push(["Descuento " + String(o.totalDisc).replace(".", ",") + " %", "− " + FB.money(t.td).slice(2)]);
        rows.forEach(function (r) { var x = surcharge(r); if (x) lines.push(["Recargo " + method(r.m).name + (r.m === "credit" ? " " + r.cuotas + " cuotas" : "") + " " + pctOf(r) + " %", FB.money(x), "sur"]); });
        if (t.rounding + s.extraRound) lines.push(["Redondeo", FB.money(t.rounding + s.extraRound)]);
      } else if (mode === "account") {
        lines.push(["Debe", FB.money(client.debt)]);
      }
      box.innerHTML = '<div class="t-label">' + (mode === "account" ? "A cobrar" : "Total a cobrar") + '</div><div class="t-total explain" data-a="explain">' + FB.moneyHtml(s.final) + "</div>" +
        lines.map(function (l) { return '<div class="acc-line ' + (l[2] || "") + '"><span>' + l[0] + '</span><span class="v num">' + l[1] + "</span></div>"; }).join("") +
        (lines.length ? '<div class="acc-line tot"><span>Total</span><span class="v num">' + FB.money(s.final) + "</span></div>" : "") +
        invoiceHtml();
      wireInvoice();
    }
    function invoiceHtml() {
      if (mode === "account") return '<div class="invoice-box"><div class="t-label">Ventas impagas, de la más vieja</div><div class="unpaid"><div><span>22/10 · Venta 0003-00011902</span><b class="num">$ 40.000</b></div><div><span>14/11 · Venta 0003-00012088</span><b class="num">$ 30.000</b></div><div><span>02/12 · Venta 0003-00012390</span><b class="num">$ 15.000</b></div></div><div class="t-detail">Si no elegís, se cancela lo más viejo primero. No se factura: lleva su recibo.</div></div>';
      if (mode === "deposit") return '<div class="invoice-box"><div class="kind">' + FB.icon("file-text", "icon") + '<span class="grow t-row">Factura B · adelanto</span></div><div class="t-detail">Al retirar, la seña se descuenta y se factura solo el resto.</div></div>';
      var s = sums();
      var h = '<div class="invoice-box">';
      if (!invoice.a) {
        h += '<div class="kind">' + FB.icon("file-text", "icon") + '<span class="grow"><span class="t-row">Factura B</span><span class="t-detail" style="display:block">' + (client && client.doc ? "A " + FB.esc(client.name) + " · " + client.doc : "A consumidor final") + '</span></span><button class="btn sm" data-a="want-a" data-key="A">Factura A</button></div>';
        if (needDni()) h += '<div class="field"><label for="ch-dni">DNI o CUIT del comprador</label><input id="ch-dni" class="input' + (invoice.dniErr ? " is-invalid" : "") + '" data-key="I" inputmode="numeric" placeholder="Sin puntos" value="' + FB.esc(invoice.dni) + '"><div class="help">La venta pasa los ' + FB.money(ARCA_AMOUNT()) + ": ARCA pide identificar a quien compra. Sin esto no se cobra.</div></div>";
      } else {
        h += '<div class="kind">' + FB.icon("file-text", "icon") + '<span class="grow t-row">Factura A</span><button class="btn sm btn-plain" data-a="no-a">Volver a B</button></div>';
        h += '<div class="field"><label for="ch-cuit">CUIT</label><div class="input-group' + (invoice.cuitErr ? " is-invalid" : "") + '"><input id="ch-cuit" class="input" inputmode="numeric" placeholder="30-00000000-0" value="' + FB.esc(invoice.cuit) + '">' + (invoice.looking ? '<span class="affix end"><span class="spinner" style="width:16px;height:16px;border-width:2px"></span></span>' : "") + "</div>" +
          (invoice.cuitErr ? '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + invoice.cuitErr + "</div>" : invoice.looking ? '<div class="help">Buscando en el padrón de ARCA…</div>' : "") + "</div>";
        if (invoice.padron) h += '<div class="padron fade-in"><span class="t-row">' + FB.esc(invoice.padron.name) + '</span><span class="t-detail">' + invoice.padron.address + '</span><span class="pill success" style="justify-self:start">' + invoice.padron.cond + '</span><span class="t-detail">Traído del padrón. ' + (client && client.doc ? "Es el cliente elegido." : "Queda guardado como cliente y elegido en la venta.") + "</span></div>";
        if (invoice.manualOpen) h += '<div class="notice urgent">' + FB.icon("wifi-off", "icon") + '<span class="grow">Sin conexión: tipeá los datos. Se verifican con el padrón cuando vuelva internet.</span></div>' +
          '<div class="field"><label for="ch-rs">Razón social</label><input id="ch-rs" class="input" value="' + FB.esc(invoice.manual.name) + '"></div><div class="field"><label for="ch-dom">Domicilio</label><input id="ch-dom" class="input" value="' + FB.esc(invoice.manual.address) + '"></div><div class="field"><label for="ch-cond">Condición frente al IVA</label><select id="ch-cond" class="select"><option>Responsable inscripto</option><option>Monotributista</option></select></div>';
      }
      return h + "</div>";
    }
    function wireInvoice() {
      var wa = $('[data-a="want-a"]', d.el); if (wa) wa.addEventListener("click", function () { invoice.a = true; draw(); setTimeout(function () { $("#ch-cuit", d.el).focus(); }, 20); });
      var na = $('[data-a="no-a"]', d.el); if (na) na.addEventListener("click", function () { invoice.a = false; invoice.padron = null; invoice.cuit = ""; invoice.cuitErr = ""; invoice.manualOpen = false; draw(); });
      var dni = $("#ch-dni", d.el); if (dni) dni.addEventListener("input", function () { invoice.dni = dni.value; invoice.dniErr = false; dni.classList.remove("is-invalid"); drawFoot(); });
      var cu = $("#ch-cuit", d.el);
      if (cu) cu.addEventListener("input", function () {
        invoice.cuit = cu.value; invoice.cuitErr = ""; invoice.padron = null;
        var digits = cu.value.replace(/\D/g, "");
        if (digits.length === 11) {
          if (!cuitOk(digits)) { invoice.cuitErr = "El CUIT está mal escrito: no cierra su dígito verificador. Revisá los números."; redrawKeepFocus("#ch-cuit"); return; }
          if (FB.offline()) { invoice.manualOpen = true; redrawKeepFocus("#ch-cuit"); return; }
          invoice.looking = true; redrawKeepFocus("#ch-cuit");
          setTimeout(function () { invoice.looking = false; invoice.padron = { name: "Obras del Oeste SRL", address: "Calle 12 N.º 1450, La Plata", cond: "Responsable inscripto" }; redrawKeepFocus("#ch-cuit"); }, 900);
        } else drawFoot();
      });
    }
    function redrawKeepFocus(sel) { draw(); var el = $(sel, d.el); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }

    function drawMethods() {
      $(".methods", d.el).innerHTML = METHODS.map(function (m) {
        var why = availability(m); if (why === "hide") return "";
        var used = rows.some(function (r) { return r.m === m.id; });
        // 1.5: el nombre y, si cambia el total, un número chico; el porqué de lo que no se puede elegir, corto
        var det = why.split("|")[1] || ""; why = why.split("|")[0];
        var sub = why ? why + (det ? ' <span class="help-q" role="button" tabindex="0" data-help="' + FB.esc(det) + '" data-help-title="' + m.name + '" aria-label="Por qué">?</span>' : "") : (m.id === "balance" ? "Hasta " + FB.money(Math.min(client.credit, T0)) : "");
        var tag = !why && mode === "sale" ? (m.cuotas ? '<span class="tag">Cuotas</span>' : m.pct ? '<span class="tag">+' + m.pct + " %</span>" : "") : "";
        return '<button class="method ' + m.cls + (used ? " is-used" : "") + '" data-m="' + m.id + '"' + (why ? ' aria-disabled="true"' : ' data-key="' + m.key + '"') + '><span class="sw">' + FB.icon(m.icon, "icon") + '</span><span class="mt"><span class="nm">' + m.name + "</span>" + (sub ? '<span class="why">' + sub + "</span>" : "") + "</span>" + tag + "</button>";
      }).join("");
      $$(".method", d.el).forEach(function (b) { b.addEventListener("click", function () { if (b.getAttribute("aria-disabled")) return; choose(b.dataset.m); }); });
    }
    function choose(id) {
      var s = sums();
      var existing = rows.filter(function (r) { return r.m === id; })[0];
      if (existing) { focusRow(rows.indexOf(existing)); return; }
      if (rows.length === 1 && rows[0].untouched) { // R5.2: elegir otro medio lo cambia por ese
        rows[0].m = id; rows[0].tendered = "";
        if (id === "balance") { rows[0].amount = Math.min(client.credit, T0); rows[0].untouched = false; }
        if (id === "account") capAccount(rows[0]);
      } else {
        var r = { m: id, amount: Math.max(0, s.missing), cuotas: 1, tendered: "" };
        if (id === "balance") r.amount = Math.min(client.credit, Math.max(0, s.missing));
        if (id === "account") capAccount(r);
        rows.push(r);
      }
      draw(); focusRow(rows.length - 1);
    }
    function capAccount(r) {
      var left = client.limit ? client.limit - (client.debt || 0) : Infinity;
      if (!FB.can("salesOverLimit") && r.amount > left) r.amount = Math.max(0, left);
    }
    function focusRow(i) { setTimeout(function () { var el = $('.pay[data-i="' + i + '"] [data-f="amount"]', d.el); if (el) { el.focus(); el.select(); } }, 20); }
    function drawRows() {
      $(".pays", d.el).innerHTML = rows.map(function (r, i) {
        var m = method(r.m), x = surcharge(r), pct = pctOf(r);
        var row2 = [];
        if (m.cuotas && mode === "sale") row2.push('<span>Cuotas</span><div class="segmented" data-f="cuotas">' + m.cuotas.map(function (c) { return '<button data-c="' + c[0] + '"' + (c[0] === r.cuotas ? ' class="is-selected"' : "") + ">" + c[0] + (c[1] ? " · " + c[1] + " %" : "") + "</button>"; }).join("") + "</div>");
        if (mode === "sale" && (pct || m.cuotas || m.pct)) row2.push("<span>" + (x ? "Recargo " + pct + " % · " + FB.money(x) : "Sin recargo") + "</span>");
        if (r.m === "cash") {
          var s = sums(); var bad = s.tendered && s.change < 0;
          row2.push('<label for="ch-tend" style="font-weight:700;color:var(--ink)">Paga con</label><div class="input-group' + (bad ? " is-invalid" : "") + '" style="width:150px"><span class="affix">$</span><input id="ch-tend" class="input num" data-key="P" data-f="tendered" inputmode="numeric" placeholder="opcional" value="' + FB.esc(r.tendered) + '"></div>' +
            (s.tendered ? (bad ? '<span class="error-text">' + FB.icon("circle-alert", "icon-s") + "Es menos de lo que paga en efectivo</span>" : '<span class="change">Vuelto <b class="num">' + FB.money(s.change) + "</b></span>") : ""));
        }
        if (r.m === "balance") row2.push("<span>Tiene " + FB.money(client.credit) + " a favor · no entra en la caja</span>");
        if (r.m === "account") row2.push("<span>Suma a lo que debe · no entra en la caja</span>");
        return '<div class="pay ' + m.cls + ' enter-row" data-i="' + i + '" style="--c:var(--' + { cash: "cash", debit: "card", credit: "card", transfer: "transfer", account: "account", balance: "credit-balance" }[r.m] + ')"><span class="bar"></span><div class="in">' +
          '<div class="row1"><span class="nm">' + FB.icon(m.icon, "icon-s") + m.name + '</span><div class="input-group"><span class="affix">$</span><input class="input num" data-f="amount" inputmode="numeric" value="' + FB.thousands(r.amount) + '" aria-label="Importe con ' + m.name + '"></div>' +
          (rows.length > 1 ? '<button class="btn btn-plain btn-icon sm" data-f="remove" aria-label="Quitar ' + m.name + '">' + FB.icon("x", "icon-s") + "</button>" : '<span style="width:34px"></span>') + "</div>" +
          (row2.length ? '<div class="row2">' + row2.join("") + "</div>" : "") + "</div></div>";
      }).join("");
      $$(".pay", d.el).forEach(function (el) {
        var i = +el.dataset.i, r = rows[i];
        var am = $('[data-f="amount"]', el);
        am.addEventListener("input", function () { r.amount = parseInt(am.value.replace(/\D/g, ""), 10) || 0; r.untouched = false; if (r.m === "balance") r.amount = Math.min(r.amount, client.credit); softRedraw(); });
        am.addEventListener("blur", function () { am.value = FB.thousands(r.amount); });
        var rm = $('[data-f="remove"]', el); if (rm) rm.addEventListener("click", function () { rows.splice(i, 1); draw(); });
        $$('[data-c]', el).forEach(function (b) { b.addEventListener("click", function () { r.cuotas = +b.dataset.c; draw(); }); });
        var tn = $('[data-f="tendered"]', el); if (tn) tn.addEventListener("input", function () { r.tendered = tn.value; softRedraw("#ch-tend"); });
      });
      // las rows que ya estaban no vuelven a entrar
      $$(".pay", d.el).forEach(function (el) { if (+el.dataset.i < drawRows.seen) el.classList.remove("enter-row"); });
      drawRows.seen = rows.length;
    }
    function softRedraw(keep) {
      var ae = document.activeElement, sel = keep, pos = ae && ae.selectionStart;
      if (!sel && ae && ae.dataset.f === "amount") sel = '.pay[data-i="' + ae.closest(".pay").dataset.i + '"] [data-f="amount"]';
      drawSum(); drawRows(); drawCoverage(); drawFoot();
      if (sel) { var el = $(sel, d.el); if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (e) { /* nada */ } } }
    }
    function drawCoverage() {
      var s = sums(), c = $(".coverage", d.el);
      if (s.missing > 0) { c.className = "coverage urgent"; c.innerHTML = FB.icon("circle-alert", "icon") + '<span class="grow">Faltan <span class="num">' + FB.money(s.missing) + "</span></span>"; }
      else if (s.missing < 0) { c.className = "coverage error"; c.innerHTML = FB.icon("circle-x", "icon") + '<span class="grow">Te pasaste <span class="num">' + FB.money(-s.missing) + "</span>: bajá algún importe</span>"; }
      else { c.className = "coverage success"; c.innerHTML = FB.icon("circle-check", "icon") + '<span class="grow">Está todo cubierto</span>' + (rows.length > 1 ? '<span class="num">' + rows.map(function (r) { return method(r.m).name + " " + FB.money(r.amount + surcharge(r)); }).join(" · ") + "</span>" : ""); }
      var cc = $(".cc-note", d.el), acc = rows.filter(function (r) { return r.m === "account"; })[0];
      if (acc && client) {
        var left = client.limit - (client.debt || 0), over = acc.amount - left;
        var parts = ["Debe " + FB.money(client.debt || 0) + " · límite " + FB.money(client.limit)];
        var tone = "info";
        if (client.late) { parts[0] = "Atrasado: debe " + FB.money(client.debt || 0) + ", lo más viejo es de hace " + client.late + " días · límite " + FB.money(client.limit); tone = "urgent"; }   // 13 · R5.6
        if (over > 0) { parts.push(FB.can("salesOverLimit") ? "Con esto se pasa " + FB.money(over) + " del límite. Se cobra igual y queda anotado." : "Le quedan " + FB.money(left) + " hasta el límite: lo demás, con otro medio."); tone = "urgent"; }
        cc.innerHTML = '<div class="notice ' + tone + '" style="margin-top:10px">' + FB.icon("notebook-pen", "icon") + '<span class="grow">' + parts.join(". ") + "</span></div>";
      } else cc.innerHTML = "";
    }
    function reasons() {
      var s = sums();
      if (mode === "account" && T0 <= 0) return "El importe tiene que ser mayor que cero";
      if (s.missing > 0) return "Faltan " + FB.money(s.missing);
      if (s.missing < 0) return "Lo cargado pasa el total";
      if (s.tendered && s.change < 0) return "«Paga con» es menos que el efectivo";
      if (needDni() && invoice.dni.replace(/\D/g, "").length < 7) return "Falta el DNI o el CUIT del comprador";
      if (invoice.a && !invoice.padron && !(invoice.manualOpen && $("#ch-rs", d.el) && $("#ch-rs", d.el).value.trim())) return invoice.looking ? "Buscando en el padrón…" : "Falta un CUIT válido para la factura A";
      return "";
    }
    function drawFoot() {
      var s = sums(), r = reasons(), b = $('[data-a="charge"]', d.el);
      $(".charge-foot-why", d.el).textContent = r;
      b.classList.toggle("is-disabled", !!r); b.setAttribute("aria-disabled", r ? "true" : "false");
      $(".grow", b).textContent = "Cobrar " + FB.money(s.final);
    }
    function draw() { drawSum(); drawMethods(); drawRows(); drawCoverage(); drawFoot(); }
    draw();

    function doCharge() {
      if (reasons()) { var w = $(".charge-foot-why", d.el); w.classList.remove("fade-in"); void w.offsetWidth; w.classList.add("fade-in"); return; }
      if (whenCharging === "other" && mode === "sale") {
        $(".race", d.el).innerHTML = '<div class="notice error fade-in" style="margin-top:10px">' + FB.icon("circle-x", "icon") + '<div class="grow"><b>Esta venta ya la cobró Tomás Rivas</b>, desde el Moto G54, a las 11:07. No se cobró dos veces.<div class="actions"><button class="btn sm" data-a="back">Volver a Vender</button></div></div></div>';
        $('[data-a="back"]', d.el).addEventListener("click", function () { d.close("charged"); if (o.onCharged) o.onCharged({ total: sums().final, change: 0, alreadyCharged: true }); });
        return;
      }
      var s = sums();
      d.close("charged");
      if (o.onCharged) o.onCharged({ total: s.final, change: s.change > 0 ? s.change : 0, invoiceType: invoice.a ? "A" : "B", rows: rows, applied: acct ? applyTo() : null, credit: acct ? Math.max(0, T0 - acct.debt) : 0 });
    }
    $('[data-a="charge"]', d.el).addEventListener("click", doCharge);
    // o.extra: un botón más al pie, como «Llevar a Vender» de un presupuesto o un pedido (10 · R17.8, R18.8)
    var ex0 = $('[data-a="extra"]', d.el); if (ex0) ex0.addEventListener("click", function () { d.close("extra"); o.extra.fn(); });
    d.el.addEventListener("click", function (e) {
      var ex = e.target.closest('[data-a="explain"]');
      if (ex) { var s = sums(); FB.explain(ex, { lines: [["Total de la venta", FB.money(T0)], ["Recargos por medio de pago", FB.money(s.S)], ["Redondeo de los recargos", FB.money(s.extraRound)]], total: ["A cobrar", FB.money(s.final)] }); }
    });
    d.el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.altKey && e.target.tagName !== "BUTTON" && e.target.tagName !== "SELECT") { e.preventDefault(); doCharge(); }
    });
    return d;
  }

  document.addEventListener("sale:ready", function () { if (document.body.dataset.screen === "charge") setTimeout(function () { window.SALE.charge(); }, 350); });
  window.addEventListener("load", function () { if (!window.FB) return; window.FB.openCharge = openCharge; });
  document.addEventListener("fb:ready", function () {
    window.FB.openCharge = openCharge;
    window.FB.addState({ id: "invoice", label: "La factura (Cobrar)", value: arcaMode, options: [["normal", "Total por debajo del monto de ARCA"], ["dni", "Total sobre el monto: pide el DNI"]], onChange: function (v) { arcaMode = v; } });
    window.FB.addState({ id: "race", label: "Al tocar «Cobrar»", value: whenCharging, options: [["ok", "Se cobra"], ["other", "Otra persona ya la cobró"]], onChange: function (v) { whenCharging = v; } });
  });
})();
