/* El chat con la IA (08 · pantalla 6, R10): una hoja al costado, sin salir de la pantalla.
   FB.openReaderChat({file, sid, mode: "question"|"review", onAnswered(), onClose(answered)})
   Lo abren la bandeja de «Subir una lista» cuando la IA pregunta, Listas («Con una pregunta») y
   «Ver qué cambia» de una lista leída por un lector generado («Decile a la IA qué leyó mal»).
   Estado: ?chat=ok|nokey|cap|credit|down|off|noperm. */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search);
  var chatMode = Q.get("chat") || "ok";
  var MAX = 2000;
  var OFF = {
    nokey: "El chat está apagado: falta cargar la clave de la IA. La carga un Administrador en Más → Administración → IA.",
    cap: "El chat está apagado: se alcanzó el tope de la IA de este mes. Vuelve el 1.º o si un Administrador sube el tope.",
    credit: "El chat está apagado: la cuenta de la IA no tiene crédito.",
    down: "El chat está apagado: Claude no contesta. Probá en un rato.",
    off: "El chat está apagado: la IA está apagada en Administración."
  };
  var css = document.createElement("style");
  css.textContent =
    ".rc .dialog-body{display:flex;flex-direction:column;gap:12px;padding-bottom:0}" +
    ".rc-msgs{display:grid;gap:12px;align-content:start}" +
    ".rc-m{display:grid;gap:4px;max-width:92%}" +
    ".rc-m.me{justify-self:end}" +
    ".rc-m .who{font-size:12px;font-weight:750;color:var(--text-2);display:flex;gap:6px;align-items:center}" +
    ".rc-m.me .who{justify-content:flex-end}" +
    ".rc-m .txt{padding:10px 12px;border-radius:14px;background:var(--sunken);font-size:14px;line-height:20px;font-weight:550;white-space:pre-wrap;overflow-wrap:anywhere}" +
    ".rc-m.me .txt{background:var(--pine);color: var(--on-pine);border-bottom-right-radius:4px}" +
    ".rc-m.ai .txt{border-bottom-left-radius:4px}" +
    ".rc-m.q .txt{background:var(--urgent-soft);color:var(--ink)}" +
    ".rc-snip{border:1px solid var(--border);border-radius:10px;overflow:hidden;font-size:12px;background:var(--surface)}" +
    ".rc-snip table{width:100%;border-collapse:collapse}" +
    ".rc-snip th,.rc-snip td{padding:4px 8px;border-bottom:1px solid var(--border);text-align:left;white-space:nowrap}" +
    ".rc-snip th{background:var(--background);color:var(--text-2);font-weight:750}" +
    ".rc-snip .hl{background:var(--urgent-soft);font-weight:800}" +
    ".rc-typing{display:flex;gap:8px;align-items:center;font-size:13px;font-weight:700;color:var(--pine-text)}" +
    ".rc-box{position:sticky;bottom:0;background:var(--surface);padding:10px 0 14px;border-top:1px solid var(--border);display:grid;gap:6px}" +
    ".rc-box .textarea{min-height:76px;resize:none}" +
    ".rc-box .row{display:flex;gap:10px;align-items:center;font-size:12px;color:var(--text-2);font-weight:650}" +
    ".rc-box .row .spacer{flex:1}" +
    ".rc-box .row .over{color:var(--error-text)}";
  document.head.appendChild(css);

  function snippet() {
    return '<div class="rc-snip"><table><tr><th>Fila</th><th>Código</th><th>Descripción</th><th class="hl">P. Lista</th><th class="hl">P. Contado</th></tr>' +
      '<tr><td>12</td><td>CP-1012</td><td>Canilla pared 1/2" cromo</td><td class="hl">18.420</td><td class="hl">16.578</td></tr>' +
      '<tr><td>13</td><td>CP-1013</td><td>Canilla pico largo 1/2"</td><td class="hl">21.300</td><td class="hl">19.170</td></tr>' +
      '<tr><td>14</td><td>FX-0040</td><td>Flexible 1/2" × 40 cm</td><td class="hl">4.950</td><td class="hl">4.455</td></tr></table></div>';
  }
  function history(o, CAT, FB) {
    var sup = CAT.SUP[o.sid] ? CAT.SUP[o.sid].name : "el proveedor";
    if (o.mode === "review") return [
      { who: "ai", by: "IA", at: "30/10 11:16", text: "Escribí un lector para la planilla de " + sup + ": la descripción está en la columna B, el código en la A y el precio sin IVA en la D. Las filas en gris son títulos de rubro y las salteo." },
      { who: "me", by: "Lucía Ferreyra", at: "30/10 11:18", text: "Bien. Ojo que los precios de la hoja «Ofertas» valen hasta fin de mes." },
      { who: "ai", by: "IA", at: "30/10 11:18", text: "Entendido: las filas de la hoja «Ofertas» las leo como oferta, con su fecha de fin." }
    ];
    return [
      { who: "ai", by: "IA", at: "Hoy 9:41", text: "Estoy escribiendo un lector para «" + o.file + "» de " + sup + ". Ya sé dónde están el código y la descripción." },
      { who: "ai q", by: "IA · pregunta", at: "Hoy 9:42", text: "Hay dos columnas de precio, «P. Lista» y «P. Contado». ¿Cuál es el costo? Si es «P. Lista», ¿el 10 % de diferencia es un descuento por pagar de contado que ya está en «Cómo cobra»?", snip: true }
    ];
  }

  function openReaderChat(o) {
    var FB = window.FB, CAT = window.CAT;
    o = o || {};
    var answered = false;
    var canChat = FB.can("chatAi") && FB.can("loadLists") && chatMode !== "noperm";
    var off = OFF[chatMode];
    var sup = CAT.SUP[o.sid] ? CAT.SUP[o.sid].name : "";
    var msgs = history(o, CAT, FB);
    var body = FB.h('<div style="display:contents"><div class="rc-msgs" aria-live="polite"></div><div class="rc-slot"></div></div>');
    var d = FB.drawer({ title: o.mode === "review" ? "Decile a la IA qué leyó mal" : "La IA pregunta", subtitle: FB.esc(o.file || "") + (sup ? " · " + FB.esc(sup) : ""), body: body,
      onClose: function () { if (o.onClose) o.onClose(answered); } });
    d.el.classList.add("rc"); d.el.style.width = "520px";
    var box = FB.$(".rc-msgs", d.el), slot = FB.$(".rc-slot", d.el);
    function drawMsgs(typing) {
      box.innerHTML = msgs.map(function (m) {
        return '<div class="rc-m ' + m.who + '"><span class="who">' + (m.who.indexOf("ai") === 0 ? FB.icon("bot", "icon-s") : "") + FB.esc(m.by) + " · " + m.at + '</span><div class="txt">' + FB.esc(m.text) + "</div>" + (m.snip ? snippet() : "") + "</div>";
      }).join("") + (typing ? '<div class="rc-typing"><span class="spinner" style="width:14px;height:14px"></span>' + typing + "</div>" : "");
      var b = FB.$(".dialog-body", d.el); b.scrollTop = b.scrollHeight;
    }
    function drawBox() {
      if (off) { slot.innerHTML = '<div class="notice urgent" style="margin-bottom:14px">' + FB.icon("circle-alert", "icon-s") + '<span class="grow">' + off + "</span></div>"; return; }
      if (!canChat) { slot.innerHTML = '<div class="notice" style="margin-bottom:14px">' + FB.icon("lock", "icon-s") + '<span class="grow">Podés leer lo conversado. La pregunta la contesta quien tiene «Chatear con la IA» y «Cargar listas»: Lucía Ferreyra o Marcos Paz.</span></div>'; return; }
      slot.innerHTML = '<div class="rc-box"><label class="sr-only" for="rc-t">Tu mensaje</label><textarea class="textarea" id="rc-t" placeholder="' + (o.mode === "review" ? "Por ejemplo: la columna de precio que tomaste ya trae el IVA" : "Por ejemplo: el costo es «P. Lista»; el 10 % es el descuento de contado") + '"></textarea>' +
        '<div class="row"><span><span class="hint">Enter</span> manda · <span class="hint">Mayús</span> + <span class="hint">Enter</span> baja de renglón · <span class="hint">Esc</span> cierra</span><span class="spacer"></span><span class="cnt">0 / 2.000</span><button class="btn sm btn-primary" data-a="send" disabled>' + FB.icon("send-horizontal", "icon-s") + "Mandar</button></div></div>";
      var t = FB.$("#rc-t", d.el), cnt = FB.$(".cnt", d.el), sb = FB.$('[data-a="send"]', d.el);
      function upd() { var n = t.value.length; cnt.textContent = FB.thousands(n) + " / 2.000"; cnt.classList.toggle("over", n > MAX); sb.disabled = !t.value.trim() || n > MAX; }
      t.addEventListener("input", upd);
      t.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.stopPropagation(); if (!sb.disabled) send(t.value.trim()); } });
      sb.addEventListener("click", function () { send(t.value.trim()); });
      setTimeout(function () { t.focus(); }, 60);
    }
    function send(text) {
      msgs.push({ who: "me", by: FB.person().name, at: "Ahora", text: text });
      slot.innerHTML = ""; drawMsgs("La IA está escribiendo el lector · intento 1 de 3");
      setTimeout(function () {
        msgs.push({ who: "ai", by: "IA", at: "Ahora", text: o.mode === "review" ? "Tenés razón: corregí el lector y vuelvo a leer la planilla. En unos segundos ves qué cambia otra vez." : "Gracias: tomo «P. Lista» como el costo y no uso «P. Contado». Terminé el lector: sigo leyendo la planilla." });
        answered = true; drawMsgs();
        setTimeout(function () { d.close(); if (o.onAnswered) o.onAnswered(); }, 1300);
      }, 1700);
    }
    drawMsgs(); drawBox();
    return d;
  }
  document.addEventListener("fb:ready", function () {
    window.FB.openReaderChat = openReaderChat;
    window.FB.addState({ id: "chat", label: "El chat con la IA", value: chatMode, options: [["ok", "Andando"], ["nokey", "Falta la clave"], ["cap", "Se alcanzó el tope"], ["credit", "Sin crédito"], ["down", "Claude no contesta"], ["off", "IA apagada"], ["noperm", "Sin «Chatear con la IA»"]], onChange: function (v) { chatMode = v; } });
  });
})();
