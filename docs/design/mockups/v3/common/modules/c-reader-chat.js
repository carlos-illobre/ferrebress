/* reader-chat · El chat con la IA (08 · pantalla 6, R10.7 a R10.13)
   El cuaderno de comunicados: lo que la IA y la ferretería se escriben, renglón por renglón, cada uno con su firma.
   La pregunta de la IA trae pegado con cinta el recorte de la planilla del que habla. Se contesta en el último
   renglón; mientras la IA escribe el lector, se ve el lápiz que escribe y el intento por el que va.

     V3.C3.readerChat(listId, { why })   why: un motivo para tenerlo apagado (nokey, cap, nocredit, noanswer) */
(function () {
  "use strict";
  var V3 = window.V3, C3 = V3.C3, CAT = window.CAT, icon = V3.icon, h = V3.h, $ = V3.$, esc = V3.esc, PH = V3.device === "phone";
  var MAX = 2000;
  var OFF = { nokey: "falta cargar la clave de la IA", cap: "se alcanzó el tope de la IA de este mes", nocredit: "la cuenta de la IA no tiene crédito", noanswer: "Claude no contesta" };

  C3.readerChat = function (listId, o) {
    o = o || {};
    var L = CAT.list(listId) || CAT.list("her-1207"), sup = CAT.SUP[L.sid];
    var msgs = (C3.CHAT[L.id] || []).slice();
    var can = V3.can("Chatear con la IA") && V3.can("Cargar listas");
    var c = o.why || (V3.param("cx") || V3.S["case"] || "").replace("chat-", "");
    var off = OFF[c] || null;
    var open = msgs.some(function (m) { return m.ask; }) && L.status === "question";
    var answered = false;
    var s = V3.sheet({ title: "Chat con la IA", width: 700, cls: "c-chat-sheet", icon: '<span class="c-sheet-ico">' + icon("chat") + "</span>",
      body: '<div class="c-cuaderno"><div class="c-cu-label"><b>' + esc(sup.name) + '</b><span class="print">' + esc(L.file) + "</span></div>" +
        '<div class="c-cu-page" id="c-cu"></div>' +
        (off ? '<div class="c-cu-off">' + icon("warning") + "<span>El chat está apagado: " + esc(off) + ".</span></div>"
          : !can ? '<div class="c-cu-off soft">' + icon("lock") + "<span>Podés leer lo conversado. La pregunta la contesta quien tenga «Chatear con la IA» y «Cargar listas».</span></div>"
          : '<div class="c-cu-write"><label class="c-cu-line"><textarea id="c-cu-t" rows="2" maxlength="' + MAX + '" placeholder="' + (open ? "Contestale a la IA…" : "Decile qué leyó mal…") + '" data-autofocus></textarea></label>' +
            '<div class="c-cu-foot"><span class="muted small" id="c-cu-n">0 de ' + V3.num(MAX) + "</span>" + (PH ? "" : '<span class="muted small">Enter manda · Mayús + Enter baja de renglón</span>') + '<button class="btn main" data-send>' + icon("mail") + "Mandar</button></div></div>") +
        "</div>", foot: false,
      onClose: function () { if (open && !answered) V3.note("La lista queda «Con una pregunta»: la retomás desde Listas."); } });
    var page = $("#c-cu", s.el);
    function msgHTML(m) {
      var me = m.who !== "ai";
      return '<div class="c-cu-msg ' + (me ? "me" : "ai") + (m.ask ? " ask" : "") + '"><p>' + esc(m.text) + "</p>" +
        (m.clip ? '<div class="c-clip"><table>' + m.clip.map(function (r, i) { return "<tr>" + r.map(function (x, j) { return (i ? "<td" : "<th") + (j >= 2 ? ' class="hl"' : "") + ">" + esc(x) + (i ? "</td>" : "</th>"); }).join("") + "</tr>"; }).join("") + "</table></div>" : "") +
        '<span class="c-cu-sign">— ' + (me ? esc(m.name || V3.me().name) : "La IA") + ", " + esc(m.at) + "</span></div>";
    }
    function draw() { page.innerHTML = msgs.map(msgHTML).join(""); page.scrollTop = page.scrollHeight; }
    draw();
    var t = $("#c-cu-t", s.el); if (!t) return s;
    var n = $("#c-cu-n", s.el);
    t.addEventListener("input", function () { n.textContent = V3.num(t.value.length) + " de " + V3.num(MAX); });
    t.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } });
    $("[data-send]", s.el).onclick = send;
    function send() {
      var v = t.value.trim(); if (!v) return;
      msgs.push({ who: "me", name: V3.me().name, at: "Ahora", text: v }); t.value = ""; n.textContent = "0 de " + V3.num(MAX); draw();
      $(".c-cu-write", s.el).classList.add("is-wait");
      var w = h('<div class="c-cu-working"><span class="c-pencil">' + icon("pencil") + "</span><span>La IA está escribiendo el lector · intento 1 de 3</span></div>"); page.appendChild(w); page.scrollTop = page.scrollHeight;
      setTimeout(function () { $("span:last-child", w).textContent = "La IA está escribiendo el lector · intento 2 de 3"; }, 1300);
      setTimeout(function () {
        w.remove(); answered = true; $(".c-cu-write", s.el).classList.remove("is-wait");
        msgs.push({ who: "ai", at: "Ahora", text: open ? "Gracias: leo «P. GREMIO» como el precio que te cobran. Ya leí las 486 filas y la lista quedó en espera para que la revises." : "Corregido: el lector ya lee bien eso. Volví a leer la lista y quedó en espera para que la revises." });
        draw();
        page.appendChild(h('<div class="c-cu-next"><button class="btn sm" data-gowith="price-list-review" data-list="' + L.id + '">' + icon("eye") + "Ver qué cambia</button></div>"));
        page.scrollTop = page.scrollHeight;
      }, 2600);
    }
    return s;
  };
})();
