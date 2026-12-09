/* Versión 2 · La ficha del cliente (13 · pantalla 2): lo que es igual en los dos dispositivos. Cada dispositivo arma su
   marco y su forma de mostrar las partes; acá están el contenido de cada parte y lo que se abre encima.
     var cf = FB2.customerFile(c, refresh)
     cf.part("data" | "account" | "credit" | "payments" | "purchases")  el HTML de la parte
     cf.wire(root)                                                       conecta lo que se toca en esa parte
     cf.items()                                                          el «…» de la ficha (00 · R2.14)
     cf.pay()                                                            «Cobrar» (pantalla 4)
     cf.whyBalance(anchor)                                               de dónde sale el saldo (R5.8)
   Necesita sales-records.js, charge.js y customer-sheets.js. Solo cambia los datos en la memoria de la página. */
(function () {
  "use strict";
  var D = window.D2, DE = window.DE, DEV = FB2.device, money = FB2.money, icon = FB2.icon, esc = FB2.esc, big = DEV === "desktop";
  var ADMIN = "Administrar clientes", PAY = "Cobrar cuentas corrientes", BACK = "Devolver saldo a favor";

  function customerFile(c, refresh) {
    var admin = FB2.can(ADMIN), erased = !!c.erased;
    function net() { return FB2.netOk(); }
    function locked() { return !admin || erased || FB2.offline(); }

    /* ---------------- Las partes ---------------- */
    /* Sin «Ver clientes» (13 · R1.2): solo el nombre, el teléfono y el saldo */
    var sees = FB2.can("Ver clientes") || admin;
    function part(p) {
      if (!sees && (p === "data" || p === "purchases")) return limitedPart(p);
      return { data: dataPart, account: accountPart, credit: creditPart, payments: paymentsPart, purchases: purchasesPart }[p]();
    }
    function limitedPart(p) {
      var bal = c.debt ? "Debe " + money(c.debt) : c.credit ? "A favor " + money(c.credit) : "Al día";
      return (p === "data" ? '<div class="cf-kvs"><div class="rc-kv"><span>Nombre</span><b>' + esc(c.name) + '</b></div><div class="rc-kv"><span>Teléfono</span><b>' + (c.phone ? esc(c.phone) : "—") + '</b></div><div class="rc-kv"><span>Saldo</span><b>' + bal + "</b></div></div>" : "") +
        '<div class="msgbar neutral">' + icon("lock-closed") + '<span class="grow">' + (big ? "Sin «Ver clientes» se ven solo el nombre, el teléfono y el saldo. " + (p === "purchases" ? "Sus compras las ve quien tiene ese permiso." : "El domicilio, el documento y la nota los ve quien tiene ese permiso.") : "Solo nombre, teléfono y saldo") + "</span></div>";
    }

    function dataPart() {
      if (erased) return '<div class="empty"><div class="art">' + icon("eye-off") + "</div><h3>Se borraron sus datos</h3><p>Lo pidió el cliente. Sus ventas y sus pagos quedaron a nombre de «Cliente borrado»; las facturas ya emitidas no cambiaron.</p></div>";
      var off = FB2.offline();
      var F = [["name", "Nombre", c.name, { req: true }], ["phone", "Teléfono", c.phone, { ph: "11 5555-0000", tel: true }], ["doc", "DNI o CUIT", c.doc, { ph: "20-12345678-3" }], ["iva", "Condición frente al IVA", c.iva || "Consumidor final", { select: ["Consumidor final", "Monotributista", "Responsable inscripto", "Exento"] }],
        ["razon", "Razón social", c.razon, { ph: "Si es una empresa" }], ["address", "Domicilio", c.address, { ph: "Calle, número y localidad", wide: true, local: true }], ["email", "Correo", c.email, { ph: "nombre@ejemplo.com", local: true }], ["note", "Nota", c.note, { ph: "Lo que conviene saber al atenderlo", wide: true, area: true, local: true }]];
      if (locked()) {
        return (off ? '<div class="msgbar">' + icon("wifi-off") + '<span class="grow">' + (big ? "Sin conexión: se ven los datos guardados en el dispositivo. El domicilio, el correo y la nota no se guardan." : "Sin conexión") + "</span></div>" : !admin ? '<p class="hint">' + icon("lock-closed", "ic-16") + " Para cambiar los datos hace falta «Administrar clientes».</p>" : "") +
          '<div class="cf-kvs">' + F.map(function (f) { var v = off && f[3].local ? null : f[2]; return '<div class="rc-kv"><span>' + f[1] + "</span><b>" + (v ? esc(v) : '<span class="hint">' + (off && f[3].local ? "Se ve con conexión" : "—") + "</span>") + "</b></div>"; }).join("") + "</div>";
      }
      return (big ? '<p class="hint cf-note">' + icon("info", "ic-16") + " Cada dato se guarda al cambiarlo, con «Deshacer». Con Tab pasás de uno a otro.</p>" : "") + '<div class="cf-form">' + F.map(function (f) {
        var o = f[3], id = "cf-" + f[0];
        return '<div class="field' + (o.wide ? " wide" : "") + '"><label for="' + id + '">' + f[1] + (o.req ? ' <span style="color:var(--bad)">*</span>' : "") + "</label>" +
          (o.select ? '<div class="input' + (big ? "" : " touch") + '"><select id="' + id + '" data-f="' + f[0] + '">' + o.select.map(function (x) { return "<option" + (x === f[2] ? " selected" : "") + ">" + x + "</option>"; }).join("") + "</select></div>"
            : o.area ? '<div class="input area' + (big ? "" : " touch") + '"><textarea id="' + id + '" data-f="' + f[0] + '" rows="2" placeholder="' + esc(o.ph) + '">' + esc(f[2] || "") + "</textarea></div>"
              : '<div class="input' + (big ? "" : " touch") + '"><input id="' + id + '" data-f="' + f[0] + '"' + (o.tel ? ' inputmode="tel"' : "") + ' placeholder="' + esc(o.ph || "") + '" value="' + esc(f[2] || "") + '"></div>') +
          '<span class="err" data-err="' + f[0] + '" hidden></span></div>';
      }).join("") + "</div>" + (big ? '<p class="hint">Cliente desde ' + (c.since || "08/2025") + ".</p>" : "");
    }

    function accountPart() {
      var prior = c.prior, h = "";
      if (!c.account && c.debt) h += '<div class="msgbar warn">' + icon("warning") + '<span class="grow"><b>No tiene la cuenta corriente habilitada, pero debe ' + money(c.debt) + ".</b>" + (big ? " No se le vende en cuenta corriente; la deuda se cobra igual." : "") + "</span></div>";
      h += '<div class="cf-acc">' + [["Cuenta corriente", c.account ? '<span class="tag ok">' + icon("checkmark-circle") + "Habilitada</span>" : '<span class="tag">No habilitada</span>'],
        ["Límite", c.account ? (c.limit ? money(c.limit) : "Sin límite") : "—"], ["Le queda", c.account && c.limit ? '<span class="' + (c.limit - c.debt < 0 ? "cf-bad" : "") + '">' + money(c.limit - c.debt) + "</span>" : "—"], ["Descuento", c.discount ? c.discount + " %" : "No tiene"]]
        .map(function (x) { return "<div><span class=\"hint\">" + x[0] + "</span><b>" + x[1] + "</b></div>"; }).join("") + "</div>";
      if (c.debt) {
        h += '<div class="rc-sec"><div class="rc-sec-h"><h3>Antigüedad de la deuda</h3>' + (big ? '<span class="hint">Tramos fijos</span>' : "") + '</div><div class="aging">' + [["Hasta 30 días", 0], ["31 a 60", 1], ["Más de 60", 2]].map(function (x) { return '<div class="' + (c.aging[x[1]] && x[1] ? "on" + (x[1] === 2 ? " bad" : "") : "") + '"><span class="hint">' + x[0] + '</span><b class="money">' + money(c.aging[x[1]]) + "</b></div>"; }).join("") + "</div></div>";
      }
      h += '<div class="rc-sec"><h3>Ventas impagas</h3>';
      if (!c.unpaid.length && !(prior && !prior.paid && !prior.annulled)) h += '<p class="hint">No debe nada.' + (c.zeroAt ? " Pagó todo el " + c.zeroAt + "." : "") + "</p>";
      else h += '<div class="cf-tab' + (big ? "" : " ph") + '">' + (big ? '<div class="th"><span>Fecha</span><span>Factura</span><span class="r">Importe</span><span class="r">Falta</span><span class="r">Días</span><span></span></div>' : "") +
        c.unpaid.map(function (u) { var late = u.days > D.LATE_DAYS; return big ? '<div><span>' + u.date + '</span><span><button class="link" data-go="today-sales">' + esc(u.inv) + '</button></span><span class="r money">' + money(u.amount) + '</span><b class="r money">' + money(u.left) + '</b><span class="r">' + (late ? '<span class="tag bad">' + u.days + "</span>" : u.days) + "</span><span></span></div>"
          : '<div><span class="d"><b>' + esc(u.inv) + '</b><span class="hint">' + u.date + " · " + u.days + " días" + (u.left < u.amount ? " · de " + money(u.amount) : "") + '</span></span><b class="money' + (late ? " cf-bad" : "") + '">' + money(u.left) + "</b></div>"; }).join("") + "</div>";
      if (prior) {
        var pd = prior.annulled ? ' class="cf-annul"' : "";
        h += '<div class="cf-prior"' + "" + '><div' + pd + '><span class="d"><b>Deuda anterior</b><span class="hint">Del ' + prior.date + (prior.paid ? " · pagada" : "") + (prior.annulled ? " · anulada por " + esc(prior.annulled.by) + ": «" + esc(prior.annulled.why) + "»" : "") + '</span></span><b class="money">' + money(prior.amount) + "</b>" +
          (admin && !prior.annulled ? '<button class="dots-btn" data-a="prior-dots" aria-label="Más de la deuda anterior">' + icon("more-horizontal") + "</button>" : "<span></span>") + "</div></div>";
      }
      h += "</div>";
      return h;
    }

    function creditPart() {
      var moves = c.creditMoves || [];
      return '<div class="rc-big cf-cr"><div><span class="hint">Saldo a favor</span><div class="v money">' + money(c.credit) + "</div></div>" +
        (FB2.can(BACK) && c.credit ? '<button class="btn" data-a="refund" data-net' + (big ? ' data-key="V"' : "") + ">" + icon("money-hand") + "Devolver en efectivo</button>" : "") + "</div>" +
        (big ? '<p class="hint">Se usa solo al comprar: en Cobrar aparece como medio de pago. Se aplica solo a una deuda nueva.</p>' : "") +
        '<div class="rc-sec"><h3>Sumas y restas</h3>' + (moves.length ? '<div class="cf-tab ph">' + moves.map(function (m) { return '<div><span class="d"><b>' + esc(m[1]) + '</b><span class="hint">' + m[0] + '</span></span><b class="money ' + (m[2] > 0 ? "cf-ok" : "") + '">' + (m[2] > 0 ? "+ " : "") + money(m[2]) + "</b></div>"; }).join("") + "</div>" : '<p class="hint">Nunca tuvo saldo a favor.</p>') + "</div>";
    }

    function paymentsPart() {
      if (!c.payments.length) return '<div class="empty"><div class="art">' + icon("receipt-money") + "</div><h3>Todavía no pagó nada</h3><p>" + (c.debt ? "Cuando le cobres, cada pago queda acá con su recibo." : "") + "</p></div>";
      return '<div class="cf-pays">' + c.payments.map(function (p) {
        return '<div class="cf-pay' + (p.annulled ? " cf-annul" : "") + (p.unsent ? " unsent" : "") + '"><span class="rc-ic sm">' + icon("receipt-money") + '</span><div class="grow"><b class="money">' + money(p.amount) + '</b><span class="hint">' + p.date + " · " + esc(p.methods) + (big ? " · cobró " + esc(p.by) : "") + "</span>" +
          '<span class="hint">' + (p.annulled ? "Anulado: «" + esc(p.annulled) + "»" : "Se aplicó a " + esc(p.to)) + "</span>" + (p.unsent ? '<span class="tag">' + icon("cloud-off") + "Sin mandar</span>" : "") + "</div>" +
          (p.annulled ? '<span class="tag">Anulado</span>' : '<button class="dots-btn" data-pay-dots="' + p.id + '" aria-label="Más del pago">' + icon("more-horizontal") + "</button>") + "</div>";
      }).join("") + "</div>";
    }

    function purchasesPart() {
      if (FB2.offline()) return '<div class="msgbar">' + icon("wifi-off") + '<span class="grow">Las compras se ven con conexión.</span></div>';
      var sales = DE.salesOf(c.id), quotes = DE.QUOTES.filter(function (q) { return q.cust === c.id; }), orders = DE.ORDERS.filter(function (o) { return o.cust === c.id; });
      var rows = sales.map(function (s) { return ["receipt", (s.date || "Hoy") + " " + (s.time || ""), "Venta " + s.inv, money(s.total), "today-sales"]; })
        .concat(c.unpaid.map(function (u) { return ["receipt", u.date, "Venta " + u.inv, money(u.amount), "today-sales"]; }))
        .concat(quotes.map(function (q) { return ["document-text", q.date, "Presupuesto " + q.n + " · " + DE.Q_STATE[q.state][0], money(q.total), "quotes"]; }))
        .concat(orders.map(function (o) { return ["clipboard-task", o.date, "Pedido " + o.n + " · " + DE.O_STATE[o.state][0], o.deposit ? "Seña " + money(o.deposit) : "", "customer-orders"]; }));
      return '<div class="rc-sec"><h3>Ventas, presupuestos y pedidos</h3>' + (rows.length ? '<div class="cf-tab ph">' + rows.map(function (r) { return '<div class="cf-go" data-go="' + r[4] + '"><span class="d"><b>' + icon(r[0], "ic-16") + " " + esc(r[2]) + '</b><span class="hint">' + r[1] + '</span></span><b class="money">' + r[3] + "</b></div>"; }).join("") + "</div>" : '<p class="hint">Todavía no le vendimos nada con su nombre.</p>') + "</div>" +
        (c.top.length ? '<div class="rc-sec"><h3>Lo que más compra</h3><div class="cf-top">' + c.top.map(function (t, i) { return '<div><span class="n">' + (i + 1) + '</span><span class="grow">' + esc(t[0]) + '</span><b>' + t[1] + " un.</b></div>"; }).join("") + "</div></div>" : "");
    }

    /* ---------------- Lo que se toca ---------------- */
    function wire(root) {
      FB2.wireGo(root); FB2.iconize(root);
      FB2.$$("[data-f]", root).forEach(function (el) { el.dataset.old = el.value; el.addEventListener("change", function () { saveField(el); }); });
      var b;
      if ((b = root.querySelector("[data-a=refund]"))) b.onclick = refund;
      if ((b = root.querySelector("[data-a=prior-dots]"))) b.onclick = function (e) { FB2.menu(e.currentTarget, [{ label: "Anular la deuda anterior…", icon: "dismiss-circle", key: "A", danger: true, net: true, act: annulPrior }]); };
      FB2.$$("[data-pay-dots]", root).forEach(function (x) { x.onclick = function (e) { var p = c.payments.filter(function (y) { return y.id === x.dataset.payDots; })[0]; FB2.menu(e.currentTarget, [
        { label: "Mandar de nuevo el recibo", icon: "send", key: "M", net: true, disabled: !c.phone && false, act: function () { DE.whatsapp(c.phone || "Tipealo al mandar", "Recibo de " + D.BUSINESS.name + ": pagaste " + money(p.amount) + " el " + p.date + ". Te queda un saldo de " + money(c.debt) + ".\nferrebress.example/r/" + p.id); } },
        { label: "Anular el pago…", icon: "dismiss-circle", key: "A", danger: true, net: true, perm: PAY, act: function () { annulPay(p); } }]); }; });
    }
    function err(el, msg) { var e = el.closest(".field").querySelector("[data-err]"); e.textContent = msg || ""; e.hidden = !msg; el.closest(".input").classList.toggle("invalid", !!msg); }
    function saveField(el) {
      var k = el.dataset.f, v = el.value.trim(), old = el.dataset.old, n = D.norm;
      if (!net()) { el.value = old; FB2.toast("Cambiar datos necesita conexión.", { kind: "warn" }); return; }
      if (k === "name" && !v) { err(el, "El nombre no puede quedar vacío."); return; }
      if (k === "phone" && v) { var o = DE.CUSTOMERS.filter(function (x) { return x !== c && n(x.phone).replace(/\D/g, "") === n(v).replace(/\D/g, ""); })[0]; if (o) { err(el, "Ese teléfono ya lo tiene " + o.name + "."); return; } }
      if (k === "name") { var o2 = DE.CUSTOMERS.filter(function (x) { return x !== c && n(x.name) === n(v); })[0]; if (o2) { err(el, "Ya hay un cliente con ese nombre: " + o2.name + " (" + (o2.phone || "sin teléfono") + "). Si es el mismo, unilos desde el «…»."); return; } }
      if (k === "doc" && v) { var d = v.replace(/\D/g, ""); if (!(d.length === 7 || d.length === 8 || d.length === 11)) { err(el, "No es un DNI (7 u 8 números) ni un CUIT (11)."); return; } if (d.length === 11 && d.slice(-1) === "0") { err(el, "Ese CUIT no vale: el último número no coincide."); return; }
        var o3 = DE.CUSTOMERS.filter(function (x) { return x !== c && (x.doc || "").replace(/\D/g, "") === d; })[0]; if (o3) { err(el, "Ese CUIT ya lo tiene " + o3.name + "."); return; } }
      if (k === "email" && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { err(el, "Falta algo en el correo: nombre@ejemplo.com."); return; }
      err(el, ""); if (v === old) return;
      c[k] = v; el.dataset.old = v;
      var lab = el.closest(".field").querySelector("label").textContent.replace("*", "").trim();
      FB2.toast("Se guardó «" + lab + "».", { undo: function () { c[k] = old; el.value = old; el.dataset.old = old; if (k === "name" || k === "phone") refresh("data"); } });
      if (k === "name" || k === "phone") refresh("data", true);
    }

    function pay() {
      if (!c.debt) { FB2.toast(esc(c.name) + " no debe nada" + (c.credit ? ": tiene " + money(c.credit) + " a favor." : "."), { kind: "info" }); return; }
      FB2.openCharge({ mode: "account", customer: c, onDone: function (r) {
        var paid = Math.min(c.debt, r.total || c.debt), left = paid; c.unpaid.forEach(function (u) { var x = Math.min(u.left, left); u.left -= x; left -= x; });
        c.unpaid = c.unpaid.filter(function (u) { return u.left > 0; }); c.debt -= paid; c.aging = [0, 0, 0]; c.unpaid.forEach(function (u) { c.aging[u.days <= 30 ? 0 : u.days <= 60 ? 1 : 2] += u.left; });
        c.late = c.unpaid.length && c.unpaid[0].days > D.LATE_DAYS ? c.unpaid[0].days : 0;
        c.payments.unshift({ id: "pn", date: "08/12", amount: paid, methods: r.methods || "Efectivo", by: FB2.PEOPLE[FB2.S.who].name, to: "lo más viejo primero", unsent: FB2.offline() });
        refresh("payments"); FB2.toast("Cobrado " + money(paid) + "." + (FB2.offline() ? " Sale el recibo al volver la conexión." : " Se le mandó el recibo."), { undo: function () { FB2.toast("Pago deshecho.", {}); } });
      } });
    }

    function refund() {
      if (!net()) { FB2.toast("Devolver saldo a favor necesita conexión.", { kind: "warn" }); return; }
      var d = FB2.dialog({ title: "Devolver saldo a favor", icon: "money-hand", body: (big ? '<p class="muted" style="margin-bottom:12px">Sale en efectivo de la caja abierta y resta de lo esperado. Tiene ' + money(c.credit) + " a favor.</p>" : "") +
        '<div class="field"><label for="rf-amt">Importe</label><div class="input lg">$<input id="rf-amt" inputmode="numeric" value="' + money(c.credit).replace("$ ", "") + '"></div><span class="err" id="rf-err" hidden></span></div>',
        foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-ok>Devolver ' + money(c.credit) + "</button>" });
      var i = d.el.querySelector("#rf-amt"), ok = d.el.querySelector("[data-ok]"), e = d.el.querySelector("#rf-err");
      function val() { return +(i.value.replace(/\D/g, "")) || 0; }
      i.oninput = function () { var v = val(); e.hidden = v <= c.credit && v > 0; e.textContent = v > c.credit ? "No puede ser más de lo que tiene: " + money(c.credit) + "." : "Poné un importe."; ok.disabled = !e.hidden; ok.textContent = "Devolver " + money(v); };
      setTimeout(function () { i.select(); }, 40);
      ok.onclick = function () { var v = val(), before = c.credit; d.close(); c.credit -= v; c.creditMoves.push(["08/12", "Devuelto en efectivo", -v]); refresh("credit"); FB2.toast("Devolviste " + money(v) + " en efectivo.", { undo: function () { c.credit = before; c.creditMoves.pop(); refresh("credit"); } }); };
    }

    function annulPay(p) {
      var cash = /Efectivo/.test(p.methods), closed = p.date !== "08/12", cred = p.leftCredit || 0;
      if (cred && c.credit < cred) { FB2.dialog({ title: "No se puede anular este pago", icon: "error-circle", body: "<p>Dejó " + money(cred) + " a favor y ahora tiene " + money(c.credit) + ": ya se usó una parte. Para anularlo, primero tendría que volver a tener ese saldo.</p>", foot: '<button class="btn primary" data-close>Entendido</button>' }); return; }
      var d = FB2.dialog({ title: "Anular el pago de " + money(p.amount), icon: "dismiss-circle", body: '<div class="rc-tl" style="margin-bottom:12px">' +
        [["arrow-undo", "La deuda vuelve como estaba: " + esc(p.to) + "."], closed ? (cash ? ["drawer", "Su caja ya se cerró: queda un «Ajuste de caja» de " + money(p.amount) + " en la caja abierta."] : ["warning", "Su caja ya se cerró: hay que devolverlo afuera («Devolver la transferencia») y queda informado en el cierre siguiente."]) : ["drawer", "Deja de contar en la caja de hoy."]].map(function (x) { return "<div>" + icon(x[0]) + "<span>" + x[1] + "</span></div>"; }).join("") + "</div>" +
        '<div class="field"><label for="ap-why">Motivo <span style="color:var(--bad)">*</span></label><div class="input"><input id="ap-why" placeholder="Por ejemplo: se cargó dos veces"></div></div>' + (closed && !cash ? '<label class="check" style="margin-top:10px;display:flex;gap:8px;align-items:center"><input type="checkbox" id="ap-done"> Ya lo devolví afuera</label>' : ""),
        foot: '<button class="btn" data-close>Volver</button><button class="btn primary" data-ok disabled>Anular el pago</button>' });
      var w = d.el.querySelector("#ap-why"), ok = d.el.querySelector("[data-ok]"); ok.style.background = "var(--bad)";
      w.oninput = function () { ok.disabled = !w.value.trim(); }; setTimeout(function () { w.focus(); }, 40);
      ok.onclick = function () { d.close(); p.annulled = w.value.trim() + " · " + FB2.PEOPLE[FB2.S.who].name; c.debt += p.amount; refresh("payments"); FB2.toast("Pago anulado. La deuda volvió a " + money(c.debt) + ".", {}); };
    }

    function annulPrior() {
      var p = c.prior, paid = p.paid ? p.amount : 0, first = c.unpaid[0];
      var toOther = Math.min(paid, c.debt), toCredit = paid - toOther;
      var d = FB2.dialog({ title: "Anular la deuda anterior", icon: "dismiss-circle", body: '<p class="muted" style="margin-bottom:12px">Deja de contar en la deuda y queda a la vista como anulada. No se cambia: si estaba mal, se anula y se carga otra.</p>' +
        (paid ? '<div class="msgbar warn" style="margin-bottom:12px">' + icon("info") + '<span class="grow">Ya se le pagaron ' + money(paid) + ". " + (toOther ? money(toOther) + " pasan a las otras ventas impagas, lo más viejo primero" + (first ? " (" + esc(first.inv) + ")" : "") : "") + (toCredit ? (toOther ? " y " : "") + money(toCredit) + " quedan como saldo a favor" : "") + ".</span></div>" : "") +
        '<div class="field"><label for="pr-why">Motivo <span style="color:var(--bad)">*</span></label><div class="input"><input id="pr-why" placeholder="Por ejemplo: el importe estaba mal"></div></div>',
        foot: '<button class="btn" data-close>Volver</button><button class="btn primary" data-ok disabled>Anular la deuda anterior</button>' });
      var w = d.el.querySelector("#pr-why"), ok = d.el.querySelector("[data-ok]"); ok.style.background = "var(--bad)";
      w.oninput = function () { ok.disabled = !w.value.trim(); }; setTimeout(function () { w.focus(); }, 40);
      ok.onclick = function () { d.close(); p.annulled = { by: FB2.PEOPLE[FB2.S.who].name, why: w.value.trim() }; if (toOther && first) first.left = Math.max(0, first.left - toOther); c.debt -= toOther; c.credit += toCredit; refresh("account"); FB2.toast("Se anuló la deuda anterior.", {}); };
    }

    function ask(title, ic, label, value, hint, check, done) {
      var d = FB2.dialog({ title: title, icon: ic, body: '<div class="field"><label for="ak-v">' + label + '</label><div class="input lg"><input id="ak-v" inputmode="decimal" value="' + esc(value) + '"></div>' + (hint ? '<span class="hint">' + hint + "</span>" : "") + '<span class="err" id="ak-err" hidden></span></div><div class="ak-warn"></div>',
        foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-ok>Guardar</button>' });
      var i = d.el.querySelector("#ak-v"), e = d.el.querySelector("#ak-err"), ok = d.el.querySelector("[data-ok]"), wb = d.el.querySelector(".ak-warn");
      function run() { var r = check(i.value.trim()); e.textContent = r.err || ""; e.hidden = !r.err; ok.disabled = !!r.err; wb.innerHTML = r.warn ? '<div class="msgbar warn" style="margin-top:10px">' + icon("warning") + '<span class="grow">' + r.warn + "</span></div>" : ""; FB2.iconize(wb); return r; }
      i.oninput = run; run(); setTimeout(function () { i.select(); }, 40);
      ok.onclick = function () { var r = run(); if (r.err) return; d.close(); done(r.v); };
    }
    function setLimit() {
      ask("Límite de deuda", "wallet", "Límite", c.limit ? money(c.limit).replace("$ ", "") : "", "Vacío es «sin límite». Pasarse avisa y no frena.", function (s) {
        if (!s) return { v: null }; var v = +s.replace(/\./g, "").replace(",", "."); if (!(v > 0)) return { err: "Tiene que ser un importe mayor que cero, o vacío." };
        return { v: v, warn: v < c.debt ? "Ya debe " + money(c.debt) + ", más que el límite: no se le vende en cuenta corriente sin «Vender sobre el límite»." : "" };
      }, function (v) { var old = c.limit; c.limit = v; refresh("account"); FB2.toast(v ? "Límite: " + money(v) + "." : "Quedó sin límite.", { undo: function () { c.limit = old; refresh("account"); } }); });
    }
    function setDiscount() {
      ask("Descuento del cliente", "tag", "Descuento (%)", c.discount ? String(c.discount).replace(".", ",") : "", "Se aplica al elegirlo en la venta, solo a los precios calculados. Vacío, no tiene.", function (s) {
        if (!s) return { v: null }; if (!/^\d+([.,]\d{1,2})?$/.test(s)) return { err: "Un número con hasta dos decimales, por ejemplo 5 o 7,5." }; var v = +s.replace(",", ".");
        if (!(v > 0 && v < 100)) return { err: "Tiene que ser mayor que 0 y menor que 100." }; return { v: v };
      }, function (v) { var old = c.discount; c.discount = v; refresh("account"); FB2.toast(v ? "Descuento: " + String(v).replace(".", ",") + " %." : "Sin descuento.", { undo: function () { c.discount = old; refresh("account"); } }); });
    }
    function loadPrior() {
      var d = FB2.dialog({ title: "Cargar la deuda anterior", icon: "history", body: (big ? '<p class="muted" style="margin-bottom:12px">Lo que debía antes de usar el sistema. Cuenta como una venta impaga más, con su fecha, y se cobra como las demás.</p>' : "") +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div class="field"><label for="pd-d">Desde cuándo</label><div class="input">' + icon("calendar") + '<input id="pd-d" value="01/03/2026"></div></div><div class="field"><label for="pd-a">Importe</label><div class="input">$<input id="pd-a" inputmode="numeric" placeholder="0"></div></div></div>',
        foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-ok>Cargar</button>' });
      d.el.querySelector("[data-ok]").onclick = function () { var a = +(d.el.querySelector("#pd-a").value.replace(/\D/g, "")) || 0; if (!a) { FB2.toast("Poné el importe.", { kind: "warn" }); return; } d.close(); c.prior = { date: d.el.querySelector("#pd-d").value, amount: a, left: a }; c.unpaid.unshift({ days: 282, date: c.prior.date, label: "Deuda anterior", inv: "Deuda anterior", amount: a, left: a }); c.debt += a; c.aging[2] += a; refresh("account"); FB2.toast("Se cargó la deuda anterior de " + money(a) + ".", {}); };
    }
    function toggleAccount() {
      if (c.account) {
        FB2.confirm({ title: "¿Quitarle la cuenta corriente?", icon: "wallet", text: (c.debt ? "<b>Debe " + money(c.debt) + "</b> y sigue debiendo: la deuda se ve, cuenta para el atraso y se cobra como siempre. " : "") + "Desde ahora no se le vende en cuenta corriente. Si se la volvés a habilitar, sigue con lo que debía.", ok: "Quitar la cuenta", cancel: "Volver" })
          .then(function (y) { if (!y) return; c.account = false; refresh("account"); FB2.toast("Se le quitó la cuenta corriente.", { undo: function () { c.account = true; refresh("account"); } }); });
      } else { c.account = true; refresh("account"); FB2.toast("Cuenta corriente habilitada" + (c.debt ? ", con la deuda que tenía." : "."), { undo: function () { c.account = false; refresh("account"); }, action: ["Poner el límite", setLimit] }); }
    }
    function goneToggle() {
      if (c.gone) { c.gone = null; refresh(); FB2.toast("Se reactivó: vuelve a la lista y a la venta con todo lo suyo.", {}); return; }
      FB2.confirm({ title: "¿Dar de baja a " + esc(c.name) + "?", icon: "dismiss-circle", text: (c.debt ? "<b>Debe " + money(c.debt) + ".</b> Se le sigue cobrando desde el filtro «Dados de baja con deuda o saldo». " : c.credit ? "<b>Tiene " + money(c.credit) + " a favor.</b> Se le puede devolver desde el filtro «Dados de baja con deuda o saldo». " : "") + "Deja de aparecer en la lista y en la venta. Se puede reactivar.", ok: "Dar de baja", cancel: "Volver", danger: true })
        .then(function (y) { if (!y) return; c.gone = "08/12"; refresh(); FB2.toast("Se dio de baja.", { undo: function () { c.gone = null; refresh(); } }); });
    }
    function erase() {
      if (c.debt || c.credit) { FB2.dialog({ title: "Todavía no se pueden borrar sus datos", icon: "lock-closed", body: "<p>" + (c.debt ? "Debe " + money(c.debt) + ": primero hay que cobrarlo." : "Tiene " + money(c.credit) + " a favor: primero hay que devolverlo.") + "</p>", foot: '<button class="btn" data-close>Volver</button>' + (c.debt && FB2.can(PAY) ? '<button class="btn primary" data-a="pay">Cobrar</button>' : "") }); var pb = document.querySelector("[data-a=pay]"); if (pb) pb.onclick = function () { FB2.topLayer && FB2.topLayer() && FB2.topLayer().close(); pay(); }; return; }
      FB2.confirm({ title: "Borrar sus datos", icon: "delete", text: "Se borran el nombre, el teléfono, el DNI o CUIT, la razón social, el domicilio, el correo y la nota. Sus ventas y sus pagos quedan a nombre de «Cliente borrado»; las facturas ya emitidas no cambian. <b>No se recupera.</b>", ok: "Borrar los datos de " + c.name, cancel: "Volver", danger: true })
        .then(function (y) { if (!y) return; ["phone", "doc", "razon", "address", "email", "note"].forEach(function (k) { c[k] = ""; }); c.name = "Cliente borrado"; c.erased = true; erased = true; refresh("data"); FB2.toast("Se borraron sus datos.", {}); });
    }

    function items() {
      var any = FB2.can(PAY) || admin, g = !!c.gone;
      return [{ head: "Resumen y saldo" },
        { label: "Resumen de cuenta", icon: "document-pdf", key: "R", net: true, disabled: !any || erased, why: !any ? "Hace falta «Cobrar cuentas corrientes»" : null, act: function () { FB2.accountStatement(c); } },
        { label: "Recordar por WhatsApp", icon: "chat", key: "W", net: true, disabled: !any || !c.debt || erased, why: !c.debt ? "No debe nada" : null, act: function () { FB2.remind(c); } },
        { label: "Devolver saldo a favor", icon: "money-hand", key: "V", perm: BACK, net: true, disabled: !c.credit, why: c.credit ? null : "No tiene saldo a favor", act: refund }
      ].concat(admin && !erased ? [{ sep: true }, { head: "Cuenta corriente" },
        { label: c.account ? "Quitar la cuenta corriente…" : "Habilitar la cuenta corriente", icon: "wallet", key: "H", net: true, act: toggleAccount },
        { label: "Poner el límite…", icon: "wallet-credit-card", key: "L", net: true, disabled: !c.account, why: c.account ? null : "Primero habilitá la cuenta", act: setLimit },
        { label: "Poner el descuento…", icon: "tag", key: "E", net: true, act: setDiscount },
        { label: "Cargar la deuda anterior…", icon: "history", key: "A", net: true, disabled: !!(c.prior && !c.prior.annulled), why: c.prior && !c.prior.annulled ? "Ya tiene una; si está mal, anulala" : null, act: loadPrior },
        { sep: true }, { head: "El cliente" },
        { label: "Unir con…", icon: "link", key: "N", net: true, disabled: g, act: function () { FB2.mergeCustomers(c, function () { refresh(); }); } },
        { label: g ? "Reactivar" : "Dar de baja…", icon: g ? "arrow-counterclockwise" : "dismiss-circle", key: "B", net: true, act: goneToggle },
        { label: "Borrar sus datos…", icon: "delete", key: "O", danger: true, net: true, act: erase }] : []);
    }

    function whyBalance(anchor) {
      var rows = c.unpaid.map(function (u) { return [esc(u.inv) + " · " + u.date, u.left]; });
      var body = '<div class="cf-tab ph">' + (rows.length ? rows.map(function (r) { return '<div><span class="d">' + r[0] + '</span><b class="money">' + money(r[1]) + "</b></div>"; }).join("") : "") + (c.credit ? '<div><span class="d">Saldo a favor</span><b class="money cf-ok">− ' + money(c.credit) + "</b></div>" : "") +
        '<div class="tot"><span class="d"><b>Saldo</b></span><b class="money">' + DE.balance(c).label + "</b></div></div>" + (FB2.offline() ? '<p class="hint" style="margin-top:8px">Saldo de las 12:38, guardado en el dispositivo.</p>' : "");
      if (big && anchor) FB2.flyout(anchor, { title: "De dónde sale el saldo", icon: "calculator", body: body, foot: "" }); else FB2.sheet({ title: "De dónde sale el saldo", body: body });
    }

    return { part: part, wire: wire, items: items, pay: pay, whyBalance: whyBalance };
  }

  FB2.customerFile = customerFile;
})();
