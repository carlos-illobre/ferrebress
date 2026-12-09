/* Versión 2 · Chatear con la IA sobre el lector de una lista (08 · pantalla 4 · R6; etapa c).
   La IA pregunta lo que no entiende de una planilla (con el pedazo de la hoja a la vista) o la persona le dice qué
   leyó mal; con lo que se contesta, la IA reescribe el lector y la lista se vuelve a leer.
     FB2.openReaderChat({ listId, file, sid, mode: "question" | "fix", onAnswered })
   En la computadora es un panel a la derecha que deja ver la pantalla; en el celular, una hoja entera.
   Sin «Chatear con la IA» se lee la conversación y no se escribe. Cerrar sin contestar deja la lista «Con una pregunta». */
(function () {
  "use strict";
  var PL = window.PL, C = PL.C, icon = FB2.icon, esc = FB2.esc, S = FB2.S, DESK = FB2.device === "desktop", MAX = 2000;

  var SNIP = [["", "A", "B", "C", "D", "E"], ["7", "CÓDIGO", "ARTÍCULO", "P. LISTA", "P. PÚBLICO", "BONIF."], ["8", "SE-T34", "Sellador teflón 3/4\"", "940,00", "1.410,00", "10"], ["9", "BM-3BP", "Broca madera 3 pzas", "2.300,00", "3.450,00", "10"], ["10", "PR-503", "Pinza pico loro 10\"", "15.800,00", "23.700,00", "—"]];
  function why() {
    if (S.net === "off") return { icon: "wifi-off", t: "Sin conexión: el chat vuelve cuando vuelva internet." };
    var c = S["case"];
    if (c === "ai-off") return { icon: "bot", t: "La IA está apagada: la prende Administración, en Ajustes." };
    if (c === "ai-nokey") return { icon: "lock-closed", t: "Falta la clave de la IA: la carga Administración, en Ajustes." };
    if (c === "ai-cap") return { icon: "warning", t: "Se alcanzó el tope de gasto de la IA de este mes ($ 20.000). Lo sube Administración." };
    if (c === "ai-credit") return { icon: "warning", t: "Se terminó el crédito de la cuenta de Claude: lo carga Administración." };
    if (c === "ai-down") return { icon: "plug-disconnected", t: "Claude no contesta ahora. Probá en unos minutos; la conversación quedó guardada." };
    return null;
  }
  function sheet() {
    return '<div class="rc-snip" role="img" aria-label="Pedazo de la planilla: filas 7 a 10">' + SNIP.map(function (r, i) {
      return '<div class="rc-r' + (i === 0 ? " h" : "") + (i === 1 ? " hl" : "") + '">' + r.map(function (c, k) { return '<span class="' + (k === 0 ? "n" : "") + (k === 3 || k === 4 ? " q" : "") + '">' + esc(c) + "</span>"; }).join("") + "</div>";
    }).join("") + "</div>";
  }
  function msgs(mode) {
    var a = [];
    if (mode === "fix") a.push({ who: "ai", t: "Leí 1.210 filas de la lista de " + sup.name + ". ¿Qué leí mal? Contámelo con un ejemplo y lo corrijo." });
    else {
      a.push({ who: "sys", t: "Ningún lector conocía este formato: la IA escribió uno nuevo (intento 2 de 3)." });
      a.push({ who: "ai", t: "La planilla tiene dos precios por fila: «P. LISTA» (columna C) y «P. PÚBLICO» (columna D), que es un 50 % más. ¿Cuál es tu costo antes de los descuentos?", snip: true, opts: ["El de la columna C", "El de la columna D"] });
    }
    return a;
  }
  function open(o) {
    o = o || {};
    var mode = o.mode || "question", L = C.list(o.listId) || {}, sup = C.SUP[o.sid || L.sid] || C.SUP.her;
    var w = why(), ro = !FB2.can("Chatear con la IA"), list = msgs(mode), answered = false, thinking = false;
    var head = '<div class="rc-top">' + PL.badge(sup.name) + '<span class="grow"><b>' + esc(sup.name) + '</b><span class="hint">' + esc(o.file || "Lista del " + (L.date ? C.short(L.date) : "7/12")) + " · " + (mode === "fix" ? "Decile qué leyó mal" : "Con una pregunta") + "</span></span></div>";
    var body = head + '<div class="rc-log" aria-live="polite"></div>';
    var l = FB2.sheet({ title: "Chat con la IA", body: body, foot: '<div class="rc-foot"></div>', full: !DESK, onClose: closed });
    l.el.classList.add("rc");
    var log = l.el.querySelector(".rc-log"), foot = l.el.querySelector(".rc-foot");
    function drawLog() {
      log.innerHTML = list.map(function (m) {
        if (m.who === "sys") return '<p class="rc-sys">' + icon("sparkle", "ic-16") + esc(m.t) + "</p>";
        var me = m.who === "me";
        return '<div class="rc-m ' + (me ? "me" : "ai") + '">' + (me ? "" : '<span class="rc-av">' + icon("sparkle") + "</span>") + '<div class="rc-b"><span class="rc-who">' + (me ? "Vos" + " · " + (m.at || "ahora") : "IA · Claude") + "</span>" +
          "<p>" + esc(m.t).replace(/\n/g, "<br>") + "</p>" + (m.snip ? sheet() : "") +
          (m.opts && !answered && !ro && !w ? '<div class="rc-opts">' + m.opts.map(function (x) { return '<button class="btn" data-opt="' + esc(x) + '">' + esc(x) + "</button>"; }).join("") + "</div>" : "") + "</div></div>";
      }).join("") + (thinking ? '<div class="rc-m ai"><span class="rc-av">' + icon("sparkle") + '</span><div class="rc-b"><span class="rc-who">IA · Claude</span><p class="rc-dots"><i></i><i></i><i></i></p></div></div>' : "");
      FB2.iconize(log); l.body.scrollTop = l.body.scrollHeight;
      FB2.$$("[data-opt]", log).forEach(function (b) { b.onclick = function () { send(b.dataset.opt); }; });
    }
    function drawFoot() {
      if (ro) { foot.innerHTML = '<div class="msgbar">' + icon("eye") + '<span class="grow">Podés leer la conversación. Contesta quien tenga «Chatear con la IA».</span></div>'; FB2.iconize(foot); return; }
      if (w) { foot.innerHTML = '<div class="msgbar warn">' + icon(w.icon) + '<span class="grow">' + esc(w.t) + "</span></div>"; FB2.iconize(foot); return; }
      if (answered) { foot.innerHTML = '<div class="msgbar ok">' + icon("checkmark-circle") + '<span class="grow">Con eso alcanza: la IA reescribe el lector y la lista se vuelve a leer. Te avisa al terminar.</span><button class="btn primary" data-close>Listo</button></div>'; FB2.iconize(foot); foot.querySelector("[data-close]").onclick = l.close; return; }
      foot.innerHTML = '<div class="rc-comp"><textarea rows="2" maxlength="' + MAX + '" placeholder="' + (mode === "fix" ? "Ej.: tomó el precio al público como costo" : "Escribí tu respuesta") + '" aria-label="Tu mensaje"></textarea>' +
        '<button class="btn primary icon' + (DESK ? "" : " touch") + '" data-a="send" aria-label="Mandar" disabled>' + icon("send") + "</button></div>" +
        '<div class="rc-help"><span class="hint">' + (DESK ? "Enter manda · Shift + Enter, otra línea · Esc cierra" : "") + '</span><span class="hint rc-n">0 / 2.000</span></div>';
      FB2.iconize(foot);
      var ta = foot.querySelector("textarea"), sb = foot.querySelector("[data-a=send]"), n = foot.querySelector(".rc-n");
      ta.oninput = function () { sb.disabled = !ta.value.trim(); n.textContent = PL.thousands(ta.value.length) + " / 2.000"; n.classList.toggle("bad", ta.value.length >= MAX); };
      ta.onkeydown = function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (ta.value.trim()) send(ta.value.trim()); } else if (e.key === "Escape") { e.preventDefault(); l.close(); } };
      sb.onclick = function () { send(ta.value.trim()); };
      if (DESK) setTimeout(function () { ta.focus(); }, 40);
    }
    function send(t) {
      list.push({ who: "me", t: t }); thinking = true; drawLog(); foot.innerHTML = "";
      setTimeout(function () {
        thinking = false;
        if (mode === "fix" && list.filter(function (m) { return m.who === "me"; }).length === 1) list.push({ who: "ai", t: "Entendido. ¿Pasa en todas las filas o solo en algunas? Si sabés de una, decime el código." });
        else { list.push({ who: "ai", t: mode === "fix" ? "Listo: reescribo el lector para que tome la columna C como costo y vuelvo a leer la lista. La que leí queda descartada." : "Gracias: tomo la columna C («P. LISTA») como costo y la «BONIF.» como un descuento por fila. Vuelvo a leer la lista con el lector nuevo." }); list.push({ who: "sys", t: "El lector nuevo queda a prueba: la primera lista que lea se revisa entera antes de aplicarla." }); answered = true; }
        drawLog(); drawFoot();
      }, 1100);
    }
    function closed() {
      if (answered) { if (o.onAnswered) o.onAnswered(); FB2.toast("La lista de " + esc(sup.name) + " se vuelve a leer con el lector nuevo.", { icon: "sparkle" }); }
      else if (mode === "question" && !ro) FB2.toast("La lista quedó «Con una pregunta»: la contestás cuando quieras.", { kind: "info", icon: "chat" });
    }
    if (DESK) l.el.style.width = "480px";
    drawLog(); drawFoot();
    return l;
  }
  FB2.openReaderChat = open;
})();
