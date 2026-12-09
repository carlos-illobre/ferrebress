/* El pedido en el celular (11 · pantalla 3, sección 4). Arriba, el estado y el proveedor; después los renglones, uno
   debajo del otro; abajo, lo que toca según el estado: en borrador, sumar productos y mandarlo; esperando, recibir.
   Cancelar, cerrar como incompleto, borrar y el PDF van en «…».
   Estados: ?po=0142 (borrador) | 0141 (enviado) | 0139 (en parte, atrasado) | 0137 | 0135 | 0133 | new, y ?added=N. */
(function () {
  "use strict";
  var D = window.DEPOT, PD = window.PD;
  var poId = D.q.get("po") || "0141", isNew = poId === "new";
  var FROM_TOBUY = {
    bul: [["plugs", "BC-S8T", 10], ["washers", "BC-AR14", 1.2], ["ties", "BC-P200", 3], ["glue", "BC-C250", 4], ["t2", "BC-T2", 1]],
    hid: [["valve", "HO-LP12", 6, "rq"]], ele: [["cable", "EM-25C", 100], ["insul", "EM-CA20", 10], ["switch", "EM-IE10", 6, "oo"]],
    pin: [["paint", "PM-LI4", 4], ["pva", "PM-CV1", 2]], her: [["disc", "HP-D115", 4], ["gloves", "HP-GM9", 3]]
  };
  function line(r) { return { pid: r[0], code: r[1], qty: r[2], got: 0, client: r[3] || null, fresh: true }; }
  var O;
  if (isNew) {
    var sup0 = D.q.get("sup");
    O = { id: "0143", sup: sup0 || null, status: "draft", date: "08/12", made: ["lf", "hoy 11:34"], lines: [] };
    if (sup0 && D.q.get("from") === "tobuy") O.lines = (FROM_TOBUY[sup0] || []).map(line);
  } else {
    O = JSON.parse(JSON.stringify(D.order(poId) || D.order("0141")));
    var added = +(D.q.get("added") || 0);
    if (added && O.status === "draft") O.lines = O.lines.concat(FROM_TOBUY[O.sup].slice(0, added).map(line));
  }
  document.body.dataset.title = "Pedido N.º " + O.id;

  PD.scaffold({ head: PD.MORE_BTN, bar: '<div data-bar></div>', main: '<div class="po" data-main></div>' });

  var FB, $, $$, S = { text: "" };
  function P(id) { return D.anyProd(id) || D.prod("plugs"); }
  function costs() { return D.can("costs"); }
  function canOrder() { return D.can("orderPurchases"); }
  function draft() { return O.status === "draft"; }
  function editable() { return draft() && canOrder() && O.sup; }
  function waiting() { return O.status === "sent" || O.status === "partial"; }
  function boxes(p, n) { if (!(p.box && n % p.box === 0 && n >= p.box)) return ""; var c = n / p.box; return c + " " + (p.boxName ? p.boxName + (c === 1 ? "" : "s") : c === 1 ? "caja" : "cajas") + " de " + p.box; }
  function qtyLabel(p, n) { var b = boxes(p, n); return b ? b + " (" + FB.qty(n, p.unit) + ")" : FB.qty(n, p.unit); }
  function boxWord(p, c) { return p.boxName ? p.boxName + (c === 1 ? "" : "s") : c === 1 ? "caja" : "cajas"; }
  function estCost() { return O.lines.reduce(function (a, l) { return a + (P(l.pid).cost || 0) * l.qty; }, 0); }

  /* ---- La barra de abajo, según el estado ---- */
  function renderBar() {
    var bar = $("[data-bar]"), html = "";
    if (editable()) {
      html = PD.searchBar("po-add", "Sumá un producto de " + D.sup(O.sup).name.split(" ")[0], { scan: true, acts:
        '<button class="btn" data-act="pdf" data-net>' + FB.icon("file-down", "icon-s") + "PDF</button>" +
        '<button class="btn btn-primary" data-act="wa" data-net style="flex:2.2">' + FB.icon("message-circle", "icon-s") + "Mandar por WhatsApp</button>" });
    } else if (waiting() && (D.can("receiveGoods") || canOrder())) {
      html = '<div class="dp-ab-acts">' + (canOrder() ? '<button class="btn" data-act="wa" data-net>' + FB.icon("message-circle", "icon-s") + "Volver a mandar</button>" : "") +
        (D.can("receiveGoods") ? '<button class="btn btn-primary" data-act="receive">' + FB.icon("package", "icon-s") + "Recibir</button>" : "") + "</div>";
    }
    bar.innerHTML = html; bar.hidden = !html; FB.decorate(bar);
    var b;
    if ((b = $('[data-act="wa"]', bar))) b.addEventListener("click", function () { send("wa"); });
    if ((b = $('[data-act="pdf"]', bar))) b.addEventListener("click", function () { send("pdf"); });
    if ((b = $('[data-act="receive"]', bar))) b.addEventListener("click", function () { PD.go("receive-goods", "rg=order&po=" + O.id); });
    if ((b = $('[data-act="scan"]', bar))) b.addEventListener("click", scan);
    if ($("#po-add")) PD.wireSearch("po-add", function (t) { S.text = t; renderMain(); });
  }

  /* ---- El cuerpo ---- */
  function renderMain() {
    var m = $("[data-main]");
    if (!O.sup) {
      m.innerHTML = '<p class="t-detail po-intro">¿A qué proveedor se lo pedís? Después sumás lo que él vende, buscando o escaneando. Se guarda solo mientras lo armás.</p>' +
        '<div class="list">' + D.suppliers.map(function (s) { return '<button class="item" data-pick="' + s.id + '"><span class="tile">' + FB.icon("truck", "icon") + '</span><span class="main"><span class="t-row">' + s.name + '</span><span class="t-detail">' + s.phone + (s.contact ? " · " + s.contact : "") + "</span></span>" + FB.icon("chevron-right", "icon chev") + "</button>"; }).join("") + "</div>";
      FB.decorate(m);
      $$("[data-pick]", m).forEach(function (b) { b.addEventListener("click", function () { O.sup = b.dataset.pick; renderAll(); FB.toast("Pedido a " + D.sup(O.sup).name + ": sumá los productos abajo", { ok: true }); }); });
      return;
    }
    if (S.text && editable()) { m.innerHTML = resultsHtml(S.text); FB.decorate(m); $$("[data-addp]", m).forEach(function (r) { r.addEventListener("click", function () { addProduct(r.dataset.addp); }); }); return; }
    m.innerHTML = statusCard() + linesHtml() + costCard() + purchasesCard() +
      (editable() ? '<p class="quieter po-foot">' + FB.icon("cloud-upload", "icon-s") + ' Se guarda solo <button class="help-q" data-help="Cada cambio queda guardado en el borrador. Los clientes y los costos no salen en lo que se le manda al proveedor." data-help-title="Borrador">?</button></p>' : "") +
      (!canOrder() && D.can("receiveGoods") ? '<div class="notice">' + FB.icon("info", "icon") + '<div class="grow">Solo podés recibir</div><button class="help-q" data-help="Cambiarlo, cancelarlo o cerrarlo pide el permiso «Encargar compras»." data-help-title="Permisos">?</button></div>' : "");
    O.lines.forEach(function (l) { delete l.fresh; });
    FB.decorate(m); wireMain(m);
  }
  function statusCard() {
    var sup = D.sup(O.sup), st = D.status[O.status];
    var facts = "<dt>Lo armó</dt><dd>" + D.person(O.made[0]).name.split(" ")[0] + " · " + O.made[1] + "</dd>" +
      (O.sent ? "<dt>Lo mandó</dt><dd>" + D.person(O.sent[0]).name.split(" ")[0] + " · " + O.sent[1] + "</dd>" : "") +
      (waiting() ? "<dt>Lleva</dt><dd" + (O.late ? ' style="color:var(--error-text)"' : "") + ">" + O.days + " días</dd>" : "") +
      (O.end ? "<dt>" + (O.status === "cancelled" ? "Lo canceló" : "Lo cerró") + "</dt><dd>" + D.person(O.end[0]).name.split(" ")[0] + " · " + O.end[1] + "</dd><dt>Motivo</dt><dd>" + (O.end[2] ? FB.esc(O.end[2]) : '<span class="t-muted">Sin motivo</span>') + "</dd>" : "");
    return '<section class="card po-head"><div class="pills"><span class="pill ' + st.pill + '">' + FB.icon(st.icon, "icon-s") + st.name + "</span>" + "</div>" +
      '<div class="po-sup"><span class="tile">' + FB.icon("truck", "icon") + '</span><span class="grow"><span class="t-section">' + sup.name + '</span><span class="t-detail">' + sup.phone + (sup.contact ? " · " + sup.contact : "") + '</span></span><a class="btn btn-soft btn-icon" href="#" data-act="call" aria-label="Llamar">' + FB.icon("phone", "icon") + "</a></div>" +
      '<details class="disclosure po-facts"><summary>Quién y cuándo<span class="sum-val">' + (waiting() && !O.late ? O.days + " días" : "") + '</span></summary><div class="disclosure-body"><dl class="facts">' + facts + "</dl></div></details>" +
      (O.late ? '<div class="notice urgent">' + FB.icon("clock", "icon") + '<div class="grow"><b>Atrasado</b> · ' + O.days + ' días</div><button class="help-q" data-help="' + "Pasaron más de 7 días. Llamá a " + sup.name + " o, si lo que falta no va a llegar, " + (O.status === "partial" ? "cerralo como incompleto (en «…»)." : "cancelalo (en «…»).") + '" data-help-title="Atrasado">?</button></div>' : "") + "</section>";
  }
  function linesHtml() {
    var sent = !draft(), showGot = sent && O.status !== "cancelled";
    var head = '<div class="po-lh"><span class="t-section">' + O.lines.length + (O.lines.length === 1 ? " renglón" : " renglones") + "</span>" + "" + "</div>";
    if (!O.lines.length) return head + '<div class="card">' + PD.empty("package-plus", 'El pedido está vacío <button class="help-q" data-help="Buscá o escaneá un producto de ' + FB.esc(D.sup(O.sup).name) + '." aria-label="Cómo se llena">?</button>', "") + "</div>";
    return head + '<div class="list">' + O.lines.map(function (l, i) {
      var p = P(l.pid), miss = Math.max(0, l.qty - l.got), b = boxes(p, l.qty);
      var end = "";
      if (editable()) end = "";
      else if (showGot) end = '<span class="end"><span class="num po-q">' + FB.qty(l.qty, p.unit) + "</span>" + (miss ? '<small class="num po-miss' + (O.status === "closed" ? " is-closed" : "") + '">' + (O.status === "closed" ? "no llega " : "faltan ") + FB.qty(miss, p.unit) + "</small>" : '<span class="pill sm success">' + FB.icon("check", "icon-s") + "Completo</span>") + "</span>";
      else end = '<span class="end"><span class="num po-q">' + (p.box ? l.qty / p.box + " " + boxWord(p, l.qty / p.box) : FB.qty(l.qty, p.unit)) + "</span>" + (p.box ? "<small>" + FB.qty(l.qty, p.unit) + "</small>" : "") + "</span>";
      return '<div class="item has-thumb po-line' + (l.fresh ? " dp-row is-fresh" : "") + '" data-i="' + i + '">' + D.thumb(p, "thumb") + '<span class="main"><span class="t-row clamp-2">' + FB.esc(p.desc) + '</span><span class="t-detail">' + l.code + " · " + FB.esc(p.brand) + (p.box ? " · de a " + p.box : "") + "</span>" +
        (l.client ? '<span class="pills"><span class="pill sm pine">' + FB.icon("user-check", "icon-s") + "Para " + D.customers[l.client] + "</span></span>" : "") +
        (showGot && l.got ? '<span class="t-detail">Llegó ' + FB.qty(l.got, p.unit) + "</span>" : "") +
        (costs() && p.cost ? '<span class="t-detail num">' + PD.cents(p.cost * l.qty) + " · " + PD.cents(p.cost) + " c/u</span>" : "") + // 11 · pantalla 3: con «Ver costos», el costo de cada renglón
        (editable() ? '<span class="po-edit"><span class="qty' + (l.err ? " is-invalid" : "") + '"><button data-minus="' + i + '" aria-label="Menos">' + FB.icon("minus", "icon-s") + '</button><input class="num" data-qty="' + i + '" inputmode="' + (p.box ? "numeric" : "decimal") + '" value="' + (p.box ? l.qty / p.box : String(l.qty).replace(".", ",")) + '" aria-label="' + (p.box ? "Cajas" : "Cantidad") + '"><span class="unit">' + (p.box ? boxWord(p, l.qty / p.box) : p.unit) + "</span>" + '<button data-plus="' + i + '" aria-label="Más">' + FB.icon("plus", "icon-s") + '</button></span><button class="btn btn-plain btn-icon" data-rm="' + i + '" aria-label="Quitar el renglón">' + FB.icon("trash-2", "icon") + "</button></span>" +
          (l.err ? '<span class="error-text">' + FB.icon("circle-alert", "icon-s") + l.err + "</span>" : l.rounded === l.qty && p.box ? '<span class="tb-warn">' + FB.icon("package", "icon-s") + "Viene de a " + p.box + ": quedan " + FB.thousands(l.qty) + "</span>" : p.box ? '<span class="t-detail"><b>' + FB.qty(l.qty, p.unit) + "</b> · de a " + p.box + "</span>" : "") : "") +
        "</span>" + end + "</div>";
    }).join("") + "</div>";
  }
  function costCard() {
    if (!costs() || !O.lines.length) return "";
    return '<button class="card po-cost" data-explain><span class="grow"><span class="t-label">Costo estimado</span><span class="t-detail">De la lista de ' + D.sup(O.sup).name + ", sin IVA. No sale en lo que se le manda.</span></span><b class=\"num\">" + PD.cents(estCost()) + "</b></button>";
  }
  function purchasesCard() {
    if (!(O.purchases && O.purchases.length)) return "";
    return '<div class="po-lh"><span class="t-section">Lo que se recibió</span></div><div class="list">' + O.purchases.map(function (id) {
      var pu = D.purchase(id);
      return '<button class="item" data-pu="' + id + '"><span class="tile muted">' + FB.icon("receipt", "icon") + '</span><span class="main"><span class="t-row">' + D.docLabel(pu) + '</span><span class="t-detail">' + pu.date + " · " + D.person(pu.by).name.split(" ")[0] + " · " + pu.units + " un.</span></span>" + FB.icon("chevron-right", "icon chev") + "</button>";
    }).join("") + "</div>";
  }
  function resultsHtml(text) {
    var mine = D.products.filter(function (p) { return p.sup === O.sup && D.matches(p, text); }).slice(0, 8);
    var others = D.products.filter(function (p) { return p.sup !== O.sup && D.matches(p, text); }).length;
    return '<div class="po-lh"><span class="t-section">Sumar al pedido</span><span class="t-detail">De ' + D.sup(O.sup).name + "</span></div>" +
      (mine.length ? '<div class="list">' + mine.map(function (p) {
        var had = O.lines.filter(function (l) { return l.pid === p.id; })[0];
        return '<button class="item has-thumb" data-addp="' + p.id + '">' + D.thumb(p, "thumb") + '<span class="main"><span class="t-row clamp-2">' + FB.esc(p.desc) + '</span><span class="t-detail">' + FB.esc(p.brand + " · " + p.code) + (p.box ? " · de a " + p.box : "") + "</span>" + (had ? '<span class="t-detail">Ya va: ' + FB.qty(had.qty, p.unit) + "</span>" : "") + '</span><span class="end">' + (costs() ? '<span class="num t-detail">' + PD.cents(p.cost) + "</span>" : "") + '<span class="tile sm action">' + FB.icon("plus", "icon-s") + "</span></span></button>";
      }).join("") + "</div>" : '<div class="card">' + PD.empty("search-x", "Ningún producto de " + D.sup(O.sup).name, "Con «" + FB.esc(text) + "» no hay nada que este proveedor venda.") + "</div>") +
      (others ? '<div class="notice" style="margin-top:12px">' + FB.icon("info", "icon") + '<div class="grow">' + others + (others === 1 ? " producto lo vende" : " productos los venden") + " otro proveedor: no van en este pedido.</div></div>" : "");
  }
  function wireMain(m) {
    $$("[data-qty]", m).forEach(function (inp) {
      inp.addEventListener("focus", function () { inp.select(); });
      inp.addEventListener("change", function () { setQty(+inp.dataset.qty, inp.value); });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); inp.blur(); } });
    });
    $$("[data-minus]", m).forEach(function (b) { b.addEventListener("click", function () { var i = +b.dataset.minus, l = O.lines[i], p = P(l.pid), st = p.box || Math.pow(10, -D.dec(p.unit)); if (l.qty - st > 0) setQty(i, p.box ? String((l.qty - st) / p.box) : String(Math.round((l.qty - st) * 100) / 100).replace(".", ",")); }); });
    $$("[data-plus]", m).forEach(function (b) { b.addEventListener("click", function () { var i = +b.dataset.plus, l = O.lines[i], p = P(l.pid), st = p.box || Math.pow(10, -D.dec(p.unit)); setQty(i, p.box ? String((l.qty + st) / p.box) : String(Math.round((l.qty + st) * 100) / 100).replace(".", ",")); }); });
    $$("[data-rm]", m).forEach(function (b) {
      b.addEventListener("click", function () {
        var i = +b.dataset.rm, l = O.lines[i], row = b.closest(".po-line"); row.classList.add("leave-row");
        setTimeout(function () { O.lines.splice(i, 1); renderAll(); }, 180);
        FB.toast("Quitaste " + FB.esc(P(l.pid).desc.split(" ").slice(0, 3).join(" ")), { ok: true, undo: function () { l.fresh = true; O.lines.splice(i, 0, l); renderAll(); } });
      });
    });
    $$("[data-pu]", m).forEach(function (b) { b.addEventListener("click", function () { PD.go("purchase", "pu=" + b.dataset.pu); }); });
    var c = $('[data-act="call"]', m); if (c) c.addEventListener("click", function (e) { e.preventDefault(); FB.toast("Llamando a " + D.sup(O.sup).name + "…", { icon: "phone" }); });
    var x = $("[data-explain]", m);
    if (x) x.addEventListener("click", function () { FB.explain(x, { title: "Costo estimado", lines: O.lines.map(function (l) { var p = P(l.pid); return [FB.qty(l.qty, p.unit) + " × " + PD.cents(p.cost || 0) + '<small style="display:block;color:var(--text-3)">' + FB.esc(p.desc) + "</small>", PD.cents((p.cost || 0) * l.qty)]; }), total: ["Costo estimado", PD.cents(estCost())], note: "Costo de la lista del proveedor, sin IVA." }); });
  }
  function addProduct(pid) {
    var p = P(pid), ex = O.lines.filter(function (l) { return l.pid === pid; })[0];
    if (ex) { ex.qty += p.box || 1; ex.fresh = true; }
    else O.lines.push({ pid: pid, code: (D.sup(O.sup).name.slice(0, 1) + D.sup(O.sup).name.split(" ")[1].slice(0, 1)).toUpperCase() + "-" + p.code.split("-")[1], qty: p.box || 1, got: 0, client: null, fresh: true });
    var s = $("#po-add"); if (s) { s.value = ""; s.blur(); var cl = s.parentNode.querySelector("[data-act='clear-q']"); if (cl) cl.hidden = true; }
    S.text = ""; renderMain();
    FB.toast(ex ? "Sumaste " + FB.qty(p.box || 1, p.unit) + " al renglón" : "Sumaste " + FB.esc(p.desc), { ok: true });
    var row = $('.po-line[data-i="' + O.lines.indexOf(ex || O.lines[O.lines.length - 1]) + '"]'); if (row) row.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  function scan() {
    var mine = D.products.filter(function (x) { return x.sup === O.sup; }), k = 0;
    FB.scanner({ title: "Sumar al pedido", hint: "Apuntá al código: se suma al pedido", onCode: function () {
      var p = mine[k++ % mine.length];
      if (!p) return { name: "No es de " + D.sup(O.sup).name, sub: "Ese producto lo vende otro proveedor", icon: "circle-alert", tone: "error" };
      setTimeout(function () { addProduct(p.id); }, 700);
      return { name: p.desc, sub: "Se suma " + FB.qty(p.box || 1, p.unit), icon: "circle-check" };
    } });
  }
  function setQty(i, val) {
    var l = O.lines[i], p = P(l.pid), r = D.parseQty(val, p.box ? "cajas" : p.unit, { positive: true });
    if (r.error) { l.err = p.box ? (/[,.]/.test(val) ? "Va un número entero de " + boxWord(p, 2) + " (de a " + p.box + ")." : "Va un número de " + boxWord(p, 2) + ", mayor que 0.") : r.error; renderMain(); return; }
    // 11 · R4.3: en cajas enteras; lo que se escribe con coma se lleva a la caja de arriba y se avisa
    var n = p.box ? Math.ceil(r.value) * p.box : r.value, prev = l.qty;
    l.err = null; l.qty = n; l.rounded = p.box && Math.ceil(r.value) !== r.value ? n : null; renderMain();
    if (!l.rounded && prev !== n) FB.toast("Cantidad: " + qtyLabel(p, n), { ok: true, undo: function () { l.qty = prev; renderMain(); } });
  }
  function orderText() {
    return "Ferretería El Tornillo · Pedido N.º " + O.id + " · 08/12/2026\n\n" + O.lines.map(function (l) { var p = P(l.pid); return l.code + " · " + p.desc + " · " + qtyLabel(p, l.qty); }).join("\n") + "\n\nGracias. Cualquier faltante, avisanos.";
  }
  function markSent(what) {
    O.status = "sent"; O.sent = ["lf", "hoy 11:36"]; O.days = 0; O.date = "08/12"; renderAll();
    FB.toast(what + " · quedó «Enviado»", { ok: true, undo: function () { O.status = "draft"; delete O.sent; renderAll(); } });
  }
  function send(kind) {
    var sup = D.sup(O.sup);
    if (FB.offline()) return;
    if (!O.lines.length) { FB.toast("Un pedido sin renglones no se manda: sumá al menos un producto", { icon: "circle-alert" }); return; }
    if (kind === "wa") {
      FB.openWhatsApp({ title: draft() ? "Mandar por WhatsApp" : "Volver a mandar", subtitle: "A " + sup.name + ", tal como sale", icon: "message-circle",
        phone: sup.phone, who: sup.name, lockPhone: true, message: orderText(), quiet: draft(),
        note: "Sin costos ni nombres de clientes." + (draft() ? " Al abrir WhatsApp, queda «Enviado» y ya no se cambian los renglones." : " No cambia su estado."),
        onSent: function () { if (draft()) markSent("Se abrió WhatsApp"); } });
      return;
    }
    var s = FB.sheet({ size: "tall", icon: "file-down", title: draft() ? "Mandar en PDF" : "El PDF del pedido", subtitle: "A " + sup.name + ", tal como sale",
      body: '<div class="pdf-out po-pdf"><div><b>Ferretería El Tornillo</b><span>Pedido N.º ' + O.id + " · 08/12/2026</span></div><div>Para: " + sup.name + "</div><table><thead><tr><th>Código</th><th>Descripción</th><th>Cant.</th></tr></thead><tbody>" +
        O.lines.map(function (l) { var p = P(l.pid); return "<tr><td>" + l.code + "</td><td>" + FB.esc(p.desc) + "</td><td>" + qtyLabel(p, l.qty) + "</td></tr>"; }).join("") + "</tbody></table></div>" +
        '<p class="t-detail" style="margin:12px 0 0">' + FB.icon("info", "icon-s") + " Sin costos ni nombres de clientes." + (draft() ? " Al bajarlo, el pedido queda «Enviado» y ya no se le cambian los renglones." : " No cambia su estado.") + "</p>",
      foot: '<button class="btn btn-primary block lg" data-a="go">' + FB.icon("download", "icon-s") + "Bajar el PDF</button>" });
    FB.decorate(s.el);
    $('[data-a="go"]', s.el).addEventListener("click", function () {
      FB.busy(this, 600, null, function () { s.close("ok"); if (draft()) markSent("Bajaste pedido_" + O.id + ".pdf"); else FB.toast("Bajaste pedido_" + O.id + ".pdf", { ok: true }); });
    });
  }
  function endOrder(kind) {
    var missing = O.lines.filter(function (l) { return l.qty > l.got; }), forClients = missing.filter(function (l) { return l.client; });
    var s = FB.sheet({ icon: kind === "cancelled" ? "ban" : "file-x", tone: "urgent", title: kind === "cancelled" ? "Cancelar el pedido N.º " + O.id : "Cerrar como incompleto", subtitle: D.sup(O.sup).name,
      body: '<div style="display:grid;gap:14px">' +
        (kind === "cancelled" ? '<p class="t-body" style="margin:0">No llegó. Cancelarlo dice que ya no se espera nada.</p>'
          : '<p class="t-body" style="margin:0">Llegó una parte. Cerrarlo dice que lo que falta ya no va a llegar:</p><div class="notice">' + FB.icon("package", "icon") + '<div class="grow">' + missing.map(function (l) { var p = P(l.pid); return FB.qty(l.qty - l.got, p.unit) + " · " + FB.esc(p.desc); }).join("<br>") + "</div></div>") +
        (forClients.length ? '<div class="notice info">' + FB.icon("user-check", "icon") + '<div class="grow">Lo pedido para ' + forClients.map(function (l) { return D.customers[l.client]; }).join(", ") + " vuelve a «Para comprar».</div></div>" : "") +
        '<div class="field"><label for="po-why">Motivo <span class="optional">opcional</span></label><input id="po-why" class="input" placeholder="' + (kind === "cancelled" ? "Ej.: no tienen stock hasta enero" : "Ej.: los discontinuaron") + '"></div></div>',
      foot: '<button class="btn btn-plain" data-close>Volver</button><button class="btn btn-primary" data-a="ok">' + (kind === "cancelled" ? "Cancelar el pedido" : "Cerrar: faltan " + missing.length) + "</button>" });
    FB.decorate(s.el);
    $('[data-a="ok"]', s.el).addEventListener("click", function () {
      var prev = O.status; O.status = kind; O.end = ["lf", "hoy 11:36", $("#po-why", s.el).value]; O.late = false; s.close("ok"); renderAll();
      FB.toast(kind === "cancelled" ? "Cancelaste el pedido N.º " + O.id : "Cerraste el pedido como incompleto", { ok: true, undo: function () { O.status = prev; delete O.end; O.late = !!(D.order(O.id) || {}).late; renderAll(); } });
    });
  }
  function delDraft() {
    var s = FB.sheet({ icon: "trash-2", tone: "error", title: "Borrar el borrador N.º " + O.id, body: '<p class="t-body" style="margin:0">Se borra con sus ' + O.lines.length + " renglones. Lo de «Para comprar» sigue ahí.</p>",
      foot: '<button class="btn btn-plain" data-close>Volver</button><button class="btn btn-danger" data-a="ok">' + FB.icon("trash-2", "icon-s") + "Borrar</button>" });
    FB.decorate(s.el);
    $('[data-a="ok"]', s.el).addEventListener("click", function () { s.close("ok"); FB.toast("Borraste el borrador N.º " + O.id, { ok: true }); setTimeout(function () { PD.go("purchase-orders", "", "back"); }, 900); });
  }
  function screenMenu() {
    var items = [];
    if (O.sup && O.status !== "draft") items.push({ icon: "file-down", label: "Bajar el PDF", net: true, onClick: function () { send("pdf"); } });
    if (canOrder() && O.sup) {
      if (draft()) items.push({ icon: "trash-2", label: "Borrar el borrador", danger: true, onClick: delDraft });
      if (O.status === "sent") items.push({ icon: "ban", label: "Cancelar el pedido", sub: "No llegó y ya no se espera", net: true, onClick: function () { endOrder("cancelled"); } });
      if (O.status === "partial") items.push({ icon: "file-x", label: "Cerrar como incompleto", sub: "Lo que falta no va a llegar", net: true, onClick: function () { endOrder("closed"); } });
    }
    items.push({ icon: "clipboard-list", label: "Ver todos los pedidos", onClick: function () { PD.go("purchase-orders", "", "back"); } });
    FB.menu({ title: "Pedido N.º " + O.id, subtitle: O.sup ? D.sup(O.sup).name : null, items: items });
  }
  function renderAll() { renderBar(); renderMain(); }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    $('[data-act="screen-more"]').addEventListener("click", screenMenu);
    renderAll();
    if (D.q.get("added")) FB.toast("Sumaste " + D.q.get("added") + " renglones de «Para comprar»", { ok: true });
    else if (isNew && D.q.get("from") === "tobuy") FB.toast("Armaste el pedido con " + O.lines.length + " renglones de «Para comprar»", { ok: true });
    PD.state("po", "El pedido", "po", [["0141", "N.º 0141 · Enviado"], ["0142", "N.º 0142 · Borrador"], ["0139", "N.º 0139 · En parte, atrasado"], ["0137", "N.º 0137 · Recibido"], ["0135", "N.º 0135 · Cancelado"], ["0133", "N.º 0133 · Cerrado incompleto"], ["new", "Nuevo, de cero"]], "0141");
    D.permState([["costs", "Sin «Ver costos»"], ["orderPurchases,costs", "Solo «Recibir mercadería»"]]);
  });
})();
