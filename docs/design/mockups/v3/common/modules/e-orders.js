/* e-orders · Vender → Pedidos de clientes (10 · pantalla 7): el estante de los encargos.
   Detrás del mostrador, cada encargo es una bolsa de papel madera con el nombre escrito con fibrón y el talón del
   pedido abrochado. La bolsa dice cómo está sin leer: vacía y doblada (no llegó nada), a medio llenar (llegó una
   parte), llena y cerrada (llegó todo), con polvo (no la vinieron a buscar). Arriba, los cartelitos colgados
   cuentan cuántas hay de cada una y filtran al tocarlos. Tomar un pedido es escribir en el talonario de encargos. */
(function () {
  "use strict";
  var V3 = window.V3, D = window.D2, E = V3.E, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, money = V3.money, esc = V3.esc, PH = V3.device === "phone";
  var C = V3.S["case"];
  var O = C === "empty" ? [] : E.ORDERS;
  var st = { f: "open", q: "", open: null };
  var GROUPS = { pend: ["Pendiente"], came: ["Llegó", "Llegó en parte"], stale: ["Sin retirar"] };
  var els = {};

  V3.screen({
    id: "customer-orders", title: "Pedidos de clientes", needsNet: true,
    cases: [["empty", "No hay pedidos de clientes"], ["take", "Tomando un pedido"], ["pickup", "Retirando lo que llegó"], ["cancel", "Cancelando uno con seña"], ["closed", "Viendo retirados y cancelados"]],
    render: function (m) {
      m.classList.add("e-orders");
      if (C === "closed") st.f = "closed";
      if (PH) phone(m); else desk(m);
      var first = visible()[0]; if (!PH && first) st.open = first.num;
      if (!PH && C !== "closed") st.open = "031";
      draw();
      setTimeout(function () {
        if (C === "take") take();
        if (C === "pickup") { open("031"); setTimeout(function () { pickup(find("031")); }, 200); }
        if (C === "cancel") { open("036"); setTimeout(function () { cancel(find("036")); }, 200); }
      }, 300);
    }
  });
  function find(n) { return O.filter(function (o) { return o.num === n; })[0]; }
  function signs() {
    return [["pend", "Pendientes", "hourglass"], ["came", "Llegaron", "bag"], ["stale", "Sin retirar", "clock"]].map(function (g) {
      var n = O.filter(function (o) { return GROUPS[g[0]].indexOf(o.state) >= 0; }).length;
      return '<button class="e-hsign ' + g[0] + (st.f === g[0] ? " on" : "") + '" data-g="' + g[0] + '" aria-pressed="' + (st.f === g[0]) + '"><span class="e-hs-cord"></span><span class="e-hs-b"><b class="num">' + n + "</b><span>" + g[1] + "</span></span></button>";
    }).join("");
  }
  function cajon() {
    return [{ title: "Ver", items: [
      { label: "Los abiertos", icon: "bag", sub: "Sin los retirados ni los cancelados", onClick: function () { st.f = "open"; draw(); }, letter: "A" },
      { label: "Pendientes", icon: "hourglass", onClick: function () { st.f = "pend"; draw(); }, letter: "P" },
      { label: "Llegaron", icon: "box", onClick: function () { st.f = "came"; draw(); }, letter: "L" },
      { label: "Sin retirar", icon: "clock", onClick: function () { st.f = "stale"; draw(); }, letter: "S" },
      { label: "Retirados y cancelados", icon: "check", onClick: function () { st.f = "closed"; draw(); }, letter: "R" }] }];
  }
  function desk(m) {
    var left = h('<section class="e-o-left"><div class="e-o-top"><div class="e-signs" id="e-signs"></div><label class="field" data-key="B">' + icon("search") + '<input id="e-oq" placeholder="Nombre, teléfono o producto" autocomplete="off"></label>' +
      '<button class="btn main e-take" data-take data-key="T">' + icon("pencil") + "Tomar un pedido</button></div><div class=\"e-shelf\" id=\"e-shelf\"></div></section>");
    var right = h('<section class="e-o-right" id="e-oopen"></section>');
    m.appendChild(left); m.appendChild(right);
    var cj = V3.cajon(cajon()); $(".e-o-top", left).appendChild(cj);
    els.q = $("#e-oq", m); els.shelf = $("#e-shelf", m); els.open = right; els.signs = $("#e-signs", m);
    els.q.addEventListener("input", function () { st.q = els.q.value.trim(); drawShelf(); });
    $("[data-take]", m).onclick = take;
    V3.markList(els.shelf, ".e-bagb", { onMark: function (b) { open(b.getAttribute("data-o")); }, onEnter: function (b) { open(b.getAttribute("data-o")); } });
  }
  function phone(m) {
    m.innerHTML = '<div class="e-signs" id="e-signs"></div><div class="e-ph-row"><label class="field e-ph-qf">' + icon("search") + '<input id="e-oq" placeholder="Nombre, teléfono o producto"></label></div><div class="e-shelf" id="e-shelf"></div>' +
      '<div class="e-ph-take"><button class="btn main lg" data-take>' + icon("pencil") + "Tomar un pedido</button></div>";
    var cj = V3.cajon(cajon()); cj.classList.add("e-ph-cajon"); $(".e-ph-row", m).appendChild(cj);
    els.q = $("#e-oq", m); els.shelf = $("#e-shelf", m); els.signs = $("#e-signs", m);
    els.q.addEventListener("input", function () { st.q = els.q.value.trim(); drawShelf(); });
    $("[data-take]", m).onclick = take;
  }
  function visible() {
    var w = D.norm(st.q);
    return O.filter(function (o) {
      var closed = o.state === "Retirado" || o.state === "Cancelado";
      if (st.f === "closed" ? !closed : closed) return false;
      if (GROUPS[st.f] && GROUPS[st.f].indexOf(o.state) < 0) return false;
      return !w || D.norm(o.name + " " + o.phone + " " + o.lines.map(function (l) { return l.desc; }).join(" ")).indexOf(w) >= 0 || o.phone.replace(/\D/g, "").indexOf(st.q.replace(/\D/g, "") || "x") >= 0;
    });
  }
  function draw() {
    els.signs.innerHTML = signs();
    $$("[data-g]", els.signs).forEach(function (b) { b.onclick = function () { var g = b.getAttribute("data-g"); st.f = st.f === g ? "open" : g; draw(); }; });
    drawShelf(); drawOpen();
  }
  function bagHtml(o, i) {
    var got = o.lines.reduce(function (a, l) { return a + l.got; }, 0), want = o.lines.reduce(function (a, l) { return a + l.qty; }, 0);
    return '<button class="e-bagb ' + o.state.replace(/ /g, "-").toLowerCase() + (st.open === o.num ? " is-open" : "") + '" data-o="' + o.num + '" style="--r:' + (((i * 5) % 5) - 2) * 0.8 + 'deg">' +
      '<span class="e-bag-art">' + V3.eArt.bag(o.state) + '<b class="e-bag-name hand">' + esc(o.name.split(/[ ,]/)[0]) + "</b></span>" +
      '<span class="e-slip"><span class="e-slip-staple"></span><span class="e-slip-n">N.º ' + o.num + "</span><b>" + esc(o.name) + "</b><small>" + esc(o.lines.map(function (l) { return l.qty + " × " + l.desc.split(" ").slice(0, 3).join(" "); }).join(" · ")) + "</small>" +
        '<span class="e-slip-st">' + esc(o.state) + (o.state === "Llegó en parte" ? " · " + got + " de " + want : "") + "</span>" +
        (o.late ? '<span class="mark">No llegó: prometido el ' + o.promised + "</span>" : o.promised && o.state === "Pendiente" ? '<span class="e-slip-d">' + icon("calendar") + " para el " + o.promised + "</span>" : "") + "</span>" +
      (o.dep ? '<span class="e-bill">Seña ' + money(o.dep) + "</span>" : "") + "</button>";
  }
  function drawShelf() {
    var L = visible();
    if (!O.length) { els.shelf.innerHTML = '<div class="empty-hint e-shelf-empty"><span class="hand">No hay pedidos de clientes</span><span>Cuando alguien encarga algo que no hay, tocá «Tomar un pedido»: anotás qué, cuánto, su nombre y su teléfono. También se toma desde Vender, mirando el producto.</span></div>'; return; }
    if (!L.length) { els.shelf.innerHTML = '<div class="empty-hint e-shelf-empty"><span class="hand">Ninguno así</span><span>Probá con otro nombre o sacá el filtro.</span><button class="btn sm" data-all>Ver los abiertos</button></div>'; $("[data-all]", els.shelf).onclick = function () { st.f = "open"; st.q = ""; els.q.value = ""; draw(); }; return; }
    els.shelf.innerHTML = '<div class="e-plank-row">' + L.map(bagHtml).join("") + "</div>";
    $$(".e-bagb", els.shelf).forEach(function (b) { b.onclick = function () { open(b.getAttribute("data-o")); if (!PH) V3.mark(b); }; });
  }
  function open(num) {
    st.open = num;
    if (PH) { phoneOpen(find(num)); return; }
    $$(".e-bagb").forEach(function (b) { b.classList.toggle("is-open", b.getAttribute("data-o") === num); });
    drawOpen(true);
  }
  function slipHtml(o) {
    return '<div class="e-oslip"><div class="e-os-h"><b class="hand">Pedido N.º ' + o.num + '</b><span class="e-os-st ' + o.state.replace(/ /g, "-").toLowerCase() + '">' + esc(o.state) + "</span></div>" +
      '<div class="e-oc">' + icon("person") + "<span><b>" + esc(o.name) + "</b><small>" + esc(o.phone) + (o.cust ? " · cliente guardado" : "") + "</small></span></div>" +
      '<table class="e-ot"><thead><tr><th>Qué</th><th>Pidió</th><th>Llegó</th><th>Retiró</th></tr></thead><tbody>' + o.lines.map(function (l) {
        var miss = l.qty - l.got;
        return "<tr><td><b>" + esc(l.desc) + "</b>" + (l.pid ? "" : ' <span class="mark gray">Sin producto</span>') + (miss > 0 && o.state !== "Cancelado" ? '<small class="e-miss">Faltan ' + V3.qty(miss, l.unit) + "</small>" : "") + '</td><td class="num">' + V3.qty(l.qty, l.unit) + '</td><td class="num">' + (l.got ? '<span class="e-got">' + V3.qty(l.got, l.unit) + "</span>" : "—") + '</td><td class="num">' + (l.out ? V3.qty(l.out, l.unit) : "—") + "</td></tr>";
      }).join("") + "</tbody></table>" +
      '<dl class="facts e-ofacts"><dt>Prometido</dt><dd>' + (o.promised ? o.promised + (o.late ? ' <span class="mark">pasó y no llegó</span>' : "") : "sin día: no vence") + "</dd>" +
      "<dt>Seña</dt><dd>" + (o.dep ? money(o.dep) + " · ya cobrada y facturada" : "sin seña") + "</dd>" +
      "<dt>Lo tomó</dt><dd>" + esc(o.by) + " · " + o.taken + "</dd>" + (o.notified ? "<dt>Avisado</dt><dd>" + o.notified + (o.freed ? " · pasaron 30 días: lo apartado se liberó" : "") + "</dd>" : "") +
      (o.cancel ? "<dt>Cancelado</dt><dd>" + esc(o.cancel) + "</dd>" : "") + "</dl></div>";
  }
  function canPick(o) { return o.lines.some(function (l) { return l.got > l.out; }) && o.state !== "Cancelado" && o.state !== "Retirado"; }
  function openNode(o, fresh) {
    var wrap = h('<div class="e-open-col' + (fresh ? " anim-drop" : "") + '"></div>');
    var acts = o.state === "Retirado" || o.state === "Cancelado" ? [] : [{ label: "Llevar a Vender", icon: "back", onClick: function () { V3.go("sale"); } }, { label: "Cancelar el pedido", icon: "x", tone: "red", onClick: function () { cancel(o); } }];
    wrap.appendChild(V3.flipRow(slipHtml(o), acts, { cls: "e-open-flip e-oflip", backTitle: "Lo demás del pedido" }));
    var closed = o.state === "Retirado" || o.state === "Cancelado";
    var bar = h('<div class="e-open-acts">' + (closed ? (o.state === "Retirado" ? '<button class="btn" data-go="today-sales">' + icon("eye") + "Ver su venta</button>" : "") :
      '<button class="btn" data-warn data-key="A"' + (o.lines.some(function (l) { return l.got; }) ? "" : " disabled") + ">" + icon("chat") + 'Avisar por WhatsApp</button><button class="btn e-pick" data-pick data-key="R"' + (canPick(o) ? "" : " disabled") + ">" + V3.eArt.bag("Llegó") + "Retirar lo que llegó</button>") + "</div>");
    wrap.appendChild(bar);
    var w = $("[data-warn]", bar); if (w) w.onclick = function () { warn(o); };
    var p = $("[data-pick]", bar); if (p) p.onclick = function () { pickup(o); };
    return wrap;
  }
  function drawOpen(fresh) {
    if (PH || !els.open) return;
    var o = st.open && find(st.open);
    if (!o || visible().indexOf(o) < 0 && !fresh) o = o || null;
    if (!o) { els.open.innerHTML = '<div class="e-open-empty"><span class="e-hook"></span><span class="hand">Bajá una bolsa</span><span>Tocá una bolsa del estante, o recorrelas con ↑ ↓ y Enter.</span></div>'; return; }
    els.open.innerHTML = ""; els.open.appendChild(openNode(o, fresh));
  }
  function phoneOpen(o) {
    var node = openNode(o, false), bar = $(".e-open-acts", node); bar.remove();
    var s = V3.sheet({ title: "Pedido N.º " + o.num, cls: "e-ph-open", body: node, foot: bar });
    var w = $("[data-warn]", s.el); if (w) w.onclick = function () { warn(o); };
    var p = $("[data-pick]", s.el); if (p) p.onclick = function () { s.close(); pickup(o); };
  }

  /* ---------------- Avisar por WhatsApp (R18.6) ---------------- */
  function warn(o) {
    var got = o.lines.filter(function (l) { return l.got > l.out; }).map(function (l) { return (l.got - l.out) + " × " + l.desc; }).join(", ");
    var miss = o.lines.some(function (l) { return l.got < l.qty; });
    V3.eSend({ title: "Avisar que llegó", noPdf: true, docs: [{ kind: "Aviso", num: "Pedido N.º " + o.num, state: "Lista", stamp: miss ? "LLEGÓ UNA PARTE" : "LLEGÓ" }], phone: o.phone, who: o.name,
      message: "Hola " + o.name.split(/[ ,]/)[0] + ", te escribimos de Ferrebress: llegó " + (miss ? "una parte de " : "") + "tu pedido (" + got + "). Te lo guardamos 30 días." + (o.dep ? " Ya dejaste " + money(o.dep) + " de seña." : ""),
      onSent: function () { o.notified = "hoy"; draw(); } });
  }

  /* ---------------- Retirar: convertirlo en venta (R18.5, R18.8) ---------------- */
  function pickup(o) {
    var rows = o.lines.filter(function (l) { return l.got > l.out; }).map(function (l) { var p = l.pid ? D.product(l.pid) : null, was = p ? Math.round(p.p * 0.9 / 1000) * 1000 : null; return { l: l, n: l.got - l.out, was: was, now: p ? p.p : null }; });
    var vig = false; // del 20/11: pasaron los 7 días de vigencia, vale el precio de hoy
    var body = h('<div class="e-pick-s"><p class="muted">' + (PH ? "Vale el precio de hoy: el del pedido venció." : "El pedido es del " + o.taken + ": pasaron los 7 días, así que vale el precio de hoy, con la diferencia a la vista.") + '</p><div class="e-diffs"></div><div class="e-pick-sum"></div></div>');
    var s = V3.sheet({ title: "Retirar lo que llegó", width: 600, body: body, foot: '<button class="btn" data-go="sale">' + icon("back") + 'Llevar a Vender</button><span class="flex"></span><button class="btn main" data-ok></button>' });
    function drawP() {
      $(".e-diffs", body).innerHTML = rows.map(function (r, i) {
        return '<div class="e-diff"><span class="e-ol-d"><b>' + esc(r.l.desc) + "</b><small>" + (r.now == null ? "Ítem libre: se pone el precio al venderlo" : (vig ? "" : '<span class="e-was num">' + money(r.was) + '</span> → <b class="num">' + money(r.now) + "</b> c/u")) + '</small></span><span class="e-step"><button class="qk" data-d="-1" data-i="' + i + '">' + icon("minus") + '</button><b class="num">' + V3.qty(r.n, r.l.unit) + '</b><button class="qk" data-d="1" data-i="' + i + '">' + icon("plus") + '</button></span><b class="num">' + (r.now == null ? "—" : money(r.now * r.n)) + "</b></div>";
      }).join("");
      var sum = rows.reduce(function (a, r) { return a + (r.now || 0) * r.n; }, 0), dep = Math.min(o.dep, sum), due = sum - dep;
      $(".e-pick-sum", body).innerHTML = '<div class="tk-row"><span>Lo que se lleva</span><span class="num">' + money(sum) + "</span></div>" + (o.dep ? '<div class="tk-row e-dep"><span>' + icon("money") + "Seña ya pagada</span><span class=\"num\">− " + money(dep) + "</span></div>" : "") + '<div class="tk-total"><span>A COBRAR</span><b class="num">' + money(due) + "</b></div>" +
        (o.dep > sum ? '<p class="muted small">Sobran ' + money(o.dep - sum) + " de seña para el próximo retiro.</p>" : "") + (rows.some(function (r) { return r.n < r.l.got - r.l.out; }) || o.lines.some(function (l) { return l.got < l.qty; }) ? '<p class="muted small">' + icon("info") + " El pedido sigue abierto con lo que falta.</p>" : "");
      var ok = $("[data-ok]", s.el); ok.innerHTML = icon("money") + (due ? "Cobrar " + money(due) : "Entregar: la seña alcanza");
      $$("[data-d]", body).forEach(function (b) { b.onclick = function () { var r = rows[+b.getAttribute("data-i")]; r.n = Math.max(0, Math.min(r.l.got - r.l.out, r.n + (+b.getAttribute("data-d")))); drawP(); }; });
      return due;
    }
    var due = drawP();
    $("[data-ok]", s.el).onclick = function () {
      var d = drawP(); s.close();
      function done() { rows.forEach(function (r) { r.l.out += r.n; }); var all = o.lines.every(function (l) { return l.out >= l.qty; }); o.dep = Math.max(0, o.dep - rows.reduce(function (a, r) { return a + (r.now || 0) * r.n; }, 0)); if (all) o.state = "Retirado"; draw(); V3.done(all ? "Retirado. El pedido N.º " + o.num + " quedó cerrado." : "Retiró lo que llegó; el pedido sigue con lo que falta.", null); }
      if (d) V3.openCharge({ total: { total: d }, client: o.cust ? E.cust(o.cust) : null, onPaid: done }); else done();
    };
  }

  /* ---------------- Cancelar (R18.9) ---------------- */
  function cancel(o) {
    E.confirm({ title: "¿Cancelar el pedido N.º " + o.num + "?", width: 560,
      body: '<div class="e-will"><ul><li>' + icon("box") + "Lo que estaba apartado vuelve a estar a la venta.</li><li>" + icon("list") + "Lo que faltaba sale de «Para comprar».</li>" +
        (o.dep ? "<li>" + icon("note") + "Se emite la nota de crédito de la seña.</li><li>" + icon("coins") + "<span>Los " + money(o.dep) + " de seña quedan <b>a favor de " + esc(o.name) + "</b>" + (o.cust ? "" : ", que se da de alta como cliente con su nombre y su teléfono") + ". No se devuelve plata.</span></li>" : "") +
        '</ul><label class="field"><input placeholder="Motivo (opcional)"></label></div>',
      yes: o.dep ? "Cancelar: " + money(o.dep) + " quedan a favor" : "Cancelar el pedido", icon: "x",
      onYes: function () {
        var b = $('.e-bagb[data-o="' + o.num + '"]'); if (b) b.classList.add("anim-crumple");
        setTimeout(function () { o.state = "Cancelado"; o.cancel = "Hoy, " + V3.me().name + "."; st.open = null; draw(); }, 450);
        V3.note("Cancelado." + (o.dep ? " La seña quedó a favor de " + esc(o.name) + "." : ""));
      } });
  }

  /* ---------------- Tomar un pedido: el talonario de encargos (R18.1, R18.2, R18.4) ---------------- */
  function take() {
    if (!V3.online()) { V3.note("Tomar un pedido necesita conexión."); return; }
    var fromSale = V3.param("p") && D.product(V3.param("p"));
    var rows = [fromSale ? { pid: fromSale.id, desc: fromSale.desc, qty: 1 } : { pid: null, desc: "", qty: 1 }], day = 7, pickedCust = null;
    var body = h('<div class="e-pad"><div class="e-pad-carbon"></div><div class="e-pad-sheet"><div class="e-pad-h"><b class="hand">Encargo</b><span class="print">N.º 039 · hoy 8/12</span></div>' +
      '<div class="e-pad-rows"></div><button class="btn sm ghost" data-add>' + icon("plus") + "Otro renglón</button>" +
      '<div class="e-pad-who"><label class="e-line"><span>Nombre</span><input data-nm placeholder="Quién lo pide"></label><label class="e-line"><span>Teléfono</span><input data-ph inputmode="tel" placeholder="11 5555-0000"></label>' +
      '<button class="btn sm" data-cust>' + icon("people") + "Es un cliente guardado</button></div>" +
      '<div class="e-pad-foot"><div class="e-pad-day"><span class="e-pad-l">Prometido para</span><span class="e-daybox"></span><span class="e-pad-dbtn"><button class="qk" data-dd="-1">' + icon("minus") + '</button><button class="qk" data-dd="1">' + icon("plus") + '</button><button class="btn sm ghost" data-noday>Sin día</button></span></div>' +
      '<label class="e-pad-dep"><span class="e-pad-l">Seña (si deja)</span><span class="field sm"><span class="muted">$</span><input data-dep inputmode="numeric" placeholder="0"></span></label></div></div></div>');
    var s = V3.sheet({ title: "Tomar un pedido", width: 640, cls: "e-take-sheet", body: body, foot: '<button class="btn" data-x>Cancelar</button><span class="flex"></span><button class="btn main" data-ok>' + icon("check") + "Tomar el pedido</button>" });
    function drawRows() {
      $(".e-pad-rows", body).innerHTML = rows.map(function (r, i) {
        return '<div class="e-pad-row"><span class="stepper sm e-pad-q"><button class="qk" data-q="-1" data-i="' + i + '">' + icon("minus") + '</button><b class="num">' + r.qty + '</b><button class="qk" data-q="1" data-i="' + i + '">' + icon("plus") + "</button></span>" +
          '<span class="e-pad-what"><input data-w="' + i + '" value="' + esc(r.desc) + '" placeholder="Producto (buscalo) o lo que pide, con tus palabras"' + (i === 0 ? " data-autofocus" : "") + ">" + (r.pid ? '<span class="mark green">del catálogo</span>' : r.desc ? '<span class="mark gray">descripción libre</span>' : "") + '<span class="e-pad-res" data-r="' + i + '"></span></span></div>';
      }).join("");
      $$("[data-q]", body).forEach(function (b) { b.onclick = function () { var r = rows[+b.getAttribute("data-i")]; r.qty = Math.max(1, r.qty + (+b.getAttribute("data-q"))); drawRows(); }; });
      $$("[data-w]", body).forEach(function (inp) {
        var i = +inp.getAttribute("data-w"), res = $('[data-r="' + i + '"]', body);
        inp.addEventListener("input", function () {
          rows[i].desc = inp.value; rows[i].pid = null;
          var L = inp.value.trim().length > 2 ? D.search(inp.value).slice(0, 3) : [];
          res.innerHTML = L.map(function (p) { return '<button class="e-resb" data-p="' + p.id + '">' + D.thumb(p, "sm") + "<span>" + esc(p.desc) + '</span><small class="muted">' + (p.stock ? "hay " + V3.qty(p.stock, p.unit) : "no hay") + "</small></button>"; }).join("");
          $$("[data-p]", res).forEach(function (b) { b.onclick = function () { var p = D.product(b.getAttribute("data-p")); rows[i].pid = p.id; rows[i].desc = p.desc; drawRows(); }; });
        });
      });
    }
    function drawDay() { var box = $(".e-daybox", body); if (day == null) { box.innerHTML = '<span class="e-noday">Sin día: no vence</span>'; return; } var d = new Date(2026, 11, 8 + day); box.innerHTML = V3.eArt.calendar(d.getDate(), ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"][d.getDay()], d.getMonth() === 11 ? "diciembre" : "enero", true); }
    drawRows(); drawDay();
    $("[data-add]", body).onclick = function () { rows.push({ pid: null, desc: "", qty: 1 }); drawRows(); var x = $$("[data-w]", body).pop(); if (x) x.focus(); };
    $$("[data-dd]", body).forEach(function (b) { b.onclick = function () { day = Math.max(1, (day == null ? 7 : day) + (+b.getAttribute("data-dd"))); drawDay(); }; });
    $("[data-noday]", body).onclick = function () { day = null; drawDay(); };
    $("[data-cust]", body).onclick = function () {
      var p = V3.sheet({ title: "¿Qué cliente?", width: 460, foot: false, body: '<div class="pick-list">' + E.CUSTOMERS.filter(function (c) { return !c.inactive; }).slice(0, 7).map(function (c) { return '<button class="pick-c card" data-c="' + c.id + '"><b>' + esc(c.name) + "</b><small>" + esc(c.phone || "sin teléfono") + "</small></button>"; }).join("") + "</div>" });
      $$("[data-c]", p.el).forEach(function (b) { b.onclick = function () { var c = E.cust(b.getAttribute("data-c")); pickedCust = c; $("[data-nm]", body).value = c.name; $("[data-ph]", body).value = c.phone || ""; p.close(); }; });
    };
    $("[data-x]", s.el).onclick = function () { s.close(); };
    if (C === "take" && !fromSale) { rows = [{ pid: "lock", desc: D.product("lock").desc, qty: 2 }, { pid: null, desc: "Manija de bronce para puerta antigua", qty: 2 }]; drawRows(); $("[data-nm]", body).value = "Rosa Medina"; }
    $("[data-ok]", s.el).onclick = function () {
      var e = $(".err-note", body); if (e) e.remove();
      var nm = $("[data-nm]", body).value.trim(), ph = $("[data-ph]", body).value.trim(), dep = parseInt(($("[data-dep]", body).value || "").replace(/\D/g, ""), 10) || 0;
      var bad = !rows.some(function (r) { return r.desc.trim(); }) ? "Falta qué pide." : !nm ? "Falta el nombre." : ph.replace(/\D/g, "").length < 10 ? "Falta el teléfono: hace falta para avisarle." : "";
      if (bad) { $(".e-pad-who", body).insertAdjacentHTML("afterend", '<p class="err-note">' + icon("warning") + bad + "</p>"); return; }
      var sheet = $(".e-pad-sheet", body);
      function file() {
        var o = { num: "039", name: nm, phone: ph, cust: pickedCust ? pickedCust.id : null, taken: "8/12", by: V3.me().name, promised: day == null ? null : (8 + day) + "/12", dep: dep, state: "Pendiente", lines: rows.filter(function (r) { return r.desc.trim(); }).map(function (r) { var p = r.pid ? D.product(r.pid) : null; return { pid: r.pid, desc: r.desc, unit: p ? p.unit : "un.", qty: r.qty, got: 0, out: 0 }; }) };
        sheet.classList.add("e-tear-off");
        setTimeout(function () { s.close("ok"); O.push(o); st.f = "open"; st.open = o.num; draw(); var b = $('.e-bagb[data-o="039"]'); if (b) b.classList.add("anim-drop"); V3.done("Pedido N.º 039 tomado." + (dep ? " Seña cobrada." : "") + " Lo que falta va a «Para comprar».", function () { O.splice(O.indexOf(o), 1); st.open = null; draw(); }); }, 420);
      }
      if (dep) { s.el.style.visibility = "hidden"; V3.openCharge({ total: { total: dep }, client: pickedCust, onPaid: function () { s.el.style.visibility = ""; file(); } }); }
      else file();
    };
  }
})();
