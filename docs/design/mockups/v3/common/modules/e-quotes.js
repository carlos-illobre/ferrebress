/* e-quotes · Vender → Presupuestos (10 · pantalla 6): el corcho de los presupuestos.
   Cada presupuesto es un papel clavado con una chinche: el vigente, blanco; el vencido, amarillento y con la
   esquina levantada; el convertido, con el sello verde «VENDIDO» y el ticket abrochado. El filtro por estado es el
   portasellos: se toma un sello y se marca qué se quiere ver. Al tocar un papel, se desclava y se mira de cerca:
   «Convertir en venta» abre la registradora ahí mismo; del otro lado del papel, editar, bajar el PDF y borrar. */
(function () {
  "use strict";
  var V3 = window.V3, D = window.D2, E = V3.E, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, money = V3.money, esc = V3.esc, PH = V3.device === "phone";
  var C = V3.S["case"];
  var Q = C === "empty" ? [] : E.QUOTES;
  var st = { f: "", q: "", open: null };
  var FILTERS = [["", "Todos"], ["vigente", "Vigentes"], ["vencido", "Vencidos"], ["convertido", "Convertidos"]];
  var els = {};

  V3.screen({
    id: "quotes", title: "Presupuestos", needsNet: true,
    cases: [["empty", "Todavía no hay presupuestos"], ["expired", "Convertir uno vencido: los precios cambiaron"], ["send", "Mandándolo por WhatsApp"]],
    render: function (m) {
      m.classList.add("e-quotes");
      if (PH) phone(m); else desk(m);
      if (!PH && Q.length) st.open = Q[0].num;
      draw();
      setTimeout(function () {
        if (C === "expired") { open("0409"); setTimeout(function () { convert(find("0409")); }, 200); }
        if (C === "send") { open("0412"); setTimeout(function () { send(find("0412")); }, 200); }
      }, 300);
    }
  });
  function find(n) { return Q.filter(function (q) { return q.num === n; })[0]; }

  function rack(cls) {
    return '<div class="e-rack ' + (cls || "") + '"><span class="e-rack-t">' + (PH ? "" : "Ver") + "</span>" + FILTERS.map(function (f) {
      var n = f[0] ? Q.filter(function (q) { return q.state === f[0]; }).length : Q.length;
      return '<button class="e-rstamp' + (st.f === f[0] ? " on" : "") + '" data-f="' + f[0] + '" aria-pressed="' + (st.f === f[0]) + '"><span class="e-rs-h"></span><span class="e-rs-n"></span><span class="e-rs-r ' + (f[0] || "all") + '">' + f[1] + " <b>" + n + "</b></span></button>";
    }).join("") + "</div>";
  }
  function cajon() {
    return [{ title: "Ver", items: FILTERS.map(function (f) { return { label: f[1], icon: f[0] === "vigente" ? "check" : f[0] === "vencido" ? "clock" : f[0] === "convertido" ? "money" : "list", onClick: function () { st.f = f[0]; draw(); }, letter: f[1][0] === "V" && f[0] === "vencido" ? "E" : f[1][0] }; }) },
      { title: "Nuevo", items: [{ label: "Empezar uno nuevo", icon: "plus", sub: "Se arma en Vender y se guarda como presupuesto", go: "sale", letter: "N" }] }];
  }
  function desk(m) {
    var left = h('<section class="e-q-left"><label class="field" data-key="B">' + icon("search") + '<input id="e-qq" placeholder="Cliente, producto o número" autocomplete="off"></label><div id="e-rack"></div>' +
      '<button class="btn e-newq" data-go="sale">' + icon("plus") + "<span><b>Empezar uno nuevo</b><small>Se arma en Vender</small></span></button></section>");
    var mid = h('<section class="e-cork" id="e-board"></section>');
    var right = h('<section class="e-q-right" id="e-qopen"></section>');
    m.appendChild(left); m.appendChild(mid); m.appendChild(right);
    var cj = V3.cajon(cajon()); left.appendChild(cj);
    els.q = $("#e-qq", m); els.board = mid; els.open = right; els.rack = $("#e-rack", m);
    els.q.addEventListener("input", function () { st.q = els.q.value.trim(); drawBoard(); });
    V3.markList(els.board, ".e-pinq", { onMark: function (t) { open(t.getAttribute("data-q")); }, onEnter: function (t) { open(t.getAttribute("data-q")); } });
  }
  function phone(m) {
    m.innerHTML = '<div class="e-ph-row"><label class="field e-ph-qf">' + icon("search") + '<input id="e-qq" placeholder="Buscar"></label></div><div id="e-rack"></div><section class="e-cork" id="e-board"></section>';
    var cj = V3.cajon(cajon()); cj.classList.add("e-ph-cajon"); $(".e-ph-row", m).appendChild(cj);
    els.q = $("#e-qq", m); els.board = $("#e-board", m); els.rack = $("#e-rack", m);
    els.q.addEventListener("input", function () { st.q = els.q.value.trim(); drawBoard(); });
  }

  function draw() {
    els.rack.innerHTML = rack(PH ? "ph" : "");
    $$("[data-f]", els.rack).forEach(function (b) { b.onclick = function () { st.f = b.getAttribute("data-f"); b.classList.add("pressing"); setTimeout(draw, 160); }; });
    drawBoard(); drawOpen();
  }
  function visible() {
    var w = D.norm(st.q);
    return Q.filter(function (q) {
      if (st.f && q.state !== st.f) return false;
      if (!w) return true;
      var c = E.quoteCust(q);
      return D.norm(q.num + " " + c.name + " " + q.lines.map(function (l) { return l.desc; }).join(" ")).indexOf(w) >= 0;
    });
  }
  function paperFront(q, big) {
    var c = E.quoteCust(q);
    var stamp = q.state === "vencido" ? '<span class="e-qstamp old">VENCIDO</span>' : q.state === "convertido" ? '<span class="e-qstamp sold">VENDIDO</span>' : "";
    return '<span class="e-tack"></span>' + stamp +
      '<span class="e-qn">N.º <b>' + q.num + "</b></span>" +
      '<b class="e-qc hand">' + esc(c.name) + "</b>" +
      '<span class="e-qt num">' + money(q.total) + "</span>" +
      '<span class="e-qd"><span>' + icon("calendar") + " " + q.date + "</span><span>" + (q.state === "convertido" ? "convertido" : (q.state === "vencido" ? "venció el " : "vale hasta el ") + q.until) + "</span></span>" +
      '<small class="e-qby">' + esc(q.by) + "</small>" + (q.state === "convertido" ? '<span class="e-staple"></span>' : "");
  }
  function drawBoard() {
    var L = visible();
    if (!Q.length) { els.board.innerHTML = '<div class="empty-hint e-cork-empty"><span class="hand">Todavía no hay presupuestos</span><span>Un presupuesto se arma en Vender, como una venta, y se guarda con «Guardar como presupuesto».</span><button class="btn sm" data-go="sale">' + icon("back") + "Ir a Vender</button></div>"; return; }
    if (!L.length) { els.board.innerHTML = '<div class="empty-hint e-cork-empty"><span class="hand">No hay ninguno así</span><span>' + (st.q ? "Nada con «" + esc(st.q) + "»" : "") + (st.f ? (st.q ? " entre los " : "No hay ") + FILTERS.filter(function (f) { return f[0] === st.f; })[0][1].toLowerCase() : "") + '.</span><button class="btn sm" data-clear>Ver todos</button></div>'; $("[data-clear]", els.board).onclick = function () { st.f = ""; st.q = ""; els.q.value = ""; draw(); }; return; }
    els.board.innerHTML = L.map(function (q, i) {
      return '<button class="e-pinq ' + q.state + (st.open === q.num ? " is-open" : "") + '" data-q="' + q.num + '" style="--r:' + (((i * 7) % 5) - 2) * 0.9 + 'deg;--pc:' + ["#c23b22", "#1d4f91", "#3f9a4f", "#e7a235"][i % 4] + '">' + paperFront(q) + "</button>";
    }).join("");
    $$(".e-pinq", els.board).forEach(function (b) { b.onclick = function () { open(b.getAttribute("data-q")); if (!PH) V3.mark(b); }; });
  }
  function open(num) {
    st.open = num;
    if (PH) { phoneOpen(find(num)); return; }
    $$(".e-pinq").forEach(function (b) { b.classList.toggle("is-open", b.getAttribute("data-q") === num); });
    drawOpen(true);
  }
  function detailHtml(q) {
    var c = E.quoteCust(q);
    var stamp = q.state === "vencido" ? '<span class="e-qstamp old big">VENCIDO</span>' : q.state === "convertido" ? '<span class="e-qstamp sold big">VENDIDO</span>' : "";
    return '<div class="e-qpaper">' + stamp +
      '<div class="e-qp-h"><div><b class="hand">Presupuesto</b><span class="print">N.º ' + q.num + " · " + q.date + '</span></div><span class="e-nvf">NO VÁLIDO COMO FACTURA</span></div>' +
      '<div class="e-oc">' + icon("person") + "<span><b>" + esc(c.name) + "</b><small>" + esc(c.phone || "sin teléfono") + (c.saved ? "" : " · no es un cliente guardado") + "</small></span></div>" +
      q.lines.map(function (l) {
        var p = l.pid ? D.product(l.pid) : null, low = p && p.stock != null && l.qty > p.stock && q.state !== "convertido";
        return '<div class="e-ol"><span class="e-ol-d"><b>' + esc(l.desc) + "</b><small>" + V3.qty(l.qty, l.unit) + " × " + money(l.price) + (low ? ' <span class="mark">No alcanza: hay ' + V3.qty(p.stock, p.unit) + "</span>" : "") + '</small></span><b class="num">' + money(l.price * l.qty) + "</b></div>";
      }).join("") +
      '<div class="e-os">' + (q.dAmt ? '<div class="tk-row"><span>Suma</span><span class="num">' + money(q.sum) + '</span></div><div class="tk-row"><span>Descuento ' + q.dPctAll + ' %</span><span class="num">− ' + money(q.dAmt) + "</span></div>" : "") +
      '<div class="tk-total"><span>TOTAL</span><b class="num">' + money(q.total) + "</b></div></div>" +
      '<div class="e-qvalid ' + q.state + '">' + V3.eArt.calendar(q.until.split("/")[0], q.state === "vencido" ? "venció" : "hasta", q.until.split("/")[1] === "11" ? "noviembre" : "diciembre", true) +
        "<span>" + (q.state === "vigente" ? "<b>Vigente.</b> Hasta el " + q.until + " vale este precio, aunque cambie." : q.state === "vencido" ? "<b>Vencido el " + q.until + ".</b> Al convertirlo vale el precio de hoy, y se ve la diferencia." : "<b>Se convirtió</b> en la venta " + esc(q.sale) + ".") + "</span></div>" +
      '<small class="e-qby">Lo hizo ' + esc(q.by) + "</small></div>";
  }
  function acts(q) {
    var a = [];
    if (q.state === "vigente") a.push({ label: "Editarlo en Vender", icon: "pencil", onClick: function () { V3.go("sale"); } });
    a.push({ label: "Bajar el PDF", icon: "download", onClick: function () { V3.busy(null, 500).then(function () { V3.note("Se bajó «Presupuesto " + q.num + ".pdf»."); }); } });
    if (q.state !== "convertido") a.push({ label: "Borrarlo", icon: "trash", tone: "red", onClick: function () { del(q); } });
    return a;
  }
  function drawOpen(fresh) {
    if (PH || !els.open) return;
    var q = st.open && find(st.open);
    if (!q) { els.open.innerHTML = '<div class="e-open-empty"><span class="e-hook"></span><span class="hand">Desclavá uno</span><span>Tocá un papel del corcho, o recorrelos con ↑ ↓ y Enter.</span></div>'; return; }
    els.open.innerHTML = "";
    els.open.appendChild(openNode(q, fresh));
  }
  function openNode(q, fresh) {
    var wrap = h('<div class="e-open-col' + (fresh ? " anim-drop" : "") + '"></div>');
    wrap.appendChild(V3.flipRow(detailHtml(q), acts(q), { cls: "e-open-flip e-qflip", backTitle: "Lo demás del presupuesto" }));
    var bar = h('<div class="e-open-acts">' + (q.state === "convertido" ? '<button class="btn" data-go="today-sales">' + icon("eye") + "Ver la venta</button>" :
      '<button class="btn" data-send data-key="M">' + icon("chat") + 'Mandar</button><button class="btn" data-take data-go="sale">' + icon("back") + 'Llevar a Vender</button><button class="btn main" data-conv data-key="V">' + icon("money") + "Convertir en venta</button>") + "</div>");
    wrap.appendChild(bar);
    var b = $("[data-send]", bar); if (b) b.onclick = function () { send(q); };
    var cv = $("[data-conv]", bar); if (cv) cv.onclick = function () { convert(q); };
    return wrap;
  }
  function phoneOpen(q) {
    var node = openNode(q, false), bar = $(".e-open-acts", node); bar.remove();
    var s = V3.sheet({ title: "N.º " + q.num, cls: "e-ph-open", body: node, foot: bar });
    var b = $("[data-send]", s.el); if (b) b.onclick = function () { send(q); };
    var cv = $("[data-conv]", s.el); if (cv) cv.onclick = function () { s.close(); convert(q); };
  }
  function send(q) {
    var c = E.quoteCust(q);
    V3.eSend({ title: "Mandar el presupuesto", docs: [{ kind: "Presupuesto", num: "N.º " + q.num, state: "Lista", total: money(q.total), stamp: "NO VÁLIDO COMO FACTURA" }], phone: c.phone, who: c.name,
      message: "Ferrebress: acá está el presupuesto N.º " + q.num + " por " + money(q.total) + ", que vale hasta el " + q.until + ". Lo ves en ferrebress.ar/p/Qx81Lm. Cualquier cosa, escribinos.", pdf: "Presupuesto " + q.num + ".pdf" });
  }
  /* Convertir en venta: vigente, con sus precios; vencido, con el precio de hoy y la diferencia de cada renglón (R17.9) */
  function convert(q) {
    var c = typeof q.cust === "string" ? E.cust(q.cust) : null;
    if (q.state === "vigente") { charge(q, q.total, c); return; }
    var now = q.lines.map(function (l) { var t = q.today && q.today[l.pid] != null ? q.today[l.pid] : l.price; return { l: l, was: l.price, now: t }; });
    var sum = now.reduce(function (a, x) { return a + x.now * x.l.qty; }, 0), tot = Math.ceil(sum * (1 - (q.dPctAll || 0) / 100) / 1000) * 1000;
    var body = '<p class="muted">' + (PH ? "Venció el " + q.until + ": vale el precio de hoy." : "Venció el " + q.until + ": cada renglón va al precio de hoy. Esto es lo que cambió:") + "</p>" +
      '<div class="e-diffs">' + now.map(function (x) {
        var p = x.l.pid ? D.product(x.l.pid) : null, low = p && p.stock != null && x.l.qty > p.stock;
        return '<div class="e-diff"><span class="e-ol-d"><b>' + esc(x.l.desc) + "</b><small>" + V3.qty(x.l.qty, x.l.unit) + (low ? ' <span class="mark">No alcanza: hay ' + V3.qty(p.stock, p.unit) + "</span>" : "") + "</small></span>" +
          (x.now !== x.was ? '<span class="e-was num">' + money(x.was) + '</span><span class="e-arrow">→</span><b class="num">' + money(x.now) + '</b><span class="mark amber">+ ' + money((x.now - x.was) * x.l.qty) + "</span>" : '<b class="num">' + money(x.now) + '</b><span class="mark green">igual</span>') + "</div>";
      }).join("") + '</div><div class="e-compare"><div><span>El presupuesto</span><b class="num">' + money(q.total) + '</b></div><div><span>Hoy</span><b class="num">' + money(tot) + '</b></div><div class="up"><span>Diferencia</span><b class="num">' + money(tot - q.total) + "</b></div></div>";
    var s = V3.sheet({ title: "Convertir el N.º " + q.num, width: 640, body: body, foot: '<button class="btn" data-go="sale">' + icon("back") + 'Llevar a Vender</button><span class="flex"></span><button class="btn main" data-ok>' + icon("money") + "Cobrar " + money(tot) + "</button>" });
    $("[data-ok]", s.el).onclick = function () { s.close(); charge(q, tot, c); };
  }
  function charge(q, total, c) {
    V3.openCharge({ total: { total: total }, client: c, onPaid: function () {
      q.state = "convertido"; q.sale = "B 0003-00012432 · hoy";
      draw(); var p = $(".e-qpaper"); if (p) p.insertAdjacentHTML("afterbegin", '<span class="e-qstamp sold big anim-stamp">VENDIDO</span>');
    } });
  }
  function del(q) {
    var i = Q.indexOf(q), el = $('.e-pinq[data-q="' + q.num + '"]');
    function gone() { Q.splice(Q.indexOf(q), 1); if (st.open === q.num) st.open = null; draw(); }
    if (el) { el.classList.add("anim-crumple"); setTimeout(gone, 450); } else gone();
    var o = $(".e-qflip"); if (o) o.classList.add("anim-crumple");
    V3.done("Borraste el presupuesto N.º " + q.num + ". Su enlace ya no anda.", function () { Q.splice(i, 0, q); st.open = q.num; draw(); });
  }
})();
