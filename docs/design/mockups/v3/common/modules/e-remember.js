/* e-remember · Para recordar (13 · pantalla 6): los papelitos pegados al lado del teléfono.
   Cada cliente atrasado es un papelito autoadhesivo pegado en la pared, junto al teléfono de disco del local:
   el que más días lleva, primero y más rojo (el papel se va poniendo más caliente cuanto más tiempo pasa).
   Se toca un papelito y se despega un poco: «Recordar» (el globo de WhatsApp), «Cobrar» y abrir la ficha. */
(function () {
  "use strict";
  var V3 = window.V3, E = V3.E, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, money = V3.money, esc = V3.esc, PH = V3.device === "phone";
  var C = V3.S["case"];
  var L = C === "empty" ? [] : E.lateOnes();
  var COLLECT = V3.can("Cobrar cuentas corrientes"), SEND = COLLECT || V3.can("Administrar clientes");
  var st = { pick: L[0] && !PH ? L[0].id : null };
  var els = {};

  V3.screen({
    id: "to-remember", drawer: "customers", title: "Para recordar",
    cases: [["empty", "No hay nadie atrasado"], ["remind", "Recordando a uno"], ["nophone", "Uno sin teléfono"]],
    render: function (m) {
      m.classList.add("e-remember");
      var tot = L.reduce(function (a, c) { return a + c.lateAmount; }, 0);
      m.innerHTML = (PH ? "" : '<aside class="e-rm-left"><div class="e-phone-art">' + phoneArt() + '</div><div class="e-rm-sum"><b class="hand">' + (L.length ? L.length + " atrasados" : "Nadie atrasado") + "</b>" + (L.length ? '<span>Atrasado: <b class="num">' + money(tot) + "</b></span>" : "") + '<small class="muted">Más de 30 días sin pagar lo más viejo. El papelito más rojo, primero.</small></div><button class="btn" data-go="customers">' + icon("back") + "Volver al fichero</button></aside>") +
        '<section class="e-wall" id="e-wall"></section>';
      els.wall = $("#e-wall", m);
      draw();
      if (!PH) V3.markList(els.wall, ".e-note", { onMark: function (b) { pick(b.getAttribute("data-c")); }, onEnter: function (b) { E.openCust(b.getAttribute("data-c")); } });
      document.addEventListener("keydown", function (e) {
        if (!e.altKey || document.querySelector(".sheet")) return;
        var c = st.pick && E.cust(st.pick); if (!c) return;
        if (e.key === "r" || e.key === "R") { e.preventDefault(); remind(c); }
        if ((e.key === "c" || e.key === "C") && COLLECT) { e.preventDefault(); collect(c); }
      });
      setTimeout(function () { if (C === "remind") remind(L[0]); if (C === "nophone") { pick("fv"); remind(E.cust("fv")); } }, 300);
    }
  });

  function phoneArt() {
    return '<svg viewBox="0 0 120 150" aria-hidden="true"><rect x="20" y="10" width="80" height="120" rx="10" fill="#2a2119"/><rect x="26" y="16" width="68" height="108" rx="8" fill="#c23b22"/><circle cx="60" cy="86" r="26" fill="#fffbf2" stroke="#2a2119" stroke-width="2"/>' +
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { var a = (i * 30 - 60) * Math.PI / 180; return '<circle cx="' + (60 + 17 * Math.cos(a)).toFixed(1) + '" cy="' + (86 + 17 * Math.sin(a)).toFixed(1) + '" r="4" fill="#efe4cc" stroke="#2a2119"/>'; }).join("") +
      '<circle cx="60" cy="86" r="6" fill="#2a2119"/><path d="M18 30 q-14 0 -14 14 v40 q0 14 14 14" fill="none" stroke="#2a2119" stroke-width="5"/><rect x="2" y="24" width="22" height="80" rx="10" fill="#2a2119"/><path d="M60 130 q0 14 -20 14 q-30 0 -30 -20" fill="none" stroke="#2a2119" stroke-width="3" stroke-dasharray="4 3"/></svg>';
  }
  function heat(c) { return Math.min(1, (c.oldest - 30) / 60); }
  function draw() {
    if (!L.length) { els.wall.innerHTML = '<div class="e-note e-note-ok"><span class="e-pi-tape"></span><b class="hand">No hay nadie atrasado</b><span>Cuando alguien pase 30 días sin pagar lo más viejo, aparece acá su papelito.</span></div>'; return; }
    els.wall.innerHTML = L.map(function (c, i) {
      var hh = heat(c);
      return '<div class="e-note' + (st.pick === c.id ? " is-pick" : "") + '" data-c="' + c.id + '" tabindex="-1" style="--heat:' + hh.toFixed(2) + ";--r:" + [-2, 1.5, -1, 2, -1.5][i % 5] + 'deg"><span class="e-pi-tape"></span>' +
        '<span class="e-nt-days"><b class="num">' + c.oldest + "</b>días</span>" +
        '<b class="hand e-nt-name">' + esc(c.name) + "</b>" +
        '<span class="e-nt-ph">' + icon("phone") + (c.phone ? esc(c.phone) : '<span class="e-nophone">Falta el teléfono</span>') + "</span>" +
        '<span class="e-nt-m"><span>Debe <b class="num">' + money(c.debt) + '</b></span><span>atrasado <b class="num">' + money(c.lateAmount) + "</b></span></span>" +
        '<span class="e-nt-acts">' + (SEND ? '<button class="btn ' + (PH || st.pick === c.id ? "main" : "") + '" data-rem' + (PH ? "" : ' data-key="R"') + (c.phone ? "" : ' aria-disabled="true"') + ">" + icon("chat") + (c.phone ? "Recordar" : "Falta el teléfono") + "</button>" : "") +
          (COLLECT ? '<button class="btn" data-col' + (PH ? "" : ' data-key="C"') + ">" + icon("money") + "Cobrar</button>" : "") + '<button class="btn ghost" data-open>' + icon("book") + (PH ? "Ficha" : "Abrir la ficha") + "</button></span></div>";
    }).join("");
    $$(".e-note[data-c]", els.wall).forEach(function (n) {
      var c = E.cust(n.getAttribute("data-c"));
      n.addEventListener("click", function (e) { if (!e.target.closest("button")) { pick(c.id); V3.mark(n); } });
      var r = $("[data-rem]", n); if (r) r.onclick = function () { pick(c.id); remind(c); };
      var k = $("[data-col]", n); if (k) k.onclick = function () { pick(c.id); collect(c); };
      $("[data-open]", n).onclick = function () { E.openCust(c.id); };
    });
  }
  function pick(id) {
    if (PH || st.pick === id) return;
    st.pick = id;
    $$(".e-note[data-c]", els.wall).forEach(function (n) { var on = n.getAttribute("data-c") === id; n.classList.toggle("is-pick", on); var r = $("[data-rem]", n); if (r) r.classList.toggle("main", on); });
  }
  function remind(c) {
    if (!c) return;
    if (!c.phone) { V3.note("Falta el teléfono de " + esc(c.name) + ": cargalo en su ficha, en Datos."); var n = $('.e-note[data-c="' + c.id + '"] .e-nophone'); if (n) { n.classList.remove("e-shake"); void n.offsetWidth; n.classList.add("e-shake"); } return; }
    if (!V3.online()) { V3.note("Recordar necesita conexión."); return; }
    V3.eSend({ title: "Recordar", noPdf: true, docs: [{ kind: "Recordatorio", num: "con el resumen", state: "Lista", total: c.debt }], phone: c.phone, who: c.name,
      message: "Hola " + c.name.split(" ")[0] + ", ¿cómo estás? Te escribimos de Ferrebress: quedó " + money(c.debt) + " en tu cuenta. Acá está el resumen: ferrebress.com.ar/r/7Hq2. ¡Gracias!" });
  }
  function collect(c) {
    V3.openCollect({ client: c, backLabel: "Volver a los papelitos", onPaid: function () {
      var n = $('.e-note[data-c="' + c.id + '"]'); if (n) n.classList.add("e-peel");
      setTimeout(function () { if (!c.late || c.debt <= 0) { L = L.filter(function (x) { return x !== c; }); } draw(); }, 450);
    } });
  }
})();
