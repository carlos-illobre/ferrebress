/* Lo común del bloque «después de vender y clientes» en el celular (capítulos 10 y 13): los clientes de la
   maqueta (los mismos de desktop/customers/customers-data.js, y los primeros cinco, los de common/phone-data.js),
   Cobrar una cuenta con la hoja de Cobrar del piloto (../charge/charge.js, en su forma de cuenta) y unas ayudas
   de marcado que usan las ocho pantallas. Hoy es el martes 8/12/2026. Datos inventados: teléfonos 11 5555-01xx y
   221 555-01xx, CUIT y DNI que no existen.
   Se carga después de ../ready.js y antes de phone-frame.js. */
(function () {
  "use strict";
  /* Mientras phone/ready.js no las sume, las pantallas de este bloque se anuncian solas para que se pueda
     navegar entre ellas (ver ../../notes/phone-sales-customers.md). */
  var MINE = ["today-sales", "quotes", "customer-orders", "not-sold", "free-items", "customers", "customer", "to-remember"];
  window.FB_READY = window.FB_READY || [];
  MINE.forEach(function (id) { if (window.FB_READY.indexOf(id) < 0) window.FB_READY.push(id); });

  var TODAY = new Date(2026, 11, 8);
  function dateAgo(days) { var d = new Date(TODAY); d.setDate(d.getDate() - days); return ("0" + d.getDate()).slice(-2) + "/" + ("0" + (d.getMonth() + 1)).slice(-2) + (d.getFullYear() !== 2026 ? "/" + String(d.getFullYear()).slice(2) : ""); }
  var n = 12390;
  function sale(days, amount, left, extra) {
    var s = { id: "v" + (n--), days: days, date: dateAgo(days), label: "Venta 0003-000" + (n + 1), amount: amount, left: left == null ? amount : left };
    Object.assign(s, extra || {});
    if (s.inv && !(extra && extra.label)) s.label = "Venta " + s.inv.split(" ")[1];
    return s;
  }
  function prior(days, amount, left, extra) { return Object.assign({ id: "p" + days, days: days, date: dateAgo(days), label: "Deuda anterior", prior: true, amount: amount, left: left == null ? amount : left }, extra || {}); }

  var CUSTOMERS = [
    { id: "rq", name: "Ramón Quiroga", phone: "11 5555-0142", doc: "DNI 20111222", iva: "Consumidor final", address: "Calle 7 N.º 820, La Plata", email: "", note: "Paga los viernes. Es plomero: compra para obras.", account: true, limit: 150000, discount: 0, since: "03/2025",
      unpaid: [sale(47, 40000, 40000, { id: "s1", label: "Venta 0003-00011902", inv: "B 0003-00011902" }), sale(24, 30000, 30000, { id: "s2", label: "Venta 0003-00012088", inv: "B 0003-00012088" }), sale(6, 15000, 15000, { id: "s3", label: "Venta 0003-00012390", inv: "B 0003-00012390" })],
      lastZero: "12/09" },
    { id: "oo", name: "Obras del Oeste SRL", phone: "221 555-0188", doc: "CUIT 30-11111111-8", iva: "Responsable inscripto", business: "Obras del Oeste SRL", address: "Calle 12 N.º 1450, La Plata", email: "compras@obrasdeloeste.example", note: "", account: true, limit: 300000, discount: 5, credit: 7000, unpaid: [], since: "06/2024" },
    { id: "gb", name: "Graciela Benítez", phone: "11 5555-0177", doc: "", iva: "Consumidor final", account: false, unpaid: [], since: "10/2026" },
    { id: "lh", name: "Taller Los Hornos", phone: "221 555-0131", doc: "CUIT 20-11111111-2", iva: "Monotributista", account: true, limit: 50000, unpaid: [sale(15, 12000, 12000, { inv: "B 0003-00012201" })], since: "01/2026" },
    { id: "js", name: "Julián Sosa", phone: "11 5555-0109", doc: "", account: false, unpaid: [], since: "11/2026" },
    { id: "ae", name: "Ana Etchegaray", phone: "11 5555-0123", doc: "DNI 27333444", iva: "Consumidor final", account: true, limit: 200000, unpaid: [prior(92, 150000, 150000), sale(41, 50000, 50000, { inv: "B 0003-00011940" }), sale(12, 30000, 30000, { inv: "B 0003-00012260" })], since: "09/2026" },
    { id: "cm", name: "Construcciones Medina", phone: "221 555-0150", doc: "CUIT 30-22222222-7", iva: "Responsable inscripto", account: true, limit: 100000, unpaid: [sale(38, 52000, 44500, { inv: "A 0003-00000871" }), sale(9, 20000, 20000, { inv: "A 0003-00000902" })], since: "02/2025" },
    { id: "dp", name: "Diego Paredes", phone: "11 5555-0166", doc: "", account: false, credit: 3500, unpaid: [], since: "07/2026" },
    { id: "el", name: "Electricidad Lanús", phone: "11 5555-0191", doc: "CUIT 20-33333333-5", iva: "Monotributista", account: true, limit: null, unpaid: [sale(20, 18000, 18000, { inv: "B 0003-00012150" })], since: "05/2026" },
    { id: "fv", name: "Florencia Vidal", phone: "", doc: "", account: true, limit: 30000, unpaid: [sale(35, 9000, 9000, { inv: "B 0003-00011990" })], since: "08/2026" },
    { id: "hm", name: "Héctor Molina", phone: "11 5555-0104", doc: "", account: false, unpaid: [], since: "04/2026" },
    { id: "sb", name: "Sergio Bravo", phone: "11 5555-0138", doc: "DNI 30444555", account: true, limit: 80000, unpaid: [], since: "12/2025" },
    { id: "mf", name: "Marta Funes", phone: "11 5555-0115", doc: "", account: false, inactive: true, unpaid: [sale(71, 6000, 6000, { inv: "B 0003-00011615" })], since: "03/2024" },
    { id: "pr", name: "Pinturería Ruiz", phone: "221 555-0172", doc: "CUIT 30-44444444-1", account: false, inactive: true, unpaid: [], since: "01/2024" }
  ];
  var LATE_DAYS = 30; // Administración (06 · R19.1)
  function recalc(c) {
    c.unpaid.sort(function (a, b) { return b.days - a.days; });
    c.debt = c.unpaid.reduce(function (a, u) { return a + u.left; }, 0);
    c.credit = c.credit || 0;
    c.oldest = c.unpaid.length ? c.unpaid[0].days : 0;
    c.late = c.oldest > LATE_DAYS ? c.oldest : 0;
    c.lateAmount = c.unpaid.filter(function (u) { return u.days > LATE_DAYS; }).reduce(function (a, u) { return a + u.left; }, 0);
    c.aging = [0, 0, 0];
    c.unpaid.forEach(function (u) { c.aging[u.days <= 30 ? 0 : u.days <= 60 ? 1 : 2] += u.left; });
  }
  CUSTOMERS.forEach(recalc);
  function norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function initials(name) { return String(name).split(" ").filter(function (w) { return /^[A-ZÁÉÍÓÚÑ]/.test(w); }).map(function (w) { return w[0]; }).slice(0, 2).join("") || "?"; }

  /* Los medios de pago, con su color fijo (decisión del kit) */
  var METHOD = { cash: ["Efectivo", "m-cash"], debit: ["Débito", "m-debit"], credit: ["Crédito", "m-credit"], card: ["Débito", "m-debit"], transfer: ["Transferencia", "m-transfer"], account: ["Cuenta corriente", "m-account"], balance: ["Saldo a favor", "m-balance"] };
  function mp(m, text) { var x = METHOD[m] || [m, ""]; return '<span class="mp ' + x[1] + '">' + (text == null ? x[0] : text) + "</span>"; }

  window.CUSTOMERS = {
    all: CUSTOMERS, today: TODAY, dateAgo: dateAgo, lateDays: LATE_DAYS, norm: norm, recalc: recalc, initials: initials, METHOD: METHOD, mp: mp,
    get: function (id) { return CUSTOMERS.filter(function (c) { return c.id === id; })[0]; },
    open: function (id) { window.FB.go("customer?c=" + encodeURIComponent(id), "push"); },
    search: function (text, list) {
      var w = norm(text).split(/\s+/).filter(Boolean);
      return (list || CUSTOMERS).filter(function (c) { var hay = norm(c.name + " " + (c.business || "") + " " + c.phone + " " + c.phone.replace(/\D/g, "") + " " + (c.doc || "") + " " + (c.doc || "").replace(/\D/g, "")); return w.every(function (k) { return hay.indexOf(k.replace(/-/g, "")) >= 0 || hay.indexOf(k) >= 0; }); });
    },
    /* Cobrar una cuenta (13 · pantalla 4): la hoja de Cobrar del piloto, en su forma de cuenta. Lo más viejo se cancela
       primero; lo que sobra queda a favor (R7.4, R7.6). La tostada con «Deshacer» y «Recibo» la pone la hoja. */
    collect: function (c, done) {
      var FB = window.FB;
      if (!c.debt) { FB.toast(c.name + " no debe nada", { icon: "info" }); return; }
      FB.openCharge({ mode: "account", total: c.debt, client: c, onCharged: function (r) {
        var left = r.paid, extra = Math.max(0, r.paid - c.debt);
        c.unpaid.slice().sort(function (a, b) { return b.days - a.days; }).forEach(function (u) { var v = Math.min(u.left, left); u.left -= v; left -= v; });
        c.unpaid = c.unpaid.filter(function (u) { return u.left > 0; });
        c.credit += extra; recalc(c);
        if (FB.offline()) setTimeout(function () { FB.toast("Quedó «Sin mandar»: el recibo sale cuando llegue", { icon: "cloud-upload" }); }, 400);
        if (done) done();
      } });
    },
    sendReceipt: function (c, amount, when) {
      window.FB.openWhatsApp({ title: "Enviar el recibo", subtitle: "Por WhatsApp, con el enlace al PDF", icon: "receipt", phone: c.phone, who: c.name,
        what: "Recibo de " + window.FB.money(amount) + " · " + (when || "hoy"), whatSub: "No es factura",
        message: "¡Hola " + c.name.split(" ")[0] + "! Ferretería El Tornillo te manda el recibo de tu pago de " + window.FB.money(amount) + ": https://f.ferrebress.ar/r/Q8mT3kZ1 . El enlace vale 30 días.",
        pdf: "recibo_" + c.id + ".pdf" });
    }
  };

  /* Ayudas de marcado que comparten las pantallas del bloque */
  window.SC = {
    /* Un vacío con su ícono, su título, su texto y un botón opcional */
    empty: function (icon, title, text, btn) {
      var FB = window.FB;
      return '<div class="card fade-in"><div class="empty"><div class="badge">' + FB.icon(icon, "icon-xl") + '</div><div class="t-section">' + title + "</div>" + (text ? "<p>" + text + "</p>" : "") + (btn || "") + "</div></div>";
    },
    /* Las cuentas de algo: [[rótulo, valor, clase]] y el total */
    kv: function (lines, total) {
      return '<div class="kv">' + lines.map(function (l) { return '<div class="ln ' + (l[2] || "") + '"><span>' + l[0] + '</span><span class="v num">' + l[1] + "</span></div>"; }).join("") +
        (total ? '<div class="ln tot"><span>' + total[0] + '</span><span class="v num">' + total[1] + "</span></div>" : "") + "</div>";
    },
    /* La historia de algo: [[ícono, texto, quién · cuándo, tono]] */
    history: function (items) {
      var FB = window.FB;
      return '<ul class="history">' + items.map(function (i) { return '<li><span class="ic ' + (i[3] || "") + '">' + FB.icon(i[0], "icon-s") + "</span><span>" + i[1] + (i[2] ? '<span class="t-detail">' + i[2] + "</span>" : "") + "</span></li>"; }).join("") + "</ul>";
    },
    /* Una página que ocupa la pantalla, con su «…» arriba a la derecha si tiene acciones secundarias */
    page: function (o) {
      var FB = window.FB;
      var pg = FB.page({ title: o.title || "", back: o.back, right: o.more ? '<button class="btn btn-icon sm btn-soft" data-pmore aria-label="Más acciones">' + FB.icon("ellipsis", "icon") + "</button>" : "", body: o.body, foot: o.foot, onClose: o.onClose });
      var b = FB.$("[data-pmore]", pg.el); if (b) b.addEventListener("click", function () { var items = o.more(); if (!items.length) { FB.toast("No hay más acciones para esto", { icon: "info" }); return; } FB.menu({ title: o.moreTitle || o.title, subtitle: o.moreSub, items: items }); });
      return pg;
    },
    /* Un campo con error en el lugar */
    err: function (inp, t) {
      var FB = window.FB, f = inp.closest(".field"), e = f && f.querySelector(".error-text");
      (inp.closest(".input-group") || inp).classList.toggle("is-invalid", !!t);
      if (e) { e.hidden = !t; e.innerHTML = t ? FB.icon("circle-alert", "icon-s") + t : ""; FB.decorate(e); }
    },
    /* Cobrar desde una lista (presupuesto o pedido): la hoja de Cobrar del piloto, con «Llevar a Vender» arriba (R17.8, R18.8) */
    charge: function (o) {
      var FB = window.FB;
      var s = FB.openCharge({ mode: "sale", total: o.total, client: o.client || null, totals: { roundable: o.total, fixed: 0, sum: o.sum == null ? o.total : o.sum, td: o.td || 0, rounding: o.rounding || 0, count: o.count }, totalDisc: o.totalDisc, onCharged: o.onCharged });
      if (o.noAccount) s.el.classList.add("no-account");
      var head = FB.h('<div class="sc-charge-head">' + (o.note ? '<div class="notice ' + (o.noteTone || "info") + ' inline">' + FB.icon(o.noteIcon || "info", "icon") + '<span class="grow">' + o.note + "</span></div>" : "") +
        (o.toSale ? '<div class="sc-tosale"><span class="t-detail">' + (o.toSaleText || "¿Le cambiás algo antes de cobrar?") + '</span><button class="btn sm" data-tosale>' + FB.icon("shopping-cart", "icon-s") + "Llevar a Vender</button></div>" : "") + "</div>");
      s.body.insertBefore(head, s.body.firstChild); FB.decorate(head);
      var tb = FB.$("[data-tosale]", head); if (tb) tb.addEventListener("click", function () { s.close("charged"); setTimeout(o.toSale, 260); });
      var h2 = FB.$(".sheet-head h2", s.el); if (h2 && o.title) h2.textContent = o.title;
      return s;
    }
  };
})();
