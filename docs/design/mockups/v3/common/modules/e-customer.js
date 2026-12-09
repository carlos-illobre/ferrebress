/* e-customer · La ficha del cliente (13 · pantalla 2), con el resumen de cuenta (5) y unir dos clientes (7).
   La ficha es la libreta del cliente, la de tapa dura con el índice troquelado en el borde: se pone el dedo en la
   muesca de una parte (Datos, Cuenta, Saldo a favor, Pagos, Compras) y la libreta se abre ahí. Arriba, siempre a la
   vista, el carnet: nombre en fibrón, teléfono y saldo, con el sello «Atrasado», «Dado de baja» o «Cliente borrado».
   Cobrar es la chapa azul. Los pagos son talones de recibo; el anulado, tachado con el sello. Unir dos clientes es
   poner las dos tarjetas lado a lado y abrocharlas: la que queda arriba es la que sigue. */
(function () {
  "use strict";
  var V3 = window.V3, D = window.D2, E = V3.E, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, money = V3.money, esc = V3.esc, PH = V3.device === "phone";
  var C = V3.S["case"], Q = new URLSearchParams(location.search);
  var c = E.cust(Q.get("c") || (C === "gone" ? "lt" : C === "credit" || C === "refund" ? "oo" : C === "old" || C === "drop" ? "ae" : C === "nophone" ? "fv" : "rq")) || E.cust("rq");
  if (C === "erased") { c = JSON.parse(JSON.stringify(E.cust("hm"))); c.erased = true; c.name = "Cliente borrado"; c.phone = ""; c.doc = ""; c.note = ""; }
  var ADMIN = V3.can("Administrar clientes"), COLLECT = V3.can("Cobrar cuentas corrientes"), SEE = V3.can("Ver clientes") || ADMIN, REFUND = V3.can("Devolver saldo a favor");
  var OFF = !V3.online();
  var PARTS = [["data", "Datos", "D", "person"], ["account", "Cuenta", "U", "book"], ["credit", "Saldo a favor", "F", "voucher"], ["pays", "Pagos", "P", "money"], ["buys", "Compras", "O", "bag"]].filter(function (p) {
    return (p[0] !== "data" && p[0] !== "buys") || SEE;
  });
  var st = { part: C === "pays" || C === "annul" ? "pays" : C === "buys" ? "buys" : C === "data" || C === "cuit" ? "data" : C === "credit" || C === "refund" ? "credit" : "account" };
  if (OFF) st.part = "account";
  var els = {};

  V3.screen({
    id: "customer", drawer: "customers", title: PH ? "Ficha" : "Ficha del cliente",
    cases: [["", "Ramón Quiroga (atrasado)"], ["old", "Ana Etchegaray, con deuda anterior"], ["credit", "Obras del Oeste, con saldo a favor"], ["pays", "Los pagos"], ["annul", "Anulando un pago"], ["buys", "Las compras"], ["data", "Los datos"], ["cuit", "Un CUIT que no vale"],
      ["statement", "El resumen de cuenta"], ["remind", "Recordar"], ["nophone", "Sin teléfono"], ["merge", "Unir con…"], ["refund", "Devolver saldo a favor"], ["gone", "Dado de baja"], ["drop", "Dando de baja con deuda"], ["erase", "Borrar sus datos: no se puede"], ["erased", "Cliente borrado"], ["quitacc", "Quitar la cuenta con deuda"]],
    render: function (m) {
      m.classList.add("e-cust");
      m.innerHTML = '<header class="e-carnet" id="e-carnet"></header><div class="e-book" id="e-book"><nav class="e-thumbs" id="e-thumbs" aria-label="Las partes de la libreta"></nav><div class="e-page" id="e-page"></div></div>';
      els.carnet = $("#e-carnet", m); els.thumbs = $("#e-thumbs", m); els.page = $("#e-page", m);
      drawCarnet(); drawThumbs(); drawPage();
      document.addEventListener("keydown", function (e) {
        if (!e.altKey || document.querySelector(".sheet")) return;
        var k = e.code && /^Key/.test(e.code) ? e.code.slice(-1) : e.key.toUpperCase(), p = PARTS.filter(function (x) { return x[2] === k; })[0];
        if (p && !(OFF && p[0] !== "account")) { e.preventDefault(); go(p[0]); }
      });
      setTimeout(function () {
        if (C === "statement") statement(); if (C === "remind" || C === "nophone") remind(); if (C === "merge") merge(); if (C === "refund") refund();
        if (C === "drop") drop(); if (C === "erase") erase(); if (C === "quitacc") toggleAccount();
        if (C === "annul") annulPay(c.pays.filter(function (p) { return !p.voided; })[1]);
      }, 300);
    }
  });

  /* ---------------- El carnet: lo de arriba, siempre ---------------- */
  function drawCarnet() {
    var b = E.balanceText(c);
    els.carnet.innerHTML = '<div class="e-cn-id"><span class="e-cn-hole"></span><b class="hand e-cn-name">' + esc(c.name) + "</b>" +
      '<span class="e-cn-ph">' + icon("phone") + (c.phone ? esc(c.phone) : '<span class="muted">sin teléfono</span>') + (SEE && c.doc ? '<span class="e-cn-doc">' + esc(c.doc) + "</span>" : "") + "</span>" +
      '<span class="e-cn-marks">' + (c.late ? '<span class="mark">' + icon("clock") + "Atrasado · " + c.oldest + " días</span>" : "") + (c.inactive ? '<span class="mark gray">Dado de baja el ' + E.dmy(c.inactive) + "</span>" : "") + (c.erased ? '<span class="mark gray">Cliente borrado</span>' : "") + "</span></div>" +
      '<button class="e-cn-bal ' + b.tone + '" data-why><span>' + (b.tone === "debt" ? "Debe" : b.tone === "credit" ? "Tiene a favor" : "Saldo") + '</span><b class="num">' + (b.tone === "zero" ? "$ 0" : money(c.debt || c.credit)) + "</b>" + (OFF ? '<small>a las 8:05</small>' : '<small>' + icon("info") + "de dónde sale</small>") + "</button>" +
      '<div class="e-cn-acts">' + (COLLECT && c.debt && !c.erased ? '<button class="btn main lg" data-col data-key="C">' + icon("money") + "Cobrar</button>" : "") + "</div>";
    var cj = V3.cajon(cajon()); $(".e-cn-acts", els.carnet).appendChild(cj);
    var col = $("[data-col]", els.carnet); if (col) col.onclick = collect;
    $("[data-why]", els.carnet).onclick = function () { go(c.credit && !c.debt ? "credit" : "account"); };
  }
  function cajon() {
    var g1 = [], g2 = [];
    if (COLLECT || ADMIN) { g1.push({ label: "Resumen", icon: "note", needsNet: true, letter: "R", onClick: statement }); g1.push({ label: "Recordar", icon: "chat", needsNet: true, letter: "W", sub: c.phone ? "" : "Falta el teléfono", onClick: remind }); }
    if (REFUND && c.credit) g1.push({ label: "Devolver saldo a favor", icon: "coins", needsNet: true, letter: "V", onClick: refund });
    if (ADMIN && !c.erased) {
      g2.push({ label: c.account ? "Quitar la cuenta corriente" : "Habilitar la cuenta corriente", icon: "book", needsNet: true, letter: "H", onClick: toggleAccount });
      if (c.account) g2.push({ label: "Poner el límite", icon: "hand", needsNet: true, letter: "L", onClick: function () { go("account"); setTimeout(function () { var i = $("[data-limit]"); if (i) i.focus(); }, 300); } });
      g2.push({ label: "Poner el descuento", icon: "percent", needsNet: true, letter: "E", onClick: function () { go("account"); setTimeout(function () { var i = $("[data-disc]"); if (i) i.focus(); }, 300); } });
      g2.push({ label: "Cargar la «Deuda anterior»", icon: "plus", needsNet: true, letter: "A", onClick: oldDebt });
      g2.push({ label: "Unir con…", icon: "link", needsNet: true, letter: "N", onClick: merge });
      g2.push(c.inactive ? { label: "Reactivar", icon: "refresh", needsNet: true, letter: "T", onClick: reactivate } : { label: "Dar de baja", icon: "door", needsNet: true, letter: "J", onClick: drop });
      g2.push({ label: "Borrar sus datos", icon: "trash", needsNet: true, letter: "X", onClick: erase });
    }
    return [{ title: "", items: g1 }, { title: "Con «Administrar clientes»", items: g2 }];
  }

  /* ---------------- El índice troquelado ---------------- */
  function drawThumbs() {
    els.thumbs.innerHTML = PARTS.map(function (p, i) {
      var dis = OFF && p[0] !== "account";
      return '<button class="e-thumb' + (st.part === p[0] ? " on" : "") + '" data-part="' + p[0] + '" style="--i:' + i + '"' + (dis ? " disabled" : "") + '><span class="e-th-cut">' + icon(p[3]) + "</span><span class=\"e-th-l\">" + p[1] + "</span>" + (PH ? "" : '<kbd>' + p[2] + "</kbd>") + "</button>";
    }).join("");
    $$("[data-part]", els.thumbs).forEach(function (b) { b.onclick = function () { go(b.getAttribute("data-part")); }; });
  }
  function go(part) {
    if (part === st.part) return;
    var dir = PARTS.map(function (p) { return p[0]; }).indexOf(part) > PARTS.map(function (p) { return p[0]; }).indexOf(st.part) ? 1 : -1;
    st.part = part; drawThumbs(); drawPage(dir);
  }
  function drawPage(dir) {
    var f = { data: pData, account: pAccount, credit: pCredit, pays: pPays, buys: pBuys }[st.part];
    els.page.innerHTML = ""; var node = f(); els.page.appendChild(node);
    if (dir) { node.classList.add(dir > 0 ? "e-turn-r" : "e-turn-l"); }
    if (OFF) els.page.insertBefore(V3.eCopyNote({ what: "Sin conexión se ven el saldo, el límite y el descuento que tenía este dispositivo. Se puede cobrar; lo demás vuelve con la conexión." }), node);
  }

  /* ---------------- Datos (R2.1): se guardan al cambiarlos, con «Deshacer» (R1.8) ---------------- */
  function pData() {
    var ro = !ADMIN || c.erased || OFF;
    var p = h('<section class="e-pg e-pg-data"><h2 class="hand">Datos</h2>' + (ro && !c.erased ? '<p class="muted small">' + icon("lock") + " Los cambia quien tiene «Administrar clientes».</p>" : "") +
      [["name", "Nombre", c.name], ["phone", "Teléfono", c.phone || ""], ["doc", "DNI o CUIT", C === "cuit" ? "20-12345678-9" : c.doc || ""]].map(function (f) {
        return '<label class="e-line"><span>' + f[1] + '</span><input data-fld="' + f[0] + '" value="' + esc(f[2]) + '"' + (ro ? " readonly" : "") + (f[0] === "doc" ? ' inputmode="numeric"' : "") + "></label><div class=\"e-fld-err\" data-err=\"" + f[0] + '"></div>';
      }).join("") +
      '<div class="e-line e-iva"><span>IVA</span>' + ["Consumidor final", "Monotributista", "Responsable inscripto", "Exento"].map(function (x) { return '<button class="stamp' + ((c.iva || "Consumidor final") === x ? " is-on" : "") + '" data-iva="' + x + '"' + (ro ? " disabled" : "") + ">" + x + "</button>"; }).join("") + "</div>" +
      [["rs", "Razón social", c.rs || ""], ["addr", "Domicilio", c.addr || (c.id === "rq" ? "Calle 12 N.º 1480, La Plata" : "")], ["mail", "Correo", c.mail || ""], ["note", "Nota", c.note || ""]].map(function (f) {
        return '<label class="e-line"><span>' + f[1] + '</span><input data-fld="' + f[0] + '" value="' + esc(f[2]) + '" placeholder="' + (ro ? "—" : "Opcional") + '"' + (ro ? " readonly" : "") + "></label>";
      }).join("") + (PH ? "" : '<p class="muted small e-tabhint">' + icon("info") + " Tab pasa de un dato al otro. Cada uno se guarda al dejarlo.</p>") + "</section>");
    if (!ro) {
      $$("[data-fld]", p).forEach(function (i) {
        var was = i.value;
        i.addEventListener("change", function () {
          var k = i.getAttribute("data-fld"), v = i.value.trim(), err = $('[data-err="' + k + '"]', p); if (err) err.innerHTML = "";
          if (k === "name" && !v) { err.innerHTML = '<p class="err-note">' + icon("warning") + "El nombre no puede quedar vacío. Quedó el de antes.</p>"; i.value = was; return; }
          if (k === "doc") { var bad = cuitErr(v); if (bad) { err.innerHTML = '<p class="err-note">' + icon("warning") + bad + "</p>"; return; } }
          if (k === "phone" || k === "name") {
            var other = E.CUSTOMERS.filter(function (o) { return o.id !== c.id && (k === "name" ? D.norm(o.name) === D.norm(v) : o.phone && o.phone.replace(/\D/g, "") === v.replace(/\D/g, "")); })[0];
            if (other) err.innerHTML = '<p class="warn-note">' + icon("info") + (k === "name" ? "Ya hay otro cliente que se llama así: " : "Ese teléfono ya lo tiene ") + "<b>" + esc(other.name) + "</b>. Se guardó igual.</p>";
          }
          var prev = was; was = v; if (k === "name") { c.name = v; drawCarnet(); } if (k === "phone") { c.phone = v; drawCarnet(); }
          i.classList.add("e-saved"); setTimeout(function () { i.classList.remove("e-saved"); }, 900);
          V3.done("Se guardó.", function () { i.value = prev; was = prev; if (k === "name") { c.name = prev; drawCarnet(); } if (k === "phone") { c.phone = prev; drawCarnet(); } });
        });
      });
      $$("[data-iva]", p).forEach(function (b) { b.onclick = function () { var prev = c.iva; $$("[data-iva]", p).forEach(function (x) { x.classList.toggle("is-on", x === b); }); c.iva = b.getAttribute("data-iva"); V3.done("Se guardó: " + esc(c.iva) + ".", function () { c.iva = prev; drawPage(); }); }; });
      if (C === "cuit") setTimeout(function () { var i = $('[data-fld="doc"]', p); i.dispatchEvent(new Event("change")); }, 50);
    }
    return p;
  }
  function cuitErr(v) {
    var d = v.replace(/\D/g, "");
    if (!d) return "";
    if (/[a-z]/i.test(v.replace(/^(dni|cuit)\s*/i, ""))) return "Un DNI son solo números.";
    if (d.length <= 8) return "";
    if (d.length !== 11) return "Un CUIT tiene 11 números; este tiene " + d.length + ".";
    var w = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2], s = 0; for (var i = 0; i < 10; i++) s += +d[i] * w[i];
    var k = 11 - s % 11; k = k === 11 ? 0 : k === 10 ? 9 : k;
    if (k !== +d[10]) return "Ese CUIT no vale: el último número tendría que ser " + k + ". No se guardó.";
    var o = E.CUSTOMERS.filter(function (x) { return x.id !== c.id && (x.doc || "").replace(/\D/g, "") === d; })[0];
    if (o) return "Ese CUIT ya es de " + esc(o.name) + ". No se guardó.";
    return "";
  }

  /* ---------------- Cuenta (R5): la página del fiado ---------------- */
  function pAccount() {
    var aging = [0, 0, 0];
    c.unpaid.forEach(function (u) { aging[u.days <= 30 ? 0 : u.days <= 60 ? 1 : 2] += u.left; });
    c.old.filter(function (o) { return !o.voided; }).forEach(function (o) { aging[2] += o.amount; });
    var ed = ADMIN && !OFF && !c.erased;
    var p = h('<section class="e-pg e-pg-acc"><div class="e-acc-top">' +
      '<button class="e-sw big' + (c.account ? " on" : "") + '" data-acc' + (ed ? "" : " disabled") + '><span class="e-sw-plate"><span class="e-sw-tog"></span></span><span><b>Cuenta corriente</b><small>' + (c.account ? "habilitada: se le vende fiado" : "no tiene: no se le vende fiado") + "</small></span></button>" +
      (c.account ? '<label class="e-acc-f"><span>Límite</span><span class="field sm"><span class="muted">$</span><input data-limit inputmode="numeric" value="' + (c.limit ? V3.num(c.limit) : "") + '" placeholder="sin límite"' + (ed ? "" : " readonly") + "></span><small>" + (c.limit ? "le quedan " + money(Math.max(0, c.limit - c.debt)) : "sin límite") + "</small></label>" : "") +
      '<label class="e-acc-f"><span>Descuento</span><span class="field sm"><input data-disc inputmode="decimal" value="' + (c.discount || 0) + '"' + (ed ? "" : " readonly") + '><span class="muted">%</span></span><small>sobre los precios calculados</small></label></div><div class="e-acc-err"></div>' +
      (OFF ? "" : (!c.account && c.debt ? '<p class="warn-note">' + icon("info") + " No tiene la cuenta habilitada, pero debe: se le sigue cobrando.</p>" : "") +
      '<div class="e-ledger-page"><div class="e-lp-h"><span>Fecha</span><span>Factura</span><span>Importe</span><span>Falta</span><span>Días</span></div>' +
      (c.old.map(function (o, i) { return '<div class="e-lp-r old' + (o.voided ? " voided" : "") + '"><span>' + E.dmy(o.date).slice(0, -5) + '</span><span><b>Deuda anterior</b><small>' + esc(o.voided ? "Anulada: " + o.voided : o.note || "") + '</small></span><span class="num">' + money(o.amount) + '</span><span class="num">' + (o.voided ? "—" : money(o.amount)) + '</span><span class="num">' + (o.voided ? "" : "98") + "</span>" + (ADMIN && !o.voided ? '<button class="e-lp-more" data-old="' + i + '" title="Otras cosas: anularla">' + icon("x") + "</button>" : "") + "</div>"; }).join("")) +
      c.unpaid.map(function (u) { return '<div class="e-lp-r' + (u.days > D.LATE_DAYS ? " late" : "") + '"><span>' + u.date + '</span><span>' + esc(u.inv) + '</span><span class="num">' + money(u.amount) + '</span><span class="num"><b>' + money(u.left) + '</b></span><span class="num">' + u.days + "</span></div>"; }).join("") +
      (c.debt ? '<div class="e-lp-tot"><span>Debe</span><b class="num">' + money(c.debt) + "</b></div>" : '<div class="e-lp-zero hand">No debe nada.</div>') + "</div>" +
      (c.debt ? '<div class="e-aging"><span class="e-ag-t">Cuánto hace</span>' + [["hasta 30 días", aging[0]], ["31 a 60", aging[1]], ["más de 60", aging[2]]].map(function (a, i) { return '<div class="e-ag-box a' + i + (a[1] ? "" : " zero") + '"><small>' + a[0] + '</small><b class="num">' + money(a[1]) + "</b></div>"; }).join("") + "</div>" : "")) + "</section>");
    var a = $("[data-acc]", p); if (a && ed) a.onclick = toggleAccount;
    var err = $(".e-acc-err", p);
    var li = $("[data-limit]", p); if (li && ed) li.addEventListener("change", function () { var v = parseInt(li.value.replace(/\D/g, ""), 10); err.innerHTML = ""; if (li.value.trim() && (isNaN(v) || v <= 0)) { err.innerHTML = '<p class="err-note">' + icon("warning") + "El límite es un importe mayor que cero, o vacío para «sin límite». No se guardó.</p>"; return; } var prev = c.limit; c.limit = v || null; drawPage(); V3.done("Límite: " + (v ? money(v) : "sin límite") + ".", function () { c.limit = prev; drawPage(); }); });
    var di = $("[data-disc]", p); if (di && ed) di.addEventListener("change", function () { var v = parseFloat(di.value.replace(",", ".")); err.innerHTML = ""; if (isNaN(v) || v < 0 || v > 50) { err.innerHTML = '<p class="err-note">' + icon("warning") + "El descuento va de 0 a 50 %. No se guardó.</p>"; return; } var prev = c.discount; c.discount = v; V3.done("Descuento: " + v + " %.", function () { c.discount = prev; drawPage(); }); });
    $$("[data-old]", p).forEach(function (b) { b.onclick = function () { voidOld(c.old[+b.getAttribute("data-old")]); }; });
    return p;
  }
  function toggleAccount() {
    if (!c.account) { c.account = true; c.limit = c.limit || null; drawPage(); drawCarnet(); V3.done("Cuenta corriente habilitada.", function () { c.account = false; drawPage(); }); return; }
    if (c.debt) {
      E.confirm({ title: "¿Quitarle la cuenta corriente?", body: '<div class="e-will"><p>Debe <b>' + money(c.debt) + "</b>. La deuda queda y se le sigue cobrando; desde ahora no se le vende fiado.</p></div>", yes: "Quitar la cuenta: sigue debiendo " + money(c.debt), icon: "book",
        onYes: function () { c.account = false; drawPage(); drawCarnet(); V3.done("Le quitaste la cuenta corriente.", function () { c.account = true; drawPage(); }); } });
    } else { c.account = false; drawPage(); V3.done("Le quitaste la cuenta corriente.", function () { c.account = true; drawPage(); }); }
  }
  function oldDebt() {
    var s = V3.sheet({ title: "Cargar la «Deuda anterior»", width: 480, body: '<p class="muted">Lo que debía del cuaderno, antes de usar el sistema.</p><label class="field big"><span class="muted">$</span><input data-a inputmode="numeric" data-autofocus></label><label class="e-line"><span>Nota</span><input data-n placeholder="«Del cuaderno: herramientas de agosto»"></label>',
      foot: '<button class="btn" data-x>Cancelar</button><span class="flex"></span><button class="btn main" data-ok>' + icon("check") + "Cargarla</button>" });
    $("[data-x]", s.el).onclick = function () { s.close(); };
    $("[data-ok]", s.el).onclick = function () { var v = parseInt($("[data-a]", s.el).value.replace(/\D/g, ""), 10); var e = $(".err-note", s.el); if (e) e.remove(); if (!v) { $(".field", s.el).insertAdjacentHTML("afterend", '<p class="err-note">' + icon("warning") + "Falta el importe.</p>"); return; }
      s.close(); var o = { date: "2026-12-08", amount: v, note: $("[data-n]", s.el).value }; c.old.unshift(o); c.debt += v; c.balance = -c.debt; go("account"); drawPage(); drawCarnet(); V3.done("Deuda anterior de " + money(v) + " cargada.", function () { c.old.shift(); c.debt -= v; drawPage(); drawCarnet(); }); };
  }
  function voidOld(o) {
    var paid = c.id === "ae" ? 5000 : 0;
    E.confirm({ title: "¿Anular la «Deuda anterior»?", width: 540, body: '<div class="e-will"><ul><li>' + icon("x") + "Los " + money(o.amount) + " dejan de deberse. Queda a la vista, tachada, con el motivo.</li>" + (paid ? "<li>" + icon("coins") + "<span>Ya pagó " + money(paid) + " de esta deuda: <b>van a lo más viejo que debe</b> (la venta B 0003-00011940).</span></li>" : "") + '</ul><label class="field"><input data-why placeholder="Motivo (hace falta)"></label></div>',
      yes: "Anularla", icon: "x", onYes: function (s) { o.voided = "Se anuló hoy"; c.debt -= o.amount; drawPage(); drawCarnet(); V3.done("Deuda anterior anulada.", function () { o.voided = null; c.debt += o.amount; drawPage(); drawCarnet(); }); } });
  }

  /* ---------------- Saldo a favor (R8): el vale con sus sumas y restas ---------------- */
  function pCredit() {
    var p = h('<section class="e-pg e-pg-cred"><h2 class="hand">Saldo a favor</h2>' + (c.credit ? '<div class="e-bigvale"><span class="e-vale-t">VALE · a favor de ' + esc(c.name) + '</span><b class="num">' + money(c.credit) + "</b><small>Se usa como medio de pago en Vender.</small></div>" : '<p class="e-lp-zero hand">No tiene saldo a favor.</p>') +
      (c.creditMoves.length ? '<div class="e-moves">' + c.creditMoves.map(function (m) { return '<div class="e-mv"><span>' + E.dmy(m[0]).slice(0, -5) + "</span><span>" + esc(m[1]) + '</span><b class="num ' + (m[2] >= 0 ? "plus" : "minus") + '">' + (m[2] > 0 ? "+ " : m[2] < 0 ? "− " : "") + money(Math.abs(m[2])) + "</b></div>"; }).join("") + "</div>" : "") +
      (c.credit && REFUND ? '<button class="btn" data-ref>' + icon("coins") + "Devolver saldo a favor</button>" : "") + "</section>");
    var r = $("[data-ref]", p); if (r) r.onclick = refund;
    return p;
  }
  function refund() {
    if (!c.credit) { V3.note("No tiene saldo a favor."); return; }
    E.numSheet("Devolver saldo a favor", "Sale de la caja en efectivo. Tiene " + money(c.credit) + " a favor.", V3.num(c.credit), "", function (v) {
      var prev = c.credit; c.credit -= v; c.creditMoves.unshift(["2026-12-08", "Saldo a favor devuelto, en efectivo", -v]); drawCarnet(); go("credit"); drawPage();
      V3.done(money(v) + " devueltos en efectivo. Salen de la caja.", function () { c.credit = prev; c.creditMoves.shift(); drawCarnet(); drawPage(); });
    }, function (v) { return isNaN(v) || v <= 0 ? "Escribí un importe." : v > c.credit ? "Tiene " + money(c.credit) + " a favor: no se puede devolver más." : ""; });
  }

  /* ---------------- Pagos (R7.7, R7.8): los talones de recibo ---------------- */
  function pPays() {
    var p = h('<section class="e-pg e-pg-pays"><h2 class="hand">Pagos</h2><div class="e-stubs"></div></section>');
    var box = $(".e-stubs", p);
    if (!c.pays.length) box.innerHTML = '<p class="e-lp-zero hand">Todavía no pagó nada a cuenta.</p>';
    c.pays.forEach(function (py) {
      var front = '<div class="e-stub' + (py.voided ? " voided" : "") + '"><span class="e-stub-perf"></span><div class="e-stub-a"><span class="e-stub-n">RECIBO · ' + E.dmy(py.date) + '</span><b class="num">' + money(py.amount) + "</b></div>" +
        '<div class="e-stub-b"><span>' + icon("money") + esc(py.means) + "</span><span>" + icon("person") + "Lo cobró " + esc(py.by) + "</span><span>" + icon("note") + "Pagó " + esc(py.to) + "</span>" + (py.voided ? '<span class="e-stub-why">Anulado: ' + esc(py.voided) + "</span>" : "") + "</div>" + (py.voided ? '<span class="e-void-st">ANULADO</span>' : "") + "</div>";
      var acts = py.voided ? [] : [{ label: "Mandar de nuevo el recibo", icon: "chat", needsNet: true, perm: ["Cobrar cuentas corrientes", "Administrar clientes"], onClick: function () { sendReceipt(py); } }, { label: "Anular el pago", icon: "x", tone: "red", needsNet: true, perm: "Cobrar cuentas corrientes", onClick: function () { annulPay(py); } }];
      box.appendChild(V3.flipRow(front, acts, { cls: "e-stub-flip", backTitle: "Del recibo" }));
    });
    return p;
  }
  function sendReceipt(py) { V3.eSend({ title: "Mandar el recibo", docs: [{ kind: "Recibo", num: E.dmy(py.date), state: "Emitida", total: py.amount }], phone: c.phone, who: c.name, message: "Hola " + c.name.split(" ")[0] + ", te mandamos el recibo de tu pago de " + money(py.amount) + " en Ferrebress.", pdf: "Recibo " + E.dmy(py.date).replace(/\//g, "-") + ".pdf" }); }
  function annulPay(py) {
    if (!py) return;
    if (py.usedCredit) { V3.sheet({ title: "Este pago no se puede anular", width: 500, body: '<div class="e-will"><p>' + icon("info") + " Dejó " + money(c.credit || 7000) + " de saldo a favor y ese saldo <b>ya se usó</b> en una compra. Para anularlo, primero hay que anular esa venta.</p></div>", foot: '<button class="btn main" data-ok>Entendido</button>' }).el.querySelector("[data-ok]").onclick = function () { V3.closeTop(); }; return; }
    var late = py.date < "2026-12-01", elec = /Débito|Transferencia|Crédito/.test(py.means);
    E.confirm({ title: "¿Anular el pago de " + money(py.amount) + "?", width: 580,
      body: '<div class="e-will"><ul><li>' + icon("book") + "Vuelve a deber lo que pagó: " + esc(py.to) + ".</li>" + (late ? "<li>" + icon("drawer") + "<span>Su caja ya se cerró: va como «Ajuste de caja» en la de hoy.</span></li>" : "") + (late && elec ? "<li>" + icon("warning") + "<span>Lo que entró por " + esc(py.means.replace(/Efectivo [\d.]+ · /, "")) + " hay que devolverlo <b>afuera</b> (en la terminal o el banco). Después tildás «hecho».</span></li>" : "") + '</ul><label class="field"><input data-why placeholder="Motivo (hace falta)"></label></div>',
      yes: "Anular el pago", icon: "x",
      onYes: function () { py.voided = "Hoy, " + V3.me().name; c.debt += py.amount; drawCarnet(); drawPage(); V3.done("Pago anulado." + (late && elec ? " Falta devolverlo afuera: quedó con el tilde «hecho» sin marcar." : ""), function () { py.voided = null; c.debt -= py.amount; drawCarnet(); drawPage(); }); } });
  }

  /* ---------------- Compras (R2.6, R2.7) ---------------- */
  function pBuys() {
    var sales = c.unpaid.concat(c.id === "rq" ? [{ date: "14/10", inv: "B 0003-00011744", amount: 28000, left: 0 }, { date: "02/10", inv: "B 0003-00011700", amount: 32000, left: 0 }] : []);
    var top = c.top.length ? c.top : ["screws", "plugs"];
    var p = h('<section class="e-pg e-pg-buys"><div class="e-buys-grid"><div><h2 class="hand">Lo que más compra</h2><div class="e-top">' + top.map(function (id, i) { var pr = D.product(id); if (!pr) return ""; return '<div class="e-top-r">' + D.thumb(pr, "sm") + "<span><b>" + esc(pr.desc) + "</b><small>" + [24, 18, 9, 6][i] + " " + pr.unit + " · la última vez " + ["el 2/12", "el 24/11", "el 14/11", "en octubre"][i] + "</small></span></div>"; }).join("") + "</div></div>" +
      '<div><h2 class="hand">Ventas</h2><div class="e-pile">' + (sales.length ? sales.map(function (s) { return '<button class="e-pile-r" data-go="today-sales"><span>' + s.date + "</span><span>" + esc(s.inv) + '</span><b class="num">' + money(s.amount) + "</b>" + (s.left ? '<span class="mark">impaga</span>' : '<span class="mark green">pagada</span>') + "</button>"; }).join("") : '<p class="muted">Sin ventas a su nombre.</p>') + "</div>" +
      '<h2 class="hand">Presupuestos y pedidos</h2><div class="e-pile">' + c.quotes.map(function (n) { return '<button class="e-pile-r" data-go="quotes"><span>' + icon("note") + '</span><span>Presupuesto N.º ' + n + "</span></button>"; }).join("") + c.orders.map(function (n) { return '<button class="e-pile-r" data-go="customer-orders"><span>' + icon("bag") + "</span><span>Pedido N.º " + n + "</span></button>"; }).join("") + (c.quotes.length || c.orders.length ? "" : '<p class="muted">Ninguno.</p>') + "</div></div></div></section>");
    return p;
  }

  /* ---------------- Cobrar (pantalla 4), Resumen (5) y Recordar (R9.4) ---------------- */
  function collect() { V3.openCollect({ client: c, backLabel: "Volver a la ficha", onPaid: function () { drawCarnet(); drawPage(); } }); }
  function statement() {
    if (OFF) { V3.note("El resumen necesita conexión."); return; }
    var from = c.zero ? E.dmy(c.zero) : "1/9/2026";
    var body = h('<div class="e-stmt"><div class="e-stmt-per"><span class="e-pad-l">Desde</span><label class="field sm">' + icon("calendar") + '<input data-from value="' + from + '"></label><span class="e-pad-l">Hasta</span><label class="field sm">' + icon("calendar") + '<input data-to value="8/12/2026"></label><small class="muted">' + (c.zero ? "De arranque: desde la última vez que la cuenta quedó en cero (" + from + ")." : "De arranque: desde el primer movimiento.") + "</small></div>" +
      '<div class="e-stmt-paper"><div class="e-sp-h"><b>FERREBRESS</b><span>Av. 7 N.º 1234, La Plata · 221 555-0100</span><span class="e-sp-nf">No es una factura</span></div><div class="e-sp-c"><b>' + esc(c.name) + "</b><span>Resumen de cuenta · " + from + " al 8/12/2026</span></div>" +
      '<div class="e-sp-sec">Ventas impagas</div>' + c.unpaid.map(function (u) { return '<div class="e-sp-r"><span>' + u.date + "</span><span>" + esc(u.inv) + '</span><span class="num">' + money(u.amount) + '</span><b class="num">' + money(u.left) + "</b></div>"; }).join("") +
      c.old.filter(function (o) { return !o.voided; }).map(function (o) { return '<div class="e-sp-r"><span>' + E.dmy(o.date).slice(0, -5) + '</span><span>Deuda anterior</span><span class="num">' + money(o.amount) + '</span><b class="num">' + money(o.amount) + "</b></div>"; }).join("") +
      '<div class="e-sp-sec">Pagos del período</div>' + (c.pays.filter(function (p) { return !p.voided && (!c.zero || p.date >= c.zero); }).map(function (p) { return '<div class="e-sp-r"><span>' + E.dmy(p.date).slice(0, -5) + "</span><span>" + esc(p.means) + '</span><span></span><b class="num">' + money(p.amount) + "</b></div>"; }).join("") || '<div class="e-sp-r"><span>—</span></div>') +
      '<div class="e-sp-tot"><span>SALDO</span><b class="num">' + (c.debt ? "Debe " + money(c.debt) : c.credit ? "A favor " + money(c.credit) : "$ 0") + "</b></div></div></div>");
    var s = V3.sheet({ title: "Resumen de cuenta", width: 620, body: body, foot: '<button class="btn" data-pdf data-key="B">' + icon("download") + 'Ver el PDF</button><span class="flex"></span><button class="btn main" data-wa>' + icon("chat") + "Mandar por WhatsApp</button>" });
    $("[data-pdf]", s.el).onclick = function () { var b = this; V3.busy(b, 700, "Armando el PDF…").then(function () { V3.note("Se abrió «Resumen " + esc(c.name) + ".pdf»."); }); };
    $("[data-wa]", s.el).onclick = function () { s.close(); V3.eSend({ title: "Mandar el resumen", docs: [{ kind: "Resumen de cuenta", num: from + " al 8/12", state: "Lista", total: c.debt }], phone: c.phone, who: c.name, message: "Hola " + c.name.split(" ")[0] + ", te mandamos el resumen de tu cuenta en Ferrebress.", pdf: "Resumen " + c.name + ".pdf" }); };
  }
  function remind() {
    if (OFF) { V3.note("Recordar necesita conexión."); return; }
    if (!c.phone) { V3.note("Falta el teléfono: cargalo en Datos para poder recordarle."); return; }
    V3.eSend({ title: "Recordar", noPdf: true, docs: [{ kind: "Recordatorio", num: "con el resumen", state: "Lista", total: c.debt }], phone: c.phone, who: c.name,
      message: "Hola " + c.name.split(" ")[0] + ", ¿cómo estás? Te escribimos de Ferrebress: quedó " + money(c.debt) + " en tu cuenta. Acá está el resumen: ferrebress.com.ar/r/7Hq2. ¡Gracias!" });
  }

  function pl(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
  /* ---------------- Unir dos clientes (pantalla 7): la abrochadora ---------------- */
  function merge() {
    if (OFF) { V3.note("Unir necesita conexión."); return; }
    var other = null, keep = c;
    var body = h('<div class="e-merge"><label class="field" data-key="B">' + icon("search") + '<input data-q placeholder="Buscá el otro cliente" data-autofocus value="' + (C === "merge" ? "ramon" : "") + '"></label><div class="e-mg-res"></div><div class="e-mg-pair"></div></div>');
    var s = V3.sheet({ title: "Unir con…", width: 900, cls: "e-merge-sheet", body: body, foot: '<button class="btn" data-x>Cancelar</button><span class="flex"></span><button class="btn danger" data-ok disabled>' + icon("link") + "Elegí el otro cliente</button>" });
    var q = $("[data-q]", body);
    $("[data-x]", s.el).onclick = function () { s.close(); };
    function search() {
      var w = D.norm(q.value.trim()), res = $(".e-mg-res", body);
      if (other || w.length < 2) { res.innerHTML = ""; return; }
      var extra = { id: "rq2", name: "Ramon Quiroga", phone: "", doc: "", debt: 12000, credit: 0, unpaid: [{ left: 12000 }], pays: [], quotes: ["0398"], orders: [], old: [], addr: "Calle 12 N.º 1480, La Plata" };
      var L = E.CUSTOMERS.filter(function (x) { return x.id !== c.id && D.norm(x.name).indexOf(w) >= 0; });
      if (c.id === "rq" && "ramon quiroga".indexOf(w) >= 0) L.unshift(extra);
      res.innerHTML = L.slice(0, 5).map(function (x, i) { return '<button class="e-mg-hit" data-i="' + i + '"><b>' + esc(x.name) + "</b><small>" + esc(x.phone || "sin teléfono") + " · " + E.balanceText(x).t + "</small></button>"; }).join("") || '<p class="muted">Nadie con ese nombre.</p>';
      $$("[data-i]", res).forEach(function (b) { b.onclick = function () { other = L[+b.getAttribute("data-i")]; res.innerHTML = ""; pair(); }; });
    }
    function card(x) {
      var k = x === keep;
      return '<button class="e-rcard e-mg-card' + (k ? " keep" : " gone") + '" data-keep="' + x.id + '"><span class="e-rc-notch"></span><span class="e-rc-notch r"></span><span class="e-mg-st">' + (k ? "QUEDA" : "SE VA") + '</span><b class="hand">' + esc(x.name) + "</b><span>" + icon("phone") + (x.phone ? esc(x.phone) : '<i class="muted">sin teléfono</i>') + "</span><span>" + (x.doc ? esc(x.doc) : '<i class="muted">sin DNI ni CUIT</i>') + "</span><span>" + (x.addr ? esc(x.addr) : x.id === "rq" ? "" : '<i class="muted">sin domicilio</i>') + "</span><span class=\"e-mg-bal\">" + E.balanceText(x).t + "</span></button>";
    }
    function pair() {
      var a = keep, b = keep === c ? other : c, debt = (a.debt || 0) + (b.debt || 0), cred = (a.credit || 0) + (b.credit || 0), net = debt - cred;
      var fill = [["teléfono", "phone"], ["DNI o CUIT", "doc"], ["domicilio", "addr"]].filter(function (f) { return !a[f[1]] && b[f[1]]; }).map(function (f) { return f[0]; });
      $(".e-mg-pair", body).innerHTML = '<div class="e-mg-cards">' + card(c) + '<span class="e-mg-staple">' + V3.eArt.stapler() + "</span>" + card(other) + '</div><p class="muted small e-mg-hint">' + (PH ? "Tocá la que queda." : "Tocá la tarjeta que queda: sus datos son los que valen.") + "</p>" +
        '<div class="e-mg-sum"><div><b>Pasa de ' + esc(b.name) + ":</b> " + (b.unpaid.length + 3) + " ventas, " + pl(b.pays.length, "pago") + ", " + pl(b.orders.length, "pedido") + " y " + pl(b.quotes.length, "presupuesto") + ".</div>" +
        (fill.length ? "<div><b>Se completan</b> en " + esc(a.name) + ": " + fill.join(", ") + ".</div>" : "") + '<div><b>Queda:</b> <span class="num">' + (net > 0 ? "Debe " + money(net) : net < 0 ? "A favor " + money(-net) : "$ 0") + "</span></div>" +
        '<div class="e-mg-warn">' + icon("warning") + "La unión no se deshace: no hay «Deshacer» ni forma de separarlos después.</div></div>";
      $$("[data-keep]", body).forEach(function (bt) { bt.onclick = function () { keep = bt.getAttribute("data-keep") === c.id ? c : other; pair(); }; });
      var ok = $("[data-ok]", s.el); ok.disabled = false; ok.innerHTML = icon("link") + "Unir: queda " + esc(a.name);
    }
    q.addEventListener("input", search); search();
    if (C === "merge") setTimeout(function () { var hb = $(".e-mg-hit", body); if (hb) hb.click(); }, 50);
    $("[data-ok]", s.el).onclick = function () {
      var st2 = $(".e-mg-staple", body), g = $(".e-mg-card.gone", body);
      if (st2) st2.classList.add("e-clunk"); if (g) g.classList.add("e-slide-under");
      setTimeout(function () { s.close(); V3.done("Listos: quedó " + esc(keep.name) + " con todo lo del otro.", null); }, 700);
    };
  }

  /* ---------------- Baja, reactivar y borrar los datos (R10.3 a R10.8) ---------------- */
  function drop() {
    var has = c.debt ? "Debe <b>" + money(c.debt) + "</b>: se le sigue cobrando desde «Dados de baja con deuda o saldo»." : c.credit ? "Tiene <b>" + money(c.credit) + "</b> a favor: se le puede devolver desde «Dados de baja con deuda o saldo»." : "";
    E.confirm({ title: "¿Dar de baja a " + esc(c.name) + "?", width: 560, body: '<div class="e-will"><ul><li>' + icon("door") + "Deja de aparecer en la lista y al elegir un cliente en la venta.</li><li>" + icon("book") + "Conserva todo lo suyo, y no se le vende en cuenta corriente.</li>" + (has ? "<li>" + icon("warning") + "<span>" + has + "</span></li>" : "") + "<li>" + icon("refresh") + "Se lo puede reactivar.</li></ul></div>",
      yes: "Dar de baja", icon: "door", tone: "danger", onYes: function () { c.inactive = "2026-12-08"; drawCarnet(); V3.done(esc(c.name) + " quedó dado de baja.", function () { c.inactive = null; drawCarnet(); }); } });
  }
  function reactivate() { var p = c.inactive; c.inactive = null; drawCarnet(); V3.done(esc(c.name) + " está activo de nuevo.", function () { c.inactive = p; drawCarnet(); }); }
  function erase() {
    if (c.debt || c.credit) {
      var s = V3.sheet({ title: "No se pueden borrar sus datos", width: 500, body: '<div class="e-will"><p>' + icon("info") + " " + (c.debt ? "Debe " + money(c.debt) : "Tiene " + money(c.credit) + " a favor") + ". Sus datos se borran cuando la cuenta quede en cero.</p></div>", foot: '<button class="btn main" data-ok>Entendido</button>' });
      $("[data-ok]", s.el).onclick = function () { s.close(); }; return;
    }
    E.confirm({ title: "¿Borrar los datos de " + esc(c.name) + "?", width: 560, body: '<div class="e-will"><ul><li>' + icon("trash") + "Se borran el nombre, el teléfono, el DNI o CUIT, la razón social, el domicilio, el correo y la nota.</li><li>" + icon("note") + "Sus ventas y sus pagos quedan a nombre de «Cliente borrado». Las facturas ya emitidas no cambian.</li><li>" + icon("warning") + "No se deshace.</li></ul></div>",
      yes: "Borrar los datos", icon: "trash", onYes: function () { c.erased = true; c.name = "Cliente borrado"; c.phone = ""; c.doc = ""; c.note = ""; drawCarnet(); drawPage(); V3.done("Se borraron sus datos.", null); } });
  }
})();
