/* Versión 2 · Vender en la computadora (10 · pantalla 1). También lo cargan ../charge/ y ../send-invoice/, que
   abren encima Cobrar o Mandar la factura (window.SALE_OPEN).
   Letras fijas (ocho, 00 · R2.8): C cobrar · E escanear · N cantidad · P precio · Q quitar · D descuento ·
   L cliente · J dejar en espera. Lo demás, en el «…» del renglón, del resultado o de la pantalla. */
(function () {
  "use strict";
  var D = window.D2, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var OPEN = window.SALE_OPEN || "";
  var sale = new window.SaleModel.Sale(S["case"] === "charged" || OPEN === "send-invoice" ? "empty" : S["case"]);
  var held = D.HELD.slice();
  var last = S["case"] === "charged" || OPEN === "send-invoice" ? { total: 101000, change: 4000, inv: "B 0003-00012432", state: "issued", time: "12:04", methods: ["Efectivo"] } : null;
  var selId = sale.lines.length ? sale.lines[sale.lines.length - 1].id : null;
  var costs = FB2.can("Ver costos");
  var F, results = [], ri = -1;

  var CASES = [["empty", "Vacía"], ["charged", "Recién cobrada"], ["warnings", "Renglones con avisos"], ["late-customer", "Cliente atrasado"], ["customer", "Cliente con descuento"], ["other-charged", "Ya la cobró otro"], ["no-phone", "Sin celular vinculado (sin la cámara)"], ["photo-unknown", "Foto que no reconoce"], ["ai-off", "La IA apagada"]];
  if (!OPEN && S["case"] === "no-phone") S.link = "none";                     // 07 · R15.1: sin celular, sin «Buscar con una foto»
  if (OPEN === "charge") CASES = [["", "Cobrar una venta"], ["account", "Cobrar una cuenta"], ["customer", "Con cliente y saldo a favor"], ["late-customer", "Cuenta corriente, se pasa"], ["other-charged", "Ya la cobró otro"]];
  if (OPEN === "send-invoice") CASES = [["", "Factura emitida"], ["pending", "Factura pendiente"], ["rejected", "Factura rechazada"], ["many", "Con nota de crédito"], ["nophone", "Sin teléfono"]];

  FB2.screen({
    id: OPEN || "sale", part: "sell", tab: "sale", title: "Vender", icon: "cart",
    sub: "Buscá o escaneá lo que lleva, ajustá cantidades y precios, y cobrá. Con Alt ves las letras de cada acción.",
    cases: CASES,
    dots: pageDots,
    onKey: onKey,
    render: function (f) { F = f; build(); }
  });

  function pageDots() {
    return [
      { label: "Ítem libre", icon: "note", key: "I", act: freeItem },
      { label: "Retomar la siguiente en espera", icon: "arrow-reply", key: "R", act: function () { resume(held[0]); }, disabled: !held.length, why: held.length ? "" : "No hay ventas en espera" },
      { label: "Cobrar cuenta", icon: "receipt-money", key: "B", perm: "Cobrar cuentas corrientes", act: collect },
      { label: "Sacar el cliente", icon: "person", key: "S", act: function () { sale.customer = null; draw(); }, disabled: !sale.customer, why: sale.customer ? "" : "No hay cliente elegido" },
      { sep: true },
      { label: "No llevó", icon: "arrow-trending-down", key: "N", act: notTaken },
      { label: "Guardar como presupuesto", icon: "document-text", key: "G", act: saveQuote, net: true },
      { label: "Vaciar la venta", icon: "delete", key: "V", danger: true, act: empty, disabled: !sale.lines.length, why: sale.lines.length ? "" : "La venta está vacía" }
    ];
  }

  /* ---------------- El armado de la pantalla ---------------- */
  function build() {
    F.page.classList.add("noscroll");
    if (FB2.offline()) F.aside.innerHTML = '<span class="tag warn">' + icon("cloud-off") + "Copia del catálogo de hoy 8:00</span>";
    else F.aside.innerHTML = '<span class="faint">' + icon("people", "ic-16") + "</span><span>Espejado con el celular del mostrador</span>";
    F.actions.insertBefore(FB2.h('<button class="btn" data-key="J" data-a="hold" data-net="work">' + icon("pause-circle") + 'Dejar en espera<span class="count quiet">' + held.length + "</span></button>"), F.actions.firstChild);
    F.page.innerHTML =
      '<div class="sl">' +
        '<div class="sl-main">' +
          '<section class="card sl-search"><div class="input xl sl-in">' + icon("search", "ic-24") + '<input id="q" autocomplete="off" placeholder="Buscá por descripción, marca o código" aria-label="Buscar un producto"><span class="kbd">Enter</span> <span class="hint">agrega</span></div>' +
          '<button class="btn lg" data-key="E" data-a="scan">' + icon("barcode-scanner") + "Escanear</button>" +
          '<div class="sl-results" hidden></div></section>' +
          '<section class="card sl-lines"><header class="card-h"><h2>La venta</h2><span class="tag sl-count"></span><span style="flex:1"></span>' +
            '<span class="hint sl-on">Al elegido:</span>' +
            '<button class="btn subtle" data-key="N" data-a="qty">' + icon("number-symbol") + "Cantidad</button>" +
            '<button class="btn subtle" data-key="P" data-a="price">' + icon("tag") + "Precio</button>" +
            '<button class="btn subtle" data-key="D" data-a="disc">' + icon("savings") + "Descuento</button>" +
            '<button class="btn subtle" data-key="Q" data-a="rm">' + icon("delete") + "Quitar</button></header>" +
            '<div class="grid-h sl-cols"><span></span><span>Producto</span><span>Cantidad</span><span class="r">Precio</span><span class="r">Importe</span><span></span></div>' +
            '<div class="sl-rows scroll-thin" data-list></div></section>' +
        "</div>" +
        '<aside class="sl-side scroll-thin">' +
          '<div class="sl-last"></div>' +
          '<section class="card sl-cust"></section>' +
          '<section class="card sl-total"></section>' +
          '<section class="card sl-held"></section>' +
        "</aside>" +
      "</div>";
    FB2.iconize(F.page); FB2.iconize(F.actions);
    var q = FB2.$("#q");
    q.addEventListener("input", function () { clearTimeout(q._t); q._t = setTimeout(search, 150); });   // 00 · R7.4
    q.addEventListener("focus", function () { if (q.value) search(); });
    FB2.$("[data-a=scan]").onclick = scan;
    var cam = FB2.photoButton && FB2.photoButton(q, "Vender");                   // 10 · R2.16: solo con el celular vinculado
    if (cam) FB2.$(".sl-search").insertBefore(cam, FB2.$("[data-a=scan]"));
    FB2.$("[data-a=hold]").onclick = hold;
    FB2.$("[data-a=qty]").onclick = editQty;
    FB2.$("[data-a=price]").onclick = editPrice;
    FB2.$("[data-a=disc]").onclick = editDisc;
    FB2.$("[data-a=rm]").onclick = function () { removeLine(selId); };
    document.addEventListener("click", function (e) { if (!e.target.closest(".sl-search")) hideResults(); });
    draw();
    setTimeout(function () { q.focus(); }, 50);                                    // 00 · R2.2
    if (OPEN === "charge") setTimeout(function () { S["case"] === "account" ? collect(D.customer("rq")) : charge(); }, 250);
    if (OPEN === "send-invoice") setTimeout(sendInvoice, 250);
  }

  /* ---------------- Dibujar ---------------- */
  function draw() {
    var rows = FB2.$(".sl-rows"), t = sale.totals();
    FB2.$(".sl-count").textContent = t.count + (t.count === 1 ? " renglón" : " renglones");
    var hasSel = !!lineById(selId);
    FB2.$$(".sl-lines .card-h .btn").forEach(function (b) { b.disabled = !hasSel; });
    if (!sale.lines.length) {
      rows.innerHTML = '<div class="sl-empty"><div class="empty"><div class="art">' + icon("cart") + "</div><h3>" + (last ? "Lista para la venta siguiente" : "Buscá o escaneá un producto para empezar") + '</h3><p>El buscador ya está listo: escribí parte del nombre, la marca o el código, y Enter lo agrega.</p></div>' +
        '<div class="sl-steps"><div>' + icon("search") + "<b>1 · Buscá</b><span>Escribí o apretá <span class=\"kbd\">Alt</span> + <span class=\"kbd\">E</span> para leer con el celular" + (S.link !== "none" ? "; si no sabés qué es, la cámara le pide una foto al celular" : "") + "</span></div>" +
        "<div>" + icon("number-symbol") + "<b>2 · Ajustá</b><span>↑ ↓ eligen el renglón; <span class=\"kbd\">Alt</span> + <span class=\"kbd\">N</span> cambia la cantidad</span></div>" +
        "<div>" + icon("money") + "<b>3 · Cobrá</b><span><span class=\"kbd\">Alt</span> + <span class=\"kbd\">C</span>: en efectivo, sin elegir nada más</span></div></div></div>";
    } else {
      rows.innerHTML = sale.lines.map(rowHtml).join("");
    }
    FB2.iconize(rows);
    FB2.$$(".row[data-id]", rows).forEach(function (r) {
      r.onclick = function (e) { if (e.target.closest("button, input")) return; selId = r.dataset.id; markSel(); };
      var minus = r.querySelector("[data-q=minus]"), plus = r.querySelector("[data-q=plus]"), inp = r.querySelector(".qty input");
      minus.onclick = function () { var l = lineById(r.dataset.id); var step = l.p.unit === "un." ? 1 : 0.25; if (l.q - step <= 0) { removeLine(l.id); return; } l.q = +(l.q - step).toFixed(3); draw(); };
      plus.onclick = function () { var l = lineById(r.dataset.id); l.q = +(l.q + (l.p.unit === "un." ? 1 : 0.25)).toFixed(3); draw(); };
      inp.onchange = function () { var l = lineById(r.dataset.id), v = parseFloat(inp.value.replace(",", ".")); if (!(v > 0)) { inp.value = String(l.q).replace(".", ","); FB2.toast("Una cantidad mayor que 0", { kind: "warn" }); return; } l.q = v; draw(); };
      inp.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); inp.blur(); FB2.$("#q").focus(); } };
      r.querySelector("[data-dots=row]").onclick = function (e) { selId = r.dataset.id; markSel(); FB2.menu(e.currentTarget, rowDots(lineById(r.dataset.id))); };
      FB2.$$("[data-how]", r).forEach(function (b) { b.onclick = function () { howLine(lineById(r.dataset.id)); }; });
    });
    markSel();
    drawSide();
  }
  function rowHtml(l) {
    var p = l.p, unit = sale.unitPrice(l), amt = sale.amount(l), w = sale.warnings(l);
    var meta = [p.brand, p.code, p.sector ? D.sector(p.sector).name : null].filter(Boolean).join(" · ");
    var costLine = costs && p.c != null && unit != null ? '<span class="hint">Costo ' + money(p.c) + " · " + (p.m != null ? p.m + " %" : "—") + "</span>" : "";
    return '<div class="row sl-row" data-row data-id="' + l.id + '">' + D.thumb(p) +
      '<div class="sl-desc"><b>' + esc(p.desc) + '</b><span class="hint">' + esc(meta) + "</span>" + (w.length ? '<span class="sl-w">' + w.map(function (x) { return '<span class="tag ' + x[0] + '">' + icon(x[1]) + esc(x[2]) + "</span>"; }).join("") + "</span>" : "") + "</div>" +
      '<div class="qty"><button class="btn subtle icon" data-q="minus" aria-label="Uno menos">' + icon("subtract") + '</button><input value="' + String(l.q).replace(".", ",") + '" inputmode="decimal" aria-label="Cantidad"><span class="u">' + p.unit + '</span><button class="btn subtle icon" data-q="plus" aria-label="Uno más">' + icon("add") + "</button></div>" +
      '<div class="r sl-price"><button class="money link-num" data-how>' + (unit == null ? '<span style="color:var(--bad-fg)">Sin precio</span>' : money(unit)) + "</button>" + costLine + "</div>" +
      '<div class="r"><button class="money link-num sl-amt" data-how>' + (amt == null ? "—" : money(amt)) + "</button></div>" +
      '<button class="dots-btn" data-dots="row" aria-label="Más acciones del renglón">' + icon("more-horizontal") + "</button>" +
      (l.disc ? '<div class="sl-disc">' + icon("savings", "ic-16") + "Descuento " + l.disc + ' %<span class="money">− ' + money(sale.lineDisc(l)) + "</span></div>" : "") +
      "</div>";
  }
  function drawSide() {
    var t = sale.totals(), why = sale.canCharge();
    /* La última venta cobrada (R5.10) */
    var lastBox = FB2.$(".sl-last");
    lastBox.innerHTML = last ? '<section class="card sl-done"><div class="sl-done-h">' + icon("checkmark-circle-f", "ic-24") + '<div style="flex:1"><b>Cobrada · ' + money(last.total) + '</b><div class="hint">' + last.time + " · " + last.methods.join(" + ") + (last.change ? " · vuelto " + money(last.change) : "") + '</div></div><button class="btn subtle icon" data-a="x" aria-label="Cerrar">' + icon("dismiss") + "</button></div>" +
      '<div class="sl-done-b"><span class="tag ' + (last.state === "issued" ? "ok" : "warn") + '">' + icon(last.state === "issued" ? "checkmark" : "clock") + "Factura " + last.inv + " · " + (last.state === "issued" ? "emitida" : "pendiente") + '</span><button class="btn" data-a="send" data-net>' + icon("send") + "Mandar la factura</button></div></section>" : "";
    if (last) { lastBox.querySelector("[data-a=x]").onclick = function () { last = null; drawSide(); }; lastBox.querySelector("[data-a=send]").onclick = sendInvoice; }
    /* El cliente (R4.3) */
    var c = sale.customer, cb = FB2.$(".sl-cust");
    cb.innerHTML = c ? '<div class="sl-cust-in"><span class="avatar">' + initials(c.name) + '</span><div style="flex:1;min-width:0"><b>' + esc(c.name) + '</b><div class="hint">' + (c.phone || "Sin teléfono") + (c.discount ? " · " + c.discount + " % de descuento" : "") + "</div></div>" +
        '<button class="btn subtle" data-key="L" data-a="cust">Cambiar</button></div>' +
        (c.debt ? '<div class="sl-cust-n"><span>Debe <b class="money">' + money(c.debt) + "</b>" + (c.limit ? ' <span class="hint">de ' + money(c.limit) + "</span>" : "") + "</span>" + (c.late ? '<span class="tag bad">' + icon("warning") + "Atrasado " + c.late + " días</span>" : "") + "</div>" : "") +
        (c.credit ? '<div class="sl-cust-n"><span>Saldo a favor <b class="money">' + money(c.credit) + '</b></span><span class="tag ok">Se usa al cobrar</span></div>' : "")
      : '<button class="sl-pick" data-key="L" data-a="cust">' + icon("person-add", "ic-24") + '<span><b>Elegir un cliente</b><span class="hint">Opcional: para la cuenta corriente, su descuento o una factura A</span></span>' + icon("chevron-right", "ic-16") + "</button>";
    cb.querySelector("[data-a=cust]").onclick = pickCustomer;
    /* La cuenta del total (R3.7) */
    var tb = FB2.$(".sl-total");
    tb.innerHTML = '<div class="sl-t-rows">' +
      tr("Suma de " + t.count + (t.count === 1 ? " renglón" : " renglones"), money(t.sum), "sum") +
      (t.disc ? tr("Descuento sobre el total, " + sale.totalDisc + " %", "− " + money(t.disc), "disc") : "") +
      tr("Redondeo al paso de " + money(D.STEP), money(t.rounding), "round") + "</div>" +
      '<div class="sl-t-big"><span>Total</span><button class="money link-num" data-t="total">' + money(t.total) + "</button></div>" +
      '<button class="btn primary xl sl-go" data-key="C" data-a="charge" data-net="work"' + (why ? " disabled" : "") + ">" + icon("money") + "Cobrar" + (t.total ? " " + money(t.total) : "") + "</button>" +
      '<p class="hint sl-go-h">' + (why ? icon("info", "ic-16") + " " + why : "Se cobra en efectivo, sin elegir nada más. Otro medio, en el cobro.") + "</p>";
    FB2.iconize(tb);
    tb.querySelector("[data-a=charge]").onclick = charge;
    FB2.$$("[data-t]", tb).forEach(function (b) { b.onclick = function () { howTotal(); }; });
    /* Las ventas en espera (R2.11, R6.5) */
    var hb = FB2.$(".sl-held");
    hb.innerHTML = '<header class="card-h"><h3>En espera</h3><span class="count quiet">' + held.length + '</span></header><div class="sl-held-l">' + (held.length ? held.map(function (x) {
      var cu = x.cust ? D.customer(x.cust).name : "Sin cliente";
      return '<button class="sl-h" data-h="' + x.id + '">' + icon(x.passedBy ? "phone" : "pause-circle") + '<span style="flex:1;min-width:0"><b>' + esc(cu) + '</b><span class="hint">' + x.time + " · " + (x.passedBy ? "la pasó " + esc(x.passedBy) : esc(x.by)) + " · " + x.lines.length + ' renglones</span></span><span class="money">' + money(x.total) + "</span></button>";
    }).join("") : '<p class="hint" style="padding:0 16px 14px">Para atender a otro sin perder esta, dejala en espera (Alt + J).</p>') + "</div>";
    FB2.$$("[data-h]", hb).forEach(function (b) { b.onclick = function () { resume(held.filter(function (x) { return x.id === b.dataset.h; })[0]); }; });
    FB2.iconize(F.page); FB2.wireGo(F.page);
  }
  function tr(label, val, k) { return '<div class="sl-t-r"><span>' + esc(label) + '</span><button class="money link-num" data-t="' + k + '">' + val + "</button></div>"; }
  function initials(n) { return n.split(" ").map(function (w) { return w[0]; }).slice(0, 2).join(""); }
  function lineById(id) { return sale.lines.filter(function (l) { return l.id === id; })[0] || null; }
  function markSel() { FB2.$$(".sl-row").forEach(function (r) { r.classList.toggle("sel", r.dataset.id === selId); }); FB2.$$(".sl-lines .card-h .btn").forEach(function (b) { b.disabled = !lineById(selId); }); }

  /* ---------------- El buscador (R2.1) ---------------- */
  function search() {
    var v = FB2.$("#q").value.trim(); if (!v) { hideResults(); return; }
    results = D.search(v).slice(0, 6); ri = results.length ? 0 : -1;
    var box = FB2.$(".sl-results"); box.hidden = false;
    box.innerHTML = results.length ? '<div class="hint sl-res-h">' + results.length + " resultados · ↑ ↓ eligen · Enter agrega</div>" + results.map(function (p, i) {
      var st = p.kind ? "" : p.stock == null ? '<span class="tag">Sin contar</span>' : '<span class="tag ' + (p.stock <= 0 ? "bad" : p.low ? "warn" : "") + '">' + FB2.qty(p.stock, p.unit) + "</span>";
      return '<div class="sl-res' + (i === ri ? " on" : "") + '" data-i="' + i + '">' + D.thumb(p) + '<div style="flex:1;min-width:0"><b>' + esc(p.desc) + '</b><span class="hint">' + esc(p.brand) + " · " + esc(p.code) + (p.sector ? " · " + esc(D.sector(p.sector).name) : "") + "</span></div>" + st +
        '<b class="money" style="min-width:90px;text-align:right">' + (p.p == null ? '<span style="color:var(--bad-fg)">Sin precio</span>' : money(p.p)) + '</b><button class="dots-btn" data-dots="row" aria-label="Más">' + icon("more-horizontal") + "</button></div>";
    }).join("") : '<div class="sl-none">' + icon("search") + '<span>No hay productos con «' + esc(v) + '». Probá con otra palabra, o vendelo como <button class="link" data-a="free">ítem libre</button>.</span></div>';
    FB2.iconize(box);
    FB2.$$(".sl-res", box).forEach(function (r) {
      r.onclick = function (e) { if (e.target.closest("[data-dots]")) return; addProduct(results[+r.dataset.i]); };
      r.querySelector("[data-dots]").onclick = function (e) { e.stopPropagation(); var p = results[+r.dataset.i]; FB2.menu(e.currentTarget, [{ label: "Tomar un pedido de cliente de este producto", icon: "clipboard-task", key: "P", act: function () { takeOrder(p); } }]); };
    });
    var fr = box.querySelector("[data-a=free]"); if (fr) fr.onclick = freeItem;
  }
  function hideResults() { var b = FB2.$(".sl-results"); if (b) { b.hidden = true; } results = []; ri = -1; }
  function addProduct(p) {
    var l = sale.add(p.id, 1); selId = l.id; FB2.$("#q").value = ""; hideResults(); draw();
    var r = FB2.$('.sl-row[data-id="' + l.id + '"]'); if (r) { r.scrollIntoView({ block: "nearest" }); r.classList.add("flash"); }
    FB2.$("#q").focus();
  }
  function onKey(e) {
    var q = FB2.$("#q"), inQ = document.activeElement === q;
    if (inQ && results.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) { ri = (ri + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length; FB2.$$(".sl-res").forEach(function (r, i) { r.classList.toggle("on", i === ri); }); return true; }
    if (inQ && e.key === "Enter") {
      if (results.length && ri >= 0) { addProduct(results[ri]); return true; }
      if (/^\d{8,14}$/.test(q.value.trim())) { readCode(q.value.trim()); q.value = ""; return true; }
      if (!q.value && sale.lines.length) { charge(); return true; }   // R2.6: la acción principal
    }
    if (inQ && e.key === "Escape" && q.value) { q.value = ""; hideResults(); return true; }
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !(inQ && q.value)) {
      var rows = FB2.$$(".sl-row"); if (!rows.length) return false;
      var i = rows.findIndex(function (r) { return r.dataset.id === selId; });
      i = i < 0 ? 0 : Math.max(0, Math.min(rows.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)));
      selId = rows[i].dataset.id; markSel(); FB2.setMark(rows[i]); return true;
    }
    return false;
  }

  /* ---------------- Las acciones ---------------- */
  function scan() {
    FB2.scanner({ continuous: true, purpose: "la venta", onRead: readCode });
  }
  function readCode(code) {
    var p = sale.byCode(code);
    if (p) { var l = sale.add(p.id, 1); selId = l.id; draw(); FB2.toast("Leído: " + esc(p.desc), { icon: "barcode-scanner", ms: 1600 }); return; }
    FB2.toast("Ese código (" + code + ") no es de ningún producto.", { kind: "warn", icon: "warning", ms: 7000, action: ["Venderlo como ítem libre", freeItem] });
  }
  function removeLine(id) {
    var r = sale.remove(id); if (!r) return;
    selId = sale.lines.length ? sale.lines[Math.min(r.i, sale.lines.length - 1)].id : null; draw();
    FB2.toast("Quitaste " + esc(r.line.p.desc) + ".", { undo: function () { sale.lines.splice(r.i, 0, r.line); selId = r.line.id; draw(); } });
  }
  function editQty() { var r = FB2.$('.sl-row[data-id="' + selId + '"] .qty input'); if (r) { r.focus(); r.select(); } }
  function editPrice() {
    var l = lineById(selId); if (!l) return;
    var d = FB2.dialog({ title: "Poner precio a mano", icon: "tag", body:
      '<div style="display:grid;gap:12px"><p class="muted">' + esc(l.p.desc) + '</p><div class="field"><label for="pm">Precio de una unidad</label><div class="input lg">$<input id="pm" inputmode="numeric" value="' + (sale.unitPrice(l) || "") + '"></div><span class="hint">El calculado es ' + money(l.p.p) + ". Queda marcado «Precio a mano» en la venta y en Quién hizo qué.</span></div></div>",
      foot: (l.manual != null ? '<button class="btn" data-a="back">Volver al calculado</button>' : "") + '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok">Poner</button>' });
    var inp = d.el.querySelector("#pm"); setTimeout(function () { inp.focus(); inp.select(); }, 30);
    function ok() { var v = Number(inp.value.replace(/\./g, "")); if (!(v > 0)) return; l.manual = v; d.close(); draw(); }
    d.el.querySelector("[data-a=ok]").onclick = ok; inp.onkeydown = function (e) { if (e.key === "Enter") ok(); };
    var bk = d.el.querySelector("[data-a=back]"); if (bk) bk.onclick = function () { l.manual = null; d.close(); draw(); };
  }
  function editDisc() {
    var l = lineById(selId), onLine = !!l;
    var d = FB2.dialog({ title: onLine ? "Descuento del renglón" : "Descuento sobre el total", icon: "savings", body:
      '<div style="display:grid;gap:12px"><p class="muted">' + (onLine ? esc(l.p.desc) : "Se aplica a la suma, antes del redondeo.") + '</p><div style="display:flex;gap:6px">' + [5, 10, 15, 20].map(function (n) { return '<button class="tab" data-p="' + n + '" style="border-color:var(--stroke-1)">' + n + " %</button>"; }).join("") + '</div><div class="field"><label for="dp">Otro</label><div class="input lg"><input id="dp" inputmode="numeric" value="' + (onLine ? l.disc || "" : sale.totalDisc || "") + '">%</div></div></div>',
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok">Aplicar</button>' });
    var inp = d.el.querySelector("#dp"); setTimeout(function () { inp.focus(); }, 30);
    function apply(v) { if (onLine) l.disc = v; else sale.totalDisc = v; d.close(); draw(); }
    FB2.$$("[data-p]", d.el).forEach(function (b) { b.onclick = function () { apply(+b.dataset.p); }; });
    d.el.querySelector("[data-a=ok]").onclick = function () { apply(Math.max(0, Math.min(100, +inp.value || 0))); };
  }
  function rowDots(l) {
    return [
      { label: "Volver al precio calculado", icon: "arrow-undo", key: "V", act: function () { l.manual = null; draw(); }, disabled: l.manual == null, why: l.manual == null ? "Tiene el calculado" : "" },
      { label: "Cambiar el margen", icon: "data-trending", key: "M", perm: "Cambiar márgenes", act: function () { changeMargin(l); }, disabled: !!l.p.kind },
      { label: "Abrir el combo", icon: "box-multiple", key: "A", act: function () { openCombo(l); }, disabled: l.p.kind !== "combo", why: l.p.kind === "combo" ? "" : "No es un combo" },
      { label: "Tomar un pedido de cliente de este producto", icon: "clipboard-task", key: "P", act: function () { takeOrder(l.p); }, net: true }
    ];
  }
  function changeMargin(l) {
    var p = l.p;
    var d = FB2.dialog({ title: "Cambiar el margen", icon: "data-trending", body: '<p class="muted" style="margin-bottom:12px">' + esc(p.desc) + " · hoy " + p.m + ' %. Cambia el precio en todo el catálogo.</p><div style="display:grid;gap:6px">' + D.QUICK.map(function (m, i) {
      var c = D.calc(p, m); return '<button class="sl-m" data-m="' + m + '"><span class="kbd">' + (i + 1) + "</span><b>" + m + ' %</b><span class="money" style="margin-left:auto">' + money(c.price) + "</span></button>"; }).join("") + "</div>",
      foot: '<button class="btn" data-close>Cancelar</button>' });
    FB2.$$("[data-m]", d.el).forEach(function (b) { b.onclick = function () { var old = p.m, oldP = p.p; p.m = +b.dataset.m; p.p = D.calc(p, p.m).price; d.close(); draw(); FB2.toast("Margen de " + esc(p.desc) + ": " + p.m + " %.", { undo: function () { p.m = old; p.p = oldP; draw(); } }); }; });
  }
  function openCombo(l) {
    FB2.sheet({ title: l.p.desc, body: '<p class="muted" style="margin-bottom:12px">Combo · ' + esc(l.p.brand) + '</p><div class="p-list">' + l.p.components.map(function (c) { return '<div class="row" style="grid-template-columns:1fr auto auto"><b>' + esc(c.desc) + '</b><span>' + c.qty + ' un.</span><span class="money">' + money(c.price * c.qty) + "</span></div>"; }).join("") + "</div>" });
  }
  function takeOrder(p) { FB2.toast("Pedido de cliente de " + esc(p.desc) + ": se toma en Vender → Pedidos de clientes.", { kind: "info", icon: "clipboard-task" }); }
  function hold() {
    if (!sale.lines.length) { FB2.toast("No hay nada para dejar en espera.", { kind: "info" }); return; }
    var t = sale.totals(), snap = sale.clear();
    held.unshift({ id: "h" + Date.now(), time: "12:07", by: FB2.PEOPLE[S.who].name, cust: snap.customer ? snap.customer.id : null, lines: snap.lines.map(function (l) { return [l.p.id, l.q]; }), total: t.total, snap: snap });
    selId = null; draw(); FB2.$("#q").focus();
    FB2.toast("La venta quedó en espera. La retomás desde la derecha.", { icon: "pause-circle" });
  }
  function resume(x) {
    if (!x) return;
    if (sale.lines.length) hold();
    held = held.filter(function (h) { return h !== x; });
    if (x.snap) sale.restore(x.snap); else { sale.lines = []; x.lines.forEach(function (a) { sale.add(a[0], a[1]); }); sale.customer = x.cust ? D.customer(x.cust) : null; }
    selId = sale.lines.length ? sale.lines[0].id : null; draw();
  }
  function empty() {
    var snap = sale.clear(); selId = null; draw();
    FB2.toast("Vaciaste la venta.", { undo: function () { sale.restore(snap); selId = sale.lines.length ? sale.lines[0].id : null; draw(); } });
  }
  function freeItem() {
    var d = FB2.dialog({ title: "Ítem libre", icon: "note", body: '<div style="display:grid;gap:12px"><p class="muted">Para algo que no está en el catálogo. Después alguien con «Cargar listas» lo revisa en Catálogo → Ítems libres.</p>' +
      '<div class="field"><label for="fi-d">Descripción</label><div class="input"><input id="fi-d" placeholder="Por ejemplo: Manguera 1/2&quot; por metro"></div></div><div style="display:flex;gap:12px"><div class="field" style="flex:1"><label for="fi-p">Precio</label><div class="input">$<input id="fi-p" inputmode="numeric"></div></div><div class="field"><label for="fi-v">IVA</label><div class="input"><select id="fi-v"><option>21 %</option><option>10,5 %</option></select></div></div></div></div>',
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok">Agregar</button>' });
    setTimeout(function () { d.el.querySelector("#fi-d").focus(); }, 30);
    d.el.querySelector("[data-a=ok]").onclick = function () {
      var desc = d.el.querySelector("#fi-d").value.trim() || "Ítem libre", pr = Number(d.el.querySelector("#fi-p").value.replace(/\./g, "")) || 0;
      var fake = { id: "free" + Date.now(), desc: desc, brand: "Ítem libre", code: "", unit: "un.", vat: 21, p: pr, c: null, m: null, stock: null, kind: "free", photo: null };
      sale.lines.push({ id: "l" + (++sale.seq), p: fake, q: 1, disc: 0, manual: null }); selId = "l" + sale.seq; d.close(); draw();
    };
  }
  function notTaken() {
    var d = FB2.dialog({ title: "No llevó", icon: "arrow-trending-down", body: '<div style="display:grid;gap:12px"><p class="muted">Anotá lo que el cliente buscaba y no se llevó: sirve para saber qué conviene comprar. Anda también sin conexión.</p><div class="field"><label for="nt">Qué buscaba</label><div class="input"><input id="nt" value="' + esc(FB2.$("#q").value) + '"></div></div><div class="field"><label>Por qué <span class="hint">(opcional)</span></label><div style="display:flex;gap:6px;flex-wrap:wrap">' + ["No había", "Muy caro", "Otra marca", "Otro"].map(function (m) { return '<button class="tab" style="border-color:var(--stroke-1)" data-r>' + m + "</button>"; }).join("") + "</div></div></div>",
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok">Anotar</button>' });
    FB2.$$("[data-r]", d.el).forEach(function (b) { b.onclick = function () { FB2.$$("[data-r]", d.el).forEach(function (x) { x.setAttribute("aria-selected", "false"); }); b.setAttribute("aria-selected", "true"); }; });
    d.el.querySelector("[data-a=ok]").onclick = function () { d.close(); FB2.toast("Anotado en Lo que no se vendió."); };
  }
  function saveQuote() {
    if (!sale.lines.length) { FB2.toast("Agregá algo antes de guardar un presupuesto.", { kind: "info" }); return; }
    var d = FB2.dialog({ title: "Guardar como presupuesto", icon: "document-text", body: '<div style="display:grid;gap:12px"><p class="muted">Queda en Vender → Presupuestos con los precios de hoy, hasta la fecha que elijas.</p><div class="field"><label>Vale por</label><div style="display:flex;gap:6px">' + ["7 días", "15 días", "30 días"].map(function (m, i) { return '<button class="tab" style="border-color:var(--stroke-1)" aria-selected="' + (i === 1) + '">' + m + "</button>"; }).join("") + "</div></div></div>",
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok">Guardar</button>' });
    d.el.querySelector("[data-a=ok]").onclick = function () { d.close(); var snap = sale.clear(); draw(); FB2.toast("Presupuesto P-0218 guardado.", { undo: function () { sale.restore(snap); draw(); } }); };
  }
  function pickCustomer() {
    var l = FB2.sheet({ title: "Elegir un cliente", body: '<div style="display:grid;gap:12px"><div class="input lg">' + icon("search") + '<input id="pc" placeholder="Nombre, teléfono, DNI o CUIT" autofocus></div><div class="pc-list"></div>' +
      '<button class="btn" data-a="new">' + icon("person-add") + 'Cliente nuevo</button><div class="coach">' + icon("lightbulb") + "<b>Para qué sirve elegirlo</b><p>Con un cliente se puede cobrar en cuenta corriente, se aplica su descuento y la factura sale a su nombre. Los dados de baja no aparecen.</p></div></div>" });
    var inp = l.el.querySelector("#pc");
    function list() {
      var v = D.norm(inp.value), cs = D.CUSTOMERS.filter(function (c) { return !v || D.norm(c.name + " " + c.phone + " " + c.doc).indexOf(v) >= 0; }).slice(0, 7);
      l.el.querySelector(".pc-list").innerHTML = '<div class="p-list" style="border:1px solid var(--stroke-2);border-radius:8px">' + cs.map(function (c) {
        return '<button class="row pc-row" data-c="' + c.id + '" style="grid-template-columns:32px 1fr auto;width:100%;border:0;border-bottom:1px solid var(--stroke-3);text-align:left"><span class="avatar sm">' + initials(c.name) + '</span><span><b>' + esc(c.name) + '</b><br><span class="hint">' + (c.phone || "Sin teléfono") + '</span></span><span class="r">' + (c.debt ? '<span class="money">Debe ' + money(c.debt) + "</span>" : c.credit ? '<span class="tag ok">A favor ' + money(c.credit) + "</span>" : "") + (c.late ? '<br><span class="tag bad">Atrasado</span>' : "") + "</span></button>"; }).join("") + "</div>";
      FB2.$$("[data-c]", l.el).forEach(function (b) { b.onclick = function () { sale.customer = D.customer(b.dataset.c); l.close(); draw(); }; });
    }
    inp.oninput = list; list();
    l.el.querySelector("[data-a=new]").onclick = function () { l.close(); FB2.toast("El alta rápida pide nombre y teléfono.", { kind: "info" }); };
  }
  function collect(c) {
    var cust = c && c.id ? c : sale.customer && sale.customer.debt ? sale.customer : D.customer("rq");
    FB2.openCharge({ mode: "account", customer: cust, onDone: function (r) { FB2.toast("Cobraste " + money(r.total) + " de la cuenta de " + esc(cust.name) + ".", { undo: function () {}, action: null }); } });
  }
  function charge() {
    var why = sale.canCharge(); if (why) { FB2.toast(why + ": no se puede cobrar.", { kind: "warn" }); return; }
    if (FB2.S.net === "late") { FB2.toast("Hace más de 24 horas que hay algo sin mandar: buscá conexión para vender.", { kind: "bad" }); return; }
    var t = sale.totals();
    FB2.openCharge({ mode: "sale", totals: t, customer: sale.customer, otherCharged: S["case"] === "other-charged", onDone: function (r) {
      sale.clear(); selId = null;
      last = { total: r.total, change: r.change, inv: (r.invoiceA ? "A 0003-00000916" : "B 0003-00012432"), state: FB2.offline() ? "pending" : "issued", time: "12:07", methods: r.methods };
      if (r.other) last.methods = ["Cobrada por Ana Núñez"];
      draw(); FB2.$("#q").focus();
      FB2.toast(r.other ? "Ya estaba cobrada: la venta quedó vacía." : "Cobrada: " + money(r.total) + (r.change ? " · vuelto " + money(r.change) : ""), {});
    } });
  }
  function sendInvoice() {
    var st = S["case"] === "pending" ? "pending" : S["case"] === "rejected" ? "rejected" : "issued";
    FB2.openSendInvoice({ sale: { total: last ? last.total : 101000, inv: last ? last.inv : "B 0003-00012432", time: "12:04",
      docs: S["case"] === "many" ? [{ name: "Factura B 0003-00012432", when: "Hoy 12:04" }, { name: "Nota de crédito B 0003-00000311", when: "Hoy 12:20" }] : null },
      customer: S["case"] === "nophone" ? null : D.customer("rq"), state: st });
  }
  function howLine(l) {
    var p = l.p, c = costs && p.c != null ? D.calc(p) : null, unit = sale.unitPrice(l);
    var rows = (c ? '<dt>Costo</dt><dd>' + D.cents(c.cost) + "</dd><dt>× (1 + margen " + c.margin + " %)</dt><dd>" + D.cents(c.withM) + "</dd><dt>× (1 + IVA " + c.vat + " %)</dt><dd>" + D.cents(c.withVat) + "</dd><dt>Redondeo al paso</dt><dd>" + D.cents(c.rounding) + "</dd>" : "") +
      "<dt>Precio de una unidad</dt><dd>" + money(unit) + (l.manual != null ? " (a mano)" : "") + "</dd><dt>× cantidad</dt><dd>" + FB2.qty(l.q, p.unit) + "</dd>" + (sale.customer && sale.customer.discount ? "<dt>− descuento del cliente</dt><dd>" + sale.customer.discount + " %</dd>" : "") + (l.disc ? "<dt>− descuento del renglón</dt><dd>" + l.disc + " %</dd>" : "") + "<dt>Importe</dt><dd>" + money(sale.amount(l)) + "</dd>";
    FB2.dialog({ title: "Así se calcula", icon: "calculator", body: '<p class="muted" style="margin-bottom:10px">' + esc(p.desc) + '</p><dl class="kv" style="font-size:14px">' + rows + "</dl>", foot: '<button class="btn primary" data-close>Entendido</button>' });
  }
  function howTotal() {
    var t = sale.totals();
    FB2.dialog({ title: "Cómo se calcula el total", icon: "calculator", body: '<dl class="kv" style="font-size:14px">' + sale.lines.map(function (l) { return "<dt>" + esc(l.p.desc) + "</dt><dd>" + money(sale.amount(l)) + "</dd>"; }).join("") +
      "<dt><b>Suma</b></dt><dd>" + money(t.sum) + "</dd>" + (t.disc ? "<dt>− descuento " + sale.totalDisc + " %</dt><dd>" + money(t.disc) + "</dd>" : "") + "<dt>+ redondeo al paso de " + money(D.STEP) + "</dt><dd>" + money(t.rounding) + "</dd><dt><b>Total</b></dt><dd>" + money(t.total) + "</dd></dl>", foot: '<button class="btn primary" data-close>Entendido</button>' });
  }
})();
