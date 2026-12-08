/* Mandar la factura (10 · pantalla 3, R11): FB.openSendInvoice({sale}). Se abre encima del resumen de
   la última venta (Vender) y de una venta de «Ventas del día». sale = {time, total, client, invoice: {type,
   number, status: emitida|pendiente|rechazada, reason}, documents?: [{label, number, date}]} */
(function () {
  "use strict";
  var q = new URLSearchParams(location.search);
  var docsMode = q.get("docs") || "one";        // one | many
  var invStatus = q.get("inv") || "emitida";    // emitida | pendiente | rechazada

  function openSendInvoice(o) {
    var FB = window.FB, $ = FB.$, $$ = FB.$$;
    var sale = o.sale, inv = sale.invoice;
    var docs = sale.documents || (docsMode === "many" ? [
      { label: "Factura " + inv.type, number: inv.number, date: "08/12/2026 · " + sale.time },
      { label: "Nota de crédito " + inv.type, number: "0003-00000214", date: "08/12/2026 · 12:10", note: "Por la devolución de 1 un." }
    ] : [{ label: "Factura " + inv.type, number: inv.number, date: "08/12/2026 · " + sale.time }]);
    var phone = sale.client && sale.client.phone ? sale.client.phone : "";
    var offline = FB.offline();
    var issued = inv.status === "emitida";

    var statusHtml = issued ? '<span class="pill success lg">' + FB.icon("circle-check", "icon-s") + "Emitida</span>"
      : inv.status === "pendiente" ? '<span class="pill urgent lg"><span class="spinner" style="width:12px;height:12px;border-width:2px"></span>Pendiente</span>'
      : '<span class="pill error lg">' + FB.icon("circle-x", "icon-s") + "Rechazada</span>";
    var body = FB.h('<div style="display:grid;gap:16px">' +
      '<div style="display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;background:var(--background);border:1px solid var(--border)"><span class="thumb" style="background:var(--surface)">' + FB.icon("receipt", "icon") + '</span><div style="flex:1"><div class="t-row">Venta de las ' + sale.time + " · " + FB.money(sale.total) + '</div><div class="t-detail">' + (sale.client ? FB.esc(sale.client.name) : "Consumidor final") + " · Factura " + inv.type + (issued ? " " + inv.number : "") + "</div></div>" + statusHtml + "</div>" +
      (!issued ? '<div class="notice ' + (inv.status === "pendiente" ? "urgent" : "error") + '">' + FB.icon(inv.status === "pendiente" ? "clock" : "circle-alert", "icon") + '<span class="grow">' +
        (inv.status === "pendiente" ? "Todavía no está emitida: ARCA no contestó. Se reintenta sola y este botón se habilita apenas se emita." : "Todavía no está emitida: ARCA la rechazó (" + (inv.reason || "el DNI del comprador no es válido") + "). Quien puede corregir la venta cambia el dato y la reintenta desde «Ventas del día».") + "</span></div>" : "") +
      (docs.length > 1 ? '<div class="field"><div class="label">Cuál mandás</div><div style="display:grid;gap:6px">' + docs.map(function (dc, i) {
        return '<label class="check" style="padding:10px 12px;border:1px solid var(--border);border-radius:12px"><input type="radio" name="si-doc"' + (i === docs.length - 1 ? " checked" : "") + '><span style="flex:1"><span class="t-row">' + dc.label + " " + dc.number + '</span><span class="t-detail" style="display:block">' + dc.date + (dc.note ? " · " + dc.note : "") + "</span></span>" + (i === docs.length - 1 ? '<span class="pill">La última</span>' : "") + "</label>";
      }).join("") + "</div></div>" : "") +
      '<div class="field"><label for="si-phone">WhatsApp de</label><div class="input-group"><span class="affix">' + FB.icon("phone", "icon-s") + '</span><input id="si-phone" class="input" data-key="T" inputmode="tel" placeholder="11 5555-0000" value="' + FB.esc(phone) + '"></div>' +
      '<div class="help">' + (sale.client ? "El de " + FB.esc(sale.client.name) + ". Si lo cambiás, sirve solo para esta vez: no se guarda." : "Tipeá el número: no se guarda en ningún cliente.") + '</div><div class="error-text" hidden></div></div>' +
      '<div class="msg-preview" hidden style="padding:12px 14px;border-radius:14px;background:#E7F6EC;border:1px solid #CDEBD6;font-size:14px;line-height:20px"></div>' +
      "</div>");
    var foot = FB.h('<div style="display:contents"><button class="btn" data-a="pdf" data-key="B">' + FB.icon("download", "icon-s") + 'Bajar el PDF</button><span class="spacer"></span><button class="btn btn-plain" data-close>Cerrar <span class="hint">Esc</span></button><button class="btn btn-primary" data-a="wa" data-key="W">' + FB.icon("message-circle", "icon-s") + "Abrir WhatsApp</button></div>");
    var d = FB.dialog({ size: "", icon: "send", title: "Mandar la factura", subtitle: "Por WhatsApp, con el enlace al PDF; o bajala", body: body, foot: foot, focus: "#si-phone" });
    var wa = $('[data-a="wa"]', d.el), pdf = $('[data-a="pdf"]', d.el), inp = $("#si-phone", d.el);
    if (!issued) { wa.disabled = true; pdf.disabled = true; }
    if (offline) {
      body.classList.add("is-offline-dim"); wa.disabled = true; pdf.disabled = true;
      body.insertAdjacentElement("beforebegin", FB.h('<div class="offline-banner" style="margin:0 0 12px">' + FB.icon("wifi-off", "icon") + '<span class="grow">Mandar la factura necesita conexión.</span></div>'));
    }
    inp.addEventListener("input", function () { inp.parentNode.classList.remove("is-invalid"); $(".error-text", d.el).hidden = true; });
    function send() {
      if (wa.disabled) return;
      var digits = inp.value.replace(/\D/g, "");
      if (digits.length < 8 || digits.length > 13 || /[a-z]/i.test(inp.value)) {
        inp.parentNode.classList.add("is-invalid"); var e = $(".error-text", d.el); e.innerHTML = FB.icon("circle-alert", "icon-s") + (inp.value.trim() ? "«" + FB.esc(inp.value) + "» no parece un teléfono. Va con el código de área, por ejemplo 11 5555-0142." : "Falta el número"); e.hidden = false; inp.focus(); return;
      }
      var pv = $(".msg-preview", d.el);
      pv.hidden = false; pv.classList.add("fade-in");
      pv.innerHTML = "<b>Mensaje que se abre en WhatsApp</b><br>¡Hola! Ferretería El Tornillo te manda tu factura de hoy: https://f.ferrebress.ar/7Kp2xQ9mWzR4 . El enlace vale 30 días.";
      FB.busy(wa, 600, null, function () { FB.toast("Se abrió WhatsApp con el mensaje: tocá «Enviar» ahí", { ok: true }); });
    }
    wa.addEventListener("click", send);
    pdf.addEventListener("click", function () { if (pdf.disabled) return; FB.toast("Bajaste factura_" + inv.type + "_" + inv.number + ".pdf", { ok: true }); });
    d.el.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target === inp) { e.preventDefault(); send(); } });
    // R11.5: mientras se ve, se habilita sola cuando se emite
    if (inv.status === "pendiente" && !offline) setTimeout(function () {
      if (!document.contains(d.el)) return;
      inv.status = "emitida"; issued = true; wa.disabled = false; pdf.disabled = false;
      var n = $(".notice", d.el); if (n) { n.className = "notice success fade-in"; n.innerHTML = FB.icon("circle-check", "icon") + '<span class="grow">ARCA la emitió: Factura ' + inv.type + " " + inv.number + ". Ya se puede mandar.</span>"; }
      var p = $(".pill.urgent", d.el); if (p) { p.className = "pill success lg"; p.innerHTML = FB.icon("circle-check", "icon-s") + "Emitida"; }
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
