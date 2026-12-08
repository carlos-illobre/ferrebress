/* Mandar la factura (10 · pantalla 3, R11): FB.openSendInvoice({sale}). Se abre encima del resumen de
   la última venta (Vender) y de una venta de «Ventas del día». sale = {time, total, client, invoice: {type,
   number, status: emitida|pendiente|rechazada, reason}, documents?: [{label, number, date}]} */
(function () {
  "use strict";
  var q = new URLSearchParams(location.search);
  var docsMode = q.get("docs") || "one";        // one | many
  var invStatus = q.get("inv") || "emitida";    // emitida | pendiente | rechazada

  function openSendInvoice(o) {
    var FB = window.FB;
    var sale = o.sale, inv = sale.invoice;
    var docs = sale.documents || (docsMode === "many" ? [
      { label: "Factura " + inv.type, number: inv.number, date: "08/12/2026 · " + sale.time },
      { label: "Nota de crédito " + inv.type, number: "0003-00000214", date: "08/12/2026 · 12:10", note: "Por la devolución de 1 un." }
    ] : [{ label: "Factura " + inv.type, number: inv.number, date: "08/12/2026 · " + sale.time }]);
    var phone = sale.client && sale.client.phone ? sale.client.phone : "";
    var issued = inv.status === "emitida";
    // 10 · R11.10: la factura se manda con el mismo «Mandar por WhatsApp» que todo lo demás (common/whatsapp.js)
    var d = FB.openWhatsApp({ title: "Mandar la factura", subtitle: "Por WhatsApp, con el enlace al PDF; o bajala", icon: "receipt",
      what: "Venta de las " + sale.time + " · " + FB.money(sale.total), whatSub: (sale.client ? FB.esc(sale.client.name) : "Consumidor final") + " · Factura " + inv.type + (issued ? " " + inv.number : ""),
      status: issued ? { tone: "success", icon: "circle-check", label: "Emitida" } : inv.status === "pendiente" ? { tone: "urgent", icon: "clock", label: "Pendiente" } : { tone: "error", icon: "circle-x", label: "Rechazada" },
      notice: issued ? null : { tone: inv.status === "pendiente" ? "urgent" : "error", icon: inv.status === "pendiente" ? "clock" : "circle-alert",
        text: inv.status === "pendiente" ? "Todavía no está emitida: ARCA no contestó. Se reintenta sola y este botón se habilita apenas se emita." : "Todavía no está emitida: ARCA la rechazó (" + (inv.reason || "el DNI del comprador no es válido") + "). Quien puede corregir la venta cambia el dato y la reintenta desde «Ventas del día»." },
      blocked: !issued,
      choices: docs.map(function (dc, i) { return { label: dc.label + " " + dc.number, sub: dc.date + (dc.note ? " · " + dc.note : ""), pill: i === docs.length - 1 ? "La última" : "" }; }),
      phone: phone, who: sale.client ? sale.client.name : "",
      message: "¡Hola! Ferretería El Tornillo te manda tu factura de hoy: https://f.ferrebress.ar/7Kp2xQ9mWzR4 . El enlace vale 30 días.",
      pdf: "factura_" + inv.type + "_" + inv.number + ".pdf", closeLabel: "Cerrar", offlineText: "Mandar la factura necesita conexión." });
    // R11.5: mientras se ve, se habilita sola cuando se emite
    if (inv.status === "pendiente" && !FB.offline()) setTimeout(function () {
      if (!document.contains(d.el)) return;
      inv.status = "emitida";
      d.unblock("ARCA la emitió: Factura " + inv.type + " " + inv.number + ". Ya se puede mandar.", { tone: "success", icon: "circle-check", label: "Emitida" });
      if (o.onStatus) o.onStatus();
    }, 4000);
    return d;
  }
  document.addEventListener("fb:ready", function () {
    var FB = window.FB;
    FB.openSendInvoice = openSendInvoice;
    if (document.body.dataset.screen === "send-invoice") {
      FB.addState({ id: "inv", label: "La factura (Mandar)", value: invStatus, options: [["emitida", "Emitida"], ["pendiente", "Pendiente (se emite a los 4 s)"], ["rechazada", "Rechazada"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("inv", v); location.href = u.toString(); } });
      FB.addState({ id: "docs", label: "Comprobantes de la venta", value: docsMode, options: [["one", "Solo la factura"], ["many", "La factura y una nota de crédito"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("docs", v); location.href = u.toString(); } });
    }
  });
  document.addEventListener("sale:ready", function () {
    if (document.body.dataset.screen !== "send-invoice") return;
    var S = window.SALE.state;
    S.last.invoice.status = invStatus;
    S.last.client = window.SALE.clients[0];
    window.SALE.render();
    document.querySelector('[data-act="send-invoice"]') && setTimeout(function () { openSendInvoice({ sale: S.last }); }, 350);
  });
})();
