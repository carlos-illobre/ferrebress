/* duplicates · Catálogo → Duplicados (07 · pantalla 3): «¿Son el mismo?»
   El juego de encontrar las diferencias, sobre el paño verde de la mesa. Cada sugerencia es un par de tarjetas
   puestas lado a lado; lo que cambia entre las dos está marcado con fibrón rojo, y lo igual lleva un «=» en la
   costura del medio. El motivo es una ficha de juego (y, si es de Claude, su frase en un papelito pegado).
   Se contesta con tres cosas de la mesa: la abrochadora («Es el mismo», lleva a Unir), el sello «Son distintos»
   (las tarjetas se separan y se van) y «Después» (el par vuelve abajo de la pila).
   Al costado, las cuatro bandejas de los motivos (el filtro, con su número) y la pila de pares que esperan. */
(function () {
  "use strict";
  var V3 = window.V3, C3 = V3.C3, CAT = window.CAT, D = window.D2, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, PH = V3.device === "phone";
  var C = V3.S["case"];
  var queue = C === "empty" ? [] : C3.DUPS.slice();
  var st = { why: "", cur: null, searching: C === "searching" };
  var main;

  function boot() { V3.screen({
    id: "duplicates", title: "Duplicados", perm: "Unir productos", needsNet: true,
    cases: [["maybe", "Una «Claude: puede ser»"], ["units", "No se pueden unir: distinta unidad"], ["searching", "Buscando duplicados"], ["cap", "Solo con reglas: tope de la IA"], ["aioff", "Solo con reglas: IA apagada"], ["resolved", "Ya la resolvió otra persona"], ["empty", "Sin sugerencias"]],
    render: function (m) {
      main = m; m.classList.add("c-dup");
      if (C === "maybe") st.cur = "d5"; else if (C === "units") st.cur = "d4";
      m.innerHTML = '<aside class="c-dup-side"><div class="c-search-slot"></div><div class="c-trays" role="group" aria-label="Los motivos"></div>' +
        (PH ? "" : '<div class="c-pile-ttl">La pila <span class="muted">· ↑ ↓</span></div>') + '<div class="c-pile"></div></aside>' +
        '<section class="c-dup-main"><header class="c-dup-head"><h2 class="chalk-title">¿Son el mismo?</h2><span class="stamp-line" id="c-count"></span><span class="c-ai-note" id="c-ai"></span></header><div class="c-felt-wrap" id="c-felt"></div><div class="c-answers" id="c-ans"></div></section>';
      var side = $(".c-dup-side", m);
      side.appendChild(V3.cajon([
        { title: "La búsqueda", items: [{ label: "Buscar duplicados", icon: "search", sub: "En todo el catálogo", letter: "B", onClick: startSearch }] },
        { title: "Ver solo un motivo", items: Object.keys(C3.WHY).map(function (k) { return { label: C3.WHY[k].name, icon: C3.WHY[k].icon, letter: String(Object.keys(C3.WHY).indexOf(k) + 1), onClick: function () { setWhy(k); } }; }).concat([{ label: "Todos los motivos", icon: "grid", letter: "T", onClick: function () { setWhy(""); } }]) }
      ]));
      var why = C3.aiWhy(C);
      if (why) $("#c-ai", m).innerHTML = '<span class="c-sign">' + icon("info") + "Solo con reglas: " + esc(why) + "</span>";
      if (!PH) V3.markList($(".c-pile", m), ".c-pitem", { onMark: function (el) { pick(el.getAttribute("data-id")); }, onEnter: function (el) { pick(el.getAttribute("data-id")); } });
      document.addEventListener("keydown", function (e) { if (!PH && e.key === "ArrowDown" && !V3.hasLayer() && !$(".is-marked")) { var f = $(".c-pitem", m); if (f) { V3.mark(f); e.preventDefault(); } } }, true);
      drawAll();
      if (st.searching) drawSearch();
    }
  }); }

  function visible() { return queue.filter(function (q) { return !st.why || q.why === st.why; }); }
  /* El orden (R11.8, R11.11): las más seguras primero; las «puede ser», al final, aun detrás de las «Después» */
  function sortQueue() {
    var rank = { barcode: 0, desc: 1, same: 2, maybe: 10 };
    function key(q) { return rank[q.why] + (q.later && q.why !== "maybe" ? 5 : 0); }
    queue.sort(function (a, b) { return key(a) - key(b); });
  }
  function setWhy(k) { st.why = st.why === k ? "" : k; st.cur = null; drawAll(); }
  function pick(id) { if (st.cur === id) return; st.cur = id; drawPile(); drawPair(true); }

  function drawAll() { sortQueue(); drawTrays(); drawPile(); drawPair(); }
  function drawTrays() {
    var box = $(".c-trays", main);
    box.innerHTML = Object.keys(C3.WHY).map(function (k) {
      var n = queue.filter(function (q) { return q.why === k; }).length, W = C3.WHY[k];
      return '<button class="c-tray t-' + W.tone + (st.why === k ? " is-on" : "") + '" data-why="' + k + '" aria-pressed="' + (st.why === k) + '"><span class="c-tray-papers" style="--n:' + Math.min(n, 4) + '"></span><span class="c-tray-front"><span class="c-tray-ico">' + icon(W.icon) + "</span><span>" + esc(PH ? W.short : W.name) + '</span><b class="print">' + n + "</b></span></button>";
    }).join("");
    $$(".c-tray", box).forEach(function (b) { b.onclick = function () { setWhy(b.getAttribute("data-why")); }; });
    $("#c-count", main).textContent = queue.length === 1 ? "1 par para mirar" : queue.length + " pares para mirar";
  }
  function drawPile() {
    var L = visible(), box = $(".c-pile", main);
    if (!st.cur || !L.some(function (q) { return q.id === st.cur; })) st.cur = L[0] ? L[0].id : null;
    box.innerHTML = "";
    L.forEach(function (q) {
      var A = C3.prod(q.a), B = C3.prod(q.b), W = C3.WHY[q.why];
      var front = '<button class="c-pitem' + (q.id === st.cur ? " is-cur" : "") + '" data-id="' + q.id + '"><span class="c-pthumbs">' + C3.thumb(A) + C3.thumb(B) + '</span><span class="c-ptxt"><b>' + esc(A.desc) + '</b><small class="mark ' + W.tone + '">' + esc(W.short) + "</small>" + (q.later ? '<small class="muted">· Después</small>' : "") + "</span></button>";
      var fr = V3.flipRow(front, [
        { label: "Ficha de " + A.desc.split(" ").slice(0, 2).join(" "), icon: "tag", onClick: function () { C3.goWith("products", { p: A.id }); } },
        { label: "Ficha de " + B.desc.split(" ").slice(0, 2).join(" "), icon: "tag", onClick: function () { C3.goWith("products", { p: B.id }); } }
      ], { id: q.id, cls: "c-pflip", backTitle: "Abrir la ficha" });
      box.appendChild(fr);
    });
    $$(".c-pitem", box).forEach(function (b) { b.onclick = function () { pick(b.getAttribute("data-id")); }; });
  }

  /* ---------------- El par sobre la mesa ---------------- */
  var ROWS = [
    ["Descripción", function (p) { return p.desc; }, "tall"],
    ["Marca", function (p) { return p.brand; }],
    ["Código de barras", function (p) { return p.barcode || "sin código"; }],
    ["Proveedor", function (p) { return p.s[0] ? C3.sup(p.s[0].sid).name : "—"; }, "", true],
    ["Costo · su lista", function (p) { var L = C3.listOf(p.id); return (p.c != null ? D.cents(p.c) : "—") + (L ? " · " + CAT.short(L.date) : ""); }, "", true],
    ["Unidad", function (p) { return p.unit; }],
    ["Stock", function (p) { return C3.stockTxt(p); }, "", true]
  ];
  function same(a, b) { return D.norm(a).replace(/[^a-z0-9]/g, "") === D.norm(b).replace(/[^a-z0-9]/g, ""); }
  function card(p, other, side) {
    var src = D.photoSrc(p);
    return '<div class="c-dcard card side-' + side + '"><span class="c-dletter hand">' + side.toUpperCase() + "</span>" +
      '<div class="c-dphoto' + (src ? "" : " none") + '">' + (src ? '<img src="' + src + '" alt="">' : icon("camera") + "<span>Sin foto</span>") + "</div>" +
      ROWS.map(function (r) {
        var v = r[1](p), ov = r[1](other), diff = r[3] ? false : !same(v, ov);
        if (r[3]) diff = false;
        return '<div class="c-drow ' + (r[2] || "") + (diff ? " diff" : " eq") + '"><small>' + r[0] + "</small><b>" + esc(v) + "</b></div>";
      }).join("") +
      '<button class="btn sm ghost c-dficha" data-gowith="products" data-p="' + p.id + '">' + icon("tag") + "Ver su ficha</button></div>";
  }
  function drawPair(anim) {
    var felt = $("#c-felt", main), ans = $("#c-ans", main);
    var q = queue.filter(function (x) { return x.id === st.cur; })[0];
    if (!q) {
      var filtered = st.why && queue.length;
      felt.innerHTML = '<div class="c-felt tex-felt c-felt-empty"><div class="empty-hint">' + C3.art.magnifier() + '<span class="hand">' + (filtered ? "Ninguno con ese motivo" : "No hay duplicados para mirar") + "</span><span>" + (filtered ? "Sacá el filtro para ver los demás." : "Cuando una lista trae productos nuevos se buscan solos. También podés buscar en todo el catálogo.") + "</span></div></div>";
      ans.innerHTML = filtered ? '<button class="btn lg" data-allwhy>' + icon("x") + "Sacar el filtro</button>" : '<button class="btn main lg" data-key="B" data-search>' + icon("search") + "Buscar duplicados</button>";
      var aw = $("[data-allwhy]", ans); if (aw) aw.onclick = function () { setWhy(""); };
      var sb = $("[data-search]", ans); if (sb) sb.onclick = startSearch;
      return;
    }
    var A = C3.prod(q.a), B = C3.prod(q.b), W = C3.WHY[q.why], maybe = q.why === "maybe";
    var signs = ROWS.map(function (r) { var v = r[1](A), ov = r[1](B); var d = r[3] ? null : !same(v, ov); return '<span class="c-sign-cell ' + (r[2] || "") + '">' + (d == null ? "" : d ? '<span class="ne">≠</span>' : '<span class="eq">=</span>') + "</span>"; }).join("");
    felt.innerHTML = '<div class="c-felt tex-felt' + (anim ? " anim-rise" : "") + '">' +
      '<div class="c-why"><span class="c-chip t-' + W.tone + '"><span>' + icon(W.icon) + "</span></span><b>" + esc(W.name) + "</b>" + (q.note ? '<span class="c-postit">«' + esc(q.note) + '»<small>— Claude</small></span>' : "") + "</div>" +
      '<div class="c-pair">' + card(A, B, "a") + '<div class="c-seam"><span class="c-photo-gap"></span>' + signs + "</div>" + card(B, A, "b") + "</div></div>";
    ans.innerHTML =
      '<button class="btn lg c-ans-same' + (maybe ? "" : " main") + '" data-key="M" data-a="same">' + C3.art.stapler() + "<span>Es el mismo<small>Unirlos</small></span></button>" +
      '<button class="btn lg c-ans-diff" data-key="N" data-a="diff">' + C3.art.rubber() + "<span>Son distintos<small>No vuelve a aparecer</small></span></button>" +
      '<button class="btn lg c-ans-later' + (maybe ? " main" : "") + '" data-key="D" data-a="later">' + icon("undo") + "<span>Después<small>Vuelve abajo de la pila</small></span></button>" +
      (maybe ? '<p class="c-maybe-tip">' + icon("info") + "Claude no está seguro: ante la duda, dejala para después.</p>" : "");
    $$("[data-a]", ans).forEach(function (b) { b.onclick = function () { answer(q, b.getAttribute("data-a")); }; });
  }
  function next(q) { var L = visible(), i = L.indexOf(q); var n = L[i + 1] || L[i - 1]; return n ? n.id : null; }
  function answer(q, a) {
    if (C === "resolved") { V3.note("Ya la resolvió otra persona: la pila se puso al día."); queue = queue.filter(function (x) { return x !== q; }); st.cur = null; setTimeout(drawAll, 200); return; }
    var felt = $(".c-felt", main);
    if (a === "same") {
      C3.merge(q.a, q.b, { onMerged: function () { felt.classList.add("go-staple"); setTimeout(function () { st.cur = next(q); queue = queue.filter(function (x) { return x !== q; }); drawAll(); }, 450); } });
      return;
    }
    if (a === "diff") {
      felt.appendChild(h('<span class="c-bigstamp" aria-hidden="true">SON DISTINTOS</span>'));
      felt.classList.add("go-apart");
      var at = queue.indexOf(q);
      setTimeout(function () {
        st.cur = next(q); queue = queue.filter(function (x) { return x !== q; }); drawAll();
        V3.done("Quedaron como distintos: este par no vuelve a aparecer.", function () { queue.splice(at, 0, q); st.cur = q.id; drawAll(); });
      }, 620);
      return;
    }
    felt.classList.add("go-later");
    setTimeout(function () { var n = next(q); q.later = true; st.cur = n; drawAll(); V3.note("Lo dejaste para después: quedó abajo de la pila."); }, 450);
  }

  /* ---------------- Buscar duplicados (R11.5): la lupa que recorre la cajonera ---------------- */
  function startSearch() {
    if (st.searching) { V3.note("Ya hay una búsqueda en marcha: la pidió Lucía Ferreyra a las 11:40. Mirá su avance."); drawSearch(); return; }
    st.searching = true; drawSearch();
  }
  function drawSearch() {
    var slot = $(".c-search-slot", main);
    slot.innerHTML = '<div class="c-searching card anim-drop"><div class="c-scan">' + C3.art.magnifier() + '<span class="c-mini-cab"></span></div><div class="c-sinfo"><b>Buscando duplicados</b><small id="c-sprog">12.480 de 37.000 productos</small><div class="bolt" style="--p:34"><span class="nut"></span></div></div><button class="btn sm" data-key="C" data-scancel>' + icon("x") + "Cancelar</button></div>";
    var n = 12480, t = setInterval(function () { n += 2911; if (n >= 37000) { clearInterval(t); done(); return; } $("#c-sprog", slot).textContent = V3.num(n) + " de 37.000 productos"; $(".nut", slot).style.setProperty("--p", Math.round(n / 37000 * 88)); }, 700);
    $("[data-scancel]", slot).onclick = function () { clearInterval(t); st.searching = false; slot.innerHTML = ""; V3.note("Cancelaste la búsqueda. Las sugerencias que ya encontró quedan."); };
    function done() { st.searching = false; slot.innerHTML = ""; drawAll(); V3.done("Terminó la búsqueda en todo el catálogo: no encontró sugerencias nuevas."); }
  }
  boot();
})();
