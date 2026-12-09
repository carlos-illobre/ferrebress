/* faulty · Depósito → Fallados (09 · pantalla 5, R6).
   La analogía: el rincón de los reclamos. Cada proveedor tiene su cajón plástico rojo con su cartel (el nombre y el
   teléfono, para llamarlo). Adentro, cada cosa fallada lleva atada su etiqueta roja: el producto, cuántas, de dónde
   salió, quién la anotó y cuándo. Para cerrarla se lleva a uno de tres lugares, como en el local: de vuelta al
   estante (lo cambió el proveedor), al sobre de la nota de crédito (lo pagó) o al tacho (se descartó). Los cerrados
   quedan en el bibliorato, sellados. */
(function () {
  "use strict";
  var V3 = window.V3, D = window.D2, DD = V3.D, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, PH = V3.device === "phone";
  var C = V3.S["case"], ADJ = V3.can("Ajustar stock");
  var open = C === "empty" ? [] : DD.FAULTY.slice(), closed = C === "empty" ? [] : DD.FAULTY_CLOSED.slice();
  var st = { closed: C === "closed", q: C === "search" ? "lámpara" : "", sel: C === "closing" || C === "chosen" ? "f2" : null, how: C === "closing" ? "changed" : null };
  var main;
  var DEST = [["changed", "shelf", "Al estante", "Lo cambió el proveedor"], ["paid", "ncEnvelope", "Al sobre", "Lo pagó el proveedor"], ["discarded", "bin", "Al tacho", "Se descartó"]];

  V3.screen({
    id: "faulty", title: "Fallados",
    cases: [["chosen", "Con una etiqueta en la mesa"], ["closing", "Cerrando: «Lo cambió el proveedor»"], ["closed", "Los cerrados (el bibliorato)"], ["search", "Buscando «lámpara»"], ["empty", "No hay nada fallado"]],
    render: function (m) {
      main = m; m.classList.add("fy-screen");
      var left = h('<section class="fy-left">' +
        '<div class="fy-head"><div class="d-title"><h2>' + (PH ? "Para reclamar" : "Lo que hay que reclamar") + "</h2>" + (PH ? "" : '<span class="muted">Cada proveedor tiene su cajón. Tocá una etiqueta para cerrarla.</span>') + "</div>" +
        '<div class="fy-tools"><label class="field" data-key="B">' + icon("search") + '<input id="fq" placeholder="' + (PH ? "Producto o proveedor" : "Buscar por producto o proveedor") + '" autocomplete="off" value="' + esc(st.q) + '"></label>' +
        '<button class="switch" id="fclosed" aria-pressed="' + st.closed + '"><span class="plate"></span>' + (PH ? "Cerrados" : "Ver los cerrados") + ' <span class="count">' + closed.length + "</span></button></div></div>" +
        '<div class="fy-crates" id="crates"></div></section>');
      var table = h('<section class="fy-table" id="table"></section>');
      m.appendChild(left); if (!PH) m.appendChild(table);
      var cj = V3.cajon([{ title: "Lo que se ve", items: [{ label: "Ver los cerrados", sub: "El bibliorato: cómo se cerró cada uno", icon: "book", onClick: function () { setClosed(!st.closed); } }] }]);
      left.appendChild(cj);
      var q = $("#fq", m), t;
      q.addEventListener("input", function () { clearTimeout(t); t = setTimeout(function () { st.q = q.value; draw(); }, 150); });
      $("#fclosed", m).onclick = function () { setClosed(!st.closed); };
      V3.markList($("#crates", m), ".fy-tag", { onMark: function (el) { if (!PH) select(el.getAttribute("data-id")); }, onEnter: function (el) { select(el.getAttribute("data-id")); if (!PH) { var b = $(".fy-dest", main); if (b) b.focus(); } } });
      draw();
      if (PH && st.sel) setTimeout(function () { select(st.sel); }, 250);
    }
  });

  function setClosed(v) { st.closed = v; st.sel = null; st.how = null; $("#fclosed", main).setAttribute("aria-pressed", v); draw(); }
  function match(f) {
    if (!st.q) return true;
    var w = D.norm(st.q).split(/\s+/).filter(Boolean), hay = D.norm(D.product(f.pid).desc + " " + DD.sup(f.sid).name);
    return w.every(function (x) { return hay.indexOf(x) >= 0; });
  }
  function draw() {
    var list = (st.closed ? closed : open).filter(match), box = $("#crates", main);
    if (!list.length) {
      if (!st.q && !st.closed) box.innerHTML = emptyAll();
      else box.innerHTML = '<div class="empty-hint"><span class="hand">' + (st.q ? "Nada con «" + esc(st.q) + "»" : "El bibliorato está vacío") + "</span><span>" + (st.q ? "Probá con otra palabra." : "Todavía no se cerró ningún fallado.") + "</span>" +
        (st.q ? '<button class="btn sm" data-clear>' + icon("x") + "Borrar la búsqueda</button>" : "") + "</div>";
      var c = $("[data-clear]", box); if (c) c.onclick = function () { st.q = ""; $("#fq", main).value = ""; draw(); };
      drawTable(); return;
    }
    var groups = {}, order = [];
    list.forEach(function (f) { if (!groups[f.sid]) { groups[f.sid] = []; order.push(f.sid); } groups[f.sid].push(f); });
    if (!st.closed) order.sort(function (a, b) { return Math.max.apply(null, groups[b].map(function (f) { return f.days; })) - Math.max.apply(null, groups[a].map(function (f) { return f.days; })); });
    box.innerHTML = "";
    order.forEach(function (sid, gi) {
      var S = DD.sup(sid), fs = groups[sid].sort(function (a, b) { return (b.days || 0) - (a.days || 0); });
      var units = fs.reduce(function (a, f) { return a + f.qty; }, 0);
      var crate = h('<div class="fy-crate' + (st.closed ? " archive" : "") + '" style="--d:' + gi * 60 + 'ms"><div class="fy-sign"><span class="fy-nail"></span><b>' + esc(S.name) + "</b>" +
        '<span class="fy-count">' + units + " un. · " + fs.length + (fs.length === 1 ? " cosa" : " cosas") + "</span>" +
        (S.phone && !st.closed ? '<a class="fy-phone" href="tel:' + esc(S.phone.replace(/\s/g, "")) + '" title="Llamar">' + icon("phone") + esc(S.phone) + "</a>" : "") + "</div>" +
        '<div class="fy-bin">' + (st.closed ? "" : V3.dart.crate()) + '<div class="fy-tags"></div></div></div>');
      var tags = $(".fy-tags", crate);
      fs.forEach(function (f, i) { tags.appendChild(st.closed ? closedTag(f, i) : openTag(f, i)); });
      box.appendChild(crate);
    });
    $$(".fy-tag", box).forEach(function (b) { b.addEventListener("click", function (e) { if (e.target.closest("[data-flip],[data-act],.face.back,a,[data-go]")) return; select(b.getAttribute("data-id")); }); });
    drawTable();
  }
  function emptyAll() {
    return '<div class="fy-empty"><span class="hand">No hay nada fallado</span><p>' + (PH ? "Llega algo acá cuando:" : "Una cosa llega a este rincón de tres formas:") + "</p>" +
      '<div class="fy-ways"><div>' + icon("undo") + "<b>Lo devuelve un cliente</b><small>fallado, en Ventas del día</small></div>" +
      "<div>" + icon("truck") + "<b>Llega roto</b><small>al recibir mercadería</small></div>" +
      "<div>" + icon("minus") + "<b>Aparece en el estante</b><small>con «Sacar N» y el motivo «Fallado»</small></div></div></div>";
  }
  function openTag(f, i) {
    var p = D.product(f.pid);
    var front = '<span class="fy-hole"></span><span class="fy-string"></span>' + DD.thumb(p, "fy-thumb") +
      '<span class="fy-body"><b>' + esc(p.desc) + '</b><span class="fy-qty hand">' + DD.qtyStr(f.qty) + " " + esc(p.unit) + "</span>" +
      (f.closed ? '<small class="fy-part">ya se cerraron ' + f.closed + "</small>" : "") +
      '<small class="fy-from">' + icon(f.from[0] === "sale" ? "undo" : f.from[0] === "purchase" ? "truck" : "minus") + esc(f.from[1]) + "</small>" +
      '<small class="fy-when">' + esc(f.by.split(" ")[0]) + " · " + f.at + (f.days >= 10 ? ' · <b class="old">' + f.days + " días</b>" : "") + "</small></span>" +
      (f.reopened ? '<span class="fy-reopen">Reabierto: ' + esc(f.reopened) + "</span>" : "") + '<span class="fy-red">FALLADO</span>';
    var acts = DEST.map(function (d) { return { label: d[3], icon: d[0] === "changed" ? "box" : d[0] === "paid" ? "mail" : "trash", perm: "Ajustar stock", needsNet: true, tone: d[0] === "discarded" ? "red" : d[0] === "changed" ? "green" : "", onClick: function () { select(f.id, d[0]); } }; })
      .concat([{ label: "Cambiarle el proveedor", icon: "truck", perm: "Ajustar stock", needsNet: true, onClick: function () { changeSupplier(f); } }]);
    var el = V3.flipRow(front, acts, { id: f.id, cls: "fy-tag" + (f.id === st.sel ? " is-sel" : ""), backTitle: "Cerrarlo" });
    el.setAttribute("data-id", f.id); el.style.setProperty("--r", ((i % 3) - 1) * 1.4 + "deg"); el.tabIndex = 0;
    return el;
  }
  function closedTag(f, i) {
    var p = D.product(f.pid), H = DD.HOW[f.how];
    var el = h('<div class="fy-tag fy-closed card" data-id="' + f.id + '" style="--r:' + ((i % 3) - 1) * 1.2 + 'deg">' + DD.thumb(p, "fy-thumb") +
      '<span class="fy-body"><b>' + esc(p.desc) + '</b><span class="fy-qty hand">' + DD.qtyStr(f.qty) + " " + esc(p.unit) + "</span>" +
      '<small class="fy-when">' + esc(H.name) + " · " + esc(f.by) + " · " + f.at + "</small>" + (f.note ? '<small class="fy-from">«' + esc(f.note) + "»</small>" : "") + "</span>" +
      '<span class="big-stamp ' + H.tone + '">' + H.stamp + "</span></div>");
    return el;
  }

  function select(id, how) {
    if (st.closed) return;
    if (how) st.how = how; else if (id !== st.sel) st.how = null;
    st.sel = id;
    $$(".fy-tag", main).forEach(function (b) { b.classList.toggle("is-sel", b.getAttribute("data-id") === id); });
    if (PH) phoneSheet(); else drawTable(true);
  }

  /* La mesa de reclamos: la etiqueta grande y los tres lugares a donde puede ir */
  function tableHTML(f) {
    var p = D.product(f.pid), S = DD.sup(f.sid);
    var html = '<div class="fy-big' + '"><span class="fy-hole"></span><span class="fy-red">FALLADO</span>' +
      '<div class="fy-big-top">' + DD.thumb(p, "fy-big-thumb") + "<div><b>" + esc(p.desc) + "</b><small>" + esc(p.brand) + " · " + esc(p.code) + "</small></div></div>" +
      '<div class="fy-big-qty"><span class="hand">' + DD.qtyStr(f.qty) + " " + esc(p.unit) + "</span><small>" + (f.closed ? "siguen abiertas · ya se cerraron " + f.closed : "abiertas") + "</small></div>" +
      '<dl class="fy-facts"><dt>De dónde</dt><dd>' + (f.from[0] === "stock" ? esc(f.from[1]) : '<button class="link" data-go="' + (f.from[0] === "sale" ? "today-sales" : "purchase") + '">' + esc(f.from[1]) + "</button>") + "</dd>" +
      "<dt>Lo anotó</dt><dd>" + esc(f.by) + ", " + f.at + "</dd>" + (f.note ? "<dt>Nota</dt><dd>«" + esc(f.note) + "»</dd>" : "") +
      "<dt>Proveedor</dt><dd>" + esc(S.name) + (ADJ ? ' <button class="link small" data-needs-net data-sup>Cambiar</button>' : "") + "</dd></dl>" +
      (f.reopened ? '<div class="alert amber">' + icon("info") + "<span>Volvió a los abiertos: " + esc(f.reopened) + ".</span></div>" : "") + "</div>";
    if (!ADJ) return html + '<p class="muted small fy-call">' + icon("phone") + " Para reclamarlo, llamá a " + esc(S.name) + " al " + esc(S.phone) + ".</p>";
    html += '<div class="fy-where">' + (PH ? "¿A dónde va?" : "¿A dónde va? Llevala a su lugar") + '</div><div class="fy-dests">' + DEST.map(function (d) {
      return '<button class="obj-btn fy-dest' + (st.how === d[0] ? " is-on" : "") + '" data-how="' + d[0] + '" data-needs-net aria-pressed="' + (st.how === d[0]) + '">' + V3.dart[d[1]]() + "<b>" + d[2] + "</b><small>" + d[3] + "</small></button>";
    }).join("") + "</div>";
    if (st.how) {
      var H = DD.HOW[st.how];
      html += '<div class="fy-close anim-rise"><div class="fy-close-row"><span>' + (PH ? "¿Cuántas?" : "¿Cuántas cerrás?") + '</span><span class="stepper" id="fcq"><button data-q="-1" aria-label="Una menos">' + icon("minus") + '</button><input value="' + f.qty + '" inputmode="decimal"><span class="unit">' + esc(p.unit) + '</span><button data-q="1" aria-label="Una más">' + icon("plus") + "</button></span></div>" +
        '<div class="err-note" id="fcerr" hidden></div>' +
        (st.how === "changed" ? '<p class="small muted">' + (PH ? "Lo nuevo entra al stock." : "Lo nuevo entra al stock, como una compra.") + "</p>" : st.how === "paid" ? '<p class="small muted">' + (PH ? "Se carga su nota de crédito." : "No mueve stock. Se carga su nota de crédito en la cuenta del proveedor, y eso lo cierra.") + "</p>" : '<p class="small muted">No mueve stock.</p>') +
        (st.how !== "paid" ? '<label class="field fy-note"><input id="fcn" placeholder="Una nota, si querés"></label>' : "") +
        '<button class="btn main lg fy-go" data-key="K" data-needs-net>' + icon(st.how === "paid" ? "mail" : "check") + '<span id="fcl"></span></button></div>';
    }
    return html;
  }
  function wireTable(box, f, close) {
    var b;
    if ((b = $("[data-sup]", box))) b.onclick = function () { changeSupplier(f); };
    $$("[data-how]", box).forEach(function (x) { x.onclick = function () { st.how = x.getAttribute("data-how"); if (PH) { $(".fy-mesa", box).innerHTML = tableHTML(f); wireTable(box, f, close); var c = $(".fy-close", box); if (c) c.scrollIntoView({ block: "nearest", behavior: "smooth" }); } else drawTable(); }; });
    var stp = $("#fcq", box); if (!stp) return;
    var inp = $("input", stp), p = D.product(f.pid);
    function label() {
      var v = Number(String(inp.value).replace(",", ".")), bad = !(v > 0) ? "Tiene que ser más que 0." : v > f.qty ? "Quedan " + f.qty + " abiertas: no más." : (p.unit === "un." && v % 1) ? "Va por unidad: sin decimales." : null;
      var e = $("#fcerr", box); e.hidden = !bad; e.innerHTML = bad ? icon("warning") + bad : ""; stp.classList.toggle("bad", !!bad);
      $("#fcl", box).textContent = st.how === "paid" ? "Cargar la nota de crédito" : "Cerrar " + DD.qtyStr(v || 0) + " " + p.unit;
      return !bad;
    }
    $$("[data-q]", stp).forEach(function (x) { x.onclick = function () { var v = Number(String(inp.value).replace(",", ".")) || 0; inp.value = Math.max(0, Math.min(f.qty, v + Number(x.getAttribute("data-q")))); label(); }; });
    inp.addEventListener("input", label); label();
    $(".fy-go", box).onclick = function () {
      if (!label()) { inp.focus(); return; }
      var v = Number(String(inp.value).replace(",", "."));
      if (st.how === "paid") { if (close) close(); V3.goWith("supplier-account", { nc: "1", faulty: f.id }); return; }
      if (close) close();
      closeFaulty(f, v, st.how, ($("#fcn", box) || {}).value || "");
    };
  }
  function drawTable(anim) {
    if (PH) return;
    var col = $("#table", main);
    if (st.closed) { col.innerHTML = '<div class="fy-hint"><span class="hand">El bibliorato</span><span>Lo que ya se cerró, con su sello: cómo, cuántas, quién y cuándo. Un cerrado no se reabre, salvo que se anule la nota de crédito que lo cerró.</span></div>'; return; }
    var f = open.filter(function (x) { return x.id === st.sel; })[0];
    if (!f) { col.innerHTML = open.length ? '<div class="fy-hint">' + V3.dart.shelf() + '<span class="hand">Tocá una etiqueta</span><span>La traés a la mesa y elegís a dónde va: al estante si el proveedor la cambió, al sobre si la pagó, o al tacho.</span></div>' : ""; return; }
    col.innerHTML = '<div class="fy-mesa' + (anim ? " anim-rise" : "") + '">' + tableHTML(f) + "</div>";
    wireTable(col, f);
  }
  function phoneSheet() {
    var f = open.filter(function (x) { return x.id === st.sel; })[0]; if (!f) return;
    var s = V3.sheet({ title: "La etiqueta", cls: "fy-sheet", foot: false, body: '<div class="fy-mesa">' + tableHTML(f) + "</div>" });
    wireTable(s.el, f, s.close);
  }

  function closeFaulty(f, v, how, note) {
    var tag = $('.fy-tag[data-id="' + f.id + '"]', main), cls = how === "discarded" ? "anim-crumple" : how === "changed" ? "fy-fly-up" : "anim-into-drawer";
    if (tag) tag.classList.add(cls);
    var before = f.qty, item = { id: "k" + Date.now(), pid: f.pid, sid: f.sid, qty: v, how: how, by: V3.me().name, at: "hoy " + "12:04", note: note };
    setTimeout(function () {
      closed.unshift(item);
      if (v >= f.qty) open = open.filter(function (x) { return x !== f; }); else { f.qty = Math.round((f.qty - v) * 100) / 100; f.closed = (f.closed || 0) + v; }
      st.sel = null; st.how = null; $(".count", $("#fclosed", main)).textContent = closed.length; draw();
      var p = D.product(f.pid);
      V3.done((how === "changed" ? "Volvieron al estante " : "Se descartaron ") + DQ(v, p) + (v < before ? (PH ? "; quedan " + DQ(before - v, p) + "." : "; siguen abiertas " + DQ(before - v, p) + ".") : "."), function () {
        closed = closed.filter(function (x) { return x !== item; });
        if (open.indexOf(f) < 0) { f.qty = before; open.push(f); } else { f.qty = before; f.closed = Math.max(0, (f.closed || 0) - v); }
        $(".count", $("#fclosed", main)).textContent = closed.length; draw();
      });
    }, 420);
  }
  function DQ(n, p) { return DD.qtyStr(n) + " " + p.unit; }

  function changeSupplier(f) {
    var p = D.product(f.pid), sids = (p.s || []).map(function (x) { return x.sid; });
    if (sids.indexOf(f.sid) < 0) sids.unshift(f.sid);
    var s = V3.sheet({ title: "¿De qué proveedor es?", width: 520, foot: false,
      body: '<p class="muted">' + esc(p.desc) + (PH ? "" : ": se puede pasar a otro de los proveedores que lo venden.") + '</p><div class="fy-sups">' + sids.map(function (sid) {
        var S = DD.sup(sid); return '<button class="fy-sup-crate' + (sid === f.sid ? " is-on" : "") + '" data-sid="' + sid + '">' + V3.dart.crate() + "<b>" + esc(S.name) + "</b>" + (sid === f.sid ? "<small>Ahora</small>" : "") + "</button>"; }).join("") + "</div>" +
        (sids.length < 2 ? '<p class="small muted">Lo vende un solo proveedor: no hay otro a dónde pasarlo.</p>' : "") });
    $$("[data-sid]", s.el).forEach(function (b) { b.onclick = function () { var to = b.getAttribute("data-sid"), old = f.sid; if (to === old) { s.close(); return; } f.sid = to; s.close(); draw(); V3.done("Pasó al cajón de " + esc(DD.sup(to).name) + ".", function () { f.sid = old; draw(); }); }; });
  }
})();
