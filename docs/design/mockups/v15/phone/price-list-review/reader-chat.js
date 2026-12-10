/* El chat con la IA en el celular (08 · pantalla 6, R10): una página que entra desde la derecha, sin salir
   de la pantalla; lo escrito abajo, a mano del pulgar.
   FB.openReaderChat({file, sid, mode: "question"|"review", onAnswered(), onClose(answered)})
   Lo abren «Lo que sube» cuando la IA pregunta, Listas y El proveedor («Con una pregunta») y Ver qué cambia
   («Decile a la IA qué leyó mal»). Los mismos mensajes que la computadora. Estado: «El chat con la IA». */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search);
  var chatMode = Q.get("chat") || "ok";
  var MAX = 2000;
  var OFF = {
    nokey: "El chat está apagado: falta la clave de la IA. La carga un Administrador.",
    cap: "El chat está apagado: la IA llegó al tope del mes.",
    credit: "El chat está apagado: la IA no tiene crédito.",
    down: "El chat está apagado: Claude no contesta. Probá en un rato.",
    off: "El chat está apagado: la IA está apagada en Administración."
  };
  function snippet() {
    return '<div class="rc-snip"><table><tr><th>Fila</th><th>Código</th><th>Descripción</th><th class="hl">P. Lista</th><th class="hl">P. Contado</th></tr>' +
      '<tr><td>12</td><td>CP-1012</td><td>Canilla pared 1/2" cromo</td><td class="hl">18.420</td><td class="hl">16.578</td></tr>' +
      '<tr><td>13</td><td>CP-1013</td><td>Canilla pico largo 1/2"</td><td class="hl">21.300</td><td class="hl">19.170</td></tr>' +
      '<tr><td>14</td><td>FX-0040</td><td>Flexible 1/2" × 40 cm</td><td class="hl">4.950</td><td class="hl">4.455</td></tr></table></div>';
  }
  function history(o, CAT) {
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
    var msgs = history(o, CAT);
    var pg = FB.page({ title: o.mode === "review" ? "Decile a la IA" : "La IA pregunta", back: "Atrás",
      body: '<div class="notice inline" style="margin-bottom:12px">' + FB.icon("file-spreadsheet", "icon-s") + '<span class="grow">' + FB.esc(o.file || "") + (sup ? " · " + FB.esc(sup) : "") + '</span></div><div class="rc-msgs" aria-live="polite"></div>',
      foot: '<div data-slot></div>', onClose: function () { if (o.onClose) o.onClose(answered); } });
    var box = FB.$(".rc-msgs", pg.el), slot = FB.$("[data-slot]", pg.el);
    function drawMsgs(typing) {
      box.innerHTML = msgs.map(function (m) {
        return '<div class="rc-m ' + m.who + '"><span class="who">' + (m.who.indexOf("ai") === 0 ? FB.icon("bot", "icon-s") : "") + FB.esc(m.by) + " · " + m.at + '</span><div class="txt">' + FB.esc(m.text) + "</div>" + (m.snip ? snippet() : "") + "</div>";
      }).join("") + (typing ? '<div class="rc-typing"><span class="spinner" style="width:14px;height:14px"></span>' + typing + "</div>" : "");
      FB.decorate(box);
      pg.body.scrollTop = pg.body.scrollHeight;
    }
    function drawBox() {
      if (off) { slot.innerHTML = '<div class="notice urgent inline">' + FB.icon("circle-alert", "icon-s") + '<span class="grow">' + off + "</span></div>"; FB.decorate(slot); return; }
      if (!canChat) { slot.innerHTML = '<div class="notice inline">' + FB.icon("lock", "icon-s") + '<span class="grow">Podés leer. Contesta quien tiene «Chatear con la IA» y «Cargar listas».</span></div>'; FB.decorate(slot); return; }
      slot.innerHTML = '<div class="rc-box"><label class="sr-only" for="rc-t">Tu mensaje</label><input class="input" id="rc-t" type="text" autocomplete="off" enterkeyhint="send" placeholder="' + (o.mode === "review" ? "Qué leyó mal" : "Tu respuesta") + '">' +
        '<button class="btn btn-primary" data-a="send" disabled aria-label="Mandar">' + FB.icon("send-horizontal", "icon") + '</button></div><div class="rc-cnt">0 / 2.000</div>';
      FB.decorate(slot);
      var t = FB.$("#rc-t", slot), cnt = FB.$(".rc-cnt", slot), sb = FB.$('[data-a="send"]', slot);
      t.addEventListener("input", function () { var n = t.value.length; cnt.textContent = FB.thousands(n) + " / 2.000"; cnt.classList.toggle("over", n > MAX); sb.disabled = !t.value.trim() || n > MAX; });
      t.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); if (!sb.disabled) send(t.value.trim()); } });
      sb.addEventListener("click", function () { send(t.value.trim()); });
    }
    function send(text) {
      msgs.push({ who: "me", by: FB.person().name, at: "Ahora", text: text });
      slot.innerHTML = ""; drawMsgs("La IA escribe el lector · intento 1 de 3");
      setTimeout(function () {
        msgs.push({ who: "ai", by: "IA", at: "Ahora", text: o.mode === "review" ? "Tenés razón: corregí el lector y vuelvo a leer la planilla." : "Gracias: tomo «P. Lista» como el costo. Terminé el lector: sigo leyendo la planilla." });
        answered = true; drawMsgs();
        setTimeout(function () { pg.close("done"); if (o.onAnswered) o.onAnswered(); }, 1300);
      }, 1700);
    }
    drawMsgs(); drawBox();
    return pg;
  }
  document.addEventListener("fb:ready", function () {
    window.FB.openReaderChat = openReaderChat;
    window.FB.addState({ id: "chat", label: "El chat con la IA", value: chatMode, options: [["ok", "Andando"], ["nokey", "Falta la clave"], ["cap", "Llegó al tope"], ["credit", "Sin crédito"], ["down", "Claude no contesta"], ["off", "IA apagada"], ["noperm", "Sin «Chatear con la IA»"]], onChange: function (v) { chatMode = v; } });
  });
})();
