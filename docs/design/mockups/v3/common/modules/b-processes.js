/* processes · Más → Procesos (17 · pantalla 1).
   El estante de los juegos de mesa de la trastienda: cada proceso es una caja de juego apilada, con el lomo a la
   vista (el nombre, para qué es y la fecha en que se publicó). La que viene con la aplicación lleva el sello
   dorado «de fábrica»; la que nunca se publicó todavía tiene el nylon puesto; la que tiene un borrador, un
   papelito con lápiz. Al pasar por una caja, su tapa se ve grande al costado, con las fichas que juegan.
   Tocar la caja la abre (el tablero, pantalla 2). «Nuevo proceso» arma una caja en blanco y abre el editor. */
(function () {
  "use strict";
  var V3 = window.V3, VB = window.VB, F = VB.flow, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, S = V3.S, PH = V3.device === "phone";
  var DRAW = V3.can("Dibujar procesos"), main, q = "";

  V3.screen({
    id: "processes", drawer: "processes", room: "more", title: "Procesos", perm: "Ver procesos", needsNet: true,
    cases: [["new", "Creando un proceso"], ["cap", "Llegó al tope de procesos"], ["empty", "Todavía no hay procesos"]],
    render: function (m) {
      main = m; m.classList.add("b-proc", "b-procs");
      var head = h('<div class="b-procs-top"><label class="field b-psearch">' + icon("search") + '<input placeholder="Buscar un proceso" data-key="B" autocomplete="off"' + (PH ? "" : " data-autofocus") + "></label>" +
        (DRAW && !PH ? '<button class="btn main lg" data-key="N" data-new>' + icon("plus") + "Nuevo proceso</button>" : "") + "</div>");
      var body = h('<div class="b-procs-body"><section class="b-gshelf" id="shelf"></section>' + (PH ? "" : '<aside class="b-lid-wrap" id="lid"></aside>') + "</div>");
      m.appendChild(head); m.appendChild(body);
      if (DRAW && PH) m.appendChild(h('<div class="b-ph-foot"><button class="btn main lg" data-new>' + icon("plus") + "Nuevo proceso</button></div>"));
      $("input", head).addEventListener("input", function (e) { q = e.target.value; draw(); });
      $$("[data-new]", m).forEach(function (b) { b.onclick = createSheet; });
      draw();
      if (S["case"] === "new" || (S["case"] === "cap" && DRAW)) setTimeout(createSheet, 300);
    }
  });

  function list() { return F.visible(DRAW).filter(function (p) { return !q || F.fold(p.name).indexOf(F.fold(q)) >= 0; }); }
  function draw() {
    var shelf = $("#shelf", main), L = list();
    var stack = h('<div class="b-stack" role="list"></div>');
    shelf.innerHTML = ""; shelf.appendChild(stack);
    if (!F.P.length || !F.visible(DRAW).length) {
      shelf.innerHTML = '<div class="b-noprocs">' + F.pawn(F.PAWNS[0][0], "big") + '<b class="hand">Todavía no hay procesos dibujados</b><span>' +
        (DRAW ? "Un proceso es cómo se hace algo en el local, paso por paso, como un juego de mesa. Armá el primero." : "Cuando alguien dibuje cómo se hace algo en el local, aparece acá.") + "</span>" +
        (DRAW ? '<button class="btn main lg" data-first>' + icon("plus") + "Dibujar el primero</button>" : "") + "</div>";
      var f = $("[data-first]", shelf); if (f) f.onclick = createSheet;
      lid(null); return;
    }
    if (!L.length) { stack.innerHTML = '<div class="empty-hint"><span class="hand">Ningún proceso se llama así</span><span>Probá con otra palabra.</span></div>'; lid(null); return; }
    L.forEach(function (p, i) {
      var tag = F.tag(p, DRAW), g = p.live || p.draft;
      var el = h('<button class="b-gbox' + (tag ? " t-" + tag[1] : "") + '" role="listitem" data-p="' + p.id + '" style="--bc:' + F.boxColor(p) + ";--dx:" + ((i * 37) % 5 - 2) * 4 + "px;--rot:" + ((i * 53) % 3 - 1) * 0.35 + 'deg">' +
        '<span class="b-gb-side"></span><span class="b-gb-name"><b>' + esc(p.name) + "</b>" + (p.purpose ? "<small>" + esc(p.purpose) + "</small>" : "") + "</span>" +
        '<span class="b-gb-pawns">' + F.roles(g).slice(0, 5).map(function (w) { return F.pawn(F.pawnColor(g, w)); }).join("") + "</span>" +
        '<span class="b-gb-date">' + (p.pub ? (p.pub === "Con la aplicación" ? "Con la aplicación" : "Publicado el " + esc(p.pub)) : "Nunca publicado") + "</span>" +
        (tag ? '<span class="b-gb-tag">' + (tag[1] === "seal" ? '<span class="b-seal-star">★</span>' : tag[1] === "draft" ? icon("pencil") : "") + esc(tag[0]) + "</span>" : "") + "</button>");
      el.onclick = function () { location.href = F.link(p.live ? "process" : "process-editor", p.id); };
      el.onmouseenter = function () { lid(p); };
      el.onfocus = function () { lid(p); };
      stack.appendChild(el);
    });
    V3.markList(stack, ".b-gbox", { enterWithText: true, onMark: function (el) { lid(F.get(el.getAttribute("data-p"))); } });
    lid(F.get("close-cash") && L.indexOf(F.get("close-cash")) >= 0 ? F.get("close-cash") : L[0]);
  }
  /* La tapa de la caja, grande, al costado */
  function lid(p) {
    var w = $("#lid", main); if (!w) return;
    if (!p) { w.innerHTML = ""; return; }
    var g = p.live || p.draft, n = g.nodes.filter(function (x) { return x.kind === "step"; }).length, d = g.nodes.length - n, tag = F.tag(p, DRAW);
    w.innerHTML = '<button class="b-lid" style="--bc:' + F.boxColor(p) + '" data-open title="Abrir el juego">' +
      '<span class="b-lid-top"><b class="hand">' + esc(p.name) + "</b>" + (p.purpose ? "<span>" + esc(p.purpose) + "</span>" : "") + "</span>" +
      '<span class="b-lid-art">' + miniBoard(g) + "</span>" +
      '<span class="b-lid-facts"><span><b>' + n + "</b> casilleros</span><span><b>" + d + "</b> " + (d === 1 ? "cruce" : "cruces") + "</span></span>" +
      '<span class="b-lid-who"><small>Juegan</small>' + (F.roles(g).length ? F.legend(g) : '<i class="muted">nadie todavía</i>') + "</span>" +
      (tag ? '<span class="b-lid-tag t-' + tag[1] + '">' + esc(tag[0]) + "</span>" : "") +
      '<span class="b-lid-open">' + icon("next") + (p.live ? "Abrir el tablero" : "Abrir el borrador") + "</span></button>";
    $("[data-open]", w).onclick = function () { location.href = F.link(p.live ? "process" : "process-editor", p.id); };
  }
  function miniBoard(g) {
    var steps = g.nodes.slice(0, 14), cells = "";
    steps.forEach(function (n, i) {
      var x = 14 + (i % 7) * 34, y = 14 + Math.floor(i / 7) * 46, row = Math.floor(i / 7);
      if (row % 2) x = 14 + (6 - (i % 7)) * 34;
      var c = n.kind === "step" ? F.pawnColor(g, n.who) : "#f2c230";
      cells += n.kind === "dec" ? '<path d="M' + (x + 13) + " " + y + " l13 13 l-13 13 l-13 -13z\" fill=\"#ffd84a\" stroke=\"#2a2119\" stroke-width=\"1.5\"/>" :
        '<rect x="' + x + '" y="' + y + '" width="26" height="26" rx="4" fill="#fffbf2" stroke="#2a2119" stroke-width="1.5"/><circle cx="' + (x + 13) + '" cy="' + (y + 13) + '" r="6" fill="' + c + '" stroke="#2a2119" stroke-width="1"/>';
    });
    return '<svg viewBox="0 0 260 110" aria-hidden="true"><path d="M27 27 H231 V73 H27" fill="none" stroke="#7a5a3a" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round"/>' + cells + "</svg>";
  }

  /* «Nuevo proceso»: una caja en blanco con su nombre (R2.2, R2.5) */
  function createSheet() {
    if (!DRAW) return;
    var full = F.P.length >= F.MAX.procs;
    var s = V3.sheet({ title: "Nuevo proceso", width: 520, cls: "b-new-sheet",
      body: full ? '<div class="alert red">' + icon("warning") + "<span><b>Ya hay " + F.MAX.procs + " procesos,</b> el tope que fijó Administración. Para armar otro, borrá uno o pedile a quien administra que suba el tope.</span></div>" :
        '<div class="b-blank-box"><span class="b-bb-lid"><input maxlength="60" placeholder="¿Cómo se llama? Por ejemplo: Abrir el local" data-autofocus></span></div><div class="b-err" hidden></div>' +
        '<p class="muted small">Nace como borrador: nadie lo ve hasta que lo publiques.</p>',
      foot: full ? '<button class="btn" data-x>Entendido</button>' : '<button class="btn" data-x>Cancelar</button><button class="btn main" data-ok>' + icon("pencil") + "Crear y dibujar</button>" });
    $("[data-x]", s.el).onclick = function () { s.close(); };
    var ok = $("[data-ok]", s.el); if (!ok) return;
    var inp = $("input", s.el), er = $(".b-err", s.el);
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); ok.click(); } });
    ok.onclick = function () {
      var v = inp.value.trim();
      function err(t) { er.hidden = false; er.innerHTML = icon("warning") + "<span>" + t + "</span>"; inp.parentNode.classList.add("anim-shake"); setTimeout(function () { inp.parentNode.classList.remove("anim-shake"); }, 400); }
      if (!v) { err("Escribí el nombre."); return; }
      var dup = F.P.filter(function (p) { return F.fold(p.name) === F.fold(v); })[0];
      if (dup) { err("Ya hay un proceso «" + esc(dup.name) + "». Elegí otro nombre."); return; }
      V3.busy(ok, 600, "Armando la caja…").then(function () { location.href = F.link("process-editor", "new") + "&name=" + encodeURIComponent(v); });
    };
  }
})();
