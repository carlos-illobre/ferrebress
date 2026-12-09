/* Bloque B · Los procesos (17): los datos de la maqueta y el tablero, para las tres pantallas en los dos dispositivos.
   Un proceso es un juego de mesa: el tablero con su camino de casilleros (los pasos), los carteles de cruce
   (las decisiones, con una banderita por respuesta), la SALIDA y la LLEGADA, y una ficha de color por rol: quien
   hace cada paso se ve por su ficha, como en la oca o el ludo. Hay cinco fichas (R3.4): cada rol toma la suya la
   primera vez que aparece y no la cambia aunque se muevan los pasos.
     VB.flow.P                     los procesos (nombre, para qué, publicado, del sistema, vigente y borrador)
     VB.flow.board(box, g, o)      dibuja el tablero en box, acomodado solo de arriba hacia abajo (R3.3)
                                   y devuelve { sel, zoom, nav, fit }
     VB.flow.missing(g)            lo que le falta al borrador para publicarse (R5.5)
     VB.flow.ops                   los cambios del editor (R4.1, R4.2)
   El tablero no sabe nada del negocio (R4.8): pasos, decisiones y flechas. Lo escrito se muestra como texto (R3.6). */
(function () {
  "use strict";
  var V3 = window.V3, VB = window.VB = window.VB || {}, esc = V3.esc, S = V3.S, $$ = V3.$$, icon = V3.icon;
  var PAWNS = [["#c8432b", "roja"], ["#f2c230", "amarilla"], ["#4f9d48", "verde"], ["#4aa3d8", "celeste"], ["#3a3330", "negra"]];
  var MAX = { procs: 50, nodes: 60, text: 80, who: 30, ans: 30 };

  /* ---------------- Los procesos de la maqueta ----------------
     Cada nodo: ["id", "step", "texto", "quién", "siguiente"] o ["id", "dec", "pregunta", [["respuesta", "destino"], …]] */
  function G(rows) {
    var g = { start: rows.length ? rows[0][0] : null, nodes: rows.map(function (r) {
      return r[1] === "step" ? { id: r[0], kind: "step", text: r[2], who: r[3] || "", next: r[4] || null }
        : { id: r[0], kind: "dec", text: r[2], outs: r[3].map(function (o) { return { label: o[0], to: o[1] || null }; }) };
    }), colors: {} };
    g.nodes.forEach(function (n) { if (n.kind === "step" && n.who) colorFor(g, n.who); });
    return g;
  }
  var CASH_LIVE = [
    ["c1", "step", "Contar el efectivo del cajón", "Quien cierra", "c2"],
    ["c2", "step", "Anotar lo contado en Caja", "Quien cierra", "c3"],
    ["c3", "dec", "¿Coincide con lo que dice el sistema?", [["Sí", "c7"], ["No", "c4"]]],
    ["c4", "step", "Volver a contar", "Quien cierra", "c5"],
    ["c5", "dec", "¿Coincide ahora?", [["Sí", "c7"], ["No", "c6"]]],
    ["c6", "step", "Anotar la diferencia con su motivo", "Quien cierra", "c8"],
    ["c8", "step", "Avisarle al encargado", "Encargado", "c7"],
    ["c7", "step", "Separar el cambio para mañana", "Quien cierra", "c9"],
    ["c9", "step", "Guardar el resto en la caja fuerte", "El dueño", null]];
  var CASH_DRAFT = CASH_LIVE.slice(0, 8).concat([
    ["c9", "step", "Guardar el resto en la caja fuerte", "El dueño", "c10"],
    ["c10", "step", "Sacarle una foto al cierre y mandarla al grupo", "El dueño", null]]);
  var SELL = [
    ["v1", "step", "Saludar y preguntar qué necesita", "Quien atiende", "v2"],
    ["v2", "step", "Buscar el producto en Vender", "Quien atiende", "v3"],
    ["v3", "dec", "¿Hay en el local?", [["Sí", "v4"], ["No", "v8"]]],
    ["v4", "step", "Traerlo del depósito si no está en el salón", "Repositor", "v5"],
    ["v5", "step", "Cargarlo en la venta", "Quien atiende", "v6"],
    ["v6", "dec", "¿Lleva algo más?", [["Sí", "v2"], ["No", "v7"]]],
    ["v7", "step", "Cobrar y dar el ticket", "Cajero", "v10"],
    ["v8", "step", "Ofrecer uno parecido", "Quien atiende", "v9"],
    ["v9", "dec", "¿Lo acepta?", [["Sí", "v5"], ["No", "v11"]]],
    ["v11", "step", "Anotar el pedido para comprarlo", "Encargado", null],
    ["v10", "step", "Entregar el producto y saludar", "Quien atiende", null]];
  var CHARGE = [
    ["k1", "step", "Decir el total en voz alta", "Cajero", "k2"],
    ["k2", "dec", "¿Cómo paga?", [["Efectivo", "k3"], ["Tarjeta", "k4"], ["Transferencia", "k5"]]],
    ["k3", "step", "Contar el vuelto delante del cliente", "Cajero", "k6"],
    ["k4", "step", "Pasar la tarjeta y esperar el aprobado", "Cajero", "k6"],
    ["k5", "step", "Mirar que llegó la transferencia", "Cajero", "k6"],
    ["k6", "step", "Dar el ticket", "Cajero", null]];
  var RECEIVE = [
    ["r1", "step", "Recibir al transportista", "Repositor", "r2"],
    ["r2", "step", "Contar los bultos contra el remito", "Repositor", "r3"],
    ["r3", "dec", "¿Está todo lo del remito?", [["Sí", "r5"], ["No", "r4"]]],
    ["r4", "step", "Anotar lo que falta en el remito", "Repositor", "r5"],
    ["r5", "step", "Cargar la recepción en Depósito", "Encargado", "r6"],
    ["r6", "step", "Guardar en su estante", "Repositor", null]];
  var COUNT = [
    ["n1", "step", "Elegir el sector en Conteos", "Encargado", "n2"],
    ["n2", "step", "Contar el estante", "Repositor", "n3"],
    ["n3", "dec", "¿Hay otro estante?", [["Sí", "n2"], ["No", "n4"]]],
    ["n4", "step", "Revisar las diferencias grandes", "Encargado", null]];
  var WHATSAPP = [
    ["w1", "step", "Leer el pedido y armar el presupuesto", "Quien atiende", "w2"],
    ["w2", "dec", "¿Lo confirma?", [["Sí", "w3"], ["No", "w5"]]],
    ["w3", "step", "Separar los productos con su nombre", "Repositor", "w4"],
    ["w4", "step", "Avisarle que está listo", "Quien atiende", null],
    ["w5", "step", "Archivar la conversación", "Quien atiende", null]];
  var OPEN = [
    ["o1", "step", "Desactivar la alarma", "El dueño", "o2"],
    ["o2", "step", "Abrir la caja con el cambio del día", "Cajero", "o3"],
    ["o3", "step", "Prender la computadora y mirar la luz", "Cajero", "o4"],
    ["o4", "step", "Levantar la persiana", "Quien atiende", null]];
  var RETURN_LIVE = [
    ["d1", "step", "Pedir el ticket", "Quien atiende", "d2"],
    ["d2", "dec", "¿Tiene menos de 15 días?", [["Sí", "d3"], ["No", "d5"]]],
    ["d3", "step", "Cargar la devolución en Vender", "Quien atiende", "d4"],
    ["d4", "step", "Separar el fallado para el proveedor", "Repositor", null],
    ["d5", "step", "Llamar al encargado", "Quien atiende", null]];
  var RETURN_DRAFT = [
    ["d1", "step", "Pedir el ticket", "Quien atiende", "d2"],
    ["d2", "dec", "¿Tiene menos de 15 días?", [["Sí", "d6"], ["No", "d5"]]],
    ["d6", "dec", "¿Quiere otro igual o la plata?", [["Otro igual", "d7"], ["La plata", "d3"]]],
    ["d7", "step", "Cambiarlo por uno igual", "Quien atiende", "d4"],
    ["d3", "step", "Cargar la devolución en Vender", "Quien atiende", "d4"],
    ["d4", "step", "Separar el fallado para el proveedor", "Repositor", null],
    ["d5", "step", "Llamar al encargado", "Quien atiende", null]];
  var ORDER = [
    ["p1", "step", "Revisar lo que falta en Depósito", "Encargado", "p2"],
    ["p2", "dec", "¿Pasa el mínimo de compra?", [["Sí", "p3"], ["", null]]],
    ["p3", "step", "", "Encargado", null],
    ["p4", "step", "Pedir precio a otro proveedor", "", null]];

  var P = [
    { id: "open", name: "Abrir el local", purpose: "Lo primero de cada mañana, antes de atender.", pub: "20/9/2026", live: G(OPEN) },
    { id: "whatsapp", name: "Atender un pedido por WhatsApp", purpose: "Del mensaje al pedido separado y avisado.", pub: "2/10/2026", live: G(WHATSAPP) },
    { id: "close-cash", name: "Cerrar la caja", purpose: "Al final del día, antes de bajar la persiana.", pub: "14/11/2026", system: true, adapted: true, live: G(CASH_LIVE), draft: G(CASH_DRAFT),
      app: G(CASH_LIVE.slice(0, 3).concat([["c4", "step", "Volver a contar", "Quien cierra", "c7"], ["c7", "step", "Separar el cambio para mañana", "Quien cierra", null]])) },
    { id: "charge", name: "Cobrar", purpose: "Cómo se cobra cada medio de pago.", pub: "Con la aplicación", system: true, live: G(CHARGE) },
    { id: "count", name: "Contar un sector", purpose: "El inventario por partes, estante por estante.", pub: "Con la aplicación", system: true, live: G(COUNT) },
    { id: "return", name: "Devolver un producto fallado", purpose: "Qué se hace cuando vuelve algo que no anda.", pub: "8/8/2026", live: G(RETURN_LIVE), draft: G(RETURN_DRAFT) },
    { id: "order", name: "Pedir a un proveedor", purpose: "", pub: null, draft: G(ORDER) },
    { id: "receive", name: "Recibir mercadería", purpose: "Del camión al estante, con el remito.", pub: "Con la aplicación", system: true, live: G(RECEIVE) },
    { id: "sell", name: "Vender", purpose: "Desde que entra el cliente hasta que se va con lo suyo.", pub: "Con la aplicación", system: true, live: G(SELL) }];
  if (S["case"] === "empty") P.length = 0;
  if (S["case"] === "cap") while (P.length < MAX.procs) P.push({ id: "x" + P.length, name: "Proceso " + P.length, purpose: "", pub: "1/12/2026", live: G([["a", "step", "Paso", "", null]]), filler: true });

  function get(id) { return P.filter(function (p) { return p.id === id; })[0]; }
  function fold(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function sorted() { return P.slice().sort(function (a, b) { return fold(a.name).localeCompare(fold(b.name)); }); }
  function clone(g) { return JSON.parse(JSON.stringify(g)); }

  /* ---------------- Las fichas: cada rol con su color, fijo (R3.4) ---------------- */
  function colorFor(g, who) {
    if (!who) return null;
    g.colors = g.colors || {};
    if (g.colors[who] != null) return g.colors[who];
    var used = Object.keys(g.colors).map(function (k) { return g.colors[k]; });
    for (var i = 0; i < PAWNS.length; i++) if (used.indexOf(i) < 0) { g.colors[who] = i; return i; }
    return -1;
  }
  function roles(g) { var r = []; g.nodes.forEach(function (n) { if (n.kind === "step" && n.who && r.indexOf(n.who) < 0) r.push(n.who); }); return r; }
  function pawnColor(g, who) { var c = who ? (g.colors || {})[who] : null; return c != null && c >= 0 ? PAWNS[c][0] : "#b7a991"; }
  function pawn(color, cls) {
    return '<svg viewBox="0 0 24 32" class="b-pawn ' + (cls || "") + '" aria-hidden="true"><ellipse cx="12" cy="29" rx="10" ry="3" fill="rgba(0,0,0,.25)"/><path d="M4 28c0-5 3-8 5-10a6 6 0 1 1 6 0c2 2 5 5 5 10z" fill="' + color + '" stroke="#2a2119" stroke-width="1.6"/><ellipse cx="9.5" cy="10" rx="2" ry="2.5" fill="rgba(255,255,255,.55)"/></svg>';
  }
  function legend(g) {
    var r = roles(g);
    return r.map(function (w) { return '<span class="b-role">' + pawn(pawnColor(g, w)) + "<span>" + esc(w) + "</span></span>"; }).join("");
  }

  /* ---------------- El acomodo (R3.3): filas por el camino más largo, columnas por las salidas ---------------- */
  function byId(g) { var m = {}; g.nodes.forEach(function (n) { m[n.id] = n; }); return m; }
  function outs(n) { return n.kind === "step" ? (n.next ? [{ to: n.next, label: "" }] : []) : n.outs; }
  function reach(g, skip) {
    var N = byId(g), seen = {}, st = g.start && N[g.start] && g.start !== skip ? [g.start] : [];
    while (st.length) { var id = st.pop(); if (seen[id]) continue; seen[id] = 1; outs(N[id]).forEach(function (o) { if (o.to && N[o.to] && o.to !== skip && !seen[o.to]) st.push(o.to); }); }
    return seen;
  }
  function parents(g, id) { var p = []; g.nodes.forEach(function (n) { outs(n).forEach(function (o, i) { if (o.to === id) p.push({ n: n, i: i }); }); }); return p; }
  function layout(g) {
    var N = byId(g), state = {}, post = [], back = {};
    function dfs(id) {
      state[id] = 1;
      outs(N[id]).forEach(function (o, i) { if (!o.to || !N[o.to]) return; if (state[o.to] === 1) back[id + "|" + i] = 1; else if (!state[o.to]) dfs(o.to); });
      state[id] = 2; post.push(id);
    }
    if (g.start && N[g.start]) dfs(g.start);
    g.nodes.forEach(function (n) { if (!state[n.id]) dfs(n.id); });
    var topo = post.reverse(), rank = {}, col = {}, used = {}, maxCol = 0;
    topo.forEach(function (id) { if (rank[id] == null) rank[id] = 0; outs(N[id]).forEach(function (o, i) { if (o.to && N[o.to] && !back[id + "|" + i]) rank[o.to] = Math.max(rank[o.to] || 0, rank[id] + 1); }); });
    function place(id, c) { var r = rank[id]; used[r] = used[r] || {}; while (used[r][c]) c++; used[r][c] = 1; col[id] = c; maxCol = Math.max(maxCol, c); }
    var want = {};
    topo.forEach(function (id) {
      place(id, want[id] != null ? want[id] : id === g.start ? 0 : maxCol + 1);
      outs(N[id]).forEach(function (o, i) { if (o.to && N[o.to] && !back[id + "|" + i]) want[o.to] = Math.min(want[o.to] != null ? want[o.to] : 99, col[id] + i); });
    });
    var maxRank = 0; topo.forEach(function (id) { maxRank = Math.max(maxRank, rank[id]); });
    return { rank: rank, col: col, back: back, cols: maxCol + 1, rows: maxRank + 1, N: N };
  }

  /* ---------------- El tablero ---------------- */
  var W = 190, H = 78, CW = 236, RH = 124, PAD = 40, LANE = 34;
  function board(box, g, o) {
    o = o || {};
    if (!g.nodes.length) {
      box.innerHTML = '<div class="b-board-vp"><div class="b-board-empty">' + pawn(PAWNS[0][0], "big") + '<b class="hand">El tablero está vacío</b><span>' + esc(o.emptyText || "Agregá el primer paso: va a ser la salida y la llegada.") + "</span></div></div>";
      return { sel: function () {}, zoom: function () {}, nav: function () {}, fit: function () {}, z: 1 };
    }
    var L = layout(g), N = L.N, nBack = Object.keys(L.back).length;
    var w = PAD * 2 + (L.cols - 1) * CW + W + (nBack ? LANE + nBack * 16 : 0), hh = PAD * 2 + (L.rows - 1) * RH + H + 30;
    var X = function (id) { return PAD + L.col[id] * CW; }, Y = function (id) { return PAD + 20 + L.rank[id] * RH; };
    var occ = {}; g.nodes.forEach(function (n) { occ[L.col[n.id] + ":" + L.rank[n.id]] = 1; });
    var paths = [], labels = [], bi = 0, bad = o.bad || {};
    g.nodes.forEach(function (n) {
      var firstFwd = -1; outs(n).forEach(function (e, i) { if (firstFwd < 0 && e.to && N[e.to] && !L.back[n.id + "|" + i]) firstFwd = i; });
      outs(n).forEach(function (e, i) {
        var x = X(n.id), y = Y(n.id), lbl = n.kind === "dec" ? (e.label || "¿?") : "";
        if (!e.to || !N[e.to]) {
          if (n.kind !== "dec") return;
          var sx0 = i === 0 ? x + W / 2 : x + W + 4, sy0 = i === 0 ? y + H : y + H / 2;
          paths.push('<path class="b-e dangling" d="M' + sx0 + " " + sy0 + (i === 0 ? " v36" : " h36") + '"/>');
          labels.push(lab(i === 0 ? sx0 + 8 : sx0 + 8, i === 0 ? sy0 + 18 : sy0 - 10, lbl, "bad"));
          return;
        }
        var tx = X(e.to) + W / 2, ty = Y(e.to);
        if (L.back[n.id + "|" + i]) {
          var lx = PAD + (L.cols - 1) * CW + W + LANE + bi * 16; bi++;
          var sy = y + H / 2, ey = Y(e.to) + H / 2 + 8;
          paths.push('<path class="b-e back" d="M' + (x + W) + " " + sy + " H" + lx + " V" + ey + " H" + (X(e.to) + W + 4) + '" marker-end="url(#barr)"/>');
          labels.push(lab(x + W + 10, sy - 10, lbl || "vuelve", "back"));
          return;
        }
        var pts;
        if (i === firstFwd || n.kind === "step") {
          var sx = x + W / 2, sy2 = y + H, clear = true;
          for (var r = L.rank[n.id] + 1; r < L.rank[e.to]; r++) if (occ[L.col[n.id] + ":" + r]) clear = false;
          if (clear) pts = [[sx, sy2], [sx, ty - 24], [tx, ty - 24], [tx, ty]];
          else { var cx = x + W + (CW - W) / 2; pts = [[sx, sy2], [sx, sy2 + 16], [cx, sy2 + 16], [cx, ty - 24], [tx, ty - 24], [tx, ty]]; }
          if (lbl) labels.push(lab(sx + 8, sy2 + 18, lbl));
        } else {
          var sx3 = x + W, sy3 = y + H / 2;
          if (tx > sx3 + 10) pts = [[sx3, sy3], [tx, sy3], [tx, ty]];
          else { var cx2 = x + W + (CW - W) / 2; pts = [[sx3, sy3], [cx2, sy3], [cx2, ty - 24], [tx, ty - 24], [tx, ty]]; }
          labels.push(lab(sx3 + 10, sy3 - 10, lbl));
        }
        paths.push('<path class="b-e" d="M' + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L") + '" marker-end="url(#barr)"/>');
      });
    });
    function lab(x, y, t, cls) { return '<span class="b-flag ' + (cls || "") + '" style="left:' + x + "px;top:" + (y - 10) + 'px">' + esc(t) + "</span>"; }
    var nodes = g.nodes.map(function (n) {
      var x = X(n.id), y = Y(n.id), c = n.kind === "step" ? pawnColor(g, n.who) : "";
      var start = n.id === g.start ? '<span class="b-start">SALIDA</span>' : "";
      var end = n.kind === "step" && !n.next ? '<span class="b-end"><span class="b-checker"></span>LLEGADA</span>' : "";
      var t = n.text ? esc(n.text) : '<i class="b-empty-t">' + (n.kind === "dec" ? "Falta la pregunta" : "Falta qué se hace") + "</i>";
      return '<div class="b-n ' + n.kind + (bad[n.id] ? " bad" : "") + (o.sel === n.id ? " sel" : "") + '" data-n="' + n.id + '" style="left:' + x + "px;top:" + y + "px;--rc:" + (c || "#b7a991") + '" role="button" tabindex="-1" aria-label="' + esc((n.kind === "dec" ? "Decisión: " : "Paso: ") + (n.text || "sin texto")) + '">' + start +
        (n.kind === "step" ? '<span class="b-n-pawn">' + pawn(c) + "</span>" + '<span class="b-n-body">' + (n.who ? '<span class="b-who">' + esc(n.who) + "</span>" : '<span class="b-who none">Sin quién</span>') + '<span class="b-t">' + t + "</span></span>"
          : '<span class="b-q">' + t + "</span>") + end + "</div>";
    }).join("");
    box.innerHTML = '<div class="b-board-vp' + (o.draft ? " draft" : "") + '"><div class="b-board-sz"><div class="b-board-cv" style="width:' + w + "px;height:" + hh + 'px">' +
      '<svg class="b-board-svg" width="' + w + '" height="' + hh + '" aria-hidden="true"><defs><marker id="barr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#7a5a3a"/></marker></defs>' + paths.join("") + "</svg>" +
      labels.join("") + nodes + "</div></div></div>";
    var vp = box.querySelector(".b-board-vp"), sz = box.querySelector(".b-board-sz"), cv = box.querySelector(".b-board-cv");
    var api = { z: 1, w: w, h: hh, L: L };
    api.zoom = function (z) {
      api.z = Math.max(0.4, Math.min(1.6, Math.round(z * 100) / 100));
      cv.style.transform = "scale(" + api.z + ")"; sz.style.width = w * api.z + "px"; sz.style.height = hh * api.z + "px";
      if (o.onZoom) o.onZoom(api.z);
    };
    api.fit = function (minZ) { var bw = vp.clientWidth - 8, bh = vp.clientHeight - 8; api.zoom(Math.max(minZ || 0.4, Math.min(1, bw / w, o.fitHeight ? bh / hh : 9))); };
    api.sel = function (id, scroll) {
      $$(".b-n.sel", cv).forEach(function (x) { x.classList.remove("sel"); });
      var el = id && cv.querySelector('[data-n="' + id + '"]'); api.cur = el ? id : null;
      if (el) { el.classList.add("sel"); if (scroll !== false) { var nx = parseFloat(el.style.left) * api.z, ny = parseFloat(el.style.top) * api.z; if (nx < vp.scrollLeft || nx + W * api.z > vp.scrollLeft + vp.clientWidth) vp.scrollLeft = nx - 40; if (ny < vp.scrollTop || ny + H * api.z > vp.scrollTop + vp.clientHeight) vp.scrollTop = ny - 60; } }
      if (o.onSelect) o.onSelect(api.cur);
    };
    /* Recorrer siguiendo las flechas (R4.5): ↓ lo que sigue, ↑ lo que venía antes, ← → los de la misma fila */
    api.nav = function (dir) {
      var cur = api.cur && N[api.cur];
      if (!cur) { api.sel(g.start); return; }
      if (dir === "down") { var nx = outs(cur).filter(function (e, i) { return e.to && N[e.to] && !L.back[cur.id + "|" + i]; })[0] || outs(cur).filter(function (e) { return e.to && N[e.to]; })[0]; if (nx) api.sel(nx.to); return; }
      if (dir === "up") { var pa = parents(g, cur.id).filter(function (p) { return !L.back[p.n.id + "|" + p.i]; })[0]; if (pa) api.sel(pa.n.id); return; }
      var same = g.nodes.filter(function (n) { return L.rank[n.id] === L.rank[cur.id]; }).sort(function (a, b) { return L.col[a.id] - L.col[b.id]; });
      var k = same.indexOf(cur) + (dir === "right" ? 1 : -1); if (same[k]) api.sel(same[k].id);
    };
    $$(".b-n", cv).forEach(function (el) { el.onclick = function (e) { e.stopPropagation(); api.sel(el.getAttribute("data-n"), false); if (o.onTap) o.onTap(el.getAttribute("data-n"), el); }; });
    vp.onclick = function () { if (o.clearOnBg) api.sel(null); };
    api.zoom(o.zoom || 1);
    if (o.sel) api.sel(o.sel, false);
    return api;
  }

  /* ---------------- Lo que falta para publicar (R5.5) ---------------- */
  function missing(g) {
    var m = [], N = byId(g), seen = reach(g);
    if (!g.nodes.length) return [{ t: "No tiene ningún paso", id: null }];
    g.nodes.forEach(function (n) {
      var name = n.text ? "«" + n.text + "»" : n.kind === "dec" ? "Una decisión" : "Un paso";
      if (!n.text) m.push({ t: n.kind === "dec" ? "Una decisión sin pregunta" : "Un paso sin texto", id: n.id });
      if (n.kind === "dec") {
        if (n.outs.length < 2) m.push({ t: name + " tiene una sola salida", id: n.id });
        n.outs.forEach(function (e) {
          if (!e.label) m.push({ t: name + ": una respuesta sin texto", id: n.id });
          if (!e.to || !N[e.to]) m.push({ t: name + ": «" + (e.label || "¿?") + "» no va a ningún lado", id: n.id });
        });
      }
      if (!seen[n.id]) m.push({ t: name + ": no se llega desde la salida", id: n.id });
    });
    return m;
  }

  /* ---------------- Los cambios del editor (R4.1, R4.2) ---------------- */
  var seq = 100;
  function newId() { return "n" + (seq++); }
  var ops = {
    add: function (g, kind, afterId, outIdx) {
      var N = byId(g), id = newId(), node = kind === "dec" ? { id: id, kind: "dec", text: "", outs: [{ label: "Sí", to: null }, { label: "No", to: null }] } : { id: id, kind: "step", text: "", who: "", next: null };
      if (!g.nodes.length) { g.nodes.push(node); g.start = id; return id; }
      var a = afterId && N[afterId];
      if (!a) { var fin = g.nodes.filter(function (n) { return n.kind === "step" && !n.next && reach(g)[n.id]; }).pop() || g.nodes[g.nodes.length - 1]; a = fin; }
      var old = a.kind === "step" ? a.next : a.outs[outIdx || 0].to;
      if (node.kind === "step") node.next = old; else node.outs[0].to = old;
      if (a.kind === "step") a.next = id; else a.outs[outIdx || 0].to = id;
      g.nodes.splice(g.nodes.indexOf(a) + 1, 0, node);
      return id;
    },
    goesWith: function (g, id) {
      var N = byId(g), n = N[id]; if (n.kind === "step") return [];
      var before = reach(g), after = reach(g, id), gone = [];
      g.nodes.forEach(function (x) { if (x.id !== id && before[x.id] && !after[x.id]) gone.push(x.id); });
      return gone;
    },
    remove: function (g, id) {
      var N = byId(g), n = N[id], gone = ops.goesWith(g, id), kill = {}; gone.concat([id]).forEach(function (x) { kill[x] = 1; });
      var join = null;
      if (n.kind === "step") join = n.next;
      else { var st = outs(n).map(function (e) { return e.to; }).filter(Boolean), seen = {}; while (st.length) { var x = st.shift(); if (!x || seen[x]) continue; seen[x] = 1; if (!kill[x]) { join = x; break; } outs(N[x]).forEach(function (e) { st.push(e.to); }); } }
      g.nodes.forEach(function (p) { if (kill[p.id]) return; if (p.kind === "step" && kill[p.next]) p.next = join; if (p.kind === "dec") p.outs.forEach(function (e) { if (kill[e.to]) e.to = join; }); });
      if (kill[g.start]) g.start = join && !kill[join] ? join : null;
      g.nodes = g.nodes.filter(function (x) { return !kill[x.id]; });
      if (!g.start && g.nodes.length) g.start = g.nodes[0].id;
      return gone.length;
    },
    move: function (g, id, dir) {
      var N = byId(g), n = N[id];
      var other = dir < 0 ? (parents(g, id).filter(function (p) { return p.n.kind === "step"; })[0] || {}).n : N[n.next];
      if (!other || other.kind !== "step" || n.kind !== "step") return null;
      var t = [n.text, n.who]; n.text = other.text; n.who = other.who; other.text = t[0]; other.who = t[1];
      return other.id;
    },
    canMove: function (g, id, dir) {
      var N = byId(g), n = N[id]; if (!n || n.kind !== "step") return false;
      if (dir < 0) return parents(g, id).some(function (p) { return p.n.kind === "step"; });
      return !!(n.next && N[n.next] && N[n.next].kind === "step");
    }
  };

  /* La caja del juego, para la lista y para lo de arriba del tablero */
  var BOXC = ["#c8432b", "#2a7a6f", "#d08a2c", "#6b4ea0", "#3f7d3a", "#9a3f6b", "#2f5f8a", "#8a5a2e"];
  function boxColor(p) { var x = 0; for (var i = 0; i < p.name.length; i++) x = (x * 31 + p.name.charCodeAt(i)) % 101; return BOXC[x % BOXC.length]; }

  VB.flow = { P: P, get: get, sorted: sorted, fold: fold, clone: clone, roles: roles, colorFor: colorFor, pawnColor: pawnColor, pawn: pawn, legend: legend, PAWNS: PAWNS, MAX: MAX,
    board: board, missing: missing, ops: ops, outs: outs, byId: byId, reach: reach, boxColor: boxColor, count: function (g) { return g ? g.nodes.length : 0; },
    current: function (def) {
      var q = new URLSearchParams(location.search), id = q.get("p");
      if (id === "new") { var n = { id: "new", name: q.get("name") || "Proceso nuevo", purpose: "", pub: null, draft: { start: null, nodes: [], colors: {} }, fresh: true }; P.push(n); return n; }
      return get(id) || get(def) || P[0];
    },
    visible: function (drawer) { return sorted().filter(function (p) { return drawer || p.live; }); },
    tag: function (p, drawer) {
      if (drawer && !p.live) return ["Sin publicar", "wrap"];
      if (drawer && p.draft) return ["Borrador con cambios", "draft"];
      if (p.system && !p.adapted) return ["Viene con la aplicación", "seal"];
      return null;
    },
    link: function (id, p) { var c = V3.carry(); return "../" + id + "/index.html" + (c ? c + "&" : "?") + "p=" + encodeURIComponent(p); }
  };
})();
