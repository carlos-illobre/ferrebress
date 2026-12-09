/* e-sales · Vender → Ventas del día (10 · pantalla 4), Cambiar o devolver (pantalla 5) y Mandar la factura (pantalla 3).
   El mostrador después de cobrar: a la izquierda, el almanaque de taco (el día que se mira: se arranca la hoja para
   ir a otro) y la cinta del informe del día que imprime la registradora (los totales); en el medio, el cordel con
   los tickets de cada venta colgados con su broche; a la derecha, el ticket que se descolgó para mirarlo, con su
   esquina doblada (lo demás de la venta, del otro lado). Cambiar o devolver es la balanza de dos platos: lo que
   vuelve en uno, lo que se lleva en el otro, y la aguja dice cuánto hay que cobrar o devolver.
   La página send-invoice es esta misma, con una venta abierta y «Mandar la factura» encima. */
(function () {
  "use strict";
  var V3 = window.V3, D = window.D2, E = V3.E, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, money = V3.money, esc = V3.esc, PH = V3.device === "phone";
  var C = V3.S["case"], SCREEN = document.body.getAttribute("data-screen");
  var SEE_ALL = V3.can("Ver las ventas del día"), OTHER_DAYS = V3.can("Ver ventas de otros días");
  var CAN_SEARCH = OTHER_DAYS || V3.can(["Anular ventas del día", "Anular ventas de cualquier día", "Registrar devoluciones"]);
  var st = { day: C === "otherday" ? 1 : 0, open: null, q: "", at: "11:58" };
  var els = {};

  V3.screen({
    id: SCREEN === "send-invoice" ? "send-invoice" : "today-sales", drawer: "today-sales", title: SCREEN === "send-invoice" ? "Mandar la factura" : "Ventas del día",
    cases: SCREEN === "send-invoice" ? [["one", "Un solo comprobante"], ["pending", "La factura está pendiente"], ["rejected", "La factura fue rechazada"], ["badphone", "Un teléfono que no vale"]] :
      [["empty", "Todavía no hay ventas hoy"], ["otherday", "Ayer, con un reintegro sin hacer"], ["search", "Buscando: pasó el plazo"], ["nosearch", "Buscando, sin resultados"], ["return", "Cambiar o devolver abierto"], ["outofterm", "Cambiar fuera de plazo: solo fallado"], ["noSale", "Cambio sin la venta"], ["annul", "Anulando una venta"], ["correct", "Corrigiendo una venta"], ["oldcopy", "Sin conexión, con la copia vieja"]],
    render: function (m) {
      m.classList.add("e-sales");
      if (PH) phone(m); else desk(m);
      if (!PH && !C) { var f = list()[0]; if (f) st.open = f.id; }
      draw();
      setTimeout(opening, 300);
    }
  });

  function opening() {
    if (SCREEN === "send-invoice") {
      var id = C === "pending" ? "s7" : C === "rejected" ? "s5" : C === "one" ? "s9" : "s4";
      openSale(id); setTimeout(function () { sendInvoice(E.sale(id)); }, PH ? 50 : 200); return;
    }
    if (C === "search" || C === "nosearch") { var q = C === "search" ? "taladro" : "cortadora de césped"; if (els.q) { els.q.value = q; st.q = q; draw(); } else { st.q = q; phoneSearch(); } }
    if (C === "return" || C === "oldcopy") { openSale("s4"); setTimeout(function () { openReturn(E.sale("s4")); }, 200); }
    if (C === "outofterm") setTimeout(function () { openReturn(E.sale("o2")); }, 100);
    if (C === "noSale") setTimeout(function () { openReturn(null); }, 100);
    if (C === "annul") { openSale("s6"); setTimeout(function () { annul(E.sale("s6")); }, 200); }
    if (C === "correct") { openSale("s9"); setTimeout(function () { correct(E.sale("s9")); }, 200); }
    if (C === "otherday" && !PH) openSale("y4");
  }

  function list() {
    var L = C === "empty" && st.day === 0 ? [] : E.day(st.day);
    if (!SEE_ALL) L = L.filter(function (s) { return s.by === V3.me().name; });
    return L;
  }

  /* ---------------- La computadora ---------------- */
  function desk(m) {
    var left = h('<section class="e-left"></section>'), mid = h('<section class="e-mid"></section>'), right = h('<section class="e-right"><div id="e-open"></div></section>');
    left.innerHTML = '<div id="e-daybox"></div>' + (SEE_ALL ? '<div class="e-z ticket" id="e-z"></div>' : '<div class="e-own card tilt-l">' + icon("person") + "<div><b>Tus ventas de hoy</b><p>Ves solo las que cobraste vos, sin los totales del día.</p></div></div>");
    mid.innerHTML = '<div class="e-mid-top">' + (CAN_SEARCH ? '<label class="field" data-key="B">' + icon("search") + '<input id="e-q" placeholder="Buscar una venta: producto, cliente, importe o factura" autocomplete="off"></label>' : "") +
      '<button class="btn e-refresh" data-refresh title="Actualizar">' + icon("refresh") + '<span><b>Actualizar</b><small id="e-at">Ventas de las ' + st.at + "</small></span></button></div>" +
      '<div class="e-cord" id="e-list"></div>';
    m.appendChild(left); m.appendChild(mid); m.appendChild(right);
    var cj = V3.cajon(cajon()); cj.classList.add("e-cajon"); left.appendChild(cj);
    els.q = $("#e-q", m); els.list = $("#e-list", m); els.open = $("#e-open", m); els.day = $("#e-daybox", m); els.z = $("#e-z", m);
    if (els.q) els.q.addEventListener("input", function () { st.q = els.q.value.trim(); drawList(); });
    $("[data-refresh]", m).onclick = refresh;
    V3.markList(els.list, ".e-tk", { onMark: function (t) { openSale(t.getAttribute("data-s")); }, onEnter: function (t) { openSale(t.getAttribute("data-s")); } });
  }
  /* ---------------- El celular ---------------- */
  function phone(m) {
    m.innerHTML = '<div class="e-ph-top"><div id="e-daybox"></div>' + (SEE_ALL ? '<button class="e-ph-z" data-z><span class="e-ph-z-t">Informe del día</span><b class="num" id="e-ph-tot"></b><small id="e-ph-cnt"></small></button>' : '<div class="e-own sm">' + icon("person") + "<span>Solo tus ventas de hoy</span></div>") + "</div>" +
      '<div class="e-ph-row">' + (CAN_SEARCH ? '<button class="field e-ph-q" data-phq>' + icon("search") + "<span>Buscar una venta</span></button>" : "") + "</div>" +
      '<div class="e-cord" id="e-list"></div>';
    var cj = V3.cajon(cajon()); cj.classList.add("e-ph-cajon"); $(".e-ph-row", m).appendChild(cj);
    els.list = $("#e-list", m); els.day = $("#e-daybox", m);
    var z = $("[data-z]", m); if (z) z.onclick = function () { var s = V3.sheet({ title: "Informe del día", foot: false, body: '<div class="e-z ticket">' + zHtml() + "</div>" }); };
    var pq = $("[data-phq]", m); if (pq) pq.onclick = phoneSearch;
  }
  function phoneSearch() {
    var s = V3.sheet({ title: "Buscar una venta", foot: false, cls: "e-ph-search", body: '<label class="field">' + icon("search") + '<input placeholder="Producto, cliente, importe o factura" value="' + esc(st.q) + '"></label><div class="e-cord" id="e-sres"></div>' });
    var i = $("input", s.el), box = $("#e-sres", s.el);
    function run() { st.q = i.value.trim(); drawListInto(box, st.q ? search(st.q) : [], true); $$(".e-tk", box).forEach(function (t) { t.addEventListener("click", function () { s.close(); }); }); }
    i.addEventListener("input", run); run();
  }

  function cajon() {
    return [{ title: "Las ventas", items: [
      { label: "Actualizar", icon: "refresh", sub: "Ventas de las " + st.at, onClick: refresh, letter: "A" },
      { label: "Cambiar de día", icon: "calendar", perm: "Ver ventas de otros días", sub: "Los últimos 7 días o una fecha", onClick: pickDay, letter: "D" }] },
      { title: "Sin la venta", items: [{ label: "Cambio sin la venta", icon: "flip", perm: "Aceptar cambios sin la venta", needsNet: true, sub: "Cuando la venta no aparece: al precio de hoy", onClick: function () { openReturn(null); }, letter: "S" }] }];
  }
  function refresh() { var b = $("[data-refresh]") || null; V3.busy(b, 900, "Trayendo las ventas…").then(function () { st.at = "11:59"; var a = $("#e-at"); if (a) a.textContent = "Ventas de las 11:59"; V3.note("Al día: ventas de las 11:59."); draw(); }); }

  /* ---------------- El día: el almanaque de taco ---------------- */
  function drawDay() {
    var d = E.dayInfo(st.day);
    els.day.innerHTML = '<button class="e-daybtn' + (OTHER_DAYS ? "" : " fixed") + '" data-day ' + (OTHER_DAYS ? 'data-key="D" title="Cambiar de día"' : 'title="Ves las de hoy"') + ">" + V3.eArt.calendar(d.num, d.wd, d.month, PH) +
      (PH ? "" : '<span class="e-day-cap"><b>' + (st.day === 0 ? "Hoy" : st.day === 1 ? "Ayer" : esc(d.label)) + "</b>" + (OTHER_DAYS ? "<small>Arrancá la hoja para ver otro día</small>" : "") + "</span>") + "</button>";
    $("[data-day]", els.day).onclick = function () { if (OTHER_DAYS) pickDay(); };
  }
  function pickDay() {
    if (!OTHER_DAYS) return;
    var days = [0, 1, 2, 3, 4, 5, 6].map(E.dayInfo);
    var s = V3.sheet({ title: "¿Qué día?", width: 720, cls: "e-days-sheet", foot: false,
      body: '<div class="e-days">' + days.map(function (d) { return '<button class="e-dpage' + (d.n === st.day ? " on" : "") + '" data-n="' + d.n + '">' + V3.eArt.calendar(d.num, d.wd, d.month, true) + "<small>" + (d.n === 0 ? "Hoy" : d.n === 1 ? "Ayer" : "") + (d.n === 2 ? "Cerrado" : "") + "</small></button>"; }).join("") + "</div>" +
        '<label class="field e-date">' + icon("calendar") + '<span class="muted">Elegir fecha</span><input type="date" value="2026-11-10" max="2026-12-08"></label>' });
    V3.markList($(".e-days", s.el), ".e-dpage");
    $$("[data-n]", s.el).forEach(function (b) { b.onclick = function () { s.close(); tear(+b.getAttribute("data-n")); }; });
    $(".e-date input", s.el).onchange = function () { s.close(); V3.note("Del " + this.value.split("-").reverse().slice(0, 2).join("/") + " se ven las ventas igual que estas (en la maqueta, las del jueves 3)."); tear(5); };
  }
  function tear(n) {
    var cal = $(".cal-pad", els.day);
    if (cal) { cal.classList.add("tear"); }
    setTimeout(function () { st.day = n; st.open = null; draw(); }, cal ? 320 : 0);
  }

  /* ---------------- Los totales: la cinta del informe del día (R12.2, R12.3) ---------------- */
  function zHtml() {
    var t = E.totals(st.day), d = E.dayInfo(st.day);
    if (C === "empty" && st.day === 0) t = { total: 0, count: 0, by: {}, avg: 0, returned: 0, annulled: 0, collected: 0, profit: 0, noCost: 0 };
    var order = [["cash", "Efectivo"], ["debit", "Débito"], ["credit1", "Crédito 1 cuota"], ["credit3", "Crédito 3 cuotas"], ["credit6", "Crédito 6 cuotas"], ["transfer", "Transf. o QR"], ["account", "Cuenta corriente"], ["credit_bal", "Saldo a favor"]];
    function r(a, b, cls, why) { return '<div class="e-zr ' + (cls || "") + '"' + (why ? ' title="' + esc(why) + '"' : "") + "><span>" + a + '</span><span class="num">' + b + "</span></div>"; }
    return '<div class="e-zh"><b>INFORME DEL DÍA</b><span>' + esc(d.wd) + " " + d.short + " · " + (st.day === 0 ? "hasta las " + st.at : "completo") + "</span></div>" +
      '<div class="e-zbig"><span>TOTAL VENDIDO</span><b class="num">' + money(t.total) + "</b></div>" +
      r("Ventas", t.count) + r("Promedio por venta", money(t.avg), "", "El total dividido la cantidad de ventas") +
      '<div class="e-zsep">por medio de pago</div>' +
      order.filter(function (o) { return t.by[o[0]]; }).map(function (o) { return r(E.payDot(o[0].replace(/\d/, "")) + o[1], money(t.by[o[0]])); }).join("") +
      (t.count ? "" : '<div class="e-zr muted"><span>Nada todavía</span></div>') +
      '<div class="e-zsep">aparte · no suma</div>' + r("Lo devuelto", money(t.returned)) + r("Lo anulado", money(t.annulled)) + r("Cobros de cuenta corriente", money(t.collected)) +
      (V3.can("Ver la ganancia") ? '<div class="e-zsep">con «ver la ganancia»</div>' + r("Ganancia", money(t.profit), "big", "Lo vendido sin IVA menos el costo de cada cosa") + r("Vendido sin costo, aparte", money(t.noCost), "", "Servicios e ítems libres: no tienen costo cargado") : "");
  }

  /* ---------------- Las ventas: el cordel con los tickets ---------------- */
  function draw() {
    drawDay();
    if (els.z) els.z.innerHTML = zHtml();
    var t = E.totals(st.day), tot = $("#e-ph-tot"), cnt = $("#e-ph-cnt");
    if (tot) { tot.textContent = C === "empty" && st.day === 0 ? money(0) : money(t.total); cnt.textContent = (C === "empty" && st.day === 0 ? 0 : t.count) + " ventas · tocá para ver todo"; }
    drawList();
    drawOpen();
  }
  function search(q) {
    var n = E.norm ? E.norm : D.norm, w = D.norm(q), digits = q.replace(/\D/g, "");
    var all = [0, 1, 3].reduce(function (a, k) { return a.concat(E.day(k)); }, []).concat(E.older());
    if (!SEE_ALL) all = all.filter(function (s) { return s.by === V3.me().name; });
    return all.filter(function (s) {
      var hay = D.norm(s.lines.map(function (l) { return l.desc; }).join(" ") + " " + E.custName(s.cust) + " " + s.inv.map(function (i) { return i.num; }).join(" "));
      return hay.indexOf(w) >= 0 || (digits.length >= 3 && (String(s.total).indexOf(digits) === 0 || s.inv.some(function (i) { return i.num.replace(/\D/g, "").indexOf(digits) >= 0; })));
    });
  }
  function drawList() {
    if (!els.list) return;
    var L = st.q ? search(st.q) : list();
    drawListInto(els.list, L, !!st.q);
  }
  function drawListInto(box, L, searching) {
    if (!L.length) {
      if (searching) box.innerHTML = '<div class="empty-hint"><span class="hand">No hay ventas con «' + esc(st.q) + '»</span><span>Probá con otro dato: un producto, el cliente, el importe o el número de la factura.</span>' + (V3.can("Aceptar cambios sin la venta") ? '<button class="btn sm" data-nosale data-needs-net>' + icon("flip") + "Cambio sin la venta</button>" : "") + "</div>";
      else box.innerHTML = '<div class="empty-hint e-empty"><span class="e-empty-cord"></span><span class="hand">' + (st.day === 0 ? "Todavía no hay ventas hoy" : "Ese día no hubo ventas") + "</span><span>" + (st.day === 0 ? "Cada venta que se cobra cuelga acá su ticket." : "El local estuvo cerrado.") + '</span>' + (st.day === 0 ? '<button class="btn sm" data-go="sale">' + icon("back") + "Ir a Vender</button>" : "") + "</div>";
      var ns = $("[data-nosale]", box); if (ns) ns.onclick = function () { openReturn(null); };
      return;
    }
    box.innerHTML = L.map(function (s, i) {
      var inv = s.inv[0], st2 = s.inv.some(function (x) { return x.state === "Rechazada"; }) ? "Rechazada" : s.inv.some(function (x) { return x.state === "Pendiente"; }) ? "Pendiente" : "Emitida";
      var marks = (s.marks || []).map(function (mk) { return '<span class="mark' + (mk === "Anulada" ? "" : mk === "Reintegro sin hacer" ? " amber" : " blue") + '">' + mk + "</span>"; }).join("");
      if (s.unsent && V3.S.ow && !V3.online()) marks += '<span class="mark gray">Sin mandar</span>';
      var when = searching ? '<span class="e-when' + (E.outOfTerm(s) ? " out" : "") + '">' + (s.day === 0 ? "hoy" : s.day === 1 ? "ayer" : "hace " + s.day + " días") + (E.outOfTerm(s) ? " · pasó el plazo de cambios" : "") + "</span>" : "";
      return '<button class="e-tk' + (s.annulled ? " is-void" : "") + (st.open === s.id ? " is-open" : "") + '" data-s="' + s.id + '" style="--r:' + ((i % 3) - 1) * 0.5 + 'deg"><span class="e-pin"></span>' +
        '<span class="e-tk-a"><b class="e-time">' + s.time + "</b>" + when + '<span class="e-tk-c">' + esc(E.custName(s.cust)) + '</span><small class="e-by">' + esc(s.by) + "</small></span>" +
        '<span class="e-tk-b"><b class="num e-tot">' + money(s.total) + '</b><span class="e-pays">' + s.pays.map(function (p) { return E.payDot(p.id) + '<small>' + E.payName(p.id, p.plan).replace("Transferencia o QR", "Transf. o QR") + "</small>"; }).join("") + "</span>" +
        '<span class="e-inv ' + st2.toLowerCase() + '">' + icon(st2 === "Emitida" ? "check" : st2 === "Pendiente" ? "hourglass" : "warning") + esc(inv.kind.replace("Factura ", "")) + " · " + st2 + "</span></span>" +
        (marks ? '<span class="e-tk-m">' + marks + "</span>" : "") + "</button>";
    }).join("");
    $$(".e-tk", box).forEach(function (t) { t.onclick = function () { openSale(t.getAttribute("data-s")); if (!PH) V3.mark(t); }; });
  }

  /* ---------------- La venta abierta: el ticket descolgado ---------------- */
  function openSale(id) {
    st.open = id;
    if (PH) { phoneOpen(E.sale(id)); return; }
    $$(".e-tk").forEach(function (t) { t.classList.toggle("is-open", t.getAttribute("data-s") === id); });
    drawOpen(true);
  }
  function drawOpen(fresh) {
    if (PH || !els.open) return;
    var s = st.open && E.sale(st.open);
    if (!s) { els.open.innerHTML = '<div class="e-open-empty"><span class="e-hook"></span><span class="hand">Descolgá un ticket</span><span>Tocá una venta del cordel o recorrelas con ↑ ↓. Acá se ve todo lo que tiene y lo que le pasó.</span></div>'; return; }
    els.open.innerHTML = "";
    els.open.appendChild(openNode(s, fresh));
  }
  function permAnnul(s) { return V3.can((s.day || 0) === 0 ? "Anular ventas del día" : "Anular ventas de cualquier día"); }
  function openNode(s, fresh) {
    var acts = [];
    if (!s.annulled) {
      if (permAnnul(s) && (s.day || 0) === 0) acts.push({ label: "Corregir", icon: "pencil", onClick: function () { correct(s); } });
      if (s.refundPending) acts.push({ label: "Marcar «hecho» el reintegro", icon: "check", tone: "green", onClick: function () { doneRefund(s); } });
      if (s.inv.some(function (i) { return i.state === "Rechazada"; }) && permAnnul(s)) acts.push({ label: "Cambiar los datos y reintentar la factura", icon: "refresh", needsNet: true, onClick: function () { retryInvoice(s); } });
      if (s.inv.some(function (i) { return i.old; }) && permAnnul(s)) acts.push({ label: "Emitirla con la fecha de hoy", icon: "calendar", needsNet: true, onClick: function () { todayDate(s); } });
      if (permAnnul(s)) acts.push({ label: "Anular", icon: "x", tone: "red", onClick: function () { annul(s); } });
    }
    var front = ticketHtml(s);
    var wrap = h('<div class="e-open-col' + (fresh ? " anim-drop" : "") + '"></div>');
    var flip = V3.flipRow(front, acts, { cls: "e-open-flip", backTitle: "Lo demás de esta venta" });
    wrap.appendChild(flip);
    var canCR = !s.annulled && (permAnnul(s) || V3.can("Registrar devoluciones"));
    var bar = h('<div class="e-open-acts">' +
      '<button class="btn" data-send data-key="F" data-needs-net>' + icon("chat") + "Mandar la factura</button>" +
      (canCR ? '<button class="btn main" data-cr data-key="C">' + icon("flip") + "Cambiar o devolver</button>" : "") + "</div>");
    wrap.appendChild(bar);
    $("[data-send]", bar).onclick = function () { sendInvoice(s); };
    var cr = $("[data-cr]", bar); if (cr) cr.onclick = function () { openReturn(s); };
    var dn = $("[data-hecho]", wrap); if (dn) dn.onclick = function () { doneRefund(s); };
    return wrap;
  }
  function ticketHtml(s) {
    var c = s.cust ? E.cust(s.cust) : null;
    var lines = s.lines.map(function (l) {
      return '<div class="e-ol"><span class="e-ol-d"><b>' + esc(l.desc) + "</b><small>" + V3.qty(l.qty, l.unit) + " × " + money(l.price) + (l.free ? ' <span class="mark gray">Ítem libre</span>' : "") + (l.manual ? ' <span class="mark blue">Precio a mano</span>' : "") + "</small></span><b class=\"num\">" + money(l.amount) + "</b></div>";
    }).join("");
    var sums = '<div class="e-os">' + (s.dAmt ? '<div class="tk-row"><span>Suma</span><span class="num">' + money(s.sum) + '</span></div><div class="tk-row"><span>Descuento ' + s.dPct + " %" + (c && c.discount ? " (del cliente)" : "") + '</span><span class="num">− ' + money(s.dAmt) + "</span></div>" : "") +
      s.pays.filter(function (p) { return p.adj; }).map(function (p) { return '<div class="tk-row"><span>' + (p.adj > 0 ? "Recargo " : "Descuento ") + E.payName(p.id, p.plan) + " " + Math.abs(p.pct) + ' %</span><span class="num">' + (p.adj > 0 ? "+ " : "− ") + money(Math.abs(p.adj)) + "</span></div>"; }).join("") +
      (s.round ? '<div class="tk-row"><span>Redondeo</span><span class="num">' + money(s.round) + "</span></div>" : "") +
      '<div class="tk-total"><span>TOTAL</span><b class="num">' + money(s.total) + "</b></div></div>";
    var pays = '<div class="e-op">' + s.pays.map(function (p) { return '<div class="e-op-r">' + E.payDot(p.id) + "<span>" + E.payName(p.id, p.plan) + '</span><b class="num">' + money(p.paid) + "</b></div>"; }).join("") + "</div>";
    var invs = '<div class="e-oi">' + s.inv.map(function (i) {
      return '<div class="e-oi-r ' + i.state.toLowerCase() + '">' + icon(i.state === "Emitida" ? "check" : i.state === "Pendiente" ? "hourglass" : "warning") + "<span><b>" + esc(i.kind) + "</b> " + esc(i.num) + (i.why ? "<small>" + esc(i.why) + "</small>" : "") + '</span><span class="e-oi-s">' + i.state + "</span></div>";
    }).join("") + "</div>";
    var hist = (s.history || []).map(function (x) { return '<div class="e-hist"><span class="e-hist-t">' + x[0] + " · " + esc(x[1]) + "</span><span>" + esc(x[2]) + "</span></div>"; }).join("");
    var refund = s.refundPending ? '<div class="e-todo"><span>' + icon("warning") + "<b>Falta hacer afuera:</b> " + esc(s.refundPending.todo) + '.</span><button class="stamp green" data-hecho>' + icon("check") + "Hecho</button></div>" : "";
    return '<div class="e-oticket">' + (s.annulled ? '<span class="big-stamp red lg e-void-stamp">ANULADA</span>' : "") +
      '<div class="tk-head"><b>FERREBRESS</b><span>Venta de las ' + s.time + " · " + (s.day === 0 ? "hoy" : s.day === 1 ? "ayer" : "hace " + s.day + " días") + "</span><span>Cobró " + esc(s.by) + "</span></div>" +
      '<div class="e-oc">' + icon("person") + "<span><b>" + esc(E.custName(s.cust)) + "</b>" + (c && c.phone ? "<small>" + esc(c.phone) + "</small>" : "") + "</span></div>" +
      lines + sums + pays + invs + refund +
      (s.annulled ? '<div class="e-hist void"><span class="e-hist-t">' + s.annulled.at + " · " + esc(s.annulled.by) + "</span><span>Anulada. " + esc(s.annulled.why || "") + "</span></div>" : "") +
      (hist ? '<div class="e-hist-h">Lo que le pasó después</div>' + hist : "") + "</div>";
  }
  function phoneOpen(s) {
    var node = openNode(s, false);
    var bar = $(".e-open-acts", node); bar.remove();
    var sh = V3.sheet({ title: "Venta de las " + s.time, cls: "e-ph-open", body: node, foot: bar });
    $("[data-send]", sh.foot).onclick = function () { sendInvoice(s); };
    var cr = $("[data-cr]", sh.foot); if (cr) cr.onclick = function () { sh.close(); openReturn(s); };
  }

  /* ---------------- Lo que se hace con una venta ---------------- */
  function sendInvoice(s) {
    var c = s.cust ? E.cust(s.cust) : null;
    var docs = s.inv.map(function (i) { return { kind: i.kind, num: i.num, state: i.state, total: i.kind.indexOf("Nota") === 0 ? "− " + money(11000) : money(s.total), stamp: i.kind.indexOf("Nota") === 0 ? "NOTA DE CRÉDITO" : "" }; });
    var last = s.inv[s.inv.length - 1];
    V3.eSend({ title: "Mandar la factura", docs: docs, phone: c ? c.phone : "", who: c ? c.name : "Consumidor final: tipeá su número",
      message: "Ferrebress: acá está tu " + last.kind.charAt(0).toLowerCase() + last.kind.slice(1) + " " + last.num + " de " + (s.day === 0 ? "hoy" : "la compra del " + E.dayInfo(s.day).short) + " por " + money(s.total) + ". La ves en ferrebress.ar/f/7Hq9xK2m (vale 30 días). ¡Gracias!",
      pdf: last.kind + " " + last.num + ".pdf" });
  }
  function annul(s) {
    var back = s.pays.map(function (p) { return p.id === "cash" ? money(p.paid) + " en efectivo, que salen de la caja de hoy" : p.id === "account" ? money(p.paid) + " que bajan la deuda de " + esc(E.custName(s.cust)) : p.id === "credit_bal" ? money(p.paid) + " que vuelven al saldo a favor" : money(p.paid) + " por " + E.payName(p.id, p.plan).toLowerCase() + ": un reintegro para hacer afuera"; });
    var main = s.pays[0];
    E.confirm({ title: "¿Anular la venta de las " + s.time + "?", width: 560,
      body: '<div class="e-will"><p class="muted">' + (PH ? "No se deshace." : "Anular deja sin efecto la venta entera y no se deshace con «Deshacer». Esto es lo que va a pasar:") + "</p><ul>" +
        "<li>" + icon("box") + "Vuelve al stock lo que se llevó.</li><li>" + icon("note") + (s.inv[0].state === "Emitida" ? "Se emite sola la nota de crédito por toda la factura." : "La factura estaba pendiente: no se emite nada.") + "</li>" +
        back.map(function (b) { return "<li>" + icon("coins") + "Vuelven " + b + ".</li>"; }).join("") + "</ul>" +
        '<label class="field"><input placeholder="Motivo (opcional)"></label></div>',
      yes: "Anular y devolver " + money(main.paid) + (main.id === "cash" ? " en efectivo" : main.id === "account" ? " a la cuenta" : ""), icon: "x",
      onYes: function () {
        s.annulled = { by: V3.me().name, at: "11:59", why: "" }; s.marks = (s.marks || []).concat(["Anulada"]);
        var o = $(".e-oticket"); if (o) { o.insertAdjacentHTML("afterbegin", '<span class="big-stamp red lg e-void-stamp anim-stamp">ANULADA</span>'); }
        setTimeout(function () { draw(); }, 700);
        V3.note("Anulada. " + (main.id === "cash" ? "Sacá " + money(main.paid) + " del cajón." : "El reintegro quedó para hacer afuera."));
      } });
  }
  function correct(s) {
    var lines = s.lines.map(function (l) { return { desc: l.desc, qty: l.qty, price: l.price, unit: l.unit }; });
    lines.push({ desc: "Cinta de teflón 3/4\" × 10 m", qty: 0, price: 1000, unit: "un.", added: true });
    var body = h('<div class="e-corr"><p class="muted">' + (PH ? "Cambiá lo que haga falta." : "Cambiá cantidades, quitá o agregá. Se puede hasta el cierre de la caja; antes de guardar ves la diferencia.") + '</p><div class="e-corr-l"></div><div class="e-compare"></div></div>');
    var s2 = V3.sheet({ title: "Corregir la venta de las " + s.time, width: 620, body: body, foot: '<button class="btn" data-x>No corregir</button><span class="flex"></span><button class="btn main" data-ok></button>' });
    function tot() { return lines.reduce(function (a, l) { return a + l.qty * l.price; }, 0); }
    function drawC() {
      $(".e-corr-l", body).innerHTML = lines.map(function (l, i) { return '<div class="e-corr-r' + (l.added ? " add" : "") + '"><span>' + esc(l.desc) + (l.added ? ' <small class="muted">(agregar)</small>' : "") + '</span><span class="stepper sm e-step"><button class="qk" data-d="-1" data-i="' + i + '">' + icon("minus") + '</button><b class="num">' + V3.qty(l.qty, l.unit) + '</b><button class="qk" data-d="1" data-i="' + i + '">' + icon("plus") + '</button></span><b class="num">' + money(l.qty * l.price) + "</b></div>"; }).join("");
      var now = tot(), dif = now - s.total;
      $(".e-compare", body).innerHTML = '<div><span>Antes</span><b class="num">' + money(s.total) + '</b></div><div><span>Ahora</span><b class="num">' + money(now) + '</b></div><div class="' + (dif > 0 ? "up" : dif < 0 ? "down" : "") + '"><span>' + (dif > 0 ? "Hay que cobrar" : dif < 0 ? "Hay que devolver" : "Diferencia") + '</span><b class="num">' + money(Math.abs(dif)) + "</b></div>";
      var ok = $("[data-ok]", s2.el); ok.innerHTML = icon("check") + (now <= 0 ? "No puede quedar en $ 0: anulala" : dif > 0 ? "Guardar y cobrar " + money(dif) : dif < 0 ? "Guardar y devolver " + money(-dif) + " en efectivo" : "Guardar la corrección");
      ok.classList.toggle("is-off", now <= 0 || !lines.some(function (l, i) { return i >= s.lines.length ? l.qty : l.qty !== s.lines[i].qty; }));
      $$("[data-d]", body).forEach(function (b) { b.onclick = function () { var l = lines[+b.getAttribute("data-i")]; l.qty = Math.max(0, l.qty + (+b.getAttribute("data-d"))); drawC(); }; });
    }
    drawC();
    $("[data-x]", s2.el).onclick = function () { s2.close(); };
    $("[data-ok]", s2.el).onclick = function () { var dif = tot() - s.total; s2.close(); if (dif > 0) V3.openCharge({ total: { total: dif }, client: s.cust ? E.cust(s.cust) : null, onPaid: function () { V3.note("Corregida: se cobró la diferencia."); } }); else V3.done("Corregida." + (dif < 0 ? " Devolvé " + money(-dif) + " del cajón." : ""), function () {}); };
  }
  function doneRefund(s) {
    s.refundPending = null; s.marks = (s.marks || []).filter(function (m) { return m !== "Reintegro sin hacer"; });
    draw(); V3.done("Reintegro marcado como hecho.", function () {});
  }
  function retryInvoice(s) {
    var sh = V3.sheet({ title: "Reintentar la factura", width: 520, body: '<div class="alert red">' + icon("warning") + "<span>" + esc(s.inv[0].why) + "</span></div>" +
      '<label class="field"><span class="muted">CUIT</span><input value="30-22222222-7" data-autofocus></label><div class="why-row"><button class="stamp is-on" data-k>Factura A</button><button class="stamp" data-k>Factura B a consumidor final</button></div>',
      foot: '<button class="btn main" data-ok>' + icon("refresh") + "Mandar de nuevo a ARCA</button>" });
    $$("[data-k]", sh.el).forEach(function (b) { b.onclick = function () { $$("[data-k]", sh.el).forEach(function (x) { x.classList.toggle("is-on", x === b); }); }; });
    $("[data-ok]", sh.el).onclick = function () { V3.busy(this, 1300, "Hablando con ARCA…").then(function () { sh.close(); s.inv[0].state = "Emitida"; s.inv[0].num = "0003-00000916"; s.inv[0].why = ""; draw(); V3.done("ARCA la emitió: Factura A 0003-00000916.", null); }); };
  }
  function todayDate(s) {
    E.confirm({ title: "Emitir con la fecha de hoy", body: "<p>Esta venta es del " + E.dayInfo(s.day).short + " y ARCA ya no acepta esa fecha. La factura sale con fecha de hoy, 8/12, con los mismos renglones.</p>", yes: "Emitir con fecha 8/12", tone: "main", icon: "calendar", wait: 1200,
      onYes: function () { s.inv[0].state = "Emitida"; s.inv[0].num = "0003-00012434"; s.inv[0].why = "Emitida con la fecha de hoy."; draw(); V3.done("Emitida: Factura B 0003-00012434.", null); } });
  }

  /* ================================================================ Cambiar o devolver: la balanza (pantalla 5) */
  function openReturn(sale) {
    var noSale = !sale;
    if (noSale && !V3.can("Aceptar cambios sin la venta")) { V3.noPermission && V3.note("El cambio sin la venta pide «Aceptar cambios sin la venta»."); return; }
    if (noSale && !V3.online()) { V3.note("El cambio sin la venta necesita conexión."); return; }
    var out = sale && E.outOfTerm(sale);
    var canChange = noSale ? true : permAnnul(sale), canReturn = noSale ? false : V3.can("Registrar devoluciones");
    var f = sale ? sale.total / (sale.sum || 1) : 1;
    var back = sale ? sale.lines.map(function (l) { return { desc: l.desc, pid: l.pid, unit: l.unit, max: l.qty, qty: 0, faulty: !!out, value: Math.round(l.price * f) }; }) : [];
    var take = [];
    var st2 = { how: sale && sale.pays.some(function (p) { return p.id === "account"; }) ? "debt" : "refund", medium: sale ? (sale.pays.filter(function (p) { return p.id === "cash"; })[0] || sale.pays[0]).id : null, name: "", phone: "" };
    if (noSale) st2.how = "credit";
    if (C === "return" || C === "oldcopy") { back[1] && (back[1].qty = 1); take.push({ pid: "brush", desc: P("brush").desc, unit: "un.", qty: 1, value: P("brush").p }); }
    if (C === "outofterm" && back[0]) { back[0].qty = 1; }
    if (noSale && C === "noSale") { back.push({ pid: "hinge", desc: P("hinge").desc, unit: "un.", max: 99, qty: 2, faulty: false, value: P("hinge").p }); }

    var head = noSale ? '<div class="e-r-head nosale"><span class="e-r-tag">' + icon("flip") + "<b>Cambio sin la venta</b></span><span>" + (PH ? "Al precio de hoy. Nunca se devuelve plata." : "Lo que vuelve vale lo que cuesta hoy. Nunca se devuelve plata: es cambio o saldo a favor, y va a las anomalías.") + "</span></div>" :
      '<div class="e-r-head"><span class="e-r-tag">' + icon("note") + "<b>Venta " + E.ageText(sale) + " · " + sale.time + "</b><small>" + esc(E.custName(sale.cust)) + " · " + esc(sale.inv[0].kind + " " + sale.inv[0].num) + "</small></span>" +
        (out ? '<span class="e-term-stamp">FUERA DE PLAZO</span><span class="e-term-why"><b>Pasaron ' + sale.day + " días: el plazo es " + E.PLAZO + ".</b> " + (PH ? "Solo lo fallado." : "Solo se acepta lo que vuelve fallado, dentro de la garantía (6 meses).") + "</span>" : '<span class="e-term ok">' + icon("check") + (PH ? "En plazo" : "En plazo: se puede hasta el " + (sale.day === 0 ? "23/12" : "22/12")) + "</span>") + "</div>";
    var body = h('<div class="e-ret">' + head +
      '<div class="e-scale"><div class="e-post"></div><div class="e-beam"><span class="e-pivot"></span></div>' +
        '<div class="e-pan l"><svg class="e-strings" viewBox="0 0 140 50" aria-hidden="true"><path d="M70 2 L6 50 M70 2 L134 50 M70 2 L70 50" stroke="#8a6a46" stroke-width="2" fill="none"/></svg><div class="e-dish"><div class="e-chips" id="e-chips-l"></div></div><span class="e-pan-t">Vuelve</span></div>' +
        '<div class="e-pan r"><svg class="e-strings" viewBox="0 0 140 50" aria-hidden="true"><path d="M70 2 L6 50 M70 2 L134 50 M70 2 L70 50" stroke="#8a6a46" stroke-width="2" fill="none"/></svg><div class="e-dish"><div class="e-chips" id="e-chips-r"></div></div><span class="e-pan-t">Se lleva</span></div>' +
        '<div class="e-needle" id="e-needle"></div></div>' +
      '<div class="e-r-cols"><div class="e-r-col"><h3 class="hand">¿Qué vuelve?</h3>' + (noSale ? '<label class="field sm" data-key="V">' + icon("search") + '<input data-q="back" placeholder="Buscalo en el catálogo"></label><div class="e-res" data-res="back"></div>' : "") + '<div class="e-backs" id="e-backs"></div></div>' +
        '<div class="e-r-col"><h3 class="hand">¿Se lleva algo?</h3>' + (canChange ? '<label class="field sm" data-key="L">' + icon("search") + '<input data-q="take" placeholder="Buscá lo que se lleva"></label>' + (!V3.online() && V3.S.ow ? '<div class="e-copy-slot"></div>' : "") + '<div class="e-res" data-res="take"></div><div class="e-takes" id="e-takes"></div>' :
          '<div class="e-locked-col">' + icon("lock") + "<span>Para cambiar hace falta «Anular ventas del día». Podés hacer la devolución.</span></div>") + "</div></div>" +
      '<div class="e-settle" id="e-settle"></div></div>');
    var foot = h('<div class="e-r-foot"><button class="btn" data-x>' + icon("back") + 'Volver</button><span class="flex"></span><button class="btn main lg" data-ok></button></div>');
    var s = V3.sheet({ title: noSale ? "Cambio sin la venta" : "Cambiar o devolver", width: 1120, cls: "e-ret-sheet", body: body, foot: foot });
    var cs = $(".e-copy-slot", s.el); if (cs) cs.appendChild(V3.eCopyNote({ what: "Buscás en la copia del catálogo." }));
    $("[data-x]", s.el).onclick = function () { s.close(); };

    function sums() {
      var b = back.reduce(function (a, x) { return a + x.qty * x.value; }, 0), t = take.reduce(function (a, x) { return a + x.qty * x.value; }, 0);
      return { back: b, take: t, diff: t - b };
    }
    function drawR() {
      var k = sums();
      $("#e-backs", s.el).innerHTML = back.length ? back.map(function (x, i) {
        return '<div class="e-rl' + (x.qty ? " on" : "") + '" data-i="' + i + '"><span class="e-rl-d"><b>' + esc(x.desc) + "</b><small>" + (noSale ? "Hoy vale " : "Pagó ") + money(x.value) + " c/u" + (noSale ? "" : " · se pueden devolver " + V3.qty(x.max, x.unit)) + "</small></span>" +
          '<button class="e-faulty' + (x.faulty ? " on" : "") + (out ? " locked" : "") + '" data-f="' + i + '" title="Fallado (Alt + F)">' + icon("warning") + "Fallado</button>" +
          '<span class="stepper sm e-step"><button class="qk" data-b="-1" data-i="' + i + '">' + icon("minus") + '</button><b class="num">' + V3.qty(x.qty, x.unit) + '</b><button class="qk" data-b="1" data-i="' + i + '">' + icon("plus") + "</button></span></div>";
      }).join("") : '<p class="muted small">' + (PH ? "Buscá lo que vuelve." : "Buscá en el catálogo lo que trae el cliente. Vale lo que cuesta hoy.") + "</p>";
      var tk = $("#e-takes", s.el); if (tk) tk.innerHTML = take.map(function (x, i) {
        return '<div class="e-rl on"><span class="e-rl-d"><b>' + esc(x.desc) + "</b><small>Hoy " + money(x.value) + ' c/u</small></span><span class="stepper sm e-step"><button class="qk" data-t="-1" data-i="' + i + '">' + icon("minus") + '</button><b class="num">' + V3.qty(x.qty, x.unit) + '</b><button class="qk" data-t="1" data-i="' + i + '">' + icon("plus") + "</button></span></div>";
      }).join("");
      $("#e-chips-l", s.el).innerHTML = back.filter(function (x) { return x.qty; }).map(chip).join("");
      $("#e-chips-r", s.el).innerHTML = take.filter(function (x) { return x.qty; }).map(chip).join("");
      // la balanza: baja el plato que pesa más
      var ang = Math.max(-12, Math.min(12, (k.back - k.take) / 1500));
      $(".e-beam", s.el).style.transform = "rotate(" + (-ang) + "deg)";
      var dy = Math.sin(ang * Math.PI / 180) * (PH ? 120 : 210);
      $(".e-pan.l", s.el).style.transform = "translateY(" + dy + "px)"; $(".e-pan.r", s.el).style.transform = "translateY(" + (-dy) + "px)";
      $("#e-needle", s.el).innerHTML = '<span class="e-nv">Vuelve <b class="num">' + money(k.back) + '</b></span><span class="e-nd ' + (k.diff > 0 ? "up" : k.diff < 0 ? "down" : "") + '">' + (k.diff > 0 ? "Hay que cobrar" : k.diff < 0 ? (noSale ? "Queda a favor" : "Hay que devolver") : "Están parejos") + '<b class="num">' + money(Math.abs(k.diff)) + '</b></span><span class="e-nv">Se lleva <b class="num">' + money(k.take) + "</b></span>";
      settle(k);
      wireR();
    }
    function chip(x) { var p = x.pid ? P(x.pid) : null; var src = p ? D.photoSrc(p) : null; return '<span class="e-chip' + (x.faulty ? " faulty" : "") + '">' + (src ? '<img src="' + src + '" alt="">' : icon("box")) + "<b>" + (x.qty) + "</b></span>"; }
    function settle(k) {
      var box = $("#e-settle", s.el), any = back.some(function (x) { return x.qty; });
      var btn = $("[data-ok]", s.el), label = "", off = !any;
      var cName = sale && sale.cust ? E.custName(sale.cust) : null;
      if (!any) { box.innerHTML = '<p class="muted e-settle-hint">' + (PH ? "Marcá qué vuelve." : "Marcá qué vuelve con + (o con ↑ ↓ y Alt + F si viene fallado). Lo que se lleva va en el otro plato.") + "</p>"; label = "Elegí qué vuelve"; }
      else if (k.diff > 0) { box.innerHTML = '<div class="e-how one">' + icon("coins") + "<span>" + (PH ? "La diferencia se cobra al confirmar." : "Al confirmar se abre Cobrar por la diferencia, con cualquier medio.") + "</span></div>"; label = "Cambiar y cobrar " + money(k.diff); }
      else if (k.diff === 0) { box.innerHTML = '<div class="e-how one">' + icon("check") + "<span>Valen lo mismo: no se mueve plata.</span></div>"; label = "Cambiar: no se mueve plata"; }
      else if (st2.how === "debt") { box.innerHTML = '<div class="e-how one">' + icon("book") + "<span>La venta fue en cuenta corriente: baja la deuda de " + esc(cName) + ".</span></div>"; label = "Bajar la deuda " + money(-k.diff); }
      else {
        var amt = -k.diff, pays = sale ? sale.pays : [];
        var refundHtml = noSale ? "" : '<button class="e-how' + (st2.how === "refund" ? " on" : "") + '" data-how="refund">' + V3.art.pay(st2.medium || "cash") + "<span><b>Reintegro</b><small>Por el mismo medio con que pagó</small></span></button>";
        var credHtml = '<button class="e-how' + (st2.how === "credit" ? " on" : "") + '" data-how="credit">' + V3.art.pay("credit_bal") + "<span><b>Saldo a favor</b><small>" + (cName ? "Queda en la ficha de " + esc(cName) : "Hay que anotar quién es") + "</small></span></button>";
        box.innerHTML = '<div class="e-hows">' + refundHtml + credHtml +
          (st2.how === "refund" && pays.length > 1 ? '<div class="e-media">' + pays.map(function (p) { return '<button class="stamp' + (p.id === st2.medium ? " is-on" : "") + '" data-med="' + p.id + '">' + E.payName(p.id, p.plan) + " · hasta " + money(p.paid) + "</button>"; }).join("") + "</div>" : "") + "</div>" +
          (st2.how === "credit" && !cName ? '<div class="e-quick"><label class="field sm"><input data-nm placeholder="Nombre" value="' + esc(st2.name) + '"></label><label class="field sm"><input data-ph inputmode="tel" placeholder="Teléfono" value="' + esc(st2.phone) + '"></label></div>' : "");
        var mname = E.payName(st2.medium || "cash").toLowerCase();
        label = st2.how === "refund" ? "Devolver " + money(amt) + (st2.medium === "cash" ? " en efectivo" : " por " + mname) : "Dejar " + money(amt) + " a favor" + (cName ? " de " + cName : "");
        if (st2.how === "credit" && !cName && !(st2.name && st2.phone)) off = true;
        $$("[data-how]", box).forEach(function (b) { b.onclick = function () { st2.how = b.getAttribute("data-how"); drawR(); }; });
        $$("[data-med]", box).forEach(function (b) { b.onclick = function () { st2.medium = b.getAttribute("data-med"); drawR(); }; });
        var nm = $("[data-nm]", box); if (nm) { nm.oninput = function () { st2.name = nm.value; upd(); }; $("[data-ph]", box).oninput = function () { st2.phone = this.value; upd(); }; }
      }
      // sin llevarse nada y sin conexión: la devolución necesita conexión (R15.14)
      if (any && !take.some(function (x) { return x.qty; }) && !V3.online()) { off = true; box.insertAdjacentHTML("beforeend", '<div class="alert amber">' + icon("cloud") + "<span>Devolver sin llevarse nada necesita conexión. Un cambio sí se puede.</span></div>"); }
      if (any && !take.some(function (x) { return x.qty; }) && !canReturn) { off = true; box.insertAdjacentHTML("beforeend", '<div class="alert amber">' + icon("lock") + "<span>Devolver sin llevarse nada pide «Registrar devoluciones».</span></div>"); }
      btn.innerHTML = icon("check") + esc(label); btn.classList.toggle("is-off", off);
      function upd() { var o2 = !(st2.name && st2.phone); btn.classList.toggle("is-off", o2); }
    }
    function wireR() {
      $$("[data-b]", s.el).forEach(function (b) { b.onclick = function () { var x = back[+b.getAttribute("data-i")]; x.qty = Math.max(0, Math.min(x.max, x.qty + (+b.getAttribute("data-b")))); if (out && x.qty) x.faulty = true; drawR(); }; });
      $$("[data-t]", s.el).forEach(function (b) { b.onclick = function () { var i = +b.getAttribute("data-i"), x = take[i]; x.qty = Math.max(0, x.qty + (+b.getAttribute("data-t"))); if (!x.qty) take.splice(i, 1); drawR(); }; });
      $$("[data-f]", s.el).forEach(function (b) { b.onclick = function () { if (out) { V3.note("Fuera de plazo solo se acepta lo fallado."); return; } var x = back[+b.getAttribute("data-f")]; x.faulty = !x.faulty; drawR(); }; });
    }
    $$("[data-q]", s.el).forEach(function (inp) {
      var which = inp.getAttribute("data-q"), res = $('[data-res="' + which + '"]', s.el);
      inp.addEventListener("input", function () {
        var q = inp.value.trim(); if (!q) { res.innerHTML = ""; return; }
        res.innerHTML = D.search(q).filter(function (p) { return p.p != null; }).slice(0, 4).map(function (p) { return '<button class="e-resb" data-pid="' + p.id + '">' + D.thumb(p, "sm") + "<span>" + esc(p.desc) + '</span><span class="tag"><span class="hand">' + money(p.p) + "</span></span></button>"; }).join("") || '<p class="muted small">No hay nada con «' + esc(q) + "».</p>";
        $$("[data-pid]", res).forEach(function (b) { b.onclick = function () { var p = P(b.getAttribute("data-pid")); var arr = which === "take" ? take : back; var ex = arr.filter(function (x) { return x.pid === p.id; })[0]; if (ex) ex.qty++; else arr.push({ pid: p.id, desc: p.desc, unit: p.unit, qty: 1, max: 99, faulty: false, value: p.p }); inp.value = ""; res.innerHTML = ""; drawR(); }; });
      });
    });
    $("[data-ok]", s.el).onclick = confirm;
    s.el.addEventListener("keydown", function (e) { if (e.key === "Enter" && !(e.target.matches("input") && e.target.value)) { e.preventDefault(); confirm(); } });
    // el teclado: ↑ ↓ recorren lo que vuelve; Alt + F marca «Fallado»
    if (!PH) { V3.markList($("#e-backs", s.el), ".e-rl"); var hk = h('<div class="hidden-keys"><button data-key="F" data-hkf></button></div>'); body.appendChild(hk); $("[data-hkf]", hk).onclick = function () { var m = $(".e-rl.is-marked", s.el); if (m) $("[data-f]", m).click(); else V3.note("Marcá un renglón con ↑ ↓."); }; }
    function confirm() {
      var btn = $("[data-ok]", s.el); if (btn.classList.contains("is-off")) return;
      var k = sums();
      $$(".e-pan", s.el).forEach(function (p) { p.classList.add("anim-into-drawer"); });
      setTimeout(function () {
        s.close("ok");
        if (k.diff > 0) { V3.openCharge({ total: { total: k.diff }, client: sale && sale.cust ? E.cust(sale.cust) : null, onPaid: function () { V3.note("Cambio hecho: se cobró la diferencia."); } }); return; }
        var faulty = back.some(function (x) { return x.qty && x.faulty; });
        var msg = (k.diff === 0 ? "Cambio hecho." : st2.how === "refund" ? (st2.medium === "cash" ? "Devolvé " + money(-k.diff) + " del cajón." : "Reintegro anotado.") : st2.how === "debt" ? "Bajó la deuda " + money(-k.diff) + "." : money(-k.diff) + " quedaron a favor.") + (faulty ? " Lo fallado fue a Fallados." : "") + (noSale ? " Quedó en las anomalías." : "");
        if (st2.how === "refund" && st2.medium !== "cash" && k.diff < 0) outside(-k.diff, st2.medium, msg); else V3.done(msg, null);
      }, 420);
    }
    drawR();
    return s;
  }
  /* El reintegro por un medio electrónico: qué hacer afuera, con su tilde de «hecho» (R15.7) */
  function outside(amt, medium, msg) {
    var what = medium === "transfer" ? "Hacé la transferencia de " + money(amt) + " al cliente" : "Anulá " + money(amt) + " en el posnet, con la tarjeta del cliente";
    var s = V3.sheet({ title: "Falta hacerlo afuera", width: 480, body: '<div class="e-outside">' + V3.art.pay(medium) + "<p><b>" + what + ".</b></p><p class=\"muted small\">Si no lo hacés ahora, queda en la venta como «Reintegro sin hacer» y aparece en el cierre de la caja.</p></div>",
      foot: '<button class="btn" data-later>Lo hago después</button><span class="flex"></span><button class="btn main" data-done>' + icon("check") + "Hecho</button>" });
    $("[data-later]", s.el).onclick = function () { s.close(); V3.note(msg + " Quedó «Reintegro sin hacer»."); };
    $("[data-done]", s.el).onclick = function () { s.close(); V3.done(msg + " Reintegro hecho.", null); };
  }
  function P(id) { return D.product(id); }
})();
