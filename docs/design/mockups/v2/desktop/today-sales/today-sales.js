/* Versión 2 · Vender → Ventas del día en la computadora (10 · pantalla 4, R12). Arriba, los números del día; abajo, la
   lista y la venta elegida, lado a lado. Letras fijas (00 · R2.8): B busca · F manda la factura · C cambia o devuelve.
   Lo demás de la venta (anular, corregir, el reintegro, la factura rechazada), en su «…» (Alt + .); actualizar, el día
   y «Cambio sin la venta», en el «…» de la pantalla. ↑ ↓ recorren las ventas sin soltar el buscador. */
(function () {
  "use strict";
  var D = window.D2, DE = window.DE, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var all = FB2.can("Ver las ventas del día"), other = FB2.can("Ver ventas de otros días"), profit = FB2.can("Ver la ganancia");
  var me = FB2.PEOPLE[S.who].name;
  var F, sel = null, q = "", at = "12:40", day = "Hoy, martes 8/12";
  var C = S["case"];
  var sales = C === "empty" ? [] : DE.SALES.filter(function (s) { return all || s.by === me; });
  if (!FB2.offline()) DE.SALES.forEach(function (s) { s.marks = s.marks.filter(function (m) { return m !== "unsent"; }); });
  sel = C === "refund" ? "s9" : C === "old" ? "o2" : C === "rejected" ? "s11" : C === "annulled" ? "s4" : C === "empty" ? null : (sales[0] || {}).id || null;
  if (C === "old") q = "taladro";

  FB2.screen({
    id: "today-sales", part: "sell", tab: "today-sales", title: "Ventas del día", icon: "receipt",
    sub: all ? "Las ventas ya cobradas. Elegí una para ver sus renglones y lo que le pasó; desde ahí se manda la factura, se cambia o se devuelve." : "Tus ventas de hoy. Elegí una para mandar la factura, cambiar o devolver.",
    cases: [["refund", "Con un reintegro sin hacer"], ["rejected", "Factura rechazada"], ["annulled", "Una anulada"], ["old", "Buscar una venta vieja"], ["empty", "Sin ventas hoy"]],
    dots: function () {
      return [{ label: "Actualizar", icon: "arrow-clockwise", key: "A", net: true, act: refresh },
        { label: "Ver otro día…", icon: "calendar", key: "D", perm: "Ver ventas de otros días", act: pickDay },
        { sep: true },
        { label: "Cambio sin la venta", icon: "arrow-swap", key: "S", perm: "Aceptar cambios sin la venta", net: true, act: function () { FB2.openReturn({ withoutSale: true }); } }];
    },
    onKey: onKey,
    render: function (f) { F = f; build(); }
  });

  function build() {
    F.page.classList.add("noscroll");
    F.aside.innerHTML = '<span class="ts-at">' + icon("clock", "ic-16") + " De las <b>" + at + '</b></span><button class="link" data-a="refresh" data-net>Actualizar</button>';
    F.aside.querySelector("[data-a=refresh]").onclick = refresh;
    F.actions.insertBefore(FB2.h('<button class="btn" data-a="day"' + (other ? "" : " disabled") + ' title="' + (other ? "Ver las ventas de otro día" : "Ver otros días pide «Ver ventas de otros días»") + '">' + icon("calendar") + esc(day) + (other ? icon("chevron-down", "ic-16") : "") + "</button>"), F.actions.firstChild);
    F.actions.querySelector("[data-a=day]").onclick = pickDay;
    var s = sales.length ? DE.daySummary(sales) : null;
    var top = "";
    if (all && s) {
      top = '<div class="kpis ts-kpis" style="--n:' + (profit ? 5 : 4) + '">' +
        kpi("Total vendido", money(s.total), "Sin lo anulado ni lo devuelto", "money") + kpi("Ventas", s.n, "Cobradas hoy", "receipt") + kpi("Promedio por venta", money(s.avg), "Total ÷ ventas", "calculator") +
        (profit ? kpi("Ganancia", money(s.profit), money(s.noCost) + " vendidos sin costo, aparte", "data-trending", "ok") : "") +
        '<div class="kpi ts-apart"><span class="kpi-l">' + icon("arrow-undo", "ic-16") + 'Aparte: no suma al total</span><div class="ts-ap"><span>Devuelto</span><b class="money">' + money(s.returned) + '</b></div><div class="ts-ap"><span>Anulado</span><b class="money">' + money(s.annulled) + '</b></div><div class="ts-ap"><span>Cobros de cta. cte.</span><b class="money">' + money(s.collected) + "</b></div></div></div>";
    } else if (!all) {
      top = '<div class="msgbar">' + icon("info") + '<span class="grow"><b>Ves solo las ventas que cobraste vos hoy.</b> Los totales del día y las ventas de los demás se ven con «Ver las ventas del día».</span></div>';
    }
    F.page.innerHTML = top + '<div class="rc-split wide-list"><section class="card rc-list">' +
      '<div class="rc-top"><div class="input lg" data-key="B">' + icon("search") + '<input id="q" placeholder="Buscá por producto, cliente, importe o factura" autocomplete="off" value="' + esc(q) + '"><span class="kbd">↑ ↓</span></div></div>' +
      '<div class="rc-sum"></div><div class="rc-rows scroll-thin"></div></section><section class="card rc-detail scroll-thin"></section></div>';
    FB2.iconize(F.page);
    var qi = FB2.$("#q");
    qi.oninput = function () { clearTimeout(qi._t); qi._t = setTimeout(function () { q = qi.value; drawList(); }, 120); };
    drawList(); drawDetail();
    setTimeout(function () { qi.focus(); }, 40);
  }
  function kpi(k, v, s, ic, tone) { return '<div class="kpi ' + (tone || "") + '"><span class="kpi-l">' + icon(ic, "ic-16") + k + '</span><span class="kpi-v">' + v + '</span><span class="kpi-s">' + s + "</span></div>"; }
  function listed() {
    if (!q) return sales;
    var v = D.norm(q.trim()), num = v.replace(/[^0-9]/g, "");
    return sales.concat(all || other ? DE.OLD_SALES : []).filter(function (s) {
      var hay = D.norm(DE.custName(s) + " " + s.inv + " " + s.lines.map(function (l) { return l.desc; }).join(" "));
      return hay.indexOf(v) >= 0 || (num.length >= 3 && (String(s.total).indexOf(num) >= 0 || s.inv.replace(/\D/g, "").indexOf(num) >= 0));
    });
  }
  function drawList() {
    var ls = listed(), sum = FB2.$(".rc-sum"), rows = FB2.$(".rc-rows");
    if (all && !q && sales.length) {
      var s = DE.daySummary(sales);
      var SHORT = { "Transferencia o QR": "Transf. o QR", "Cuenta corriente": "Cta. cte.", "Crédito": "Crédito (3 cuotas)" };
      sum.innerHTML = '<span class="ts-by">' + Object.keys(s.byMethod).map(function (k) { return "<span>" + icon(payIcon(k), "ic-16") + esc(SHORT[k] || k) + ' <b class="money">' + money(s.byMethod[k]) + "</b></span>"; }).join("") + "</span>";
    } else sum.innerHTML = q ? "<b>" + ls.length + "</b>&nbsp;" + (ls.length === 1 ? "venta" : "ventas") + ' con «' + esc(q) + "»" + (all || other ? '<span class="hint">&nbsp;· busca hasta 6 meses atrás, lo que cubre la garantía</span>' : "") : "<b>" + sales.length + "</b>&nbsp;ventas tuyas";
    FB2.iconize(sum);
    if (!ls.length) {
      rows.innerHTML = C === "empty" && !q ? '<div class="empty"><div class="art">' + icon("receipt") + '</div><h3>Todavía no hay ventas hoy</h3><p>Cuando se cobre la primera, aparece acá con su factura. Las ventas en espera no figuran: están en Vender.</p><button class="btn" data-go="sale">' + icon("cart") + "Ir a Vender</button></div>"
        : '<div class="empty"><div class="art">' + icon("search") + "</div><h3>No hay ventas con «" + esc(q) + '»</h3><p>Probá con otro dato: un producto, el cliente, el importe o el número de factura.' + (FB2.can("Aceptar cambios sin la venta") ? " Si el cliente no tiene la factura, podés hacer el cambio sin la venta." : "") + "</p>" +
          (FB2.can("Aceptar cambios sin la venta") ? '<button class="btn" data-a="nosale">' + icon("arrow-swap") + "Cambio sin la venta</button>" : "") + "</div>";
      FB2.iconize(rows); FB2.wireGo(rows);
      var ns = rows.querySelector("[data-a=nosale]"); if (ns) ns.onclick = function () { FB2.openReturn({ withoutSale: true }); };
      return;
    }
    rows.innerHTML = '<div class="grid-h rc-gh ts-grid"><span>Hora</span><span>Cliente · quién cobró</span><span>Medios</span><span class="r">Total</span></div>' + ls.map(function (s) {
      var dim = s.annulled;
      return '<div class="row rc-row ts-grid' + (s.id === sel ? " sel" : "") + (dim ? " dim" : "") + '" data-row data-s="' + s.id + '"><span class="ts-time"><b>' + s.time + "</b>" + (s.date ? '<span class="hint">' + s.date + "</span>" : "") + '</span><div class="t"><b>' + esc(DE.custName(s)) + '</b><span class="hint">' + esc(s.by) + " · " + esc(s.inv) + "</span>" + (function (t) { return t ? '<span class="tags ts-tags">' + t + "</span>" : ""; })((s.date ? (s.days > DE.TERM ? '<span class="tag warn">' + icon("clock") + "Fuera de plazo</span>" : '<span class="tag">Hace ' + s.days + " días</span>") : "") + DE.saleMarks(s) + (s.invState !== "issued" ? DE.invTag(s) : "")) + "</div>" +
        '<span class="hint ts-m">' + s.pays.map(function (p) { return p[0].split(" · ")[0]; }).join(" + ") + '</span><span class="amt"><b class="money">' + money(s.total) + "</b></span></div>";
    }).join("");
    FB2.iconize(rows);
    FB2.$$(".rc-row", rows).forEach(function (r) { r.onclick = function () { choose(r.dataset.s); }; });
  }
  function payIcon(k) { return { "Efectivo": "money", "Débito": "payment", "Crédito": "wallet-credit-card", "Transferencia o QR": "qr-code", "Cuenta corriente": "receipt" }[k] || "money"; }
  function choose(id) { sel = id; FB2.$$(".rc-row").forEach(function (r) { r.classList.toggle("sel", r.dataset.s === id); }); drawDetail(); }

  /* ---------------- La venta elegida ---------------- */
  function drawDetail() {
    var box = FB2.$(".rc-detail"), s = sel ? DE.sale(sel) : null;
    if (!s) {
      box.innerHTML = '<div class="empty"><div class="art">' + icon("receipt") + '</div><h3>Elegí una venta</h3><p>Acá se ven sus renglones, cómo se pagó, su factura y todo lo que le pasó después, con quién y cuándo.</p></div>' +
        '<div class="coach">' + icon("lightbulb") + "<b>¿El cliente vuelve con algo?</b><p>Buscá la venta por el producto, su nombre o el número de la factura. Si pasaron más de " + DE.TERM + " días, solo se acepta lo fallado.</p></div>";
      FB2.iconize(box); return;
    }
    var cust = s.cust ? DE.customer(s.cust) : null, off = s.annulled;
    var html = '<header class="rc-dh"><span class="rc-ic">' + icon("receipt") + '</span><div class="grow"><h2>Venta ' + (s.date ? "del " + s.date + " " : "de las ") + s.time + '</h2><span class="hint">Cobró ' + esc(s.by) + " · " + (cust ? '<button class="link" data-go="customer" data-go-params=\'{"c":"' + cust.id + '"}\'>' + esc(cust.name) + "</button>" : "Consumidor final") + '</span><div class="tags">' + DE.invTag(s) + DE.saleMarks(s) + "</div></div>" +
      '<button class="dots-btn boxed" data-dots="card" aria-label="Más acciones de la venta" title="Más (Alt + .)">' + icon("more-horizontal") + "</button></header>";
    if (s.refundPending) html += '<div class="msgbar warn">' + icon("money-hand") + '<span class="grow"><b>Reintegro sin hacer:</b> ' + s.refundPending.what.toLowerCase() + " " + money(s.refundPending.amount) + " (" + s.refundPending.method + '). Mientras no se tilde, figura en el cierre de caja.</span><button class="btn" data-a="refund-done">' + icon("checkmark") + "Hecho</button></div>";
    if (s.invState === "rejected") html += '<div class="msgbar bad">' + icon("error-circle") + '<span class="grow"><b>Factura rechazada.</b> ' + esc(s.invError) + '</span><button class="btn" data-a="fix">Corregir y reintentar</button></div>';
    if (s.date && s.days > DE.TERM) html += '<div class="msgbar warn">' + icon("clock") + '<span class="grow">Pasaron ' + s.days + " días: el plazo es " + DE.TERM + ". Solo se acepta lo fallado, dentro de la garantía.</span></div>";
    html += '<div class="rc-big"><div><span class="hint">Total</span><div class="v money"' + (off ? ' style="text-decoration:line-through;color:var(--fg-4)"' : "") + ">" + money(s.total) + "</div></div>" + s.pays.map(function (p) { return '<div class="k"><span class="hint">' + esc(p[0]) + '</span><b class="money">' + money(p[1]) + "</b></div>"; }).join("") + "</div>";
    if (!off) html += '<div class="rc-acts"><button class="btn primary" data-key="F" data-a="send" data-net>' + icon("send") + 'Mandar la factura</button><button class="btn" data-key="C" data-a="return"' + (s.date && s.days > DE.WARRANTY ? " disabled" : "") + ">" + icon("arrow-swap") + "Cambiar o devolver</button></div>";
    html += '<div class="rc-sec"><h3>Renglones</h3><div class="rc-lines">' + s.lines.map(function (l) {
      return '<div><span class="d"><b>' + esc(l.desc) + "</b>" + (l.free ? '<span class="hint">Ítem libre</span>' : l.disc ? '<span class="hint">Con ' + l.disc + " % de descuento</span>" : "") + '</span><span class="q">' + FB2.qty(l.q, l.unit) + " × " + money(l.price) + '</span><b class="money">' + money(DE.amount(l)) + "</b></div>";
    }).join("") + (s.adj ? '<div class="sub"><span class="d">' + (s.adj > 0 ? "Recargo por el medio y redondeo" : "Descuento por el medio") + '</span><span></span><b class="money">' + money(s.adj) + "</b></div>" : "") + '<div class="tot"><span class="d">Total</span><span></span><b class="money">' + money(s.total) + "</b></div></div></div>";
    html += '<div class="rc-sec"><h3>Comprobantes</h3>' + s.docs.map(function (d) { return '<div class="rc-kv"><span>' + icon("document-pdf", "ic-16") + " " + esc(d[0]) + "</span><b>" + d[1] + "</b></div>"; }).join("") + "</div>";
    html += '<div class="rc-sec"><h3>Lo que le pasó</h3><div class="rc-tl"><div>' + icon("cart") + "<span><b>Cobrada</b> por " + esc(s.by) + '<span class="hint">' + (s.date || "Hoy") + " " + s.time + "</span></span></div>" + s.history.map(function (h) { return "<div>" + icon("history") + "<span>" + esc(h[2]) + '<span class="hint">' + h[0] + " · " + esc(h[1]) + "</span></span></div>"; }).join("") + "</div></div>";
    box.innerHTML = html; FB2.iconize(box); FB2.wireGo(box);
    box.querySelector("[data-dots=card]").onclick = function (e) { FB2.menu(e.currentTarget, saleDots(s)); };
    var b;
    if ((b = box.querySelector("[data-a=send]"))) b.onclick = function () { FB2.openSendInvoice({ sale: { total: s.total, inv: s.inv, time: s.time, docs: s.docs.length > 1 ? s.docs.map(function (d) { return { name: d[0], when: d[1] }; }) : null }, customer: cust, state: s.invState }); };
    if ((b = box.querySelector("[data-a=return]"))) b.onclick = function () { FB2.openReturn({ sale: s, onDone: function () { if (!s.marks.length) s.marks.push("change"); drawList(); drawDetail(); } }); };
    if ((b = box.querySelector("[data-a=refund-done]"))) b.onclick = function () { var r = s.refundPending; s.refundPending = null; s.marks = s.marks.filter(function (m) { return m !== "refund"; }); drawList(); drawDetail(); FB2.toast("Reintegro marcado hecho.", { undo: function () { s.refundPending = r; s.marks.push("refund"); drawList(); drawDetail(); } }); };
    if ((b = box.querySelector("[data-a=fix]"))) b.onclick = function () { fixInvoice(s); };
  }
  function saleDots(s) {
    var today = !s.date;
    return [{ head: "La venta" },
      { label: "Anular…", icon: "dismiss-circle", key: "A", danger: true, perm: today ? "Anular ventas del día" : "Anular ventas de cualquier día", disabled: s.annulled, why: s.annulled ? "Ya está anulada" : null, act: function () { FB2.openAnnul(s, function () { s.annulled = true; s.marks.unshift("annulled"); s.history.push(["Hoy 12:41", FB2.PEOPLE[S.who].name, "Anulada."]); drawList(); drawDetail(); }); } },
      { label: "Corregir", icon: "edit", key: "O", perm: "Anular ventas del día", disabled: s.annulled || !today, why: s.annulled ? "Está anulada" : !today ? "Su caja ya se cerró: hacé un cambio o una devolución" : null, act: function () { FB2.openCorrect(s, function () { if (s.marks.indexOf("corrected") < 0) s.marks.push("corrected"); drawList(); drawDetail(); }); } },
      { label: "Marcar «hecho» el reintegro", icon: "checkmark-circle", key: "H", disabled: !s.refundPending, why: s.refundPending ? null : "No tiene reintegros pendientes", act: function () { var b = FB2.$("[data-a=refund-done]"); if (b) b.click(); } },
      { sep: true }, { head: "La factura" },
      { label: "Cambiar los datos y reintentar la factura", icon: "arrow-sync", key: "R", net: true, disabled: s.invState !== "rejected", why: s.invState !== "rejected" ? "Solo con la factura rechazada" : null, act: function () { fixInvoice(s); } },
      { label: "Emitirla con la fecha de hoy", icon: "calendar", key: "E", net: true, disabled: true, why: "Solo si ARCA ya no acepta su fecha" }
    ];
  }
  function fixInvoice(s) {
    var c = s.cust ? DE.customer(s.cust) : null;
    var l = FB2.sheet({ title: "Reintentar la factura " + s.inv, body: '<div style="display:grid;gap:14px"><div class="msgbar bad">' + icon("error-circle") + '<span class="grow">' + esc(s.invError) + '</span></div><p class="muted">Corregí lo que dice ARCA y volvé a mandarla. La venta no cambia: solo los datos de la factura.</p>' +
      '<div class="field"><label for="fx-cuit">CUIT</label><div class="input"><input id="fx-cuit" value="30-11111111-8"></div></div><div class="field"><label for="fx-rs">Razón social</label><div class="input invalid"><input id="fx-rs" value="Obras del Oeste SRL"></div><span class="err">' + icon("error-circle") + 'El padrón dice «Obras del Oeste S. R. L.»</span></div>' +
      '<button class="btn" data-a="padron" style="justify-self:start">' + icon("arrow-download") + "Traer los datos del padrón</button></div>",
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="retry" data-net>' + icon("arrow-sync") + "Reintentar</button>" });
    l.el.querySelector("[data-a=padron]").onclick = function () { l.el.querySelector("#fx-rs").value = "Obras del Oeste S. R. L."; l.el.querySelector("#fx-rs").closest(".input").classList.remove("invalid"); var e = l.el.querySelector(".err"); if (e) e.remove(); };
    l.el.querySelector("[data-a=retry]").onclick = function (e) { FB2.busy(e.currentTarget, { label: "Mandando la factura a ARCA…", ms: 1400 }).then(function () { l.close(true); s.invState = "issued"; drawList(); drawDetail(); FB2.toast("Factura emitida.", {}); }); };
    void c;
  }
  function refresh() { var b = F.aside.querySelector("[data-a=refresh]"); FB2.busy(b, { label: "Actualizando las ventas del día…", ms: 900 }).then(function () { at = "12:41"; F.aside.querySelector(".ts-at b").textContent = at; FB2.toast("Al día: 12:41.", { kind: "info", icon: "arrow-clockwise", ms: 1800 }); }); }
  function pickDay() {
    if (!other) return;
    FB2.menu(F.actions.querySelector("[data-a=day]"), [["Hoy, martes 8/12", "today"], ["Ayer, lunes 7/12", "y"], ["Sábado 5/12", "s"], ["Viernes 4/12", "f"]].map(function (d) {
      return { label: d[0], icon: "calendar", act: function () { FB2.toast("En la maqueta se ven las ventas de hoy; en la aplicación, las del " + d[0].toLowerCase() + ".", { kind: "info", icon: "calendar" }); } };
    }).concat([{ sep: true }, { label: "Elegir otro día…", icon: "calendar", act: function () { FB2.toast("Se elige en el calendario.", { kind: "info" }); } }]), { alignLeft: true });
  }
  function onKey(e) {
    var qi = FB2.$("#q");
    if (e.key === "Escape" && document.activeElement === qi && qi.value) { qi.value = q = ""; drawList(); return true; }
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && (document.activeElement === qi || !/INPUT/.test(document.activeElement.tagName))) {
      var rows = FB2.$$(".rc-row"); if (!rows.length) return false;
      var i = rows.findIndex(function (r) { return r.dataset.s === sel; });
      i = i < 0 ? 0 : Math.max(0, Math.min(rows.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)));
      choose(rows[i].dataset.s); rows[i].scrollIntoView({ block: "nearest" }); return true;
    }
    if (e.key === "Enter" && sel && document.activeElement === qi) { var b = FB2.$("[data-a=send]"); if (b) { qi.blur(); FB2.setMark(b); } return true; }
    return false;
  }
})();
