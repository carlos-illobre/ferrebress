/* readers · Más → Administración → Lectores (08 · pantalla 5, R5.8).
   La vitrina de la óptica: cada lector son los anteojos con que se lee la lista de un proveedor. Cada proveedor
   tiene su exhibidor con su chapita; los anteojos activos están abiertos, parados; los desactivados, cerrados en
   su estuche. Se tocan los anteojos para guardarlos o sacarlos (con «Deshacer»); del otro lado de la tarjeta
   (la esquina doblada) están «Activar» o «Desactivar», «Elegir el proveedor» del que vino con la aplicación y
   todavía no es de nadie, y lo conversado con la IA del que escribió ella. */
(function () {
  "use strict";
  var V3 = window.V3, VB = window.VB, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, S = V3.S, PH = V3.device === "phone";
  var main, q = "";
  var CHAT = [["ai", "Esta planilla tiene la marca en un renglón suelto arriba de cada grupo. ¿La tomo como marca de los productos de abajo?"], ["me", "Sí, es la marca. Y la columna «Neto» es mi costo."], ["sys", "La IA escribió el lector (intento 1 de 3) y pasó la comprobación."]];

  V3.screen({
    id: "readers", drawer: "administration", room: "more", title: "Lectores", needsNet: true,
    cases: [["off", "Un lector desactivado, a la vista"], ["empty", "Todavía no hay lectores"]],
    render: function (m) {
      main = m; m.classList.add("b-admin", "b-readers");
      m.appendChild(VB.shelf("readers"));
      var top = h('<div class="b-rd-top"><label class="field b-rd-search">' + icon("search") + '<input placeholder="Buscar un proveedor" data-key="B" autocomplete="off"' + (PH ? "" : " data-autofocus") + "></label>" +
        '<p class="b-rd-say">' + VB.art.glasses() + "<span>Cada lector son los <b>anteojos</b> con que se lee la lista de un proveedor. " + (PH ? "" : "Abiertos, se usan; cerrados en su estuche, no.") + "</span></p></div>");
      m.appendChild(top);
      if (!V3.can("Cambiar los ajustes")) m.appendChild(h(VB.permNote("Cambiar los ajustes", "Para activar o desactivar un lector")));
      m.appendChild(h('<div class="b-vitrine" id="vit"></div>'));
      $("input", top).addEventListener("input", function (e) { q = e.target.value; draw(); });
      draw();
      if (S["case"] === "off" && !PH) setTimeout(function () { var r = $('[data-id="r-ace0"]', main); if (r) r.scrollIntoView({ block: "center" }); }, 50);
    }
  });

  function fold(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function draw() {
    var vit = $("#vit", main), boards = h('<div class="b-boards"></div>');
    vit.innerHTML = ""; vit.appendChild(boards);
    var G = VB.READERS.filter(function (g) { return !q || fold(g.sup || "sin proveedor vino con la aplicacion").indexOf(fold(q)) >= 0; });
    if (!VB.READERS.length) { vit.innerHTML = '<div class="empty-hint"><span class="hand">Todavía no hay lectores</span><span>Cuando se sube la primera lista de un proveedor, sus anteojos aparecen acá.</span></div>'; return; }
    if (!G.length) { vit.innerHTML = '<div class="empty-hint"><span class="hand">Ningún proveedor se llama así</span><span>Probá con otra parte del nombre.</span></div>'; return; }
    G.forEach(function (g) {
      var b = h('<section class="b-board-card' + (g.sup ? "" : " is-lost") + '"><header class="b-plate"><span class="screw"></span><b>' + esc(g.sup || "Vinieron con la aplicación") + '</b><span class="screw"></span></header>' +
        (g.sup ? "" : '<p class="b-lost">' + icon("hand") + "¿De quién son? Todavía no son de ningún proveedor.</p>") + (g.note ? '<p class="b-gnote">' + icon("info") + esc(g.note) + "</p>" : "") + '<div class="b-rlist"></div></section>');
      var list = $(".b-rlist", b);
      g.items.forEach(function (r) { list.appendChild(reader(r, g)); });
      boards.appendChild(b);
    });
    V3.markList(boards, ".b-reader", { onEnter: function (el) { var d = $("[data-flip]", el); if (d) d.click(); } });
  }
  function reader(r, g) {
    var O = VB.ORIGIN[r.origin], ed = VB.canEdit();
    var front = '<button class="b-specs' + (r.on ? " is-on" : "") + '" data-toggle' + (ed ? "" : " disabled") + ' title="' + (r.on ? "Guardar en el estuche (desactivar)" : "Sacar del estuche (activar)") + '">' + (r.on ? VB.art.glasses() : caseArt()) + "</button>" +
      '<span class="b-rinfo"><b>' + esc(r.name) + '</b><span class="b-origin o-' + r.origin + '">' + icon(O[1]) + esc(O[0]) + "</span>" +
      '<small>Desde el ' + esc(r.since) + " · leyó la " + esc(r.last.charAt(0).toLowerCase() + r.last.slice(1)) + "</small>" +
      (r.on ? '<span class="b-rstate on">Activo</span>' : '<span class="b-rstate">Desactivado' + (r.offBy ? " por " + esc(r.offBy) : "") + "</span>") + "</span>";
    var acts = [
      { label: r.on ? "Desactivar" : "Activar", icon: r.on ? "x" : "check", tone: r.on ? "red" : "green", perm: "Cambiar los ajustes", needsNet: true, onClick: function () { toggle(r); } }];
    if (!g.sup) acts.push({ label: "Elegir el proveedor", icon: "truck", perm: "Cambiar los ajustes", needsNet: true, onClick: function () { pickSup(r, g); } });
    if (r.chat) acts.push({ label: "Ver lo conversado con la IA", icon: "chat", perm: "Ver costos", onClick: function () { chat(r); } });
    var row = V3.flipRow(front, acts, { id: r.id, cls: "b-reader" + (r.on ? "" : " is-off"), backTitle: r.name });
    var t = $("[data-toggle]", row); if (t) t.onclick = function (e) { e.stopPropagation(); toggle(r); };
    return row;
  }
  function caseArt() {
    return '<svg viewBox="0 0 64 56" aria-hidden="true"><path d="M6 30c0-9 11-14 26-14s26 5 26 14v4c0 6-11 10-26 10S6 40 6 34z" fill="#5e3a1c" stroke="#2a2119" stroke-width="2"/>' +
      '<path d="M7 31c4 5 14 7 25 7s21-2 25-7" stroke="#c98d55" stroke-width="2" fill="none"/><rect x="28" y="34" width="8" height="5" rx="1.5" fill="#c9a14a" stroke="#2a2119" stroke-width="1"/></svg>';
  }
  function toggle(r) {
    if (!VB.canEdit()) return;
    var el = $('[data-id="' + r.id + '"] .b-specs', main);
    if (el) el.classList.add("anim-fold");
    setTimeout(function () {
      var old = { on: r.on, offBy: r.offBy };
      r.on = !r.on; if (!r.on) r.offBy = V3.me().name + ", recién";
      draw();
      V3.done("«" + esc(r.name) + "» " + (r.on ? "activado" : "desactivado") + ": vale desde la planilla siguiente.", function () { r.on = old.on; r.offBy = old.offBy; draw(); });
    }, 220);
  }
  function pickSup(r, g) {
    var s = V3.sheet({ title: "¿De qué proveedor es?", width: 520, foot: false,
      body: '<p class="muted">«' + esc(r.name) + '» vino con la aplicación. Desde que elijas, se prueba solo con las listas de ese proveedor.</p><div class="b-sup-pick">' + VB.SUPS.map(function (x) {
        return '<button class="b-hangtag" data-s="' + esc(x) + '"><span class="hole"></span><b>' + esc(x) + "</b></button>";
      }).join("") + "</div>" });
    $$("[data-s]", s.el).forEach(function (b) { b.onclick = function () {
      var name = b.getAttribute("data-s"), to = VB.READERS.filter(function (x) { return x.sup === name; })[0];
      var fromIdx = VB.READERS.indexOf(g);
      g.items.splice(g.items.indexOf(r), 1); if (!g.items.length) VB.READERS.splice(fromIdx, 1);
      to.items.push(r); s.close(); draw();
      V3.done("«" + esc(r.name) + "» quedó de " + esc(name) + ".", function () { to.items.splice(to.items.indexOf(r), 1); if (VB.READERS.indexOf(g) < 0) VB.READERS.splice(fromIdx, 0, g); g.items.push(r); draw(); });
    }; });
  }
  function chat(r) {
    V3.sheet({ title: "Lo conversado", width: 560, foot: false,
      body: '<p class="muted small">' + esc(r.name) + ": por qué lee como lee. Queda guardado con el lector y en Quién hizo qué.</p>" + '<div class="b-chat">' + CHAT.map(function (m) {
        return '<div class="b-msg ' + m[0] + '">' + (m[0] === "sys" ? "" : "<b>" + (m[0] === "ai" ? "IA" : "Lucía Ferreyra") + "</b>") + "<span>" + esc(m[1]) + "</span></div>";
      }).join("") + "</div>" + '<p class="muted small">Gastó US$ 0,38 entre los dos intentos.</p>' });
  }
})();
