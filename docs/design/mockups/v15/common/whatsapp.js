/* Mandar por WhatsApp (10 · R11.10): uno solo para toda la aplicación, en la computadora y en el celular.
   La factura (desktop/send-invoice/), el presupuesto, el aviso de un pedido, el recibo, el resumen de cuenta,
   el recordatorio, el pedido al proveedor y el resumen del cierre se mandan de la misma forma; cada uno
   pone su número y su mensaje. Lo que se ve lleva los textos del dispositivo: largos en la computadora,
   cortos en el celular (00 · R3.2). El mensaje que se manda es el mismo desde los dos.
   FB.openWhatsApp({title, subtitle, icon, what, whatSub, phone, who, message, pdf, pdfLabel, onSent,
     lockPhone,   // el número no se cambia acá (el del proveedor)
     noPhone,     // sin número: se elige a quién en WhatsApp (el resumen del cierre)
     note,        // una línea más abajo del mensaje
     quiet,       // sin la tostada: la pone la pantalla en onSent (por ejemplo, con «Deshacer»)
     size,
     status,      // {tone, icon, label}: la píldora del estado junto a lo que se manda (la factura)
     notice,      // {tone, icon, text}: un aviso arriba (la factura pendiente o rechazada)
     blocked,     // true: todavía no se puede mandar ni bajar (la factura sin emitir)
     choices,     // [{label, sub, pill}]: cuál se manda (la factura y su nota de crédito); queda la última
     closeLabel,  // un botón para cerrar sin mandar
     offlineText})
   Devuelve el diálogo, con d.unblock(text) para habilitarlo cuando se puede (la factura que se emite).
   Abre el WhatsApp del dispositivo con el número y el mensaje; la persona toca «Enviar» ahí (10 · R11.3). */
(function () {
  "use strict";
  function isPhone() { return /\/phone\//.test(location.pathname) || !!document.querySelector('link[href*="phone.css"]'); }
  var TEXTS = {
    long: {
      noPhone: "Elegís a quién en WhatsApp: no se manda nada hasta que tocás «Enviar».",
      label: "WhatsApp de",
      locked: function (who) { return "El de " + who + ". Se cambia en su ficha."; },
      known: function (who) { return "El de " + who + ". Si lo cambiás, sirve solo para esta vez: no se guarda."; },
      noTel: function (who) { return who + " no tiene teléfono cargado: tipeá uno. No se guarda."; },
      typeIt: "Tipeá el número: no se guarda en ningún cliente.",
      preview: "El mensaje que se abre en WhatsApp",
      editable: "Lo podés cambiar en WhatsApp antes de tocar «Enviar».",
      subtitle: "Por WhatsApp, con el enlace al PDF",
      open: "Abrir WhatsApp",
      pdf: "Bajar el PDF",
      offline: "Mandarlo necesita conexión.",
      notTel: function (v) { return "«" + v + "» no parece un teléfono. Va con el código de área, por ejemplo 11 5555-0142."; },
      missing: "Falta el número: tipeá uno con el código de área.",
      sentNoPhone: "Se abrió WhatsApp: elegí a quién y tocá «Enviar»",
      sent: "Se abrió WhatsApp con el mensaje: tocá «Enviar» ahí",
      which: "Cuál mandás"
    },
    short: {
      noPhone: "Elegís a quién en WhatsApp.",
      label: "WhatsApp",
      locked: function (who) { return "El de " + who + "."; },
      known: function (who) { return "El de " + who + ". Cambiarlo no lo guarda."; },
      noTel: function (who) { return who + " no tiene teléfono: tipeá uno."; },
      typeIt: "No se guarda.",
      preview: "El mensaje",
      editable: "Se puede cambiar en WhatsApp.",
      subtitle: "Por WhatsApp, con el PDF",
      open: "Abrir WhatsApp",
      pdf: "Bajar el PDF",
      offline: "Necesita conexión.",
      notTel: function (v) { return "«" + v + "» no es un teléfono. Va con el código de área."; },
      missing: "Falta el número.",
      sentNoPhone: "Se abrió WhatsApp: elegí a quién",
      sent: "Se abrió WhatsApp: tocá «Enviar»",
      which: "Cuál"
    }
  };
  function openWhatsApp(o) {
    var FB = window.FB, $ = FB.$, T = TEXTS[isPhone() ? "short" : "long"];
    var offline = FB.offline();
    var phoneField = o.noPhone ? '<div class="t-detail">' + FB.icon("users", "icon-s") + " " + T.noPhone + "</div>" :
      '<div class="field"><label for="wa-phone">' + T.label + '</label><div class="input-group"><span class="affix">' + FB.icon("phone", "icon-s") + '</span><input id="wa-phone" class="input" data-key="T" inputmode="tel" placeholder="11 5555-0000" value="' + FB.esc(o.phone || "") + '"' + (o.lockPhone ? " readonly" : "") + '></div>' +
      '<div class="help">' + (o.lockPhone ? T.locked(FB.esc(o.who)) : o.phone ? T.known(FB.esc(o.who)) : (o.who ? T.noTel(FB.esc(o.who)) : T.typeIt)) + '</div><div class="error-text" hidden></div></div>';
    var statusHtml = o.status ? '<span class="pill ' + (o.status.tone || "") + ' lg">' + (o.status.icon ? FB.icon(o.status.icon, "icon-s") : "") + o.status.label + "</span>" : "";
    var choices = o.choices && o.choices.length > 1 ? '<div class="field"><div class="label">' + T.which + '</div><div style="display:grid;gap:6px">' + o.choices.map(function (c, i) {
      var last = i === o.choices.length - 1;
      return '<label class="check" style="padding:10px 12px;border:1px solid var(--border);border-radius:12px"><input type="radio" name="wa-doc"' + (last ? " checked" : "") + '><span style="flex:1"><span class="t-row">' + c.label + '</span><span class="t-detail" style="display:block">' + (c.sub || "") + "</span></span>" + (c.pill ? '<span class="pill">' + c.pill + "</span>" : "") + "</label>";
    }).join("") + "</div></div>" : "";
    var body = FB.h('<div style="display:grid;gap:16px">' +
      (o.what ? '<div class="wa-what"><span class="thumb" style="background:var(--surface)">' + FB.icon(o.icon || "file-text", "icon") + '</span><div style="flex:1;min-width:0"><div class="t-row">' + o.what + '</div><div class="t-detail">' + (o.whatSub || "") + "</div></div>" + statusHtml + "</div>" : "") +
      (o.notice ? '<div class="notice ' + (o.notice.tone || "") + ' wa-notice">' + FB.icon(o.notice.icon || "info", "icon") + '<span class="grow">' + o.notice.text + "</span></div>" : "") +
      choices + phoneField +
      '<div class="wa-preview"><div class="t-label" style="color:inherit;margin-bottom:4px">' + T.preview + '</div><div class="wa-msg">' + FB.esc(o.message) + '</div><div class="t-detail" style="color:inherit;opacity:.8;margin-top:6px">' + T.editable + "</div></div>" +
      (o.note ? '<div class="t-detail">' + FB.icon("info", "icon-s") + " " + o.note + "</div>" : "") +
      "</div>");
    var foot = FB.h('<div style="display:contents">' + (o.pdf ? '<button class="btn" data-a="pdf" data-key="B">' + FB.icon("download", "icon-s") + (o.pdfLabel || T.pdf) + "</button>" : "") +
      '<span class="spacer"></span>' + (o.closeLabel ? '<button class="btn btn-plain" data-close>' + o.closeLabel + ' <span class="hint">Esc</span></button>' : "") +
      '<button class="btn btn-primary" data-a="wa" data-key="W">' + FB.icon("message-circle", "icon-s") + T.open + "</button></div>");
    var d = FB.dialog({ size: o.size || "", icon: "send", title: o.title, subtitle: o.subtitle || T.subtitle, body: body, foot: foot, focus: o.noPhone || o.lockPhone ? '[data-a="wa"]' : "#wa-phone" });
    var wa = $('[data-a="wa"]', d.el), pdf = $('[data-a="pdf"]', d.el), inp = $("#wa-phone", d.el);
    if (o.blocked) { wa.disabled = true; if (pdf) pdf.disabled = true; }
    if (offline) {
      body.classList.add("is-offline-dim"); wa.disabled = true; if (pdf) pdf.disabled = true;
      body.insertAdjacentElement("beforebegin", FB.h('<div class="offline-banner" style="margin:0 0 12px">' + FB.icon("wifi-off", "icon") + '<span class="grow">' + (o.offlineText || T.offline) + "</span></div>"));
    }
    if (inp) inp.addEventListener("input", function () { inp.parentNode.classList.remove("is-invalid"); $(".error-text", d.el).hidden = true; });
    function send() {
      if (wa.disabled) return;
      if (!inp) { FB.busy(wa, 600, null, function () { d.close("sent"); if (!o.quiet) FB.toast(T.sentNoPhone, { ok: true }); if (o.onSent) o.onSent(""); }); return; }
      var digits = inp.value.replace(/\D/g, "");
      if (digits.length < 8 || digits.length > 13 || /[a-z]/i.test(inp.value)) {
        inp.parentNode.classList.add("is-invalid"); var e = $(".error-text", d.el);
        e.innerHTML = FB.icon("circle-alert", "icon-s") + (inp.value.trim() ? T.notTel(FB.esc(inp.value)) : T.missing);
        e.hidden = false; inp.focus(); return;
      }
      FB.busy(wa, 600, null, function () { d.close("sent"); if (!o.quiet) FB.toast(T.sent, { ok: true }); if (o.onSent) o.onSent(inp.value); });
    }
    wa.addEventListener("click", send);
    if (pdf) pdf.addEventListener("click", function () { if (!pdf.disabled) FB.toast("Bajaste " + o.pdf, { ok: true }); });
    d.el.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target === inp) { e.preventDefault(); send(); } });
    // Habilitarlo cuando se puede (la factura que ARCA emite mientras se mira)
    d.unblock = function (text, status) {
      if (!document.contains(d.el)) return;
      if (!offline) { wa.disabled = false; if (pdf) pdf.disabled = false; }
      var n = $(".wa-notice", d.el); if (n && text) { n.className = "notice success fade-in wa-notice"; n.innerHTML = FB.icon("circle-check", "icon") + '<span class="grow">' + text + "</span>"; }
      var p = $(".wa-what .pill", d.el); if (p && status) { p.className = "pill " + (status.tone || "") + " lg"; p.innerHTML = (status.icon ? FB.icon(status.icon, "icon-s") : "") + status.label; }
    };
    return d;
  }
  function install() { if (window.FB) window.FB.openWhatsApp = openWhatsApp; }
  install();
  document.addEventListener("fb:ready", install);
})();
