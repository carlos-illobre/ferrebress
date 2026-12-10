/* El dibujo de un proceso en el celular (17 · R3, R4.5, R4.6): el mismo de ../../desktop/processes/flow.js, con
   las cajas más angostas. Recibe pasos y decisiones con sus flechas, los acomoda solos de arriba hacia
   abajo y los dibuja; se recorre para los cuatro lados con el dedo y se achica o agranda con − y + o pellizcando.
   window.FLOW = { PROCS, proc, layout, render(host, g, opts), validate, roles, clone, outs, byId } */
(function () {
  "use strict";
  var W = 184, H_STEP = 74, H_DEC = 62, GX = 40, GY = 56, PAD = 24; // en el celular, cajas más angostas

  // Los procesos de la maqueta. Un paso: {id, kind:"step", text, who, next}; una decisión:
  // {id, kind:"decision", text, answers:[{label, to}]}. El primero de la lista es el comienzo.
  var CLOSE = [
    { id: "a", kind: "step", text: "Contar la plata del cajón", who: "Quien atiende", next: "b" },
    { id: "b", kind: "decision", text: "¿Coincide con lo que dice el sistema?", answers: [{ label: "No, primera vez", to: "c" }, { label: "Sí", to: "e" }, { label: "No, otra vez", to: "d" }] },
    { id: "c", kind: "step", text: "Volver a contar, billete por billete", who: "Quien atiende", next: "b" },
    { id: "d", kind: "step", text: "Anotar la diferencia con el motivo", who: "El encargado", next: "e" },
    { id: "e", kind: "step", text: "Separar el cambio para mañana", who: "Quien atiende", next: "f" },
    { id: "f", kind: "decision", text: "¿Hay más de $ 500.000?", answers: [{ label: "Sí", to: "g" }, { label: "No", to: "h" }] },
    { id: "g", kind: "step", text: "Llevar el excedente a la caja fuerte", who: "El dueño", next: "h" },
    { id: "h", kind: "step", text: "Cerrar la caja en el sistema", who: "El encargado", next: null }
  ];
  var CUT = [
    { id: "a", kind: "step", text: "Preguntar la medida y anotarla", who: "Quien atiende", next: "b" },
    { id: "b", kind: "decision", text: "¿Hay rollo con esa medida?", answers: [{ label: "Sí", to: "c" }, { label: "No", to: "f" }] },
    { id: "c", kind: "step", text: "Medir dos veces y cortar", who: "El de depósito", next: "d" },
    { id: "d", kind: "step", text: "Pesar o medir lo cortado", who: "El de depósito", next: "e" },
    { id: "e", kind: "step", text: "Cargar los metros en la venta", who: "Quien atiende", next: null },
    { id: "f", kind: "step", text: "Ofrecer la medida más cercana o encargarla", who: "Quien atiende", next: null }
  ];
  var PROCS = [
    { id: "warranty", name: "Atender un reclamo de garantía", what: "Qué hacer cuando un cliente trae algo que falló", published: null, draft: true, graph: CUT, mine: true },
    { id: "close", name: "Cerrar la caja", what: "Contar, separar el cambio y dejar todo listo para mañana", published: "12/10/2026", system: true, adapted: true, draft: true, draftBy: "Marcos Paz", draftAt: "ayer 18:20", graph: CLOSE },
    { id: "charge", name: "Cobrar", what: "Desde el total de la venta hasta el ticket", published: "01/09/2026", system: true, graph: CUT },
    { id: "count", name: "Contar", what: "Un recuento por sector, con la revisión del encargado", published: "01/09/2026", system: true, graph: CUT },
    { id: "cut", name: "Cortar cadena y caño a medida", what: "Para lo que se vende por metro", published: "03/11/2026", graph: CUT },
    { id: "order", name: "Hacer un pedido a un proveedor", what: "", published: "21/10/2026", graph: CUT },
    { id: "pickup", name: "Preparar un pedido para retirar", what: "Armar, separar y avisar que está listo", published: "28/11/2026", draft: true, draftBy: "Lucía Ferreyra", draftAt: "hoy 9:40", graph: CUT },
    { id: "receive", name: "Recibir mercadería", what: "Contra el remito, con lo que falta y lo que sobra", published: "01/09/2026", system: true, graph: CUT },
    { id: "sell", name: "Vender", what: "Del mostrador al ticket", published: "01/09/2026", system: true, graph: CUT }
  ];
  function clone(g) { return g.map(function (n) { var c = Object.assign({}, n); if (n.answers) c.answers = n.answers.map(function (a) { return Object.assign({}, a); }); return c; }); }
  function byId(g) { var m = {}; g.forEach(function (n) { m[n.id] = n; }); return m; }
  function outs(n) { return n.kind === "decision" ? n.answers.map(function (a, i) { return { to: a.to, label: a.label, i: i }; }) : [{ to: n.next, i: 0 }]; }

  function roles(g) {
    var list = [];
    g.forEach(function (n) { if (n.kind === "step" && n.who && list.indexOf(n.who) < 0) list.push(n.who); });
    return list.map(function (w, i) { return { who: w, n: (i % 5) + 1, sig: w.replace(/^(El|La|Los|Las|Quien)\s+/i, "").split(/\s+/).map(function (p) { return p[0]; }).join("").slice(0, 2).toUpperCase() }; });
  }

  // Acomodar: capas por el camino más largo desde el comienzo, sin las flechas que vuelven (R3.3).
  function layout(g) {
    var m = byId(g), pos = {}, back = {}, rank = {}, col = {};
    if (!g.length) return { pos: pos, back: back, w: W + PAD * 2, h: 200 };
    var start = g[0].id, state = {}, order = [];
    (function dfs(id) {
      state[id] = 1;
      outs(m[id]).forEach(function (o) { if (!o.to || !m[o.to]) return; if (state[o.to] === 1) back[id + ">" + o.to + ">" + o.i] = true; else if (!state[o.to]) dfs(o.to); });
      state[id] = 2; order.push(id);
    })(start);
    g.forEach(function (n) { if (!state[n.id]) { order.unshift(n.id); state[n.id] = 2; } }); // los que no se alcanzan, igual se dibujan
    order.reverse();
    order.forEach(function (id) { if (rank[id] === undefined) rank[id] = 0; outs(m[id]).forEach(function (o) { if (o.to && m[o.to] && !back[id + ">" + o.to + ">" + o.i]) rank[o.to] = Math.max(rank[o.to] || 0, rank[id] + 1); }); });
    // Columnas: cada hijo hereda la de su primer padre; las respuestas se abren a los costados.
    var queue = [start]; col[start] = 0;
    while (queue.length) {
      var id = queue.shift(), n = m[id], os = outs(n).filter(function (o) { return o.to && m[o.to] && !back[id + ">" + o.to + ">" + o.i]; });
      os.forEach(function (o, k) { if (col[o.to] === undefined) { col[o.to] = col[id] + (n.kind === "decision" ? (k - (os.length - 1) / 2) : 0); queue.push(o.to); } });
    }
    g.forEach(function (n, i) { if (col[n.id] === undefined) col[n.id] = 2; });
    // Sin pisarse dentro de una capa
    var rows = {};
    g.forEach(function (n) { (rows[rank[n.id]] = rows[rank[n.id]] || []).push(n.id); });
    Object.keys(rows).forEach(function (r) {
      var ids = rows[r].sort(function (a, b) { return col[a] - col[b]; });
      for (var i = 1; i < ids.length; i++) if (col[ids[i]] < col[ids[i - 1]] + 1) col[ids[i]] = col[ids[i - 1]] + 1;
    });
    var minC = Math.min.apply(null, g.map(function (n) { return col[n.id]; })), maxC = Math.max.apply(null, g.map(function (n) { return col[n.id]; }));
    var maxR = Math.max.apply(null, g.map(function (n) { return rank[n.id]; }));
    var y = [], acc = PAD;
    for (var r = 0; r <= maxR; r++) { y[r] = acc; acc += H_STEP + GY; }
    g.forEach(function (n) { var h = n.kind === "decision" ? H_DEC : H_STEP; pos[n.id] = { x: PAD + 40 + (col[n.id] - minC) * (W + GX), y: y[rank[n.id]] + (H_STEP - h) / 2, w: W, h: h, rank: rank[n.id], col: col[n.id] }; });
    return { pos: pos, back: back, w: PAD * 2 + 80 + (maxC - minC + 1) * (W + GX) - GX, h: acc - GY + PAD, start: start };
  }

  function validate(g) {
    var out = [], m = byId(g);
    if (!g.some(function (n) { return n.kind === "step"; })) out.push({ text: "No tiene ningún paso" });
    g.forEach(function (n) {
      if (!n.text.trim()) out.push({ id: n.id, text: n.kind === "decision" ? "Una pregunta sin texto" : "Un paso sin texto" });
      if (n.kind === "decision") {
        if (n.answers.length < 2) out.push({ id: n.id, text: "«" + (n.text || "Una decisión") + "» tiene menos de dos salidas" });
        n.answers.forEach(function (a) { if (!a.label.trim()) out.push({ id: n.id, text: "«" + (n.text || "Una decisión") + "» tiene una respuesta sin texto" }); if (!a.to || !m[a.to]) out.push({ id: n.id, text: "La respuesta «" + (a.label || "sin texto") + "» no va a ningún lado" }); });
      }
    });
    if (g.length) {
      var seen = {}, st = [g[0].id];
      while (st.length) { var id = st.pop(); if (seen[id] || !m[id]) continue; seen[id] = true; outs(m[id]).forEach(function (o) { if (o.to) st.push(o.to); }); }
      g.forEach(function (n) { if (!seen[n.id]) out.push({ id: n.id, text: "A «" + (n.text || "un paso") + "» no se llega desde el comienzo" }); });
    }
    return out;
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // Dibuja en host. opts: {sel, onSelect(id), problems:{id:true}, changed:{id:true}, fresh:id, zoom}
  function render(host, g, opts) {
    // 12 · R4.6: la rueda del mouse achica y agranda (con los mismos botones «+» y «−», que siempre están)
    if (host && !host.__wheel) {
      host.__wheel = true;
      host.addEventListener("wheel", function (e) {
        var b = host.querySelector('[data-act="' + (e.deltaY < 0 ? "zin" : "zout") + '"]');
        if (!b) return;
        e.preventDefault(); b.click();
      }, { passive: false });
      // 12 · R4.6: en el celular, pellizcar achica y agranda; cada 12 % de cambio entre los dos dedos es un toque de «−» o «+»
      var pinch = null;
      function gap(t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }
      host.addEventListener("touchstart", function (e) { if (e.touches.length === 2) pinch = gap(e.touches); }, { passive: true });
      host.addEventListener("touchmove", function (e) {
        if (!pinch || e.touches.length !== 2) return;
        e.preventDefault();
        var r = gap(e.touches) / pinch;
        if (r > 1.12 || r < 0.89) {
          var b = host.querySelector('[data-act="' + (r > 1 ? "zin" : "zout") + '"]');
          if (b) b.click();
          pinch = gap(e.touches);
        }
      }, { passive: false });
      host.addEventListener("touchend", function (e) { if (e.touches.length < 2) pinch = null; }, { passive: true });
    }
    opts = opts || {};
    var L = layout(g), m = byId(g), rs = roles(g), rmap = {};
    rs.forEach(function (r) { rmap[r.who] = r; });
    var zoom = opts.zoom || 1;
    var paths = "", labels = "", nodes = "";
    g.forEach(function (n) {
      var p = L.pos[n.id];
      outs(n).forEach(function (o) {
        var isBack = L.back[n.id + ">" + o.to + ">" + o.i], hot = opts.sel === n.id;
        var sx = p.x + p.w / 2, sy = p.y + p.h, d, lx, ly;
        if (n.kind === "decision") { var k = n.answers.length, off = (o.i - (k - 1) / 2) * Math.min(56, p.w / k); sx = p.x + p.w / 2 + off; }
        if (!o.to || !m[o.to]) {
          if (n.kind === "decision") { var bx = sx + (o.i - (n.answers.length - 1) / 2) * 90; d = "M" + sx + " " + sy + " L" + bx + " " + (sy + 34); paths += '<path class="edge is-broken" d="' + d + '"/>'; labels += '<span class="ans is-empty" style="left:' + bx + "px;top:" + (sy + 44) + 'px">' + esc(o.label || "sin texto") + " · a ningún lado</span>"; }
          return;
        }
        var q = L.pos[o.to], tx = q.x + q.w / 2, ty = q.y;
        if (isBack) {
          // Vuelve hacia arriba por el costado izquierdo
          var gx = Math.min(p.x, q.x) - 34 - o.i * 6;
          d = "M" + sx + " " + sy + " v14 H" + gx + " V" + (q.y + q.h / 2) + " H" + q.x;
          paths += '<path class="edge back' + (hot ? " is-hot" : "") + '" d="' + d + '" marker-end="url(#' + (hot ? "ah-hot" : "ah") + ')"/>';
          lx = (sx + gx) / 2; ly = sy + 14;
        } else {
          var my = sy + Math.max(18, (ty - sy) / 2);
          d = "M" + sx + " " + sy + " V" + my + " H" + tx + " V" + (ty - 2);
          paths += '<path class="edge' + (hot ? " is-hot" : "") + '" d="' + d + '" marker-end="url(#' + (hot ? "ah-hot" : "ah") + ')"/>';
          lx = sx === tx ? sx : (sx + tx) / 2; ly = my;
          if (sx === tx) { ly = sy + (my - sy); }
        }
        if (n.kind === "decision") labels += '<span class="ans' + (o.label.trim() ? "" : " is-empty") + '" style="left:' + lx + "px;top:" + ly + 'px">' + esc(o.label || "sin texto") + "</span>";
      });
      var r = rmap[n.who], isStart = n.id === L.start, isEnd = n.kind === "step" && !n.next;
      var cls = "node " + n.kind + (isStart ? " is-start" : "") + (isEnd ? " is-end" : "") + (opts.sel === n.id ? " is-sel" : "") + (opts.problems && opts.problems[n.id] ? " is-problem" : "") + (opts.changed && opts.changed[n.id] ? " is-changed" : "") + (opts.fresh === n.id ? " is-new" : "");
      var style = "left:" + p.x + "px;top:" + p.y + "px;width:" + p.w + "px;min-height:" + p.h + "px";
      var aria = (n.kind === "decision" ? "Decisión: " : "Paso: ") + (n.text || "sin texto") + (n.who ? ", lo hace " + n.who : "");
      if (n.kind === "decision") nodes += '<button class="' + cls + '" data-node="' + n.id + '" style="' + style + '" aria-label="' + esc(aria) + '" tabindex="-1"><span class="in"><span class="q"><b>?</b></span><span class="txt' + (n.text.trim() ? "" : " is-empty") + '">' + esc(n.text || "Falta la pregunta") + "</span></span></button>";
      else nodes += '<button class="' + cls + '" data-node="' + n.id + '" style="' + style + '" aria-label="' + esc(aria) + '" tabindex="-1"><span class="stripe"' + (r ? ' style="background:var(--role-' + r.n + ')"' : "") + '></span><span class="in"><span class="txt' + (n.text.trim() ? "" : " is-empty") + '">' + esc(n.text || "Falta qué se hace") + "</span>" +
        (r ? '<span class="who"><span class="sig" style="background:var(--role-' + r.n + ')">' + esc(r.sig) + "</span><span>" + esc(n.who) + "</span></span>" : '<span class="who"><span>Sin decir quién</span></span>') + "</span></button>";
    });
    var svg = '<svg width="' + L.w + '" height="' + L.h + '"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path class="arrow" d="M0 0 L10 5 L0 10 z"/></marker><marker id="ah-hot" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto-start-reverse"><path class="arrow is-hot" d="M0 0 L10 5 L0 10 z"/></marker></defs>' + paths + "</svg>";
    var view = host.querySelector(".flow-view");
    var keep = view ? [view.scrollLeft, view.scrollTop] : null;
    if (!view) { host.insertAdjacentHTML("afterbegin", '<div class="flow-view" tabindex="0" aria-label="El dibujo del proceso: las flechas lo recorren"><div class="flow-sizer"><div class="flow-canvas"></div></div></div>'); view = host.querySelector(".flow-view"); }
    var canvas = view.querySelector(".flow-canvas"), sizer = view.querySelector(".flow-sizer");
    canvas.style.width = L.w + "px"; canvas.style.height = L.h + "px";
    canvas.style.transform = "scale(" + zoom + ")";
    sizer.style.width = L.w * zoom + "px"; sizer.style.height = L.h * zoom + "px";
    canvas.innerHTML = svg + labels + nodes;
    if (keep) { view.scrollLeft = keep[0]; view.scrollTop = keep[1]; }
    return L;
  }

  // Recorrer siguiendo las flechas: ↓ a lo que sigue, ↑ a lo que venía, ← → entre los de la misma capa.
  function step(g, L, cur, key, trail) {
    var m = byId(g), n = m[cur]; if (!n) return g.length ? g[0].id : null;
    if (key === "ArrowDown") { var o = outs(n).filter(function (x) { return x.to && m[x.to]; }); if (!o.length) return cur; var pick = o[0]; if (n.kind === "decision") { var p = L.pos[cur]; pick = o.slice().sort(function (a, b) { return Math.abs(L.pos[a.to].col - p.col) - Math.abs(L.pos[b.to].col - p.col); })[0]; } trail.push(cur); return pick.to; }
    if (key === "ArrowUp") { if (trail.length) return trail.pop(); var pr = g.filter(function (x) { return outs(x).some(function (y) { return y.to === cur && !L.back[x.id + ">" + cur + ">" + y.i]; }); })[0]; return pr ? pr.id : cur; }
    if (key === "ArrowLeft" || key === "ArrowRight") {
      var me = L.pos[cur], same = g.filter(function (x) { return L.pos[x.id].rank === me.rank && x.id !== cur; }).filter(function (x) { return key === "ArrowLeft" ? L.pos[x.id].col < me.col : L.pos[x.id].col > me.col; });
      same.sort(function (a, b) { return Math.abs(L.pos[a.id].col - me.col) - Math.abs(L.pos[b.id].col - me.col); });
      return same.length ? same[0].id : cur;
    }
    return cur;
  }
  function reveal(host, id) {
    var el = host.querySelector('[data-node="' + id + '"]'); if (!el) return;
    el.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  window.FLOW = { PROCS: PROCS, proc: function (id) { return PROCS.filter(function (p) { return p.id === id; })[0]; }, clone: clone, layout: layout, render: render, validate: validate, roles: roles, step: step, reveal: reveal, outs: outs, byId: byId };
})();
