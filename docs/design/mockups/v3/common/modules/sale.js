/* sale · Vender (10 · pantalla 1): el mostrador.
   A la izquierda, el anotador donde se busca («¿Qué lleva?») con la lectora; en el medio, el ticket que sale de
   la impresora y crece con cada producto; a la derecha, la ficha del cliente, el pinche con las ventas en espera,
   el talón de la última venta y la tecla grande de Cobrar. Lo que se usa poco, en el cajón de abajo.
   En el celular: el cliente arriba, el ticket en el medio y, a mano del pulgar, el anotador, la lectora y Cobrar. */
(function () {
  "use strict";
  var V3 = window.V3, D = window.D2, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, money = V3.money, esc = V3.esc, PH = V3.device === "phone";
  var C = V3.S["case"];
  var IS_CHARGE = document.body.getAttribute("data-screen") === "charge";   // la página de Cobrar: la venta, con Cobrar abierto encima

  /* ---------------- La venta en curso ---------------- */
  var sale = V3.sale = {
    lines: [], client: null, totalDisc: 0, held: D.HELD.slice(), last: null, seq: 0,
    add: function (pid, qty, opts) {
      var p = D.product(pid); if (!p) return;
      var ex = sale.lines.filter(function (l) { return l.pid === pid && !l.free; })[0];
      if (ex) { ex.qty += qty || 1; draw(ex.key); return ex; }
      var l = { key: "l" + (++sale.seq), pid: pid, qty: qty || 1, price: p.p, manual: false, disc: 0 };
      if (opts) for (var k in opts) l[k] = opts[k];
      sale.lines.push(l); draw(l.key); return l;
    },
    remove: function (key) {
      var i = sale.lines.map(function (l) { return l.key; }).indexOf(key); if (i < 0) return;
      var l = sale.lines[i], row = $('[data-id="' + key + '"]');
      function gone() { sale.lines.splice(sale.lines.indexOf(l), 1); draw(); }
      if (row) { row.classList.add("anim-crumple"); setTimeout(gone, 420); } else gone();
      V3.done("Quitaste " + esc(desc(l)) + ".", function () { sale.lines.splice(Math.min(i, sale.lines.length), 0, l); draw(l.key); });
    },
    total: function () {
      var sum = 0, ldisc = 0;
      sale.lines.forEach(function (l) { var a = (l.price || 0) * l.qty; sum += a; ldisc += Math.round(a * l.disc / 100); });
      var cdisc = sale.client && sale.client.discount ? sale.client.discount : 0;
      var td = Math.round((sum - ldisc) * (sale.totalDisc + cdisc) / 100);
      var sub = sum - ldisc - td, round = -(sub % 100);
      return { sum: sum, ldisc: ldisc, tdisc: td, tdPct: sale.totalDisc + cdisc, round: round, total: sub + round };
    },
    blocked: function () { return !sale.lines.length || sale.lines.some(function (l) { return l.price == null; }) || sale.total().total <= 0; }
  };
  function desc(l) { return l.free ? l.free : D.product(l.pid).desc; }

  /* Los casos de la maqueta */
  if (C !== "empty") {
    sale.add = sale.add; // las líneas de arranque, sin animación
    [["screws", 2], ["paint", 1], ["lamp", 6]].forEach(function (x) { sale.lines.push({ key: "l" + (++sale.seq), pid: x[0], qty: x[1], price: D.product(x[0]).p, manual: false, disc: 0 }); });
  }
  if (C === "problems") {
    sale.lines.push({ key: "l" + (++sale.seq), pid: "grinder", qty: 3, price: D.product("grinder").p, manual: false, disc: 0 });
    sale.lines.push({ key: "l" + (++sale.seq), pid: "lamp9", qty: 2, price: null, manual: false, disc: 0 });
    sale.lines[0].price = 10000; sale.lines[0].manual = true;
  }
  if (IS_CHARGE && C === "dni") sale.lines.push({ key: "l" + (++sale.seq), pid: "drill", qty: 4, price: D.product("drill").p, manual: false, disc: 0 });
  if (C === "client" || (IS_CHARGE && C === "account")) sale.client = D.CUSTOMERS.filter(function (c) { return c.id === "rq"; })[0];
  if (C === "last" || (C === "empty" && !IS_CHARGE)) sale.last = { total: 45000, paid: 50000, change: 5000, inv: "Factura B 0003-00012431 · emitida", time: "11:42" };

  /* ---------------- El dibujo ---------------- */
  var main, els = {};
  V3.screen({
    id: IS_CHARGE ? "charge" : "sale", drawer: "sale", title: "Vender",
    cases: IS_CHARGE ? [["split", "Repartido: efectivo y débito"], ["credit", "Crédito en cuotas"], ["account", "Cuenta corriente, atrasado"], ["facA", "Factura A"], ["dni", "Venta grande: pide el DNI"], ["cash", "Paga con $ 50.000"], ["already", "Ya la cobró otra persona"]]
      : [["empty", "Vacía, con la última venta"], ["client", "Con un cliente que debe"], ["problems", "Renglones con avisos"], ["scan", "Escaneando"]],
    render: function (m) {
      main = m; m.classList.add("sale-screen");
      if (PH) phoneLayout(m); else deskLayout(m);
      draw();
      if (C === "scan" && !IS_CHARGE) setTimeout(scan, 300);
      if (IS_CHARGE) setTimeout(function () { charge(C); }, 250);
    }
  });

  function deskLayout(m) {
    var pad = h('<section class="notepad" aria-label="Buscar">' +
      '<div class="rings"></div><h2 class="hand">¿Qué lleva?</h2>' +
      '<div class="search-row"><label class="field big">' + icon("search") + '<input id="q" placeholder="Martillo, tornillo 8, un código…" autocomplete="off" data-autofocus></label>' +
      '<button class="gun-btn" data-key="E" title="Escanear (Alt + E)">' + V3.art.gun() + "<span>Escanear</span></button></div>" +
      (V3.S.net !== "on" && V3.S.ow ? '<div class="copy-note">' + icon("book") + " Buscando en la copia del catálogo de hoy 8:05</div>" : "") +
      '<div class="results" id="results"></div></section>');
    var tk = h('<section class="ticket-col"><div class="printer"><span class="slot"></span><span class="led"></span></div><div class="ticket sale-ticket" id="ticket"></div></section>');
    var side = h('<section class="sale-side">' +
      '<div id="client"></div>' +
      '<div class="spike-box" id="held"></div>' +
      '<div id="last"></div>' +
      '<div class="pay-zone"><button class="btn main register-key" id="charge" data-key="C"><span class="rk-l">Cobrar</span><span class="rk-t num" id="rk-total"></span></button></div></section>');
    m.appendChild(pad); m.appendChild(tk); m.appendChild(side);
    if (V3.C3 && V3.C3.photoSearch) V3.C3.photoSearch.attach($("#q", pad), $(".gun-btn", pad));   // «Buscar con una foto», la cámara del catálogo
    var cj = V3.cajon(cajonGroups()); cj.classList.add("sale-cajon"); side.appendChild(cj);
    els.q = $("#q", m); els.results = $("#results", m); els.ticket = $("#ticket", m); els.client = $("#client", m); els.held = $("#held", m); els.last = $("#last", m);
    wireSearch(els.q, els.results);
    $(".gun-btn", m).onclick = scan;
    $("#charge", m).onclick = charge;
    V3.markList(els.results, ".res", { onEnter: function (r) { addFromResult(r); }, enterWithText: true });
    V3.markList(els.ticket, ".tline");
    hidden(m);
  }
  /* Las letras fijas que no tienen botón a la vista (00 · R2.8): la cantidad, el precio, quitar, el descuento, el cliente y la espera */
  function hidden(m) {
    var bar = h('<div class="hidden-keys" aria-hidden="true">' +
      '<button data-key="A" data-hk="qty"></button><button data-key="P" data-hk="price"></button><button data-key="Q" data-hk="remove"></button>' +
      '<button data-key="D" data-hk="disc"></button><button data-key="L" data-hk="client"></button><button data-key="S" data-hk="hold"></button></div>');
    m.appendChild(bar);
    $$("[data-hk]", bar).forEach(function (b) {
      b.onclick = function () {
        var k = b.getAttribute("data-hk"), row = $(".tline.is-marked"), l = row && sale.lines.filter(function (x) { return x.key === row.getAttribute("data-id"); })[0];
        if (k === "client") return pickClient();
        if (k === "hold") return hold();
        if (k === "disc") return discount(l);
        if (!l) { V3.note("Marcá un renglón del ticket con ↑ ↓ (con el buscador vacío)."); return; }
        if (k === "qty") qtySheet(l); else if (k === "price") priceSheet(l); else if (k === "remove") sale.remove(l.key);
      };
    });
  }

  function phoneLayout(m) {
    m.appendChild(h('<div class="ph-client-row"><div id="client"></div></div>'));
    var cj = V3.cajon(cajonGroups(), { label: "Otras cosas" }); cj.classList.add("ph-cajon"); $(".ph-client-row", m).appendChild(cj);
    m.appendChild(h('<div id="last"></div>'));
    m.appendChild(h('<div class="ticket sale-ticket" id="ticket"></div>'));
    var dock = h('<div class="ph-dock"><div class="ph-search"><button class="field big ph-q" id="phq">' + icon("search") + '<span>¿Qué lleva?</span></button><button class="cam-btn" title="Buscar con una foto">' + icon("camera") + '</button><button class="gun-btn" title="Escanear">' + V3.art.gun() + "<span>Escanear</span></button></div>" +
      '<button class="btn main register-key" id="charge"><span class="rk-l">Cobrar</span><span class="rk-t num" id="rk-total"></span></button></div>');
    document.querySelector(".app").insertBefore(dock, document.querySelector(".plan"));
    els.ticket = $("#ticket", m); els.client = $("#client", m); els.last = $("#last", m); els.held = null;
    $(".gun-btn", dock).onclick = scan;
    $(".cam-btn", dock).onclick = photoSearch;
    $("#phq", dock).onclick = phoneSearch;
    $("#charge", dock).onclick = charge;
  }

  function cajonGroups() {
    var g = [{ title: "La venta", items: [
      { label: "Ítem libre", icon: "pencil", sub: "Algo que no está en el catálogo", onClick: freeItem, letter: "I" },
      { label: "Retomar la siguiente en espera", icon: "spike", sub: sale.held.length + " en el pinche", onClick: function () { resume(0); }, letter: "R" },
      { label: "Guardar como presupuesto", icon: "note", needsNet: true, onClick: quote, letter: "G" },
      { label: "No llevó", icon: "x", sub: "Anotar lo que buscaba y no había", onClick: notTaken, letter: "N" },
      { label: "Vaciar la venta", icon: "trash", onClick: empty, letter: "V" }] },
    { title: "El cliente", items: [
      { label: "Cobrar cuenta", icon: "book", perm: "Cobrar cuentas corrientes", needsNet: true, onClick: collectAccount, letter: "C" },
      { label: "Sacar el cliente", icon: "person", onClick: function () { sale.client = null; draw(); }, letter: "S" }] }];
    if (PH) g[0].items.unshift({ label: "Dejar en espera", icon: "spike", onClick: hold, letter: "E" }, { label: "Pasar a la caja", icon: "computer", sub: "La cobra la computadora del mostrador", onClick: passToRegister, letter: "P" });
    return g;
  }

  /* ---------------- Dibujar ---------------- */
  function draw(fresh) {
    drawTicket(fresh); drawClient(); drawHeld(); drawLast();
    var t = sale.total();
    $("#rk-total").textContent = sale.lines.length ? money(t.total) : "";
    $("#charge").classList.toggle("is-off", sale.blocked());
    $("#charge").title = sale.blocked() ? (sale.lines.some(function (l) { return l.price == null; }) ? "Hay un renglón sin precio" : "La venta está vacía") : "Cobrar (Alt + C)";
  }
  function drawTicket(fresh) {
    var t = sale.total(), tk = els.ticket;
    var head = '<div class="tk-head"><b>FERREBRESS</b><span>Venta en curso · ' + (sale.client ? esc(sale.client.name) : "Consumidor final") + "</span></div>";
    if (!sale.lines.length) {
      tk.innerHTML = head + '<div class="tk-empty"><span class="hand">El ticket está en blanco</span><span>' + (PH ? "Buscá o escaneá un producto, abajo." : "Escribí en el anotador o escaneá un producto para empezar.") + "</span>" + (PH ? "" : '<span class="arrow-hand">⟵ acá</span>') + "</div>";
      return;
    }
    tk.innerHTML = head + '<div class="tk-lines"></div>' +
      '<div class="tk-sum">' + row("Suma", money(t.sum), "La suma de los renglones") +
      (t.ldisc ? row("Descuentos de renglones", "− " + money(t.ldisc).replace("$ ", "$ ")) : "") +
      (t.tdisc ? row("Descuento sobre el total (" + t.tdPct + " %)", "− " + money(t.tdisc)) : "") +
      (t.round ? row("Redondeo", money(t.round)) : "") +
      '<div class="tk-total"><span>TOTAL</span><b class="num">' + money(t.total) + "</b></div></div>";
    var box = $(".tk-lines", tk);
    sale.lines.forEach(function (l) {
      var p = l.free ? null : D.product(l.pid);
      var marks = [];
      if (p && p.stock != null && l.qty > p.stock) marks.push('<span class="mark">No alcanza: hay ' + V3.qty(p.stock, p.unit) + "</span>");
      if (p && p.reserved) marks.push('<span class="mark amber">' + p.reserved + " apartados</span>");
      if (l.price == null) marks.push('<span class="mark">Sin precio</span>');
      if (l.manual) marks.push('<span class="mark blue">Precio a mano</span>');
      if (p && p.discontinued) marks.push('<span class="mark gray">Dado de baja</span>');
      var unit = p ? p.unit : "un.", amount = l.price == null ? null : l.price * l.qty;
      var front = '<div class="tl">' + (PH ? "" : '<span class="thumb sm">' + (p && D.photoSrc(p) ? '<img src="' + D.photoSrc(p) + '" alt="">' : icon("box")) + "</span>") +
        '<div class="tl-d"><b>' + esc(desc(l)) + "</b>" +
        '<div class="tl-q' + (PH ? "" : " stepper sm") + '">' + (PH ? "" : '<button class="qk" data-dq="-1" title="Uno menos">' + icon("minus") + "</button>") + '<span class="q num">' + V3.qty(l.qty, unit) + "</span>" + (PH ? "" : '<button class="qk" data-dq="1" title="Uno más">' + icon("plus") + "</button>") +
        '<span class="x">×</span><span class="num">' + (l.price == null ? "—" : money(l.price)) + "</span></div>" +
        (marks.length ? '<div class="tl-m">' + marks.join("") + "</div>" : "") +
        (l.disc ? '<div class="tl-disc">Descuento ' + l.disc + " %: − " + money(Math.round(amount * l.disc / 100)) + "</div>" : "") + "</div>" +
        '<b class="tl-a num">' + (amount == null ? "—" : money(amount)) + "</b></div>";
      var acts = [
        { label: "Volver al precio calculado", icon: "undo", onClick: function () { l.price = p.p; l.manual = false; draw(l.key); } },
        { label: "Cambiar el margen", icon: "percent", perm: "Cambiar márgenes", onClick: function () { V3.note("Acá se abre el margen del producto (como en su ficha)."); } },
        { label: "Tomar un pedido de cliente", icon: "note", onClick: function () { takeOrder(p); } }];
      if (PH) acts = [{ label: "Cantidad", icon: "plus", onClick: function () { qtySheet(l); } }, { label: "Precio a mano", icon: "pencil", perm: "Poner precio a mano", onClick: function () { priceSheet(l); } },
        { label: "Descuento", icon: "percent", onClick: function () { discount(l); } }, { label: "Quitar", icon: "trash", tone: "red", onClick: function () { sale.remove(l.key); } }].concat(acts);
      else acts.push({ label: "Quitar", icon: "trash", tone: "red", onClick: function () { sale.remove(l.key); } });
      if (!l.manual) acts = acts.filter(function (a) { return a.label !== "Volver al precio calculado"; });
      var el = V3.flipRow(front, acts, { id: l.key, cls: "tline", backTitle: desc(l) });
      if (l.key === fresh) el.classList.add("anim-drop");
      $$("[data-dq]", el).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var n = l.qty + (+b.getAttribute("data-dq")); if (n <= 0) sale.remove(l.key); else { l.qty = n; draw(); } }; });
      if (PH) $(".face.front", el).addEventListener("click", function (e) { if (!e.target.closest("button")) el.classList.toggle("is-flipped"); });
      box.appendChild(el);
    });
    function row(a, b, why) { return '<div class="tk-row"' + (why ? ' title="' + esc(why) + '"' : "") + "><span>" + a + '</span><span class="num">' + b + "</span></div>"; }
  }
  function drawClient() {
    var c = sale.client, el = els.client;
    if (!c) { el.innerHTML = '<button class="client-slot" data-pick>' + icon("person") + "<span><b>¿Para quién es?</b><small>" + (PH ? "Elegir cliente" : "Elegir un cliente · Alt + L") + "</small></span></button>"; }
    else el.innerHTML = '<div class="client-card card tilt-l">' + '<span class="cc-clip"></span><b>' + esc(c.name) + "</b><span>" + icon("phone") + " " + esc(c.phone) + "</span>" +
      (c.debt ? '<span class="cc-debt">Debe <b>' + money(c.debt) + "</b>" + (c.late ? ' <span class="mark">Atrasado ' + c.late + " días</span>" : "") + "</span>" : "") + (c.credit ? '<span class="cc-cred">Saldo a favor ' + money(c.credit) + "</span>" : "") +
      (c.note ? '<small class="muted">' + esc(c.note) + "</small>" : "") + '<button class="btn sm ghost" data-pick>Cambiar</button></div>';
    $$("[data-pick]", el).forEach(function (b) { b.onclick = pickClient; });
  }
  function drawHeld() {
    if (!els.held) return;
    var n = sale.held.length;
    els.held.innerHTML = '<button class="spike-btn" data-resume title="Ver las ventas en espera">' + V3.art.spike(n) + '<span><b>En espera: ' + n + "</b><small>" + (n ? sale.held.map(function (x) { return x.time; }).join(" · ") : "Ninguna") + '</small></span></button><button class="btn sm" data-hold data-key="S">' + icon("spike") + "Dejar en espera</button>";
    $("[data-resume]", els.held).onclick = heldSheet;
    $("[data-hold]", els.held).onclick = hold;
  }
  function drawLast() {
    var L = sale.last;
    if (!L) { els.last.innerHTML = ""; return; }
    els.last.innerHTML = '<div class="last-stub"><span class="ls-t">Última venta · ' + L.time + '</span><div class="ls-r"><span>Total</span><b class="num">' + money(L.total) + '</b></div><div class="ls-r"><span>Pagó con</span><span class="num">' + money(L.paid) + '</span></div><div class="ls-r big"><span>Vuelto</span><b class="num">' + money(L.change) + '</b></div><small>' + esc(L.inv) + '</small><button class="btn sm" data-go="send-invoice">' + icon("chat") + "Mandar la factura</button></div>";
  }

  /* ---------------- Buscar ---------------- */
  function resultsHtml(list) {
    return list.slice(0, 7).map(function (p) {
      var st = p.stock == null ? (p.kind ? "" : "sin contar") : "hay " + V3.qty(p.stock, p.unit);
      return '<div class="res-wrap" data-pid="' + p.id + '"></div>';
    }).join("");
  }
  function fillResults(box, list) {
    box.innerHTML = resultsHtml(list);
    $$(".res-wrap", box).forEach(function (w) {
      var p = D.product(w.getAttribute("data-pid"));
      var st = p.stock == null ? (p.kind ? (p.kind === "service" ? "servicio" : "combo") : "sin contar") : "hay " + V3.qty(p.stock, p.unit);
      var front = '<div class="res-in"><span class="thumb">' + (D.photoSrc(p) ? '<img src="' + D.photoSrc(p) + '" alt="">' : icon(p.kind === "service" ? "wrench" : "box")) + "</span>" +
        '<div class="res-d"><b>' + esc(p.desc) + "</b><small>" + esc(p.brand) + (D.sector(p.sector) ? " · " + esc(D.sector(p.sector).name) : "") + '</small><span class="res-st' + (p.low ? " low" : "") + '">' + st + (p.reserved ? " · " + p.reserved + " apartados" : "") + "</span></div>" +
        '<span class="tag' + (p.p == null ? " gray" : "") + '"><span class="hand">' + (p.p == null ? "sin precio" : money(p.p)) + "</span></span></div>";
      var row = V3.flipRow(front, [{ label: "Tomar un pedido de cliente", icon: "note", onClick: function () { takeOrder(p); } }], { cls: "res", backTitle: p.desc });
      row.setAttribute("data-pid", p.id);
      row.addEventListener("click", function (e) { if (!e.target.closest("button")) addFromResult(row); });
      w.replaceWith(row);
    });
  }
  function wireSearch(input, box) {
    var t;
    function run() {
      var q = input.value.trim();
      if (!q) { box.innerHTML = '<div class="empty-hint"><svg viewBox="0 0 120 60" width="150"><path d="M10 50 C 40 10, 80 10, 110 30" fill="none" stroke="#8e7c69" stroke-width="2" stroke-dasharray="5 5"/><path d="M14 40l-4 10 10-2" fill="none" stroke="#8e7c69" stroke-width="2"/></svg><span class="hand">Escribí lo que pide el cliente</span><span>o tocá la lectora para leer el código</span></div>'; return; }
      var list = D.search(q);
      if (/^\d{8,}$/.test(q) && D.BARCODES[q]) { input.value = ""; sale.add(D.BARCODES[q].id); run(); return; }
      if (!list.length) { box.innerHTML = '<div class="empty-hint"><span class="hand">No hay nada con «' + esc(q) + '»</span><span>Probá con otra palabra o vendelo como ítem libre.</span><button class="btn sm" data-free>' + icon("pencil") + "Ítem libre</button></div>"; $("[data-free]", box).onclick = freeItem; return; }
      fillResults(box, list);
      var first = $(".res", box); if (first && !PH) V3.mark(first);
    }
    input.addEventListener("input", function () { clearTimeout(t); t = setTimeout(run, 150); });
    input.addEventListener("keydown", function (e) { if (e.key === "Escape" && input.value) { input.value = ""; run(); e.stopPropagation(); } });
    run();
  }
  function addFromResult(row) {
    var pid = row.getAttribute("data-pid"); var p = D.product(pid);
    row.classList.add("anim-into-drawer");
    setTimeout(function () { sale.add(pid); if (els.q) { els.q.value = ""; els.q.dispatchEvent(new Event("input")); els.q.focus(); } }, 220);
    if (PH) V3.note("Agregaste " + esc(p.desc) + ".");
  }
  function phoneSearch() {
    var s = V3.sheet({ title: "¿Qué lleva?", cls: "ph-search-sheet", foot: false, body: '<label class="field big">' + icon("search") + '<input placeholder="Martillo, tornillo 8, un código…"></label><div class="results" id="phres"></div>' });
    var inp = $("input", s.el); wireSearch(inp, $("#phres", s.el));
    els.q = null;
    $("#phres", s.el).addEventListener("click", function (e) { var r = e.target.closest(".res"); if (r && !e.target.closest("button")) { setTimeout(function () { s.close(); }, 200); } });
    if (C === "phsearch") { inp.value = "lamp"; inp.dispatchEvent(new Event("input")); }
  }

  /* ---------------- Escanear (03 · R9; en Vender queda abierto y lee uno tras otro) ---------------- */
  function scan() {
    V3.scanner({ continuous: true, onRead: function (code) {
      var p = D.BARCODES[code];
      if (p) { sale.add(p.id); V3.note("Pip · " + esc(p.desc)); return; }
      unknownCode(code);
    } });
  }
  function unknownCode(code) {
    var s = V3.sheet({ title: "Ese código no es de ningún producto", width: 480, body: '<p class="print code-big">' + icon("barcode") + " " + code + "</p><p>¿Qué hacemos con él?</p>",
      foot: '<button class="btn" data-a>' + icon("tag") + 'Cargárselo a un producto</button><button class="btn main" data-b>' + icon("pencil") + "Venderlo como ítem libre</button>" });
    $("[data-a]", s.el).onclick = function () { s.close(); V3.note("Buscá el producto: el código queda cargado en él, con «Deshacer»."); };
    $("[data-b]", s.el).onclick = function () { s.close(); freeItem(); };
  }

  /* ---------------- Lo de un renglón ---------------- */
  function numSheet(title, label, value, unit, onOk, extra) {
    var s = V3.sheet({ title: title, width: 420, body: (extra || "") + '<label class="field big"><input inputmode="decimal" value="' + value + '" data-autofocus>' + (unit ? '<span class="muted">' + unit + "</span>" : "") + "</label>",
      foot: '<button class="btn main" data-ok>' + icon("check") + "Listo</button>" });
    var i = $("input", s.el); setTimeout(function () { i.select(); }, 80);
    function ok() { var v = parseFloat(i.value.replace(".", "").replace(",", ".")); if (!(v > 0)) { if (!$(".err-note", s.el)) i.parentNode.insertAdjacentHTML("afterend", '<p class="err-note">' + icon("warning") + label + "</p>"); return; } s.close(); onOk(v); }
    $("[data-ok]", s.el).onclick = ok; i.addEventListener("keydown", function (e) { if (e.key === "Enter") ok(); });
  }
  function qtySheet(l) { var p = D.product(l.pid); numSheet("Cantidad", "Una cantidad mayor que cero.", String(l.qty).replace(".", ","), p ? p.unit : "un.", function (v) { l.qty = v; draw(l.key); }, '<p class="muted">' + esc(desc(l)) + "</p>"); }
  function priceSheet(l) {
    if (!V3.can("Poner precio a mano")) { V3.note("Poner precio a mano necesita el permiso «Poner precio a mano»."); return; }
    numSheet("Precio a mano", "Un precio mayor que cero.", l.price || "", "$ c/u", function (v) { l.price = Math.round(v); l.manual = true; draw(l.key); }, '<p class="muted">' + esc(desc(l)) + " · el calculado es " + money(D.product(l.pid).p) + "</p>");
  }
  function discount(l) {
    var on = l ? esc(desc(l)) : "el total";
    numSheet("Descuento", "Un porcentaje de 1 a 100.", l ? l.disc || "" : sale.totalDisc || "", "%", function (v) { if (l) l.disc = v; else sale.totalDisc = v; draw(); V3.done("Descuento de " + v + " % sobre " + on + ".", function () { if (l) l.disc = 0; else sale.totalDisc = 0; draw(); }); }, '<p class="muted">Sobre ' + on + "</p>");
  }

  /* ---------------- El cliente (13 · pick-customer, en esta pantalla) ---------------- */
  function pickClient(then) {
    var list = D.CUSTOMERS.slice(0, 6);
    var s = V3.sheet({ title: "¿Para quién es?", width: 520, body: '<label class="field">' + icon("search") + '<input placeholder="Nombre, teléfono o CUIT" data-autofocus></label><div class="pick-list">' + list.map(function (c, i) {
      return '<button class="pick-c card" data-c="' + c.id + '"><b>' + esc(c.name) + "</b><small>" + esc(c.phone || "sin teléfono") + (c.debt ? " · debe " + money(c.debt) : "") + "</small>" + (c.late ? '<span class="mark">Atrasado</span>' : "") + "</button>";
    }).join("") + "</div>", foot: '<button class="btn" data-new>' + icon("plus") + "Dar de alta rápido</button>" });
    V3.markList($(".pick-list", s.el), ".pick-c");
    $$("[data-c]", s.el).forEach(function (b) { b.onclick = function () { sale.client = D.customer(b.getAttribute("data-c")); s.close(); draw(); }; });
    $("[data-new]", s.el).onclick = function () {
      s.close();
      V3.newCustomer({ quick: true, onSaved: function (c) { sale.client = { id: c.id, name: c.name, phone: c.phone, debt: 0 }; draw(); if (then) then(); },
        onPick: function (c) { sale.client = D.customer(c.id) || { id: c.id, name: c.name, phone: c.phone }; draw(); if (then) then(); }, onUndo: function () { sale.client = null; draw(); } });
    };
    $$("[data-c]", s.el).forEach(function (b) { b.addEventListener("click", function () { if (then) setTimeout(then, 250); }); });
  }

  /* «Cobrar cuenta» (13 · pantalla 4): la del cliente de la venta; sin cliente, primero se elige */
  function collectAccount() {
    if (!sale.client) { V3.note("¿De quién es la cuenta? Elegí el cliente."); pickClient(collectAccount); return; }
    var c = V3.E && V3.E.cust(sale.client.id);
    if (!c || !c.debt) { V3.note(esc(sale.client.name) + " no debe nada."); return; }
    V3.openCollect({ client: c, backLabel: "Volver a la venta", onPaid: function () { draw(); } });
  }
  /* «Tomar un pedido de cliente» del producto que se mira (10 · R18.1): el talonario de encargos, en Pedidos de clientes */
  function takeOrder(p) { V3.go("customer-orders", { "case": "take", p: p.id }); }
  /* «Buscar con una foto» (07 · pantalla 7): la cámara del catálogo, que escribe en el buscador */
  function photoSearch() {
    var C3 = V3.C3; if (!C3 || !C3.photoSearch) return;
    if (PH) { phoneSearch(); var inp = $(".ph-search-sheet input"); C3.photoSearch.open(inp, inp); }
    else C3.photoSearch.open(els.q || $("#q"), $(".gun-btn"));
  }

  /* ---------------- El pinche: dejar en espera y retomar (10 · R2.11) ---------------- */
  function hold() {
    if (!sale.lines.length) { V3.note("No hay nada para dejar en espera."); return; }
    var t = sale.total(), tk = els.ticket;
    tk.style.transition = "transform .45s cubic-bezier(.5,0,.7,.4), opacity .45s"; tk.style.transform = PH ? "translateY(-40px) scale(.6)" : "translate(380px, 40px) rotate(14deg) scale(.4)"; tk.style.opacity = "0";
    setTimeout(function () {
      sale.held.unshift({ id: "h" + Date.now(), time: "11:59", by: V3.me().name, cust: sale.client ? sale.client.id : null, lines: sale.lines.map(function (l) { return [l.pid, l.qty]; }), total: t.total });
      sale.lines = []; sale.client = null; tk.style.transition = "none"; tk.style.transform = ""; tk.style.opacity = ""; draw();
      V3.done("La venta quedó en el pinche.", function () { var x = sale.held.shift(); restore(x); });
    }, 460);
  }
  function restore(x) { sale.lines = x.lines.map(function (a) { return { key: "l" + (++sale.seq), pid: a[0], qty: a[1], price: D.product(a[0]).p, manual: false, disc: 0 }; }); sale.client = x.cust ? D.customer(x.cust) : null; draw(); }
  function resume(i) {
    var x = sale.held[i]; if (!x) { V3.note("No hay ventas en espera."); return; }
    if (sale.lines.length) { sale.held.push({ id: "h" + Date.now(), time: "11:59", by: V3.me().name, cust: sale.client ? sale.client.id : null, lines: sale.lines.map(function (l) { return [l.pid, l.qty]; }), total: sale.total().total }); }
    sale.held.splice(i, 1); restore(x); V3.note("Retomaste la venta de las " + x.time + (sale.held.length ? ". La que tenías quedó en el pinche." : "."));
  }
  function heldSheet() {
    var s = V3.sheet({ title: "En el pinche", width: 600, foot: false, body: sale.held.length ? '<div class="held-list">' + sale.held.map(function (x, i) {
      var c = x.cust ? D.customer(x.cust) : null;
      return '<div class="held-t ticket"><div class="ht-h"><b>' + x.time + "</b> · " + esc(x.by) + (x.passedBy ? ' · <span class="mark blue">La pasó ' + esc(x.passedBy) + "</span>" : "") + "</div><div>" + (c ? esc(c.name) : "Sin cliente") + "</div><ul>" +
        x.lines.map(function (a) { return "<li>" + a[1] + " × " + esc(D.product(a[0]).desc) + "</li>"; }).join("") + '</ul><div class="ht-f"><b class="num">' + money(x.total) + '</b><button class="btn sm main" data-r="' + i + '">' + icon("undo") + "Retomar</button></div></div>";
    }).join("") + "</div>" : '<p class="empty-hint">No hay ventas en espera.</p>' });
    $$("[data-r]", s.el).forEach(function (b) { b.onclick = function () { s.close(); resume(+b.getAttribute("data-r")); }; });
  }

  /* ---------------- Lo del cajón ---------------- */
  function freeItem() {
    var s = V3.sheet({ title: "Ítem libre", width: 480, body: '<label class="field"><input placeholder="Qué es (por ejemplo, «Varilla roscada cortada»)" data-autofocus></label><div class="two"><label class="field"><span class="muted">$</span><input inputmode="numeric" placeholder="Precio"></label>' +
      '<div class="vat-pick"><span class="muted small">IVA</span><button class="stamp is-on" data-v="21">21 %</button><button class="stamp" data-v="10.5">10,5 %</button></div></div>', foot: '<button class="btn main" data-ok>' + icon("plus") + "Agregar al ticket</button>" });
    $$(".vat-pick .stamp", s.el).forEach(function (b) { b.onclick = function () { $$(".vat-pick .stamp", s.el).forEach(function (x) { x.classList.toggle("is-on", x === b); }); }; });
    $("[data-ok]", s.el).onclick = function () {
      var ins = $$("input", s.el), d = ins[0].value.trim(), pr = parseInt(ins[1].value.replace(/\D/g, ""), 10);
      if (!d || !(pr > 0)) { if (!$(".err-note", s.el)) $(".sheet-body", s.el).insertAdjacentHTML("beforeend", '<p class="err-note">' + icon("warning") + "Falta qué es o el precio.</p>"); return; }
      s.close(); sale.lines.push({ key: "l" + (++sale.seq), pid: "free", free: d, qty: 1, price: pr, manual: false, disc: 0 }); draw("l" + sale.seq);
    };
  }
  function empty() {
    if (!sale.lines.length) return;
    var old = { lines: sale.lines, client: sale.client };
    els.ticket.classList.add("anim-crumple");
    setTimeout(function () { els.ticket.classList.remove("anim-crumple"); sale.lines = []; sale.client = null; draw(); }, 480);
    V3.done("Vaciaste la venta.", function () { sale.lines = old.lines; sale.client = old.client; draw(); });
  }
  function notTaken() {
    var s = V3.sheet({ title: "No llevó", width: 480, body: '<p class="muted">Lo que el cliente buscaba y no se vendió. Sirve para saber qué comprar.</p><label class="field"><input placeholder="Qué buscaba" value="Llave francesa 12&quot;" data-autofocus></label>' +
      '<div class="why-row"><button class="stamp" data-w>No había</button><button class="stamp" data-w>Le pareció caro</button><button class="stamp" data-w>Otro</button></div><p class="muted small">El motivo es opcional.</p>', foot: '<button class="btn main" data-ok>' + icon("check") + "Anotar</button>" });
    $$("[data-w]", s.el).forEach(function (b) { b.onclick = function () { $$("[data-w]", s.el).forEach(function (x) { x.classList.toggle("is-on", x === b); }); }; });
    $("[data-ok]", s.el).onclick = function () { s.close(); V3.done("Anotado en «Lo que no se vendió».", function () {}); };
  }
  function quote() {
    if (!sale.lines.length) { V3.note("La venta está vacía."); return; }
    var s = V3.sheet({ title: "Guardar como presupuesto", width: 460, body: "<p>¿Hasta cuándo vale?</p>" + '<div class="why-row"><button class="stamp is-on" data-d>7 días</button><button class="stamp" data-d>15 días</button><button class="stamp" data-d>30 días</button></div>', foot: '<button class="btn main" data-ok>' + icon("note") + "Guardar</button>" });
    $$("[data-d]", s.el).forEach(function (b) { b.onclick = function () { $$("[data-d]", s.el).forEach(function (x) { x.classList.toggle("is-on", x === b); }); }; });
    $("[data-ok]", s.el).onclick = function () { s.close(); V3.busy(null, 600).then(function () { sale.lines = []; sale.client = null; draw(); V3.done("Guardado como presupuesto N.º 0412.", function () {}); }); };
  }
  function passToRegister() {
    if (!sale.lines.length) { V3.note("La venta está vacía."); return; }
    var s = V3.sheet({ title: "Pasar a la caja", body: "<p>¿A qué computadora?</p>" + '<div class="pick-list"><button class="pick-c card" data-pc>' + icon("computer") + "<b>Mostrador</b><small>Lucía Ferreyra</small></button><button class=\"pick-c card\" data-pc>" + icon("computer") + "<b>Caja del fondo</b><small>Ana Núñez</small></button></div>", foot: false });
    $$("[data-pc]", s.el).forEach(function (b) { b.onclick = function () { s.close(); sale.lines = []; sale.client = null; draw(); V3.done("La pasaste a la caja: la cobran desde la computadora.", function () {}); }; });
  }

  /* ---------------- Cobrar (pantalla 2) ---------------- */
  function charge(preset) {
    if (sale.blocked()) { V3.note(sale.lines.length ? "Hay un renglón sin precio: ponele precio o quitalo." : "La venta está vacía."); return; }
    V3.openCharge({ total: sale.total(), client: sale.client, preset: typeof preset === "string" ? preset : null, onPaid: function (r) {
      sale.last = { total: r.total, paid: r.paid || r.total, change: r.change || 0, inv: "Factura " + (r.facA ? "A 0003-00000916" : "B 0003-00012432") + " · emitida", time: "11:59" };
      sale.lines = []; sale.client = null; draw();
    } });
  }
  V3.saleCharge = charge;
})();
