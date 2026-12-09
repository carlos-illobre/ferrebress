/* Mandar la factura en el celular (10 · pantalla 3, R11): FB.openSendInvoice({sale, onStatus}).
   Una hoja encima del resumen de la venta cobrada (Vender) o de una venta de «Ventas del día».
   sale = {time, total, client, invoice: {type, number, status: emitida|pendiente|rechazada, reason}, documents?}
   Estados: ?inv=emitida|pendiente|rechazada · ?docs=one|many */
(function () {
  "use strict";
  var q = new URLSearchParams(location.search);
  var docsMode = q.get("docs") || "one", invStatus = q.get("inv") || "emitida";

  function openSendInvoice(o) {
    var FB = window.FB, $ = FB.$, $$ = FB.$$;
    var sale = o.sale, inv = sale.invoice;
    var docs = sale.documents || (docsMode === "many" ? [
      { label: "Factura " + inv.type, number: inv.number, date: "08/12 · " + sale.time },
      { label: "Nota de crédito " + inv.type, number: "0003-00000214", date: "08/12 · 12:10", note: "Devolución de 1 un." }
    ] : [{ label: "Factura " + inv.type, number: inv.number, date: "08/12 · " + sale.time }]);
    var phone = sale.client && sale.client.phone ? sale.client.phone : "";
    var issued = inv.status === "emitida";
    function pill() {
      return inv.status === "emitida" ? '<span class="pill success">' + FB.icon("circle-check", "icon-s") + "Emitida</span>"
        : inv.status === "pendiente" ? '<span class="pill urgent"><span class="spinner" style="width:11px;height:11px;border-width:2px"></span>Pendiente</span>'
        : '<span class="pill error">' + FB.icon("circle-x", "icon-s") + "Rechazada</span>";
    }
    var body = FB.h('<div class="stack-lg">' +
      '<div class="wa-what"><span class="tile">' + FB.icon("receipt", "icon") + '</span><div style="flex:1;min-width:0"><div class="t-row">Venta de las ' + sale.time + " · " + FB.money(sale.total) + '</div><div class="t-detail">' + (sale.client ? FB.esc(sale.client.name) : "Consumidor final") + '</div></div><span data-pill>' + pill() + "</span></div>" +
      (!issued ? '<div class="notice ' + (inv.status === "pendiente" ? "urgent" : "error") + '" data-not>' + FB.icon(inv.status === "pendiente" ? "clock" : "circle-alert", "icon") + '<span class="grow">' +
        (inv.status === "pendiente" ? "Todavía no está emitida: ARCA no contestó. Se habilita sola al emitirse." : "Todavía no está emitida: ARCA la rechazó (" + (inv.reason || "el DNI no es válido") + "). Se corrige en Ventas del día.") + "</span></div>" : "") +
      (docs.length > 1 ? '<div class="field"><div class="label">Cuál mandás</div><div class="list">' + docs.map(function (d, i) {
        return '<label class="check" style="padding:8px 14px;' + (i ? "border-top:1px solid var(--border)" : "") + '"><input type="radio" name="si-doc"' + (i === docs.length - 1 ? " checked" : "") + '><span style="flex:1"><span class="t-row" style="display:block;font-size:15px">' + d.label + '</span><span class="t-detail">' + d.number + " · " + d.date + (d.note ? " · " + d.note : "") + "</span></span></label>";
      }).join("") + "</div></div>" : "") +
      '<div class="field"><label for="si-phone">WhatsApp de</label><div class="input-group"><span class="affix">' + FB.icon("phone", "icon-s") + '</span><input id="si-phone" class="input" inputmode="tel" placeholder="11 5555-0000" value="' + FB.esc(phone) + '"></div>' +
      '<div class="help">' + (sale.client ? "El de " + FB.esc(sale.client.name) + ". Cambiarlo vale solo esta vez." : "Tipeá el número: no se guarda.") + '</div><div class="error-text" hidden></div></div>' +
      '<div class="wa-preview"><div class="t-label" style="color:inherit;margin-bottom:4px">El mensaje</div><div class="wa-msg">¡Hola! Ferretería El Tornillo te manda tu factura de hoy: https://f.ferrebress.ar/7Kp2xQ9m . Vale 30 días.</div></div>' +
      "</div>");
    var s = FB.sheet({ title: "Mandar la factura", subtitle: "Por WhatsApp o en PDF", icon: "send", size: "tall", body: body,
      foot: '<button class="btn" data-a="pdf">' + FB.icon("download", "icon-s") + 'PDF</button><button class="btn btn-primary" data-a="wa">' + FB.icon("message-circle", "icon-s") + "Abrir WhatsApp</button>" });
    var wa = $('[data-a="wa"]', s.el), pdf = $('[data-a="pdf"]', s.el), inp = $("#si-phone", s.el);
    pdf.style.flex = "0 0 auto";
    function lock() { var off = FB.offline(); wa.disabled = !issued || off; pdf.disabled = !issued || off; }
    if (FB.offline()) {
      body.classList.add("is-offline-dim");
      body.insertAdjacentElement("beforebegin", FB.h('<div class="offline-banner" style="margin-bottom:12px">' + FB.icon("wifi-off", "icon") + '<span class="grow">Mandarla necesita conexión.</span></div>'));
      FB.decorate(s.el);
    }
    lock();
    inp.addEventListener("input", function () { inp.parentNode.classList.remove("is-invalid"); $(".error-text", s.el).hidden = true; });
    wa.addEventListener("click", function () {
      var d = inp.value.replace(/\D/g, "");
      if (d.length < 8 || d.length > 13 || /[a-z]/i.test(inp.value)) {
        inp.parentNode.classList.add("is-invalid"); var e = $(".error-text", s.el);
        e.innerHTML = FB.icon("circle-alert", "icon-s") + (inp.value.trim() ? "«" + FB.esc(inp.value) + "» no es un teléfono. Va con el código de área: 11 5555-0142." : "Falta el número, con el código de área."); e.hidden = false; FB.decorate(e); return;
      }
      FB.busy(wa, 600, null, function () { s.close("sent"); FB.toast("Se abrió WhatsApp: tocá «Enviar» ahí", { ok: true }); });
    });
    pdf.addEventListener("click", function () { FB.toast("Bajaste factura_" + inv.type + "_" + inv.number + ".pdf", { ok: true }); });
    // R11.5: la pendiente se habilita sola cuando ARCA la emite
    if (inv.status === "pendiente" && !FB.offline()) setTimeout(function () {
      if (!document.contains(s.el)) return;
      inv.status = "emitida"; issued = true; lock();
      $("[data-pill]", s.el).innerHTML = pill();
      var n = $("[data-not]", s.el); if (n) { n.className = "notice success fade-in"; n.innerHTML = FB.icon("circle-check", "icon") + '<span class="grow">ARCA la emitió: Factura ' + inv.type + " " + inv.number + ".</span>"; }
      FB.decorate(s.el);
      if (o.onStatus) o.onStatus();
    }, 4000);
    return s;
  }
  document.addEventListener("fb:ready", function () {
    var FB = window.FB;
    FB.openSendInvoice = openSendInvoice;
    if (document.body.dataset.screen === "send-invoice") {
      FB.addState({ id: "inv", label: "La factura", value: invStatus, options: [["emitida", "Emitida"], ["pendiente", "Pendiente (se emite a los 4 s)"], ["rechazada", "Rechazada"]], onChange: function (v) { FB.reloadWith("inv", v); } });
      FB.addState({ id: "docs", label: "Comprobantes de la venta", value: docsMode, options: [["one", "Solo la factura"], ["many", "La factura y una nota de crédito"]], onChange: function (v) { FB.reloadWith("docs", v); } });
    }
  });
  document.addEventListener("sale:ready", function () {
    if (document.body.dataset.screen !== "send-invoice") return;
    var S = window.SALE.state;
    S.last.invoice.status = invStatus; S.last.client = window.SALE.clients[0];
    window.SALE.render();
    setTimeout(function () { window.FB.openSendInvoice({ sale: S.last, onStatus: window.SALE.render }); }, 380);
  });
})();
