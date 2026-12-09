/* Versión 2 · El proveedor: deuda, facturas y pagos, en la computadora (11 · pantalla 8). Sus datos y su plazo, lo que
   se le debe, sus facturas (las que deben primero, por vencimiento) y sus pagos y notas de crédito, también los anulados.
   Anotar un pago, cargar una nota de crédito, anular uno u otra y cambiar el plazo de pago.
   Letras fijas: Alt + P anota un pago · Alt + N nota de crédito · Alt + F facturas · Alt + G pagos. ↑ ↓ recorren;
   Enter abre la compra de la factura elegida. En el «…» de cada pago, anularlo; en el de la ficha, el plazo. */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, money = FB2.money;
  var Q = new URLSearchParams(location.search), C = S["case"] || "";
  var sid = Q.get("s") || (C === "credit" ? "pin" : C === "favor" ? "her" : "bul");
  var sup = DEP.sup(sid), cat = window.CAT.SUPPLIERS.filter(function (x) { return x.id === sid; })[0] || {};
  var pay = DEP.perm("Registrar pagos a proveedores"), admin = DEP.perm("Administrar proveedores");
  var d0 = DEP.DEBT.filter(function (d) { return d.sid === sid; })[0] || { debt: 0, late: 0, credit: 0 };
  var st = { debt: d0.debt, late: d0.late, credit: d0.credit, terms: cat.terms || 0 };
  var invs = JSON.parse(JSON.stringify(DEP.INVOICES.filter(function (i) { return i.sid === sid; }))).sort(function (a, b) { return (b.late || 0) - (a.late || 0); });
  var paidInv = DEP.PAID_INVOICES.filter(function (i) { return i.sid === sid; });
  var remitos = DEP.PURCHASES.filter(function (c) { return c.sid === sid && c.kind === "remito" && !c.cancelled; });
  var pays = JSON.parse(JSON.stringify(DEP.PAYMENTS.filter(function (p) { return p.sid === sid; })));
  if (sid === "her") pays = [{ id: "ph1", sid: "her", kind: "pay", date: "3/12", amount: 118500, how: "Transferencia", to: ["B 0003-00010455"], over: 18500, by: "Lucía Ferreyra" }];
  var F;

  FB2.screen({
    id: "supplier-account", part: "business", tab: "suppliers-debt", icon: "building-retail", title: sup.name, back: "suppliers-debt",
    crumb: "Negocio › Proveedores › " + sup.name, perm: "Ver la deuda con proveedores", permWhat: "ver la deuda con los proveedores",
    sub: "Cobra a " + (st.terms ? st.terms + " días" : "contado") + ". Sus datos y sus listas están en Catálogo → Listas.",
    cases: [["credit", "Nota de crédito por fallados"], ["favor", "Con saldo a favor"]],
    dots: function () { return [{ label: "Cambiar el plazo de pago…", icon: "calendar", key: "C", net: true, perm: "Administrar proveedores", disabled: !admin, why: "Pide «Administrar proveedores»", act: terms }]; },
    onKey: onKey,
    render: function (fr) { F = fr; build(); if (C === "credit") setTimeout(credit, 300); }
  });
  function build() {
    if (pay) {
      var n = FB2.h('<button class="btn" data-key="N" data-net>' + icon("receipt-money") + "Nota de crédito</button>"), p = FB2.h('<button class="btn primary" data-key="P" data-net>' + icon("payment") + "Anotar un pago</button>");
      n.onclick = credit; p.onclick = payment; F.actions.insertBefore(n, F.actions.firstChild); F.actions.insertBefore(p, F.actions.firstChild);
    }
    F.page.classList.add("noscroll");
    F.page.innerHTML = '<div class="dp"><div class="dp-main scroll-thin" style="overflow:auto"></div><aside class="dp-side scroll-thin"></aside></div>';
    draw();
  }
  function draw() {
    var m = FB2.$(".dp-main", F.page), cols = "150px 70px 110px 110px 110px minmax(0,1fr) 24px";
    m.innerHTML = '<section class="card" id="inv"><div class="card-h" data-key="F" tabindex="-1">' + icon("receipt") + '<h3>Facturas</h3><span class="count quiet">' + invs.length + "</span></div>" +
      (invs.length || paidInv.length ? '<div class="grid-h" style="grid-template-columns:' + cols + '"><span>Factura</span><span>Fecha</span><span class="r">Total</span><span class="r">Pagado</span><span class="r">Falta</span><span>Vence</span><span></span></div>' +
        invs.concat(paidInv).map(function (i) { var left = i.total - i.paid; return '<div class="row dp-row" data-row data-c="' + i.pur + '" style="grid-template-columns:' + cols + '"><b>' + esc(i.doc) + '</b><span class="hint">' + i.date + '</span><span class="r num">' + money(i.total) + '</span><span class="r num">' + (i.paid ? money(i.paid) : "—") + '</span><b class="r num">' + (left ? money(left) : "—") + "</b><span>" + (!left ? '<span class="tag ok">' + icon("checkmark-circle") + "Pagada</span>" : i.late ? '<span class="tag bad">' + icon("clock") + "Vencida · " + i.due + "</span>" : i.due) + "</span>" + icon("chevron-right", "ic-16") + "</div>"; }).join("")
        : '<p class="hint" style="padding:0 16px 16px">Todavía no hay facturas de ' + esc(sup.name) + ".</p>") +
      (remitos.length ? '<div class="dp-gh"><span class="grow">' + icon("receipt") + "<b>Con remito, sin factura</b></span></div>" + remitos.map(function (c) { return '<div class="row dp-row" data-row data-c="' + c.id + '" style="grid-template-columns:150px 70px minmax(0,1fr) 24px"><b>' + esc(c.doc.replace("Remito ", "R ")) + '</b><span class="hint">' + c.date + '</span><span><span class="tag warn">' + icon("receipt") + "Falta la factura</span> <span class=\"hint\">No debe nada hasta que se le une</span></span>" + icon("chevron-right", "ic-16") + "</div>"; }).join("") : "") + "</section>" +
      '<section class="card" id="pays"><div class="card-h" data-key="G" tabindex="-1">' + icon("payment") + '<h3>Pagos y notas de crédito</h3><span class="count quiet">' + pays.length + "</span></div>" +
      (pays.length ? pays.map(function (p, i) {
        return '<div class="row dp-row" data-row data-p="' + i + '" style="grid-template-columns:70px minmax(0,1fr) 120px 32px' + (p["void"] ? ";opacity:.75" : "") + '"><span class="hint">' + p.date + '</span><span class="dp-d"><b>' + icon(p.kind === "credit" ? "receipt-money" : p.cash ? "money" : "payment", "ic-16") + " " + (p.kind === "credit" ? esc(p.how) : esc(p.how)) + '</b><span class="hint">Aplicado a ' + esc(p.to.join(", ")) + (p.discount ? " · descuento por pronto pago " + money(p.discount) : "") + (p.over ? " · " + money(p.over) + " quedó a favor" : "") + (p.faulty ? " · cerró " + esc(p.faulty) : "") + " · anotó " + esc(p.by) + "</span>" +
          (p["void"] ? '<span class="dp-tags"><span class="tag bad">' + icon("dismiss-circle") + "Anulado por " + esc(p["void"].by) + " el " + p["void"].at + ": «" + esc(p["void"].why) + "»</span></span>" : "") + "</span>" +
          '<b class="r num"' + (p["void"] ? ' style="text-decoration:line-through"' : "") + ">" + money(p.amount) + "</b>" + (p["void"] || !pay ? "<span></span>" : '<button class="dots-btn" data-dots="row" aria-label="Más">' + icon("more-horizontal") + "</button>") + "</div>"; }).join("")
        : '<p class="hint" style="padding:0 16px 16px">Todavía no se le pagó nada.</p>') + "</section>";
    FB2.iconize(m);
    FB2.$$(".card-h[data-key]", m).forEach(function (h) { h.onclick = function () { var f = h.parentNode.querySelector(".dp-row"); h.scrollIntoView({ block: "start" }); if (f) FB2.setMark(f); }; });
    FB2.$$("[data-c]", m).forEach(function (r) { r.onclick = function () { FB2.go("purchase", { c: r.dataset.c }); }; });
    FB2.$$("[data-p] [data-dots]", m).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var r = b.closest(".dp-row"); FB2.setMark(r); FB2.menu(b, [{ label: "Anular " + (pays[+r.dataset.p].kind === "credit" ? "la nota de crédito" : "el pago") + "…", icon: "dismiss-circle", danger: true, key: "A", net: true, act: function () { voidIt(+r.dataset.p); } }]); }; });
    side();
  }
  function side() {
    var s = FB2.$(".dp-side", F.page);
    s.innerHTML = '<div class="dp-band"><span class="t2">' + (st.debt ? "Se le debe" : st.credit ? "Saldo a favor" : "No se le debe nada") + '</span><b class="big">' + money(st.debt || st.credit) + "</b>" + (st.late ? '<span class="t2">Vencido ' + money(st.late) + "</span>" : st.credit ? '<span class="t2">Sale de lo que sobró del pago del 3/12. Se aplica solo a la próxima factura.</span>' : "") + "</div>" +
      '<section class="card"><div class="card-h">' + icon("person") + '<h3>Contacto</h3></div><div class="dp-card-b"><dl class="dp-kv">' +
      "<dt>Vendedor</dt><dd>" + esc(cat.seller || "—") + "</dd><dt>Teléfono</dt><dd>" + esc(cat.phone || "—") + "</dd><dt>Correo</dt><dd>" + esc(cat.email || "—") + "</dd><dt>CUIT</dt><dd>" + esc(cat.cuit || "—") + "</dd><dt>Plazo de pago</dt><dd>" + (st.terms ? st.terms + " días" : "Contado") + "</dd></dl>" +
      (cat.note ? '<p class="hint">' + esc(cat.note) + "</p>" : "") + (cat.whatsapp ? '<button class="btn">' + icon("chat") + "Escribirle por WhatsApp</button>" : "") + "</div></section>";
    FB2.iconize(s);
  }
  /* Anotar un pago (R8.4 a R8.7, R8.11) */
  function payment() {
    var open = invs.filter(function (i) { return i.total > i.paid; });
    var L = FB2.sheet({ title: "Anotar un pago a " + sup.name, wide: true, body: '<div style="display:grid;gap:14px">' +
      '<div class="rg-fields"><div class="field"><label for="pa">Importe</label><div class="input lg">' + icon("money") + '<input id="pa" value="142.300" inputmode="decimal" autofocus></div></div><div class="field"><label for="pd">Fecha</label><div class="input lg">' + icon("calendar") + '<input id="pd" value="Hoy, 8/12"></div></div><div class="field"><label for="px">Descuento por pronto pago</label><div class="input lg"><input id="px" placeholder="0" inputmode="decimal"></div></div></div>' +
      '<div class="field"><span class="label">Medio</span><div class="dp-seg" role="radiogroup">' + ["Efectivo", "Transferencia", "Cheque", "Otro"].map(function (m, i) { return '<button role="radio" data-m="' + m + '" aria-checked="' + (i === 1) + '">' + m + "</button>"; }).join("") + "</div></div>" +
      '<div class="field"><span class="label">¿A qué facturas?</span><span class="hint">Sin tildar ninguna, va a las más viejas primero.</span>' + open.map(function (i, k) { return '<label class="rg-radio"><input type="checkbox" class="dp-check" data-k="' + k + '"><span class="grow"><b>' + esc(i.doc) + "</b> · falta " + money(i.total - i.paid) + " · vence " + i.due + (i.late ? ' <span class="tag bad">Vencida</span>' : "") + "</span></label>"; }).join("") + "</div>" +
      '<div class="field"><label for="pn">Nota</label><div class="input"><input id="pn" placeholder="Opcional"></div></div>' +
      '<div class="card sa-prev" style="padding:12px 14px;background:var(--surface-2)"></div></div>',
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok"></button>' });
    var how = "Transferencia";
    function calc() {
      var amt = +L.el.querySelector("#pa").value.replace(/\./g, "").replace(",", ".") || 0, disc = +L.el.querySelector("#px").value.replace(/\./g, "") || 0;
      var ticked = FB2.$$("[data-k]:checked", L.el).map(function (x) { return open[+x.dataset.k]; }), target = ticked.length ? ticked : open, rest = amt + disc, lines = [];
      target.forEach(function (i) { var left = i.total - i.paid, use = Math.min(left, rest); rest -= use; lines.push("<div>" + icon(use >= left ? "checkmark-circle" : "subtract-circle") + "<span><b>" + esc(i.doc) + '</b><span class="hint">' + (use ? (use >= left ? "Queda pagada" : "Queda debiendo " + money(left - use)) : "Sigue debiendo " + money(left)) + "</span></span></div>"); });
      L.el.querySelector(".sa-prev").innerHTML = '<b style="display:block;margin-bottom:8px">Cómo queda</b><div class="dp-tl">' + lines.join("") + (rest > 0 ? "<div>" + icon("savings") + "<span><b>" + money(rest) + ' quedan como saldo a favor</b><span class="hint">Se pagó más de lo que se debe.</span></span></div>' : "") +
        (how === "Efectivo" ? "<div>" + icon("drawer") + "<span><b>Sale de la caja abierta</b><span class=\"hint\">Se ve como «Pago a proveedor».</span></span></div>" : "") + "</div>";
      FB2.iconize(L.el.querySelector(".sa-prev"));
      var ok = L.el.querySelector("[data-a=ok]"); ok.disabled = !(amt > 0); ok.textContent = amt > 0 ? "Anotar el pago de " + money(amt) + " en " + how.toLowerCase() : "El importe tiene que ser mayor que 0";
    }
    FB2.$$("input", L.el).forEach(function (x) { x.addEventListener("input", calc); x.addEventListener("change", calc); });
    FB2.$$("[data-m]", L.el).forEach(function (b) { b.onclick = function () { how = b.dataset.m; FB2.$$("[data-m]", L.el).forEach(function (x) { x.setAttribute("aria-checked", x === b); }); calc(); }; });
    calc();
    L.el.querySelector("[data-a=ok]").onclick = function (e) {
      var amt = +L.el.querySelector("#pa").value.replace(/\./g, "").replace(",", ".");
      FB2.busy(e.currentTarget, { ms: 800 }).then(function () {
        L.close(true); var before = JSON.stringify([st, invs, pays]);
        var rest = amt; invs.forEach(function (i) { var u = Math.min(i.total - i.paid, rest); i.paid += u; rest -= u; if (i.paid >= i.total) i.late = 0; });
        st.debt = Math.max(0, st.debt - amt); st.late = Math.max(0, st.late - amt); st.credit += Math.max(0, rest);
        pays.unshift({ id: "new", sid: sid, kind: "pay", date: "8/12", amount: amt, how: how, to: ["las más viejas"], by: FB2.PEOPLE[S.who].name, cash: how === "Efectivo" });
        draw(); FB2.toast("Pago de " + money(amt) + " anotado.", { kind: "ok", ms: 5000, undo: function () { var b = JSON.parse(before); st = b[0]; invs = b[1]; pays = b[2]; draw(); } });
      });
    };
  }
  /* Nota de crédito (R9.1 a R9.3) */
  function credit() {
    var fl = DEP.FAULTY.filter(function (f) { return f.sid === sid && f.qty - f.closed > 0; });
    var L = FB2.sheet({ title: "Nota de crédito de " + sup.name, wide: true, body: '<div style="display:grid;gap:14px"><div class="rg-pick"><button class="btn">' + icon("phone") + 'Sacar con el celular</button><button class="btn">' + icon("arrow-upload") + 'Elegir un archivo</button><span class="hint">O cargala a mano:</span></div>' +
      '<div class="rg-fields"><div class="field"><label>Tipo</label><div class="dp-seg"><button aria-checked="true">A</button><button>B</button><button>C</button></div></div><div class="field"><label for="cn">Número</label><div class="input"><input id="cn" placeholder="0001-00000000" autofocus></div></div><div class="field"><label>Fecha</label><div class="input"><input value="8/12"></div></div></div>' +
      '<div class="rg-fields"><div class="field"><label>Neto</label><div class="input"><input value="54.810"></div></div><div class="field"><label>IVA 21 %</label><div class="input"><input value="11.510"></div></div><div class="field"><label>Total</label><div class="input"><input id="ct" value="66.320"></div></div></div>' +
      '<div class="field"><span class="label">¿Es por fallados?</span><span class="hint">Los que cubre quedan cerrados como «Lo pagó el proveedor»; lo que no cubre sigue abierto.</span>' +
      (fl.length ? fl.map(function (f) { var p = DEP.P(f.pid), n = f.qty - f.closed; return '<label class="rg-radio"><input type="checkbox" class="dp-check" checked><span class="grow"><b>' + esc(p.desc) + '</b> <span class="hint">' + esc(f.from.label) + '</span></span><span class="input" style="width:64px;height:28px"><input value="' + n + '" aria-label="Unidades"></span><span class="hint">de ' + n + "</span></label>"; }).join("") : '<p class="hint">No hay fallados abiertos de ' + esc(sup.name) + ".</p>") + "</div>" +
      '<div class="msgbar info">' + icon("info") + '<span class="grow">Baja la deuda de la factura más vieja: A 0007-00031877 queda debiendo ' + money(289000 - 66320) + ". No toca la caja ni el stock.</span></div></div>",
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok">Cargar la nota de crédito de $ 66.320</button>' });
    L.el.querySelector("[data-a=ok]").onclick = function (e) { var n = L.el.querySelector("#cn"); if (!n.value.trim()) { n.closest(".input").classList.add("invalid"); n.focus(); FB2.toast("Falta el número", { kind: "warn" }); return; }
      FB2.busy(e.currentTarget, { ms: 800 }).then(function () { L.close(true); pays.unshift({ id: "nc", sid: sid, kind: "credit", date: "8/12", amount: 66320, how: "Nota de crédito " + n.value, to: ["la más vieja"], faulty: fl.length ? fl.length + " fallados" : "", by: FB2.PEOPLE[S.who].name }); st.debt = Math.max(0, st.debt - 66320); draw(); FB2.toast("Nota de crédito cargada.", { kind: "ok", ms: 5000, undo: function () { pays.shift(); st.debt += 66320; draw(); } }); }); };
  }
  /* Anular un pago o una nota de crédito (R8.11 a R8.13, R9.5) */
  function voidIt(i) {
    var p = pays[i];
    if (p.over && sid === "her") { FB2.dialog({ title: "No se puede anular", icon: "error-circle", body: "<p>Lo que sobró de este pago (" + money(p.over) + ") ya se usó en la factura B 0003-00010520. Para corregirlo, cargá otro movimiento.</p>", foot: '<button class="btn primary" data-close>Entendido</button>' }); return; }
    var d = FB2.dialog({ title: "¿Anular " + (p.kind === "credit" ? "la nota de crédito" : "el pago") + " del " + p.date + "?", icon: "dismiss-circle", body: '<div style="display:grid;gap:12px"><div class="dp-tl">' +
      p.to.map(function (t) { return "<div>" + icon("receipt") + "<span><b>" + esc(t) + ' vuelve a deber</b><span class="hint">' + money(p.amount + (p.discount || 0)) + (p.discount ? ", con el descuento por pronto pago" : "") + "</span></span></div>"; }).join("") +
      (p.faulty ? "<div>" + icon("wrench") + "<span><b>Se reabren " + esc(p.faulty) + '</b><span class="hint">Vuelven a Fallados.</span></span></div>' : "") +
      (p.cash ? "<div>" + icon("drawer") + '<span><b>La caja de ese día ya se cerró</b><span class="hint">Queda un «Ajuste de caja» en la abierta que suma ' + money(p.amount) + ".</span></span></div>" : "") + "</div>" +
      '<div class="field"><label for="vw">Motivo</label><div class="input"><input id="vw" placeholder="Obligatorio" autofocus></div></div><p class="hint">Queda a la vista como anulado. No se deshace.</p></div>',
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-ok style="background:var(--bad)">Anular</button>' });
    d.el.querySelector("[data-ok]").onclick = function () { var w = d.el.querySelector("#vw"); if (!w.value.trim()) { w.closest(".input").classList.add("invalid"); w.focus(); return; } d.close(); p["void"] = { by: FB2.PEOPLE[S.who].name, at: "8/12", why: w.value.trim() }; st.debt += p.amount; draw(); FB2.toast("Anulado.", { kind: "ok" }); };
  }
  /* Cambiar el plazo de pago (R8.2) */
  function terms() {
    FB2.menu(FB2.$(".ph-actions .dots-btn") || null, [{ head: "Plazo de pago" }].concat([["Contado", 0], ["30 días", 30], ["60 días", 60]].map(function (t) { return { label: t[0] + (st.terms === t[1] ? " · el actual" : ""), icon: "calendar", act: function () { var was = st.terms; st.terms = t[1]; side(); FB2.toast("Plazo de " + sup.name + ": " + t[0] + ". Vale para las facturas nuevas.", { undo: function () { st.terms = was; side(); } }); } }; })));
  }
  function onKey(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { var rs = FB2.$$(".dp-row", F.page), m = FB2.marked(), i = rs.indexOf(m), d = e.key === "ArrowDown" ? 1 : -1; if (!rs.length) return false; var n = rs[i < 0 ? 0 : Math.max(0, Math.min(rs.length - 1, i + d))]; FB2.setMark(n); n.scrollIntoView({ block: "nearest" }); return true; }
    if (e.key === "Enter") { var mk = FB2.marked(); if (mk && mk.dataset.c) { mk.click(); return true; } }
    return false;
  }
})();
