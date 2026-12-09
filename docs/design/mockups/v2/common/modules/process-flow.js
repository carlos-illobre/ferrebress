/* Versión 2 · Los procesos (capítulo 17): los datos de la maqueta y el dibujo, para las tres pantallas en los dos
   dispositivos.
     FB2.flow.P                     los procesos (nombre, para qué, publicado, del sistema, vigente y borrador)
     FB2.flow.draw(box, g, o)       dibuja el diagrama en box: cajas de HTML sobre flechas de SVG, acomodadas solas
                                    de arriba hacia abajo (R3.3); devuelve { sel, zoom, nav, fit }
     FB2.flow.missing(g)            lo que le falta al borrador para publicarse (R5.5)
     FB2.flow.ops                   los cambios del editor (R4.1, R4.2), sobre una copia, para deshacer y rehacer
   El editor no sabe nada del negocio (R4.8): pasos, decisiones y flechas. Lo escrito se muestra como texto (R3.6). */
(function () {
  "use strict";
  var esc = FB2.esc, S = FB2.S;
  var ROLE_COLORS = ["#0F6CBD", "#C4623A", "#8764B8", "#038387", "#8F7034"];
  var MAX = { procs: 50, nodes: 60, text: 80, who: 30, ans: 30 };

  /* ---------------- Los procesos de la maqueta ----------------
     Cada nodo: ["id", "step", "texto", "quién", "siguiente"] o ["id", "dec", "pregunta", [["respuesta", "destino"], …]] */
  function G(rows) {
    return { start: rows.length ? rows[0][0] : null, nodes: rows.map(function (r) {
      return r[1] === "step" ? { id: r[0], kind: "step", text: r[2], who: r[3] || "", next: r[4] || null }
        : { id: r[0], kind: "dec", text: r[2], outs: r[3].map(function (o) { return { label: o[0], to: o[1] || null }; }) };
    }) };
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
    ["n1", "step", "Elegir el sector en Inventario", "Encargado", "n2"],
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
    ["o3", "step", "Prender la computadora y mirar «Sin conexión»", "Cajero", "o4"],
    ["o4", "step", "Levantar la persiana", "Quien atiende", null]];
  var RETURN_LIVE = [
    ["d1", "step", "Pedir el ticket", "Quien atiende", "d2"],
    ["d2", "dec", "¿Tiene menos de 30 días?", [["Sí", "d3"], ["No", "d5"]]],
    ["d3", "step", "Cargar la devolución en Vender", "Quien atiende", "d4"],
    ["d4", "step", "Separar el fallado para el proveedor", "Repositor", null],
    ["d5", "step", "Llamar al encargado", "Quien atiende", null]];
  var RETURN_DRAFT = [
    ["d1", "step", "Pedir el ticket", "Quien atiende", "d2"],
    ["d2", "dec", "¿Tiene menos de 30 días?", [["Sí", "d6"], ["No", "d5"]]],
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
    { id: "close-cash", name: "Cerrar la caja", purpose: "Al final del día, antes de bajar la persiana.", pub: "14/11/2026", system: true, adapted: true, live: G(CASH_LIVE), draft: G(CASH_DRAFT), app: G(CASH_LIVE.slice(0, 3).concat([["c4", "step", "Volver a contar", "Quien cierra", "c7"], ["c7", "step", "Separar el cambio para mañana", "Quien cierra", null]])) },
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

  /* ---------------- Lo que se ve de un nodo ---------------- */
  function byId(g) { var m = {}; g.nodes.forEach(function (n) { m[n.id] = n; }); return m; }
  function outs(n) { return n.kind === "step" ? (n.next ? [{ to: n.next, label: "" }] : []) : n.outs; }
  function roles(g) { var r = []; g.nodes.forEach(function (n) { if (n.kind === "step" && n.who && r.indexOf(n.who) < 0) r.push(n.who); }); return r; }
  /* Cada rol tiene su color fijo, el mismo en todos los procesos (17); uno nuevo toma uno de la paleta por su nombre */
  var ROLE_COLOR = { "Quien atiende": "#0F6CBD", "Encargado": "#C4623A", "Cajero": "#8764B8", "Repositor": "#038387", "Quien cierra": "#8F7034", "El dueño": "#4F6BED" };
  function roleColor(g, who) {
    if (!who) return "#8A8A8A";
    if (ROLE_COLOR[who]) return ROLE_COLOR[who];
    var h = 0; for (var i = 0; i < who.length; i++) h = (h * 31 + who.charCodeAt(i)) % 997; return ROLE_COLORS[h % ROLE_COLORS.length];
  }
  function reach(g, skip) {
    var N = byId(g), seen = {}, st = g.start && N[g.start] && g.start !== skip ? [g.start] : [];
    while (st.length) { var id = st.pop(); if (seen[id]) continue; seen[id] = 1; outs(N[id]).forEach(function (o) { if (o.to && N[o.to] && o.to !== skip && !seen[o.to]) st.push(o.to); }); }
    return seen;
  }
  function parents(g, id) { var p = []; g.nodes.forEach(function (n) { outs(n).forEach(function (o, i) { if (o.to === id) p.push({ n: n, i: i }); }); }); return p; }

  /* ---------------- El acomodo (R3.3): filas por el camino más largo, columnas por las salidas ---------------- */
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
    var want = {};   // cada caja va debajo del padre más a la izquierda; la segunda salida de una decisión, a la derecha
    topo.forEach(function (id) {
      place(id, want[id] != null ? want[id] : id === g.start ? 0 : maxCol + 1);
      outs(N[id]).forEach(function (o, i) { if (o.to && N[o.to] && !back[id + "|" + i]) want[o.to] = Math.min(want[o.to] != null ? want[o.to] : 99, col[id] + i); });
    });
    var maxRank = 0; topo.forEach(function (id) { maxRank = Math.max(maxRank, rank[id]); });
    return { rank: rank, col: col, back: back, cols: maxCol + 1, rows: maxRank + 1, N: N };
  }

  /* ---------------- El dibujo ---------------- */
  var W = 196, H = 66, CW = 236, RH = 108, PAD = 28, LANE = 30;
  function draw(box, g, o) {
    o = o || {};
    var L = layout(g), N = L.N, nBack = Object.keys(L.back).length;
    var w = PAD * 2 + (L.cols - 1) * CW + W + (nBack ? LANE + nBack * 14 : 0), hh = PAD * 2 + (L.rows - 1) * RH + H + 26;
    var X = function (id) { return PAD + L.col[id] * CW; }, Y = function (id) { return PAD + 18 + L.rank[id] * RH; };
    var occ = {}; g.nodes.forEach(function (n) { occ[L.col[n.id] + ":" + L.rank[n.id]] = 1; });
    var paths = [], labels = [], bi = 0, bad = o.bad || {};
    g.nodes.forEach(function (n) {
      var firstFwd = -1; outs(n).forEach(function (e, i) { if (firstFwd < 0 && e.to && N[e.to] && !L.back[n.id + "|" + i]) firstFwd = i; });
      outs(n).forEach(function (e, i) {
        var x = X(n.id), y = Y(n.id), lbl = n.kind === "dec" ? (e.label || "¿?") : "";
        if (!e.to || !N[e.to]) {   // una salida que no va a ningún lado (R5.5)
          if (n.kind !== "dec") return;
          var sx0 = i === 0 ? x + W / 2 : x + W + 4, sy0 = i === 0 ? y + H : y + H / 2;
          paths.push('<path class="pf-e dangling" d="M' + sx0 + " " + sy0 + (i === 0 ? " v34" : " h34") + '"/>');
          labels.push(lab(i === 0 ? sx0 + 6 : sx0 + 6, i === 0 ? sy0 + 16 : sy0 - 8, lbl, "bad"));
          return;
        }
        var tx = X(e.to) + W / 2, ty = Y(e.to);
        if (L.back[n.id + "|" + i]) {   // vuelve a un paso anterior: por el carril de la derecha
          var lx = PAD + (L.cols - 1) * CW + W + LANE + bi * 14; bi++;
          var sy = y + H / 2, ey = Y(e.to) + H / 2 + 8;
          paths.push('<path class="pf-e back" d="M' + (x + W) + " " + sy + " H" + lx + " V" + ey + " H" + (X(e.to) + W + 2) + '" marker-end="url(#pfa)"/>');
          labels.push(lab(x + W + 8, sy - 8, lbl || "vuelve", "back"));
          return;
        }
        var pts;
        if (i === firstFwd || n.kind === "step") {
          var sx = x + W / 2, sy2 = y + H, clear = true;
          for (var r = L.rank[n.id] + 1; r < L.rank[e.to]; r++) if (occ[L.col[n.id] + ":" + r] && L.col[n.id] === L.col[e.to]) clear = false;
          if (L.col[n.id] !== L.col[e.to]) for (var r2 = L.rank[n.id] + 1; r2 < L.rank[e.to]; r2++) if (occ[L.col[n.id] + ":" + r2]) clear = false;
          if (clear) pts = [[sx, sy2], [sx, ty - 22], [tx, ty - 22], [tx, ty]];
          else { var cx = x + W + (CW - W) / 2; pts = [[sx, sy2], [sx, sy2 + 14], [cx, sy2 + 14], [cx, ty - 22], [tx, ty - 22], [tx, ty]]; }
          if (lbl) labels.push(lab(sx + 6, sy2 + 15, lbl));
        } else {
          var sx3 = x + W, sy3 = y + H / 2;
          if (tx > sx3 + 10) pts = [[sx3, sy3], [tx, sy3], [tx, ty]];
          else { var cx2 = x + W + (CW - W) / 2; pts = [[sx3, sy3], [cx2, sy3], [cx2, ty - 22], [tx, ty - 22], [tx, ty]]; }
          labels.push(lab(sx3 + 8, sy3 - 7, lbl));
        }
        paths.push('<path class="pf-e" d="M' + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L") + '" marker-end="url(#pfa)"/>');
      });
    });
    function lab(x, y, t, cls) { return '<span class="pf-lab ' + (cls || "") + '" style="left:' + x + "px;top:" + (y - 9) + 'px">' + esc(t) + "</span>"; }
    var nodes = g.nodes.map(function (n) {
      var x = X(n.id), y = Y(n.id), c = n.kind === "step" ? roleColor(g, n.who) : "";
      var start = n.id === g.start ? '<span class="pf-start">Comienzo</span>' : "";
      var end = n.kind === "step" && !n.next ? '<span class="pf-end">Fin</span>' : "";
      var t = n.text ? esc(n.text) : '<i class="pf-empty">' + (n.kind === "dec" ? "Falta la pregunta" : "Falta qué se hace") + "</i>";
      return '<div class="pf-n ' + n.kind + (bad[n.id] ? " bad" : "") + (o.sel === n.id ? " sel" : "") + '" data-n="' + n.id + '" style="left:' + x + "px;top:" + y + "px;--rc:" + (c || "#8A8A8A") + '" role="button" tabindex="-1" aria-label="' + esc((n.kind === "dec" ? "Decisión: " : "Paso: ") + (n.text || "sin texto") + (n.who ? ", lo hace " + n.who : "")) + '">' + start +
        (n.kind === "step" ? (n.who ? '<span class="pf-who">' + esc(n.who) + "</span>" : '<span class="pf-who none">Sin quién</span>') + '<span class="pf-t">' + t + "</span>" : '<span class="pf-q">' + t + "</span>") + end + "</div>";
    }).join("");
    if (!g.nodes.length) {
      box.innerHTML = '<div class="pf-vp"><div class="empty pf-none"><div class="art">' + FB2.icon("flowchart") + "</div><h3>El dibujo está vacío</h3><p>" + (o.emptyText || "Agregá el primer paso: va a ser el comienzo y el final.") + "</p></div></div>";
      FB2.iconize(box); return { sel: function () {}, zoom: function () {}, nav: function () {}, fit: function () {}, z: 1 };
    }
    box.innerHTML = '<div class="pf-vp scroll-thin' + (o.draft ? " draft" : "") + '"><div class="pf-sz"><div class="pf-cv" style="width:' + w + "px;height:" + hh + 'px">' +
      '<svg class="pf-svg" width="' + w + '" height="' + hh + '" aria-hidden="true"><defs><marker id="pfa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#616161"/></marker></defs>' + paths.join("") + "</svg>" +
      labels.join("") + nodes + "</div></div></div>";
    var vp = box.querySelector(".pf-vp"), sz = box.querySelector(".pf-sz"), cv = box.querySelector(".pf-cv");
    var api = { z: 1, w: w, h: hh, L: L };
    api.zoom = function (z) {
      api.z = Math.max(0.4, Math.min(1.6, Math.round(z * 100) / 100));
      cv.style.transform = "scale(" + api.z + ")"; sz.style.width = w * api.z + "px"; sz.style.height = hh * api.z + "px";
      if (o.onZoom) o.onZoom(api.z);
    };
    api.fit = function (minZ, both) { var bw = vp.clientWidth - 8, bh = vp.clientHeight - 8; var z = Math.min(1, bw / w, o.fitHeight || both ? bh / hh : 9); api.zoom(Math.max(minZ || 0.4, z)); };
    api.sel = function (id, scroll) {
      FB2.$$(".pf-n.sel", cv).forEach(function (x) { x.classList.remove("sel"); });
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
    FB2.$$(".pf-n", cv).forEach(function (el) { el.onclick = function (e) { e.stopPropagation(); api.sel(el.dataset.n, false); if (o.onTap) o.onTap(el.dataset.n, el); }; });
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
      if (!n.text) m.push({ t: (n.kind === "dec" ? "Una decisión sin pregunta" : "Un paso sin texto"), id: n.id });
      if (n.kind === "dec") {
        if (n.outs.length < 2) m.push({ t: name + " tiene una sola salida", id: n.id });
        n.outs.forEach(function (e) {
          if (!e.label) m.push({ t: name + ": una respuesta sin texto", id: n.id });
          if (!e.to || !N[e.to]) m.push({ t: name + ": «" + (e.label || "¿?") + "» no va a ningún lado", id: n.id });
        });
      }
      if (!seen[n.id]) m.push({ t: name + ": no se llega desde el comienzo", id: n.id });
    });
    return m;
  }

  /* ---------------- Los cambios del editor (R4.1, R4.2) ---------------- */
  var seq = 100;
  function newId() { return "n" + (seq++); }
  var ops = {
    /* Agregar después de un nodo (en la salida i si es una decisión), o al final si no hay nada elegido */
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
    /* Lo que se va con un nodo: un paso se va solo; una decisión, con lo que queda sin camino desde el comienzo */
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
    /* Mover antes o después: el paso cambia de lugar con el de al lado, y las flechas quedan (R4.1) */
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

  FB2.flow = { P: P, get: get, sorted: sorted, fold: fold, clone: clone, roles: roles, roleColor: roleColor, ROLE_COLORS: ROLE_COLORS, MAX: MAX,
    draw: draw, missing: missing, ops: ops, outs: outs, byId: byId, reach: reach, count: function (g) { return g ? g.nodes.length : 0; },
    /* El proceso que se abre: ?p=<id>; de arranque, el de cada pantalla */
    current: function (def) {
      var q = new URLSearchParams(location.search), id = q.get("p");
      if (id === "new") { var n = { id: "new", name: q.get("name") || "Proceso nuevo", purpose: "", pub: null, draft: { start: null, nodes: [] }, fresh: true }; P.push(n); return n; }
      return get(id) || get(def) || P[0];
    },
    /* Lo que la persona ve en la lista: con «Dibujar procesos», también lo que no se publicó (R5.2) */
    visible: function (drawer) { return sorted().filter(function (p) { return drawer || p.live; }); },
    tag: function (p, drawer) {
      if (drawer && !p.live) return ["Sin publicar", "warn"];
      if (drawer && p.draft) return ["Borrador con cambios", "info"];
      if (p.system && !p.adapted) return ["Viene con la aplicación", ""];
      return null;
    }
  };
})();

/* ---------------- Lo que se hace con un proceso, igual en las tres pantallas y en los dos dispositivos ---------------- */
(function () {
  "use strict";
  var FL = FB2.flow, esc = FB2.esc, S = FB2.S, PH = FB2.device === "phone";
  var can = FB2.can;
  function dup(name, except) { var f = FL.fold(name.trim()); return FL.P.filter(function (p) { return p !== except && FL.fold(p.name) === f; })[0]; }
  FL.drawer = function () { return can("Dibujar procesos"); };
  FL.act = {
    /* Crear (R2.2, R2.5): solo el nombre; el repetido se rechaza en el lugar */
    create: function () {
      if (FL.P.length >= FL.MAX.procs) { FB2.dialog({ title: "No se puede crear otro", icon: "warning", body: "<p>Ya hay " + FL.P.length + " procesos, que es el tope. Para crear uno, borrá uno que no se use o pedile a quien tiene «Cambiar los ajustes» que suba el tope en Administración → Procesos.</p>", foot: '<button class="btn primary" data-close>Entendido</button>' }); return; }
      var d = FB2.dialog({ title: "Proceso nuevo", icon: "flowchart", body: '<div class="field"><label for="pn">Nombre</label><div class="input' + (PH ? " touch" : " lg") + '"><input id="pn" maxlength="60" autocomplete="off" placeholder="Por ejemplo, Recibir un pedido"></div><span class="bb-err" data-err></span></div>' +
        '<p class="hint" style="margin-top:8px">' + (PH ? FL.P.length + " de " + FL.MAX.procs : "Nace con un borrador vacío: nadie más lo ve hasta que se publica. Van " + FL.P.length + " de " + FL.MAX.procs + " procesos.") + "</p>",
        foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-ok>Crear y dibujar</button>' });
      var inp = d.el.querySelector("#pn"), err = d.el.querySelector("[data-err]"), box = inp.parentNode;
      setTimeout(function () { inp.focus(); }, 30);
      inp.oninput = function () { err.textContent = ""; box.classList.remove("invalid"); };
      function ok() {
        var v = inp.value.trim();
        if (!v) { err.textContent = "Falta el nombre."; box.classList.add("invalid"); return; }
        var x = dup(v); if (x) { err.textContent = "Ya hay un proceso «" + x.name + "»."; box.classList.add("invalid"); return; }
        FB2.busy(d.el.querySelector("[data-ok]"), { label: "Creando…", ms: 500 }).then(function () { d.close(); FB2.go("process-editor", { p: "new", name: v }); });
      }
      d.el.querySelector("[data-ok]").onclick = ok; inp.onkeydown = function (e) { if (e.key === "Enter") ok(); };
    },
    /* Cambiar el nombre y para qué es (R2.3): se guarda al cambiar, con «Deshacer», sin pasar por el borrador */
    rename: function (p, redraw) {
      var l = FB2.sheet({ title: "Nombre y para qué es", body: '<div style="display:grid;gap:14px"><div class="field"><label for="rn">Nombre</label><div class="input' + (PH ? " touch" : "") + '"><input id="rn" maxlength="60" value="' + esc(p.name) + '"></div><span class="bb-err" data-err></span></div>' +
        '<div class="field"><label for="rp">Para qué es</label><div class="input' + (PH ? " touch" : "") + '"><input id="rp" maxlength="120" value="' + esc(p.purpose || "") + '" placeholder="Una frase, si querés"></div></div>' +
        '<p class="hint">' + (PH ? "Se guarda al cambiar." : "Se guarda al cambiarlo y vale en el momento para todos: no pasa por el borrador.") + "</p></div>" });
      var n = l.el.querySelector("#rn"), pu = l.el.querySelector("#rp"), err = l.el.querySelector("[data-err]");
      function save(field, inp) {
        var v = inp.value.trim(), old = p[field];
        if (v === (old || "")) return;
        if (field === "name") {
          if (!v) { err.textContent = "Falta el nombre."; inp.value = old; return; }
          var x = dup(v, p); if (x) { err.textContent = "Ya hay un proceso «" + x.name + "»."; inp.parentNode.classList.add("invalid"); return; }
        }
        err.textContent = ""; inp.parentNode.classList.remove("invalid");
        p[field] = v; redraw();
        FB2.toast(field === "name" ? "Ahora se llama «" + v + "»." : "Se guardó para qué es.", { ms: 5000, undo: function () { p[field] = old; inp.value = old || ""; redraw(); } });
      }
      n.onchange = function () { save("name", n); }; pu.onchange = function () { save("purpose", pu); };
      [n, pu].forEach(function (i) { i.onkeydown = function (e) { if (e.key === "Enter") i.blur(); }; });
    },
    /* Borrar (R2.4): con un botón que dice lo que pasa; no tiene «Deshacer» */
    remove: function (p, after) {
      FB2.confirm({ title: "¿Borrar el proceso?", icon: "delete", danger: true, ok: "Borrar “" + p.name + "”",
        text: "Se borra " + (p.live && p.draft ? "la versión vigente y el borrador" : p.live ? "la versión vigente" : "el borrador") + ". Nadie lo ve más y no se recupera: lo que tenía queda en Quién hizo qué." }).then(function (ok) {
        if (!ok) return; FL.P.splice(FL.P.indexOf(p), 1); FB2.toast("Se borró «" + p.name + "»."); if (after) after();
      });
    },
    /* Bajar (R5.8): el archivo se arma en el dispositivo; el borrador sale marcado «Borrador» */
    download: function (p, anchor, draft) {
      FB2.menu(anchor, [{ head: draft ? "Bajar el borrador" : "Bajar la vigente" },
        { label: "Imagen (PNG)", icon: "image", key: "I", act: function () { FB2.toast("Se bajó «" + p.name + (draft ? " (borrador)" : "") + ".png», con quién hace cada paso" + (draft ? " y marcado «Borrador»." : " y la fecha en que se publicó.")); } },
        { label: "PDF", icon: "document-pdf", key: "P", act: function () { FB2.toast("Se bajó «" + p.name + (draft ? " (borrador)" : "") + ".pdf», con quién hace cada paso" + (draft ? " y marcado «Borrador»." : " y la fecha en que se publicó.")); } }], { alignLeft: PH });
    },
    pubText: function (p) { return !p.live ? "Todavía no se publicó" : p.pub === "Con la aplicación" ? "Viene con la aplicación" : "Publicado el " + p.pub; },
    rolesHtml: function (g) { var r = FL.roles(g); return r.length ? '<div class="pf-roles">' + r.map(function (w) { return '<span><i style="background:' + FL.roleColor(g, w) + '"></i>' + esc(w) + "</span>"; }).join("") + "</div>" : ""; },
    zoomHtml: function () { return '<div class="pf-zoom"><button class="btn subtle icon" data-z="-" aria-label="Achicar" title="Achicar (−)">' + FB2.icon("zoom-out") + '</button><span class="pf-pct">100 %</span><button class="btn subtle icon" data-z="+" aria-label="Agrandar" title="Agrandar (+)">' + FB2.icon("zoom-in") + '</button><button class="btn subtle icon" data-z="fit" aria-label="Que entre entero" title="Que entre entero (0)">' + FB2.icon("arrow-maximize") + "</button></div>"; },
    wireZoom: function (box, api) {
      var pct = box.querySelector(".pf-pct");
      FB2.$$("[data-z]", box).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var z = b.dataset.z; if (z === "fit") api().fit(0.4, true); else api().zoom(api().z + (z === "+" ? 0.1 : -0.1)); }; });
      return function (z) { if (pct) pct.textContent = Math.round(z * 100) + " %"; };
    }
  };
})();

/* ---------------- El editor: el borrador, deshacer y rehacer, guardar, publicar (R4.3, R4.4, R4.7, R5) ----------------
   Igual en los dos dispositivos; cada pantalla pone lo suyo en hooks: redraw(), status(text, tone), problem(html|null). */
(function () {
  "use strict";
  var FL = FB2.flow, S = FB2.S, esc = FB2.esc;
  FL.editor = function (p, hooks) {
    var E = { p: p, undo: [], redo: [], view: null, saved: "Guardado a las 10:42", fails: 0, conflicted: false };
    E.g = p.draft ? FL.clone(p.draft) : p.live ? FL.clone(p.live) : { start: null, nodes: [] };   // sin borrador, arranca como la vigente (R5.3)
    E.changed = !!p.draft;
    function now() { var d = new Date(); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }
    function save() {
      if (S["case"] === "savefail" && E.fails < 1) { E.fails++; hooks.status("No se guardó", "bad"); hooks.problem('<b>No se pudo guardar el último cambio.</b> Sigue en la pantalla; no se perdió nada.', "retry"); return; }
      p.draft = FL.clone(E.g); E.changed = true; E.saved = "Guardado a las " + now(); hooks.status(E.saved, "ok"); hooks.problem(null);
    }
    E.retry = function (btn) { FB2.busy(btn, { label: "Guardando…", ms: 700 }).then(function () { E.fails = 9; save(); }); };
    /* Un cambio: se guarda solo, se puede deshacer (R4.3, R4.4) */
    E.commit = function (fn, sel) {
      var before = FL.clone(E.g), res = fn(E.g);
      if (S["case"] === "conflict" && !E.conflicted) {   // otra persona lo cambió antes (R4.7)
        E.conflicted = true; E.g = before;
        var a = FL.ops.add(E.g, "step", E.g.start); FL.byId(E.g)[a].text = "Mirar el cuaderno de pedidos"; FL.byId(E.g)[a].who = "Encargado";
        p.draft = FL.clone(E.g); E.undo = []; E.redo = [];
        hooks.redraw(a); hooks.status("Héctor Bustos cambió el borrador", "warn");
        hooks.problem("<b>Héctor Bustos cambió el borrador hace un momento</b> (agregó «Mirar el cuaderno de pedidos»). Tu último cambio no se guardó: este es el borrador como quedó, seguí desde acá.", "ok");
        return null;
      }
      E.undo.push(before); E.redo = []; save(); hooks.redraw(sel === undefined ? res : sel); return res;
    };
    E.doUndo = function () { if (!E.undo.length) return; E.redo.push(FL.clone(E.g)); E.g = E.undo.pop(); save(); hooks.redraw(); FB2.toast("Se deshizo el último cambio.", { ms: 2000 }); };
    E.doRedo = function () { if (!E.redo.length) return; E.undo.push(FL.clone(E.g)); E.g = E.redo.pop(); save(); hooks.redraw(); FB2.toast("Se rehízo.", { ms: 2000 }); };
    E.full = function () { return E.g.nodes.length >= FL.MAX.nodes; };
    E.capText = function () { return "El dibujo ya tiene " + E.g.nodes.length + " pasos y decisiones, que es el tope. Partilo en dos procesos, o pedile a quien tiene «Cambiar los ajustes» que suba el tope."; };
    /* Agregar (R4.1); en una decisión, se elige después de qué respuesta */
    E.add = function (kind, afterId, anchor) {
      if (E.full()) { FB2.toast(E.capText(), { kind: "warn", ms: 6000 }); return; }
      var N = FL.byId(E.g), a = afterId && N[afterId];
      if (a && a.kind === "dec" && a.outs.length > 1) {
        FB2.menu(anchor, [{ head: "¿Después de qué respuesta?" }].concat(a.outs.map(function (o, i) { return { label: o.label || "Sin texto", icon: "arrow-down", act: function () { E.commit(function (g) { return FL.ops.add(g, kind, afterId, i); }); hooks.afterAdd && hooks.afterAdd(); } }; })));
        return;
      }
      E.commit(function (g) { return FL.ops.add(g, kind, afterId, 0); }); if (hooks.afterAdd) hooks.afterAdd();
    };
    /* Borrar (R4.2): una decisión con cosas en sus salidas pide confirmar con cuántos pasos se van */
    E.remove = function (id) {
      var n = FL.byId(E.g)[id]; if (!n) return;
      var gone = FL.ops.goesWith(E.g, id);
      var go = function () { var sel = n.next || null; E.commit(function (g) { FL.ops.remove(g, id); return null; }, sel); FB2.toast(n.kind === "dec" ? "Se borró la decisión" + (gone.length ? " y sus " + gone.length + " pasos." : ".") : "Se borró el paso.", { ms: 5000, undo: E.doUndo }); };
      if (n.kind === "dec" && gone.length) FB2.confirm({ title: "¿Borrar la decisión?", icon: "delete", danger: true, ok: "Borrar la decisión y sus " + gone.length + (gone.length === 1 ? " paso" : " pasos"), text: "Se van con ella los pasos que solo se alcanzan por sus respuestas. Después se puede deshacer." }).then(function (ok) { if (ok) go(); });
      else go();
    };
    E.move = function (id, dir) {
      if (!FL.ops.canMove(E.g, id, dir)) { FB2.toast(dir < 0 ? "No hay un paso antes para cambiarlo de lugar." : "No hay un paso después para cambiarlo de lugar.", { kind: "warn" }); return; }
      E.commit(function (g) { return FL.ops.move(g, id, dir); });
    };
    /* Cambiar lo que dice, quién lo hace y las respuestas, con los topes (R3.4, R3.5) */
    E.check = function (field, v, id) {
      if (field === "text" && v.length > FL.MAX.text) return "Van hasta " + FL.MAX.text + " letras: tiene " + v.length + ".";
      if ((field === "who" || field === "ans") && v.length > FL.MAX.who) return "Van hasta " + FL.MAX.who + " letras: tiene " + v.length + ".";
      if (field === "who" && v) { var r = FL.roles(E.g), own = FL.byId(E.g)[id]; var others = r.filter(function (x) { return x !== (own && own.who) || E.g.nodes.filter(function (n) { return n.who === x; }).length > 1; }); if (others.indexOf(v) < 0 && others.length >= 5) return "Ya hay cinco roles, uno por color. Usá uno de esos: " + others.join(", ") + "."; }
      return null;
    };
    E.set = function (id, field, v) { E.commit(function (g) { FL.byId(g)[id][field] = v; return id; }); };
    E.setOut = function (id, i, key, v) { E.commit(function (g) { var n = FL.byId(g)[id]; if (n.kind === "step") n.next = v || null; else n.outs[i][key] = key === "to" ? (v || null) : v; return id; }); };
    E.addOut = function (id) { E.commit(function (g) { FL.byId(g)[id].outs.push({ label: "Otra", to: null }); return id; }); };
    E.delOut = function (id, i) { E.commit(function (g) { FL.byId(g)[id].outs.splice(i, 1); return id; }); };
    /* Publicar (R5.4), con lo que falta (R5.5) */
    E.publish = function () {
      var m = FL.missing(E.g);
      if (m.length) { FB2.toast("Falta" + (m.length > 1 ? "n " + m.length + " cosas" : " una cosa") + " para publicar: " + m[0].t + ".", { kind: "warn", ms: 5000 }); if (hooks.showMissing) hooks.showMissing(); return; }
      FB2.confirm({ title: "¿Publicar «" + p.name + "»?", icon: "send", ok: "Publicar: lo van a ver todos", text: "El borrador pasa a ser la versión vigente, en el momento y para todos." + (p.live ? " La que había queda en Quién hizo qué." : "") }).then(function (ok) {
        if (!ok) return; p.live = FL.clone(E.g); p.draft = null; p.pub = "9/12/2026"; if (p.system) p.adapted = true;
        FB2.toast("Se publicó «" + p.name + "»: ya lo ven todos."); setTimeout(function () { FB2.go("process", { p: p.id }); }, 1200);
      });
    };
    /* Descartar el borrador (R5.6); en uno que nunca se publicó, se borra el proceso */
    E.discard = function () {
      if (!p.live) { FL.act.remove(p, function () { setTimeout(function () { FB2.go("processes"); }, 900); }); return; }
      FB2.confirm({ title: "¿Descartar el borrador?", icon: "delete", danger: true, ok: "Descartar el borrador", text: "Se pierden los cambios que no se publicaron y no se recuperan. La versión vigente sigue igual." }).then(function (ok) {
        if (!ok) return; p.draft = null; FB2.toast("Se descartó el borrador."); setTimeout(function () { FB2.go("process", { p: p.id }); }, 1000);
      });
    };
    E.takeApp = function () {
      FB2.confirm({ title: "¿Tomar el de la aplicación como borrador?", icon: "box", ok: "Tomarlo como borrador", text: "El borrador queda igual al dibujo que trae la aplicación. Lo vigente no cambia hasta publicar, y se puede deshacer." }).then(function (ok) {
        if (!ok) return; E.view = null; E.commit(function (g) { var a = FL.clone(p.app); g.start = a.start; g.nodes = a.nodes; return g.start; }); FB2.toast("El borrador es ahora el de la aplicación.", { ms: 5000, undo: E.doUndo });
      });
    };
    E.dots = function (dlAnchor) {
      return [
        { label: E.view === "live" ? "Volver al borrador" : "Ver la vigente", icon: "eye", key: "V", disabled: !p.live, why: !p.live ? "Todavía no se publicó" : null, act: function () { E.view = E.view === "live" ? null : "live"; hooks.redraw(); } },
        p.system && p.adapted && p.app ? { label: E.view === "app" ? "Volver al borrador" : "Ver el que trae la aplicación", icon: "box", key: "A", act: function () { E.view = E.view === "app" ? null : "app"; hooks.redraw(); } } : null,
        { label: "Bajar el borrador", icon: "arrow-download", key: "J", act: function () { FL.act.download(p, dlAnchor(), true); } },
        { sep: true },
        p.live ? { label: "Descartar el borrador", icon: "delete", key: "D", danger: true, net: true, act: E.discard } : { label: "Borrar el proceso", icon: "delete", key: "D", danger: true, net: true, act: E.discard }
      ].filter(Boolean);
    };
    return E;
  };
})();
