/* Depósito → Fallados (09 · pantalla 5). Lo fallado que espera al proveedor, agrupado por proveedor;
   cerrar (entero o en parte) y cambiar el proveedor, con «Ajustar stock».
   Estados: ?faulty=list|empty, ?sin=adjustStock. */
(function () {
  "use strict";
  var D = window.DEPOT;
  var scenario = D.q.get("faulty") || "list";
  var FORMS = {
    swap: { name: "Lo cambió el proveedor", key: "C", icon: "refresh-cw", pill: "success" },
    paid: { name: "Lo pagó el proveedor", key: "G", icon: "receipt", pill: "pine" },
    drop: { name: "Se descartó", key: "D", icon: "trash-2", pill: "" }
  };
  var OPEN = scenario === "empty" ? [] : [
    { id: "f3", pid: "faucet", sup: "hid", qty: 3, closed: [{ form: "swap", qty: 1, who: "lf", when: "05/12 10:40" }], from: ["Ajuste «Sacar N»", "stock", "faucet"], who: "lf", when: "20/11 16:05", date: 1120, note: "Pierde por la base del vástago" },
    { id: "f2", pid: "screws", sup: "bul", qty: 1, closed: [], from: ["Devolución · venta 0003-00012398", "today-sales"], who: "tr", when: "28/11 17:10", date: 1128, note: "Caja abierta, faltan la mitad" },
    { id: "f5", pid: "lamp", sup: "ele", qty: 4, closed: [], from: ["Compra · Factura A 0004-00018790", "purchase"], who: "ag", when: "30/11 9:20", date: 1130, reopened: "Se reabrió el 06/12: se anuló la nota de crédito A 0004-00000132, que lo había cerrado" },
    { id: "f4", pid: "valve", sup: "hid", qty: 1, closed: [], from: ["Devolución · venta 0003-00012410", "today-sales"], who: "tr", when: "01/12 11:25", date: 1201, note: "Gotea cerrada" },
    { id: "f1", pid: "plugs", sup: "bul", qty: 2, closed: [], from: ["Compra · Remito 0001-00004512", "purchase"], who: "ag", when: "02/12 9:40", date: 1202, note: "Llegaron con las cajas aplastadas" },
    { id: "f6", pid: "tape", sup: "her", qty: 1, closed: [], from: ["Ajuste «Sacar N»", "stock", "tape"], who: "lf", when: "06/12 12:15", date: 1206, note: "No traba" }
  ];
  var CLOSED = scenario === "empty" ? [] : [
    { pid: "faucet", sup: "hid", qty: 1, form: "swap", who: "lf", when: "05/12 10:40", note: "Cambiada por el viajante", partOf: "quedan 2 abiertas" },
    { pid: "pliers", sup: "her", qty: 1, form: "drop", who: "lf", when: "25/11 18:30", note: "No tenía arreglo y el proveedor no la cambia" },
    { pid: "paint", sup: "pin", qty: 2, form: "paid", who: "lf", when: "18/11 11:02", note: "Nota de crédito A 0007-00000871", link: "supplier-account" },
    { pid: "cable", sup: "ele", qty: 3, form: "swap", who: "ag", when: "15/11 9:12", note: "" }
  ];
  var S = { view: "open", text: "" };

  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML =
    '<div class="dp-list">' +
    '  <div class="dp-bar">' +
    '    <label class="search" for="fa-q"><i class="icon" data-icon="search"></i><input id="fa-q" data-key="B" placeholder="Buscá por producto o proveedor" autocomplete="off" spellcheck="false"><span class="hint">↑ ↓</span></label>' +
    '    <div class="segmented" role="tablist"><button data-view="open" data-key="1">Abiertos <span class="count" data-n-open></span></button><button data-view="closed" data-key="2">Cerrados</button></div>' +
    '    <span class="spacer"></span><span class="t-detail" data-sum></span>' +
    "  </div>" +
    '  <div class="fa-scroll" data-wrap></div>' +
    '  <div data-rowbar></div>' +
    "</div>";
  document.body.insertBefore(main, document.body.firstChild);

  var FB, $, $$, listCtx;
  function canClose() { return D.can("adjustStock"); }
  function openUnits(f) { return f.qty - f.closed.reduce(function (a, c) { return a + c.qty; }, 0); }
  function visibleOpen() {
    return OPEN.filter(function (f) { return openUnits(f) > 0 && (D.matches(D.prod(f.pid), S.text) || D.norm(D.sup(f.sup).name).indexOf(D.norm(S.text)) >= 0); });
  }
  function groupsOf(items) {
    var order = [], by = {};
    items.slice().sort(function (a, b) { return (a.date || 0) - (b.date || 0); }).forEach(function (f) { if (!by[f.sup]) { by[f.sup] = []; order.push(f.sup); } by[f.sup].push(f); });
    return order.map(function (id) { return { sup: D.sup(id), items: by[id] }; });
  }
  function fromLink(f) {
    var t = f.from[0], go = f.from[1];
    if (go === "stock") return '<a class="link" href="../stock/index.html?open=' + f.from[2] + '">' + t + "</a>";
    return '<a class="link" href="#" data-go="' + go + '">' + t + "</a>";
  }
  function render() {
    var wrap = $("[data-wrap]");
    var totalOpen = OPEN.reduce(function (a, f) { return a + (openUnits(f) > 0 ? 1 : 0); }, 0);
    $("[data-n-open]").textContent = totalOpen; $("[data-n-open]").hidden = !totalOpen;
    $$("[data-view]").forEach(function (b) { b.classList.toggle("is-selected", b.dataset.view === S.view); });
    if (S.view === "open") {
      var items = visibleOpen(), groups = groupsOf(items);
      var units = items.reduce(function (a, f) { return a + openUnits(f); }, 0);
      $("[data-sum]").innerHTML = items.length ? "<b>" + items.length + "</b> fallados abiertos · " + units + " un. · " + groups.length + " proveedores" : "";
      if (!OPEN.length || !totalOpen) {
        wrap.innerHTML = '<div class="card"><div class="empty"><div class="badge">' + FB.icon("shield-alert", "icon-xl") + '</div><div class="t-section">No hay nada fallado</div><p>Algo llega acá cuando un cliente lo devuelve fallado, cuando llega roto en una compra o cuando se lo saca del estante con «Sacar N» y el motivo «Fallado».</p></div></div>';
        $("[data-rowbar]").innerHTML = ""; return;
      }
      if (!items.length) { wrap.innerHTML = noMatch(); return; }
      var marked = FB.marked(), mid = marked && marked.dataset ? marked.dataset.fid : null;
      wrap.innerHTML = groups.map(function (g) {
        var n = g.items.reduce(function (a, f) { return a + openUnits(f); }, 0);
        return '<section class="dp-group"><div class="dp-group-head"><span class="avatar pine">' + FB.icon("truck", "icon-s") + '</span><div class="grow"><div class="t-section">' + g.sup.name + '</div><div class="t-detail">' + g.items.length + (g.items.length === 1 ? " fallado" : " fallados") + " · " + n + " un. para reclamar</div></div>" +
          '<span class="pill outline lg">' + FB.icon("phone", "icon-s") + g.sup.phone + "</span>" + (D.can("supplierDebt") ? '<a class="btn sm btn-soft" href="../supplier-account/index.html?sup=' + g.sup.id + '">Ver su cuenta</a>' : "") + "</div>" +
          '<div class="table-wrap"><table class="table dense"><thead><tr><th>Producto</th><th class="r">Abiertos</th><th>De dónde salió</th><th>Lo anotó</th><th>Nota</th></tr></thead><tbody>' +
          g.items.map(function (f) {
            var p = D.prod(f.pid), op = openUnits(f), done = f.qty - op;
            return '<tr data-row data-fid="' + f.id + '"' + (f.id === mid ? ' class="is-marked"' : "") + (f.fresh ? ' class="flash-ok"' : "") + "><td>" + D.prodCell(p) + (f.reopened ? '<div style="margin-top:6px"><span class="pill urgent">' + FB.icon("rotate-ccw", "icon-s") + "Reabierto</span></div>" : "") + "</td>" +
              '<td class="r"><span class="dp-qty num">' + FB.qty(op, p.unit) + "</span>" + (done ? '<small class="t-detail" style="display:block">ya se cerró ' + FB.qty(done, p.unit) + "</small>" : "") + "</td>" +
              "<td>" + fromLink(f) + "</td><td><span class=\"t-body\">" + D.person(f.who).name + '</span><span class="t-detail">' + f.when + "</span></td>" +
              '<td style="max-width:240px">' + (f.reopened ? '<span class="t-detail" style="color:var(--urgent-text)">' + f.reopened + "</span>" : f.note ? '<span class="t-detail">' + FB.esc(f.note) + "</span>" : '<span class="t-muted">—</span>') + "</td></tr>";
          }).join("") + "</tbody></table></div></section>";
      }).join("");
      OPEN.forEach(function (f) { delete f.fresh; });
      $$("tr[data-fid]").forEach(function (tr) { tr.addEventListener("click", function (e) { if (e.target.closest("a")) return; FB.mark(tr, listCtx); paintBar(); }); });
      paintBar();
    } else {
      var rows = CLOSED.filter(function (c) { return D.matches(D.prod(c.pid), S.text) || D.norm(D.sup(c.sup).name).indexOf(D.norm(S.text)) >= 0; });
      $("[data-sum]").innerHTML = rows.length ? "<b>" + rows.length + "</b> cierres · del más nuevo al más viejo" : "";
      $("[data-rowbar]").innerHTML = "";
      if (!CLOSED.length) { wrap.innerHTML = '<div class="card"><div class="empty"><div class="badge">' + FB.icon("circle-check", "icon-xl") + '</div><div class="t-section">Todavía no se cerró ningún fallado</div><p>Cuando el proveedor cambie, pague o se descarte algo, el cierre queda acá con quién y cuándo.</p></div></div>'; return; }
      if (!rows.length) { wrap.innerHTML = noMatch(); return; }
      wrap.innerHTML = '<div class="table-wrap"><table class="table dense"><thead><tr><th>Producto</th><th>Proveedor</th><th class="r">Cerrados</th><th>Cómo se cerró</th><th>Quién · cuándo</th><th>Nota</th></tr></thead><tbody>' +
        rows.map(function (c) {
          var p = D.prod(c.pid), fm = FORMS[c.form];
          return '<tr data-row><td>' + D.prodCell(p) + "</td><td>" + D.sup(c.sup).name + '</td><td class="r"><span class="dp-qty num">' + FB.qty(c.qty, p.unit) + "</span>" + (c.partOf ? '<small class="t-detail" style="display:block">' + c.partOf + "</small>" : "") + "</td>" +
            '<td><span class="pill ' + fm.pill + '">' + FB.icon(fm.icon, "icon-s") + fm.name + "</span></td><td><span class=\"t-body\">" + D.person(c.who).name + '</span><span class="t-detail">' + c.when + "</span></td>" +
            '<td><span class="t-detail">' + (c.link ? '<a class="link" href="../supplier-account/index.html?sup=' + c.sup + '&tab=payments">' + FB.esc(c.note) + "</a>" : FB.esc(c.note || "—")) + "</span></td></tr>";
        }).join("") + '</tbody></table></div><p class="t-detail" style="margin:10px 2px 0">' + FB.icon("info", "icon-s") + " Un fallado cerrado no se vuelve a abrir. La única forma es anular, en Compras, la nota de crédito que lo cerró.</p>";
    }
  }
  function noMatch() {
    setTimeout(function () { var b = $('[data-act="clear"]'); if (b) b.addEventListener("click", function () { S.text = ""; $("#fa-q").value = ""; render(); $("#fa-q").focus(); }); });
    return '<div class="card"><div class="empty"><div class="badge">' + FB.icon("search", "icon-xl") + '</div><div class="t-section">Nada con «' + FB.esc(S.text) + '»</div><p>Se busca por la descripción del producto, su código o el nombre del proveedor.</p><button class="btn" data-act="clear">Sacar la búsqueda</button></div></div>';
  }
  /* La barra de la fila marcada: las formas de cerrar, con su tecla (09 · pantalla 5, «Teclado») */
  function current() { var m = FB.marked(); return m && m.dataset && m.dataset.fid ? OPEN.filter(function (f) { return f.id === m.dataset.fid; })[0] : null; }
  function paintBar() {
    var bar = $("[data-rowbar]"), f = current();
    if (!canClose() || S.view !== "open") { bar.innerHTML = ""; return; }
    if (!f) { bar.innerHTML = '<div class="notice" style="justify-content:center">' + FB.icon("mouse-pointer-click", "icon") + "<span>Elegí un fallado (↑ ↓ o con el mouse) para cerrarlo o cambiarle el proveedor.</span></div>"; return; }
    var p = D.prod(f.pid), off = FB.offline();
    bar.innerHTML = '<div class="dp-selbar' + (off ? " is-offline-dim" : "") + '">' + FB.icon("shield-alert", "icon") + '<span class="grow" style="min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + FB.esc(p.desc) + " · " + FB.qty(openUnits(f), p.unit) + "</span>" +
      Object.keys(FORMS).map(function (k) { return '<button class="btn sm" data-close-form="' + k + '" data-key="' + FORMS[k].key + '">' + FB.icon(FORMS[k].icon, "icon-s") + FORMS[k].name + "</button>"; }).join("") +
      '<button class="btn sm" data-act="supplier" data-key="R">' + FB.icon("truck", "icon-s") + "Cambiar el proveedor</button></div>";
    FB.decorate(bar);
    $$("[data-close-form]", bar).forEach(function (b) { b.addEventListener("click", function () { closeDialog(f, b.dataset.closeForm); }); });
    $('[data-act="supplier"]', bar).addEventListener("click", function () { changeSupplier(f); });
  }
  function closeDialog(f, form) {
    var p = D.prod(f.pid), op = openUnits(f), fm = FORMS[form], sup = D.sup(f.sup);
    var info = form === "swap" ? (p.stock == null ? "Lo nuevo entra al stock como una compra. El producto está «sin contar»: sigue así y suma a lo que entró." : "Lo nuevo entra al stock, como una compra.")
      : form === "paid" ? "Se cierra al cargar la nota de crédito de " + sup.name + " en Negocio → Proveedores: ahí se eligen los fallados que cubre. No mueve stock."
      : "No vuelve al stock ni se le reclama más al proveedor.";
    var body = FB.h('<div style="display:grid;gap:14px">' +
      '<div style="display:flex;gap:12px;align-items:center">' + D.thumb(p) + '<div><div class="t-row">' + FB.esc(p.desc) + '</div><div class="t-detail">' + sup.name + " · " + FB.qty(op, p.unit) + " abiertos</div></div></div>" +
      (form === "paid" ? '<div class="notice info">' + FB.icon("receipt", "icon") + '<div class="grow">' + info + "</div></div>" :
      '<div class="field"><label for="fc-n">¿Cuántos cerrás?</label><div class="input-group" style="max-width:200px"><input id="fc-n" class="input num" inputmode="decimal" value="' + String(op).replace(".", ",") + '"><span class="affix end">' + p.unit + '</span></div><div class="help">De arranque, todos los abiertos. Bajalo para cerrar una parte: el resto sigue abierto.</div><div class="error-text" data-err hidden></div></div>' +
      '<div class="adj-calc" data-calc></div>' +
      '<div class="field"><label for="fc-note">Nota <span class="optional">opcional</span></label><input id="fc-note" class="input" placeholder="Por ejemplo: lo cambió el viajante el martes" autocomplete="off"></div>') + "</div>");
    var foot = form === "paid" ? '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button>' + (D.can("supplierPayments") ? '<a class="btn btn-primary" data-key="N" href="../supplier-account/index.html?sup=' + f.sup + '&credit=' + f.id + '">' + FB.icon("receipt", "icon-s") + "Cargar la nota de crédito</a>" : '<span class="t-detail">La carga quien tiene «Registrar pagos a proveedores».</span>')
      : '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-act="ok"><span data-lab></span><span class="hint">Enter</span></button>';
    var d = FB.dialog({ size: "", icon: fm.icon, title: fm.name, subtitle: "Cerrar un fallado", body: body, foot: foot, focus: "#fc-n" });
    if (form === "paid") return;
    var inp = $("#fc-n", d.el);
    setTimeout(function () { inp.select(); }, 40);
    function calc() {
      var r = D.parseQty(inp.value, p.unit, { positive: true }), err = $("[data-err]", d.el);
      inp.parentNode.classList.remove("is-invalid"); err.hidden = true;
      if (r.error || r.value > op) {
        inp.parentNode.classList.add("is-invalid");
        err.innerHTML = FB.icon("circle-alert", "icon-s") + (r.value > op || r.value === 0 || (r.error && r.error.indexOf("mayor que 0") >= 0) ? "Quedan " + FB.qty(op, p.unit) + " abiertos: escribí de " + String(Math.pow(10, -D.dec(p.unit))).replace(".", ",") + " a " + String(op).replace(".", ",") + "." : r.error);
        err.hidden = false; $("[data-calc]", d.el).innerHTML = '<span class="t-detail">—</span>'; $("[data-lab]", d.el).textContent = "Cerrar"; return null;
      }
      var n = r.value, rest = op - n;
      $("[data-calc]", d.el).innerHTML = FB.icon(form === "swap" ? "truck" : "info", "icon-s") + "<span>" + (form === "swap" ? (p.stock == null ? "Entran " + FB.qty(n, p.unit) + " a lo que entró; sigue sin contar" : "Hay " + FB.qty(p.stock, p.unit) + ": pasan a ser " + FB.qty(p.stock + n, p.unit)) : "No mueve stock") +
        (rest ? " · sigue abierto por " + FB.qty(rest, p.unit) : " · el fallado queda cerrado") + "</span>";
      $("[data-lab]", d.el).textContent = "Cerrar " + FB.qty(n, p.unit) + " · " + fm.name.toLowerCase();
      return n;
    }
    function ok() {
      var n = calc(); if (n == null) { inp.focus(); return; }
      FB.busy($('[data-act="ok"]', d.el), 350, null, function () {
        var entry = { form: form, qty: n, who: "lf", when: "hoy 11:34" };
        f.closed.push(entry); f.fresh = true;
        var prevStock = p.stock; if (form === "swap" && p.stock != null) p.stock += n;
        CLOSED.unshift({ pid: f.pid, sup: f.sup, qty: n, form: form, who: "lf", when: "hoy 11:34", note: $("#fc-note", d.el).value });
        d.close("ok"); render();
        FB.toast("Cerraste " + FB.qty(n, p.unit) + " · " + fm.name + (openUnits(f) ? " · siguen " + FB.qty(openUnits(f), p.unit) + " abiertos" : ""), { ok: true, undo: function () {
          f.closed.splice(f.closed.indexOf(entry), 1); p.stock = prevStock; CLOSED.shift(); render(); } });
      });
    }
    inp.addEventListener("input", calc); calc();
    $('[data-act="ok"]', d.el).addEventListener("click", ok);
    d.el.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.altKey && e.target.tagName === "INPUT") { e.preventDefault(); ok(); } });
  }
  function changeSupplier(f) {
    var p = D.prod(f.pid);
    var opts = [[p.sup, p.cost]].concat(p.alt || []);
    var body = FB.h('<div style="display:grid;gap:12px"><p class="t-body" style="margin:0">' + FB.esc(p.desc) + ": elegí a quién se le reclama. Solo están los proveedores que venden este producto.</p>" +
      '<div style="display:grid;gap:6px">' + opts.map(function (o, i) {
        var s = D.sup(o[0]);
        return '<label class="check" style="padding:12px 14px;border:1px solid var(--border);border-radius:12px"><input type="radio" name="fs" value="' + s.id + '"' + (s.id === f.sup ? " checked" : "") + '><span style="flex:1"><span class="t-row">' + s.name + '</span><span class="t-detail" style="display:block">' + s.phone + (s.id === p.sup ? " · proveedor en uso" : "") + "</span></span>" + (s.id === f.sup ? '<span class="pill pine">El de ahora</span>' : "") + "</label>";
      }).join("") + "</div>" +
      (opts.length === 1 ? '<div class="notice">' + FB.icon("info", "icon") + '<div class="grow">Este producto lo vende un solo proveedor: no hay otro a quien pasárselo.</div></div>' : "") + "</div>");
    var d = FB.dialog({ size: "sm", icon: "truck", title: "Cambiar el proveedor", subtitle: "De este fallado", body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-act="ok"' + (opts.length === 1 ? " disabled" : "") + ">Pasarlo</button>" });
    $('[data-act="ok"]', d.el).addEventListener("click", function () {
      var v = $("input[name=fs]:checked", d.el).value; if (v === f.sup) { d.close(); return; }
      var prev = f.sup; f.sup = v; f.fresh = true; d.close("ok"); render();
      FB.toast("Ahora se le reclama a " + D.sup(v).name, { ok: true, undo: function () { f.sup = prev; render(); } });
    });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    var input = $("#fa-q");
    listCtx = FB.list($("[data-wrap]"), { rows: "tr[data-fid]", input: input, onEnter: function (tr) { FB.mark(tr, listCtx); paintBar(); var b = $('[data-close-form="swap"]'); if (b) b.focus(); } });
    FB.onMark = (function (prev) { return function (el, ctx) { if (prev) prev(el, ctx); if (el && el.dataset && el.dataset.fid) paintBar(); }; })(FB.onMark);
    input.addEventListener("input", function () { S.text = input.value; render(); });
    $$("[data-view]").forEach(function (b) { b.addEventListener("click", function () { S.view = b.dataset.view; render(); }); });
    render();
    var first = $("tr[data-fid]"); if (first) FB.mark(first, listCtx);
    paintBar();
    D.urlState("faulty", "La lista", "faulty", [["list", "Con fallados"], ["empty", "Sin nada fallado"]]);
    D.permState([["adjustStock", "Sin «Ajustar stock»: solo mira"]]);
    input.focus();
  });
})();
