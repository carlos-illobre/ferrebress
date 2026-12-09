/* Los clientes de la maqueta (13). Los usan ../customers/, ../customer/ y ../to-remember/ (y los primeros cinco
   son los mismos de ../sale/sale.js). Hoy es el martes 8/12/2026; los días se cuentan desde la venta (13 · R5.5).
   Datos inventados: teléfonos 11 5555-01xx y 221 555-01xx, CUIT y DNI que no existen. */
(function () {
  "use strict";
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
  CUSTOMERS.forEach(function (c) {
    c.debt = c.unpaid.reduce(function (a, u) { return a + u.left; }, 0);
    c.credit = c.credit || 0;
    var oldest = c.unpaid.length ? c.unpaid[0].days : 0;
    c.oldest = oldest;
    c.late = oldest > LATE_DAYS ? oldest : 0;
    c.lateAmount = c.unpaid.filter(function (u) { return u.days > LATE_DAYS; }).reduce(function (a, u) { return a + u.left; }, 0);
    c.aging = [0, 0, 0];
    c.unpaid.forEach(function (u) { c.aging[u.days <= 30 ? 0 : u.days <= 60 ? 1 : 2] += u.left; });
  });
  function norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  window.CUSTOMERS = {
    all: CUSTOMERS, today: TODAY, dateAgo: dateAgo, lateDays: LATE_DAYS, norm: norm,
    get: function (id) { return CUSTOMERS.filter(function (c) { return c.id === id; })[0]; },
    open: function (id) { location.href = "../customer/index.html?c=" + encodeURIComponent(id); },
    /* Cobrar una cuenta (13 · pantalla 4), con el diálogo de Cobrar en modo «account» */
    collect: function (c, done) {
      var FB = window.FB;
      if (!c.debt) { FB.toast(c.name + " no debe nada", { icon: "info" }); return; }
      FB.openCharge({ mode: "account", total: c.debt, client: c, title: "Cobrar la cuenta de " + c.name, backLabel: "Cerrar sin cobrar",
        unpaid: c.unpaid.map(function (u) { return { id: u.id, date: u.date, label: u.label, left: u.left, days: u.days }; }),
        onCharged: function (r) {
          var paid = r.total, before = JSON.stringify(c.unpaid), beforeCredit = c.credit;
          c.unpaid.forEach(function (u) { u.left -= (r.applied[u.id] || 0); });
          c.unpaid = c.unpaid.filter(function (u) { return u.left > 0; });
          c.debt = c.unpaid.reduce(function (a, u) { return a + u.left; }, 0);
          c.credit += r.credit;
          var off = FB.offline();
          if (done) done();
          FB.toast("Cobraste " + FB.money(paid) + " a " + c.name + (r.credit ? " · quedan " + FB.money(r.credit) + " a favor" : "") + (off ? " · Sin mandar: el recibo sale cuando llegue" : ""), { ok: true, ms: 7000,
            undo: function () { c.unpaid = JSON.parse(before); c.debt = c.unpaid.reduce(function (a, u) { return a + u.left; }, 0); c.credit = beforeCredit; if (done) done(); FB.toast("Deshiciste el pago", { icon: "undo-2" }); },
            action: off ? null : { label: "Enviar recibo", key: "R", fn: function () { window.CUSTOMERS.sendReceipt(c, paid); } } });
        } });
    },
    sendReceipt: function (c, amount, when) {
      window.FB.openWhatsApp({ title: "Enviar el recibo", subtitle: "Por WhatsApp, con el enlace al PDF", icon: "receipt", phone: c.phone, who: c.name,
        what: "Recibo de " + window.FB.money(amount) + " · " + c.name + " · " + (when || "hoy"), whatSub: "No es factura: dice lo pagado, a qué ventas fue y el saldo que queda",
        message: "¡Hola " + c.name.split(" ")[0] + "! Ferretería El Tornillo te manda el recibo de tu pago de " + window.FB.money(amount) + ": https://f.ferrebress.ar/r/Q8mT3kZ1 . El enlace vale 30 días.",
        pdf: "recibo_" + c.id + ".pdf" });
    }
  };
})();

/* 1.5 (para pasar al kit): la píldora de las pestañas se vuelve a ubicar cuando termina de cargar la letra
   (Kanit cambia el ancho de cada pestaña después de que el marco la ubicó). */
(function () {
  function reInk() {
    var a = document.querySelector(".tab.is-active, .ph-tab.is-active:not([hidden])"), ink = document.querySelector(".tab-ink, .ph-tabs .ink");
    if (!a || !ink) return;
    ink.style.transition = "none"; ink.style.width = a.offsetWidth + "px"; ink.style.transform = "translateX(" + a.offsetLeft + "px)";
    requestAnimationFrame(function () { ink.style.transition = ""; });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(reInk, 0); setTimeout(reInk, 400); });
  window.addEventListener("load", function () { setTimeout(reInk, 50); });
})();
