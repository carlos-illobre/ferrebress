/* Versión 2 · Mandar la factura (10 · pantalla 3), en los dos dispositivos. Lo abren el resumen de después de
   cobrar, en Vender, y una venta de Ventas del día.
     FB2.openSendInvoice({ sale: { total, inv, state, time, docs }, customer, state: "issued" | "pending" | "rejected" })
   Teclado (computadora): W abre WhatsApp, B baja el PDF; Esc cierra. */
(function () {
  "use strict";
  var DEV = FB2.device, money = FB2.money, icon = FB2.icon, esc = FB2.esc;
  function openSendInvoice(o) {
    var s = o.sale || {}, cust = o.customer || null, state = o.state || "issued", big = DEV === "desktop";
    var docs = s.docs || [{ id: "f", name: "Factura " + (s.inv || "B 0003-00012432"), when: "Hoy " + (s.time || "12:04") }];
    var pick = docs.length - 1;   // se propone el último (R11.7)
    var phone = cust && cust.phone ? cust.phone : "";
    var off = FB2.offline();
    var l = FB2.sheet({ title: "Mandar la factura", body: "", foot: "" });
    var foot = FB2.h('<footer class="sheet-f"></footer>'); l.el.appendChild(foot);
    function render(err) {
      var issued = state === "issued";
      var html = '<div style="display:grid;gap:16px">';
      html += '<div class="si-card"><span class="si-doc">' + icon("document-pdf", "ic-28") + '</span><div style="flex:1;min-width:0"><b>' + esc(docs[pick].name) + '</b><div class="hint">' + docs[pick].when + " · " + money(s.total || 0) + (cust ? " · " + esc(cust.name) : " · Consumidor final") + "</div></div>" +
        (issued ? '<span class="tag ok">' + icon("checkmark-circle") + "Emitida</span>" : state === "pending" ? '<span class="tag warn">' + icon("clock") + "Pendiente</span>" : '<span class="tag bad">' + icon("error-circle") + "Rechazada</span>") + "</div>";
      if (!issued) html += '<div class="msgbar ' + (state === "rejected" ? "bad" : "warn") + '">' + icon(state === "rejected" ? "error-circle" : "clock") + '<span class="grow"><b>Todavía no está emitida.</b> ' + (big ? (state === "rejected" ? "ARCA la rechazó: se corrigen los datos desde Ventas del día. Hasta entonces no hay PDF para mandar." : "ARCA todavía no contestó. Si dejás esto abierto, se habilita solo cuando se emita.") : "") + "</span></div>";
      if (docs.length > 1) html += '<div class="field"><label>Cuál se manda</label><div style="display:grid;gap:6px">' + docs.map(function (d, i) { return '<label class="check si-pick"><input type="radio" name="si-doc" value="' + i + '"' + (i === pick ? " checked" : "") + "><span><b>" + esc(d.name) + '</b> <span class="hint">· ' + d.when + "</span></span></label>"; }).join("") + "</div></div>";
      html += '<div class="field"><label for="si-ph">Teléfono</label><div class="input ' + (big ? "lg" : "touch") + (err ? " invalid" : "") + '">' + icon("phone") + '<input id="si-ph" inputmode="tel" value="' + esc(phone) + '" placeholder="' + (big ? "Por ejemplo 11 5555-0142" : "Teléfono") + '"></div>' +
        (err ? '<span class="err">' + icon("error-circle") + "Eso no parece un teléfono: probá con el código de área, como 11 5555-0142</span>" : big ? '<span class="hint">' + (cust && cust.phone ? "El de la ficha de " + esc(cust.name) + ". Si lo cambiás acá, no se cambia en la ficha." : "Uno tipeado acá no se guarda en ningún cliente.") + "</span>" : "") + "</div>";
      if (big) html += '<div class="coach">' + icon("chat") + "<b>Cómo le llega</b><p>Se abre WhatsApp con el mensaje ya escrito, con el nombre del negocio y el enlace a la factura. Vos tocás «Enviar». El enlace vence a los 30 días; después se manda de nuevo desde Ventas del día.</p></div>";
      html += "</div>";
      l.body.innerHTML = html; FB2.iconize(l.body);
      var dis = !issued || off ? " disabled" : "";
      foot.innerHTML = '<button class="btn ' + (big ? "lg" : "") + '" data-a="pdf"' + dis + (big ? ' data-key="B"' : "") + ' data-net>' + icon("arrow-download") + "Bajar el PDF</button>" +
        '<button class="btn primary ' + (big ? "lg" : "") + '" data-a="wa"' + dis + (big ? ' data-key="W"' : "") + ' data-net>' + icon("chat") + "Abrir WhatsApp</button>";
      FB2.iconize(foot);
      FB2.$$("[name=si-doc]", l.body).forEach(function (r) { r.onchange = function () { pick = +r.value; render(); }; });
      var ph = l.body.querySelector("#si-ph"); ph.oninput = function () { phone = ph.value; };
      foot.querySelector("[data-a=wa]").onclick = function () {
        var digits = phone.replace(/\D/g, "");
        if (digits.length < 8 || digits.length > 13) { render(true); return; }
        l.close(); FB2.toast("Se abrió WhatsApp con la factura para " + esc(phone) + ". Falta tocar «Enviar» allá.", { kind: "info", icon: "chat" });
      };
      foot.querySelector("[data-a=pdf]").onclick = function () { var b = foot.querySelector("[data-a=pdf]"); FB2.busy(b, { label: "Bajando el PDF…", ms: 700 }).then(function () { FB2.toast("Bajaste la factura " + esc(docs[pick].name.replace("Factura ", "")) + ".", {}); }); };
      if (off) l.body.insertBefore(FB2.h('<div class="msgbar warn" style="margin-bottom:12px">' + FB2.icon("wifi-off") + '<span class="grow">Sin conexión: mandar la factura necesita internet.</span></div>'), l.body.firstChild);
    }
    render();
    if (DEV === "desktop") setTimeout(function () { var ph = l.body.querySelector("#si-ph"); if (ph && !ph.value) ph.focus(); }, 80);
    return l;
  }
  var css = document.createElement("style");
  css.textContent = ".si-card{display:flex;gap:12px;align-items:center;padding:14px;border-radius:10px;border:1px solid var(--stroke-2);background:var(--surface-2)}" +
    ".si-doc{width:48px;height:56px;border-radius:6px;background:#fff;box-shadow:var(--sh-4);display:grid;place-items:center;color:#C50F1F;flex:none}" +
    ".si-pick{padding:8px 10px;border:1px solid var(--stroke-2);border-radius:6px}";
  document.head.appendChild(css);
  FB2.openSendInvoice = openSendInvoice;
})();
