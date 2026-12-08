/* Mandar algo por WhatsApp (un presupuesto, el aviso de un pedido, un recibo, el resumen de cuenta, un
   recordatorio, el pedido al proveedor, el resumen del cierre): el mismo diálogo que «Mandar la factura»
   (desktop/send-invoice/), para lo que no es factura. Una sola vez para toda la versión 1.
   FB.openWhatsApp({title, subtitle, icon, what, whatSub, phone, who, message, pdf, pdfLabel, onSent,
     lockPhone,   // el número no se cambia acá (el del proveedor)
     noPhone,     // sin número: se elige a quién en WhatsApp (el resumen del cierre)
     note,        // una línea más abajo del mensaje
     quiet,       // sin la tostada: la pone la pantalla en onSent (por ejemplo, con «Deshacer»)
     size})
   Abre el WhatsApp del dispositivo con el número y el mensaje; la persona toca «Enviar» ahí (10 · R11.3). */
(function () {
  "use strict";
  function openWhatsApp(o) {
    var FB = window.FB, $ = FB.$;
    var offline = FB.offline();
    var phoneField = o.noPhone ? '<div class="t-detail">' + FB.icon("users", "icon-s") + " Elegís a quién en WhatsApp: no se manda nada hasta que tocás «Enviar».</div>" :
      '<div class="field"><label for="wa-phone">WhatsApp de</label><div class="input-group"><span class="affix">' + FB.icon("phone", "icon-s") + '</span><input id="wa-phone" class="input" data-key="T" inputmode="tel" placeholder="11 5555-0000" value="' + FB.esc(o.phone || "") + '"' + (o.lockPhone ? " readonly" : "") + '></div>' +
      '<div class="help">' + (o.lockPhone ? "El de " + FB.esc(o.who) + ". Se cambia en su ficha." : o.phone ? "El de " + FB.esc(o.who) + ". Si lo cambiás, sirve solo para esta vez: no se guarda." : (o.who ? FB.esc(o.who) + " no tiene teléfono cargado: tipeá uno. No se guarda." : "Tipeá el número: no se guarda en ningún cliente.")) + '</div><div class="error-text" hidden></div></div>';
    var body = FB.h('<div style="display:grid;gap:16px">' +
      (o.what ? '<div class="wa-what"><span class="thumb" style="background:var(--surface)">' + FB.icon(o.icon || "file-text", "icon") + '</span><div style="flex:1;min-width:0"><div class="t-row">' + o.what + '</div><div class="t-detail">' + (o.whatSub || "") + "</div></div></div>" : "") +
      phoneField +
      '<div class="wa-preview"><div class="t-label" style="color:inherit;margin-bottom:4px">El mensaje que se abre en WhatsApp</div><div class="wa-msg">' + FB.esc(o.message) + '</div><div class="t-detail" style="color:inherit;opacity:.8;margin-top:6px">Lo podés cambiar en WhatsApp antes de tocar «Enviar».</div></div>' +
      (o.note ? '<div class="t-detail">' + FB.icon("info", "icon-s") + " " + o.note + "</div>" : "") +
      "</div>");
    var foot = FB.h('<div style="display:contents">' + (o.pdf ? '<button class="btn" data-a="pdf" data-key="B">' + FB.icon("download", "icon-s") + (o.pdfLabel || "Bajar el PDF") + "</button>" : "") +
      '<span class="spacer"></span><button class="btn btn-primary" data-a="wa" data-key="W">' + FB.icon("message-circle", "icon-s") + "Abrir WhatsApp</button></div>");
    var d = FB.dialog({ size: o.size || "", icon: "send", title: o.title, subtitle: o.subtitle || "Por WhatsApp, con el enlace al PDF", body: body, foot: foot, focus: o.noPhone || o.lockPhone ? '[data-a="wa"]' : "#wa-phone" });
    var wa = $('[data-a="wa"]', d.el), pdf = $('[data-a="pdf"]', d.el), inp = $("#wa-phone", d.el);
    if (offline) {
      body.classList.add("is-offline-dim"); wa.disabled = true; if (pdf) pdf.disabled = true;
      body.insertAdjacentElement("beforebegin", FB.h('<div class="offline-banner" style="margin:0 0 12px">' + FB.icon("wifi-off", "icon") + '<span class="grow">Mandarlo necesita conexión.</span></div>'));
    }
    if (inp) inp.addEventListener("input", function () { inp.parentNode.classList.remove("is-invalid"); $(".error-text", d.el).hidden = true; });
    function send() {
      if (wa.disabled) return;
      if (!inp) { FB.busy(wa, 600, null, function () { d.close("sent"); if (!o.quiet) FB.toast("Se abrió WhatsApp: elegí a quién y tocá «Enviar»", { ok: true }); if (o.onSent) o.onSent(""); }); return; }
      var digits = inp.value.replace(/\D/g, "");
      if (digits.length < 8 || digits.length > 13 || /[a-z]/i.test(inp.value)) {
        inp.parentNode.classList.add("is-invalid"); var e = $(".error-text", d.el);
        e.innerHTML = FB.icon("circle-alert", "icon-s") + (inp.value.trim() ? "«" + FB.esc(inp.value) + "» no parece un teléfono. Va con el código de área, por ejemplo 11 5555-0142." : "Falta el número: tipeá uno con el código de área.");
        e.hidden = false; inp.focus(); return;
      }
      FB.busy(wa, 600, null, function () { d.close("sent"); if (!o.quiet) FB.toast("Se abrió WhatsApp con el mensaje: tocá «Enviar» ahí", { ok: true }); if (o.onSent) o.onSent(inp.value); });
    }
    wa.addEventListener("click", send);
    if (pdf) pdf.addEventListener("click", function () { if (!pdf.disabled) FB.toast("Bajaste " + o.pdf, { ok: true }); });
    d.el.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target === inp) { e.preventDefault(); send(); } });
    return d;
  }
  function install() { if (window.FB) window.FB.openWhatsApp = openWhatsApp; }
  install();
  document.addEventListener("fb:ready", install);
})();
