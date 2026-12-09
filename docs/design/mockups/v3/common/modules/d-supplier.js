/* supplier-account · El proveedor: deuda, facturas y pagos (11 · pantalla 8).
   La analogía: la carpeta del proveedor sobre el escritorio de la oficina. A la izquierda, su tarjeta (el
   viajante, el teléfono, el plazo) y la cuenta escrita a mano: cuánto se le debe y cuánto está vencido. En el
   medio, el pinche con sus facturas, la que vence primero arriba; las pagadas, más abajo, con su sello. A la
   derecha, la libreta de pagos: cada pago o nota de crédito en su renglón; los anulados, tachados.
   Anotar un pago es meter los billetes en un sobre para el proveedor. Sin «Ver la deuda con proveedores», los
   importes quedan tapados con cinta de papel. */
(function () {
  "use strict";
  var V3 = window.V3, D = window.D2, DD = V3.D, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, money = V3.money, PH = V3.device === "phone";
  var C = V3.S["case"];
  var SEE = V3.can("Ver la deuda con proveedores") || V3.can("Registrar pagos a proveedores") || V3.can("Ver la ganancia");
  var PAY = V3.can("Registrar pagos a proveedores"), ADM = V3.can("Administrar proveedores");
  var A = JSON.parse(JSON.stringify(DD.ACCOUNT));
  var faultyId = V3.param("faulty"), F0 = faultyId ? DD.FAULTY.filter(function (f) { return f.id === faultyId; })[0] : null;
  A.sid = V3.param("sid") || (F0 ? F0.sid : A.sid);
  if (C === "nodebt") { A.invoices.forEach(function (i) { i.paid = i.total; i.late = false; }); A.credit = 12500; A.creditFrom = "Nota de crédito NC 0001-00002244 del 5/12, mayor que lo que se debía"; }
  var S = DD.sup(A.sid), CAT = window.CAT.SUP[A.sid] || {};
  if (CAT.terms != null) A.terms = CAT.terms;
  var main;
  function amt(n, cls) { return SEE ? '<span class="print ' + (cls || "") + '">' + money(n) + "</span>" : '<span class="taped"></span>'; }
  function debt() { return A.invoices.reduce(function (a, i) { return a + i.total - i.paid; }, 0); }
  function late() { return A.invoices.filter(function (i) { return i.late && i.total > i.paid; }).reduce(function (a, i) { return a + i.total - i.paid; }, 0); }
  var PAYCOL = { Efectivo: "var(--pay-cash)", Transferencia: "var(--pay-transfer)", Cheque: "#6d757c", Otro: "#8e7c69" };

  V3.screen({
    id: "supplier-account", drawer: "suppliers-debt", room: "business", title: PH ? S.name : "El proveedor · " + S.name,
    cases: [["pay", "Anotando un pago"], ["nc", "Cargando una nota de crédito por fallados"], ["nodebt", "No se le debe: saldo a favor"]],
    render: function (m) {
      main = m; m.classList.add("sa-screen"); draw();
      if (C === "pay") setTimeout(paySheet, 300);
      if (C === "nc" || V3.param("nc")) setTimeout(ncSheet, 300);
    }
  });

  function draw() {
    var d = debt(), l = late();
    var card = '<div class="sp-card"><span class="sp-card-corner"></span><b class="hand">' + esc(S.name) + "</b>" + (CAT.seller ? "<span>" + esc(CAT.seller) + "</span>" : "") +
      (S.phone ? '<a class="fy-phone" href="tel:' + esc(S.phone.replace(/\s/g, "")) + '">' + icon("phone") + esc(S.phone) + "</a>" : "") + (CAT.email ? '<small class="print">' + esc(CAT.email) + "</small>" : "") + (CAT.cuit ? '<small class="print">CUIT ' + esc(CAT.cuit) + "</small>" : "") +
      '<div class="sp-terms"><span>Plazo de pago</span><b>' + (A.terms ? A.terms + " días" : "Contado") + "</b>" + (ADM ? '<button class="link small" data-terms data-needs-net>Cambiar</button>' : "") + "</div>" +
      (CAT.note ? '<i class="sp-note">«' + esc(CAT.note) + "»</i>" : "") + "</div>";
    var tally = '<div class="sp-tally">' + (d > 0 ? '<span class="rv-h">Le debemos</span><div class="sp-big hand">' + (SEE ? money(d) : '<span class="taped big"></span>') + "</div>" +
      (l ? '<div class="sp-late"><span class="big-stamp red">VENCIDO</span>' + amt(l) + "</div>" : "") : '<span class="rv-h">No le debemos nada</span><div class="sp-big hand green">' + (A.credit ? "A favor " + (SEE ? money(A.credit) : "") : "Al día") + "</div>" + (A.credit && SEE ? '<small class="muted">' + esc(A.creditFrom) + "</small>" : "")) +
      (PAY ? '<button class="sp-pay" data-pay data-key="P" data-needs-net>' + envelopeArt() + "<span><b>Anotar un pago</b><small>" + (PH ? "Lo que le pagaste" : "Lo que le pagaste, en efectivo, transferencia o cheque") + '</small></span></button><button class="btn" data-nc data-key="N" data-needs-net>' + icon("mail") + "Nota de crédito</button>" : "") + "</div>";
    var invs = A.invoices.slice().sort(function (a, b) { var da = a.total - a.paid > 0 ? 0 : 1, db = b.total - b.paid > 0 ? 0 : 1; return da - db || (key(a.due) - key(b.due)); });
    var spike = '<section class="sp-spike-col"><button class="sp-part" data-part="inv" data-key="F"><span class="rv-h">Facturas</span></button><div class="sp-spike"><span class="sp-nail"></span><div class="sp-invs">' + invs.map(function (i, k) {
      var left = i.total - i.paid, paid = left <= 0;
      return '<button class="sp-inv' + (paid ? " paid" : "") + (i.late && !paid ? " late" : "") + '" data-p="' + i.purchase + '" style="--r:' + ((k % 3) - 1) * 1.5 + 'deg"><span class="sp-hole"></span>' +
        '<span class="sp-inv-top"><span class="print sp-doc">Factura ' + esc(i.doc) + '</span><span class="print">' + i.date + "</span></span>" +
        '<span class="sp-inv-amts"><span>Total</span>' + amt(i.total) + "<span>Pagado</span>" + amt(i.paid) + '<span class="b">Falta</span>' + amt(left, "b") + "</span>" +
        '<span class="sp-due">vence el ' + i.due + "</span>" + (paid ? '<span class="big-stamp green sp-st">PAGADA</span>' : i.late ? '<span class="big-stamp red sp-st">VENCIDA</span>' : "") + "</button>";
    }).join("") + "</div></div>" + (A.remitos.length ? '<div class="sp-remitos"><span class="rv-h">Recibido con remito, sin factura</span>' + A.remitos.map(function (r) { return '<button class="sp-remito" data-p="' + r.purchase + '"><span class="print">Remito ' + esc(r.doc) + "</span><small>" + r.date + '</small><span class="mark amber">Falta la factura</span></button>'; }).join("") + "</div>" : "") + "</section>";
    var book = '<section class="sp-book-col"><button class="sp-part" data-part="pay" data-key="G"><span class="rv-h">Pagos y notas de crédito</span></button><div class="sp-book" id="book"></div></section>';
    main.innerHTML = '<div class="sp-desk"><aside class="sp-left">' + card + tally + '</aside>' + spike + book + "</div>";
    var bk = $("#book", main);
    A.moves.forEach(function (mv, i) {
      var front = '<span class="sp-mv-ico" style="--c:' + (mv.kind === "nc" ? "var(--enamel)" : PAYCOL[mv.how] || "#8e7c69") + '">' + icon(mv.kind === "nc" ? "mail" : mv.how === "Efectivo" ? "money" : mv.how === "Cheque" ? "note" : "qr") + "</span>" +
        '<span class="sp-mv-what"><b>' + (mv.kind === "nc" ? esc(mv.how) : "Pago · " + esc(mv.how)) + "</b><small>" + mv.date + " · " + esc(mv.by) + "</small><small>A " + esc(mv.to) + (mv.disc ? " · descuento por pronto pago " + (SEE ? money(mv.disc) : "") : "") + (mv.faulty ? " · cierra " + esc(mv.faulty) : "") + "</small>" +
        (mv.void ? '<small class="sp-void-why">Anulado por ' + esc(mv.void[0]) + ", " + mv.void[1] + ": «" + esc(mv.void[2]) + "»</small>" : "") + "</span>" + '<b class="sp-mv-amt">' + amt(mv.amount) + "</b>" + (mv.void ? '<span class="big-stamp red sp-mv-void">ANULADO</span>' : "");
      var acts = mv.void ? [] : [{ label: mv.kind === "nc" ? "Anular la nota de crédito" : "Anular el pago", icon: "x", tone: "red", perm: "Registrar pagos a proveedores", needsNet: true, onClick: function () { voidSheet(mv); } }];
      bk.appendChild(V3.flipRow(front, acts, { id: "m" + i, cls: "sp-mv" + (mv.void ? " void" : ""), backTitle: "Este renglón" }));
    });
    if (!A.moves.length) bk.innerHTML = '<div class="empty-hint"><span>Todavía no se le pagó nada.</span></div>';
    var b;
    if ((b = $("[data-pay]", main))) b.onclick = paySheet;
    if ((b = $("[data-nc]", main))) b.onclick = ncSheet;
    if ((b = $("[data-terms]", main))) b.onclick = termsSheet;
    $$("[data-p]", main).forEach(function (x) { x.onclick = function () { V3.goWith("purchase", { id: x.getAttribute("data-p") }); }; });
    $$("[data-part]", main).forEach(function (x) { x.onclick = function () { var first = x.parentNode.querySelector(x.getAttribute("data-part") === "inv" ? ".sp-inv, .sp-remito" : ".sp-mv"); if (first) { V3.mark(first); first.scrollIntoView({ block: "nearest", behavior: "smooth" }); } }; });
    V3.markList($(".sp-invs", main), ".sp-inv", { onEnter: function (el) { el.click(); } });
    if (ADM) $(".sp-left", main).appendChild(V3.cajon([{ title: "La ficha", items: [{ label: "Cambiar el plazo de pago", icon: "calendar", needsNet: true, onClick: termsSheet }] }]));
  }
  function key(dm) { var p = dm.split("/"); var m = Number(p[1]); return (m < 6 ? m + 12 : m) * 40 + Number(p[0]); }
  function envelopeArt() { return '<svg class="dart sp-env" viewBox="0 0 80 60" aria-hidden="true"><rect x="10" y="4" width="56" height="30" rx="2" fill="#7fb36e" stroke="#2a2119" stroke-width="1.5" transform="rotate(-8 38 19)"/><rect x="16" y="10" width="56" height="30" rx="2" fill="#9cc98a" stroke="#2a2119" stroke-width="1.5" transform="rotate(5 44 25)"/><path d="M4 24h72v32H4z" fill="#fffbf2" stroke="#2a2119" stroke-width="2"/><path d="M4 24l36 18 36-18" fill="none" stroke="#2a2119" stroke-width="2"/></svg>'; }

  /* ---------------- Anotar un pago: los billetes al sobre ---------------- */
  function paySheet() {
    var owing = A.invoices.filter(function (i) { return i.total > i.paid; }).sort(function (a, b) { return key(a.due) - key(b.due); });
    var HOW = [["Efectivo", "money"], ["Transferencia", "qr"], ["Cheque", "note"], ["Otro", "card"]];
    var st = { how: "Transferencia", amount: C === "pay" ? 150000 : 0, disc: 0, picked: {} };
    var s = V3.sheet({ title: "Anotar un pago", width: 680, cls: "sp-pay-sheet",
      body: '<div class="sp-pay-grid"><div><label class="field big"><span class="sp-cur">$</span><input id="pa" inputmode="numeric" placeholder="¿Cuánto?" value="' + (st.amount || "") + '" data-autofocus></label>' +
        '<div class="sp-hows">' + HOW.map(function (x) { return '<button class="sp-how' + (x[0] === st.how ? " is-on" : "") + '" data-how="' + x[0] + '" style="--c:' + PAYCOL[x[0]] + '">' + icon(x[1]) + x[0] + "</button>"; }).join("") + "</div>" +
        '<div class="sp-row2"><label class="field sm"><span>Fecha</span><input value="8/12/2026"></label><label class="field sm"><span>Pronto pago</span><input id="pd" inputmode="numeric" placeholder="$ 0"></label></div>' +
        '<label class="field sm sp-note-f"><input placeholder="Una nota, si querés"></label><div id="pw"></div></div>' +
        '<div class="sp-apply"><span class="rv-h">' + (PH ? "¿A qué facturas?" : "¿A qué facturas? Sin tildar, va a las más viejas") + '</span><div id="pl"></div></div></div>',
      foot: '<button class="btn main" data-ok data-key="K">' + icon("mail") + '<span id="pok">Anotar el pago</span></button>' });
    function upd() {
      var a = Number($("#pa", s.el).value.replace(/\D/g, "")) || 0, dsc = Number(($("#pd", s.el).value || "").replace(/\D/g, "")) || 0, rest = a + dsc;
      var picked = owing.filter(function (i) { return st.picked[i.doc]; }), order = picked.length ? picked : owing;
      $("#pl", s.el).innerHTML = owing.map(function (i) {
        var left = i.total - i.paid, inOrder = order.indexOf(i) >= 0, put = inOrder ? Math.min(left, rest) : 0; if (inOrder) rest -= put;
        return '<label class="sp-apply-row' + (put ? " hit" : "") + '"><input type="checkbox" data-doc="' + i.doc + '"' + (st.picked[i.doc] ? " checked" : "") + '><span><b class="print">' + esc(i.doc) + "</b><small>vence " + i.due + (i.late ? " · vencida" : "") + '</small></span><span class="print sp-after">' + money(left) + (put ? ' → <b>' + money(left - put) + "</b>" : "") + "</span></label>";
      }).join("");
      $$("[data-doc]", s.el).forEach(function (c) { c.onchange = function () { st.picked[c.getAttribute("data-doc")] = c.checked; upd(); }; });
      var w = [];
      if (st.how === "Efectivo") w.push(["blue", "Sale de la caja como «Pago a proveedor»."]);
      if (rest > 0) w.push(["amber", "Es más de lo que se debe: quedan " + money(rest) + " a favor, para sus próximas facturas."]);
      $("#pw", s.el).innerHTML = w.map(function (x) { return '<div class="alert ' + x[0] + '">' + icon("info") + "<span>" + x[1] + "</span></div>"; }).join("");
      $("#pok", s.el).textContent = a ? "Anotar el pago de " + money(a) : "Anotar el pago";
    }
    $$("[data-how]", s.el).forEach(function (b) { b.onclick = function () { st.how = b.getAttribute("data-how"); $$("[data-how]", s.el).forEach(function (x) { x.classList.toggle("is-on", x === b); }); upd(); }; });
    $("#pa", s.el).addEventListener("input", upd); $("#pd", s.el).addEventListener("input", upd); upd();
    $("[data-ok]", s.el).onclick = function () {
      var a = Number($("#pa", s.el).value.replace(/\D/g, "")) || 0; if (!a) { $("#pa", s.el).focus(); $("#pa", s.el).parentNode.classList.add("need"); return; }
      var old = JSON.parse(JSON.stringify(A)), rest = a + (Number(($("#pd", s.el).value || "").replace(/\D/g, "")) || 0), picked = owing.filter(function (i) { return st.picked[i.doc]; }), order = picked.length ? picked : owing, to = [];
      order.forEach(function (i) { var real = A.invoices.filter(function (x) { return x.doc === i.doc; })[0], put = Math.min(real.total - real.paid, rest); if (put > 0) { real.paid += put; rest -= put; to.push(i.doc); } });
      A.moves.unshift({ kind: "pay", date: "8/12", amount: a, how: st.how, to: to.join(", ") || "saldo a favor", by: V3.me().name });
      s.close();
      var env = h('<div class="sp-env-fly">' + envelopeArt() + "</div>"); document.body.appendChild(env); setTimeout(function () { env.remove(); }, 800);
      draw();
      V3.done("Pago de " + money(a) + " anotado.", function () { A = old; draw(); });
    };
  }
  /* ---------------- La nota de crédito (por fallados, si corresponde) ---------------- */
  function ncSheet() {
    var fs = DD.FAULTY.filter(function (f) { return f.sid === A.sid; });
    var s = V3.sheet({ title: "Nota de crédito", width: 620,
      body: '<div class="rg-doc-fields"><label class="field sm"><span>N.º</span><input placeholder="0001-00000000" data-autofocus></label><label class="field sm"><span>Fecha</span><input value="8/12/2026"></label><label class="field sm"><span>Importe</span><input id="ni" placeholder="$" inputmode="numeric" value="' + (F0 ? "13.440" : "") + '"></label></div>' +
        '<button class="btn sm" data-photo style="margin-top:8px">' + icon("camera") + (PH ? "Con la foto" : "O sacale una foto") + "</button>" +
        '<p class="rv-h" style="margin-top:14px">' + (fs.length ? "¿Es por fallados? Elegí cuáles y cuántas" : "Este proveedor no tiene fallados abiertos") + "</p>" +
        fs.map(function (f) { var p = D.product(f.pid); return '<label class="sp-apply-row nc"><input type="checkbox"' + (F0 && F0.id === f.id ? " checked" : "") + '><span><b>' + esc(p.desc) + "</b><small>" + f.qty + " " + esc(p.unit) + " abiertas</small></span>" +
          '<span class="stepper"><button data-d="-1">' + icon("minus") + '</button><input value="' + f.qty + '"><button data-d="1">' + icon("plus") + "</button></span></label>"; }).join("") +
        (fs.length ? '<p class="small muted">Los fallados elegidos se cierran como «Lo pagó el proveedor».</p>' : ""),
      foot: '<button class="btn main" data-ok>' + icon("check") + "Cargar la nota de crédito</button>" });
    $$(".stepper", s.el).forEach(function (stp) { var i = $("input", stp); $$("[data-d]", stp).forEach(function (b) { b.onclick = function (e) { e.preventDefault(); i.value = Math.max(1, (Number(i.value) || 0) + Number(b.getAttribute("data-d"))); }; }); });
    $("[data-photo]", s.el).onclick = function () { V3.note(PH ? "Se abre la cámara." : "Se le pide la foto al celular, o se sube un archivo."); };
    $("[data-ok]", s.el).onclick = function () {
      var n = Number(($("#ni", s.el).value || "").replace(/\D/g, "")); if (!n) { $("#ni", s.el).focus(); $("#ni", s.el).parentNode.classList.add("need"); return; }
      var old = JSON.parse(JSON.stringify(A)); A.moves.unshift({ kind: "nc", date: "8/12", amount: n, how: "Nota de crédito", to: "A 0001-00097540", by: V3.me().name, faulty: $$("input[type=checkbox]:checked", s.el).length ? "fallados elegidos" : null });
      var inv = A.invoices.filter(function (i) { return i.late; })[0]; if (inv) inv.paid = Math.min(inv.total, inv.paid + n);
      s.close(); draw(); V3.done("Nota de crédito cargada" + ($$("input[type=checkbox]:checked", s.el).length ? ": los fallados se cerraron." : "."), function () { A = old; draw(); });
    };
  }
  /* ---------------- Anular un pago o una nota de crédito ---------------- */
  function voidSheet(mv) {
    var used = mv.kind === "nc" && C === "used";
    var s = V3.sheet({ title: mv.kind === "nc" ? "¿Anular la nota de crédito?" : "¿Anular el pago?", width: 540,
      body: used ? '<div class="alert red">' + icon("warning") + "<span>No se puede: su saldo a favor ya se usó en la factura A 0001-00098812.</span></div>" :
        '<p>Vuelven a deber: <b class="print">' + esc(mv.to) + "</b>.</p>" + (mv.faulty ? "<p>Se reabren " + esc(mv.faulty) + ".</p>" : "") + (mv.how === "Efectivo" ? '<div class="alert amber">' + icon("info") + "<span>Fue en efectivo y esa caja ya se cerró: la plata vuelve con un «Ajuste de caja».</span></div>" : "") +
        '<label class="field" style="margin-top:10px"><input id="vw" placeholder="¿Por qué se anula? (hace falta)" data-autofocus></label>',
      foot: used ? false : '<button class="btn" data-n>No</button><button class="btn danger" data-y>' + icon("x") + "Anularlo</button>" });
    if (used) return;
    $("[data-n]", s.el).onclick = function () { s.close(); };
    $("[data-y]", s.el).onclick = function () { var w = $("#vw", s.el); if (!w.value.trim()) { w.parentNode.classList.add("need"); w.focus(); V3.note("Escribí por qué se anula."); return; } var old = JSON.parse(JSON.stringify(A)); mv.void = [V3.me().name, "8/12", w.value]; s.close(); draw(); V3.done("Anulado.", function () { A = old; draw(); }); };
  }
  function termsSheet() {
    var s = V3.sheet({ title: "El plazo de pago", width: 460, foot: false, body: '<p class="muted">Se cuenta desde la fecha de la factura.</p><div class="sp-terms-pick">' + [[0, "Contado"], [30, "30 días"], [60, "60 días"]].map(function (t) { return '<button class="sp-cal' + (A.terms === t[0] ? " is-on" : "") + '" data-t="' + t[0] + '"><span class="ring"></span><b class="hand">' + (t[0] || "0") + "</b><small>" + t[1] + "</small></button>"; }).join("") + "</div>" });
    $$("[data-t]", s.el).forEach(function (b) { b.onclick = function () { var old = A.terms; A.terms = Number(b.getAttribute("data-t")); s.close(); draw(); V3.done("Plazo: " + (A.terms ? A.terms + " días" : "contado") + ".", function () { A.terms = old; draw(); }); }; });
  }
})();
