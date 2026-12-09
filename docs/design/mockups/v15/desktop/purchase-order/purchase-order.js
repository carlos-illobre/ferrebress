/* El pedido (11 · pantalla 3, sección 4). Un pedido en cualquiera de sus estados: en borrador se cambia
   todo y se guarda solo; se manda por WhatsApp o en PDF; se cancela o se cierra como incompleto; se recibe.
   Estados: ?po=0142 (borrador) | 0141 (enviado) | 0139 (recibido en parte, atrasado) | 0137 (recibido) |
   0135 (cancelado) | 0133 (cerrado incompleto) | new (de cero), y ?added=N (vino de «Para comprar»). */
(function () {
  "use strict";
  var D = window.DEPOT;
  var poId = D.q.get("po") || "0141";
  var isNew = poId === "new";
  var FROM_TOBUY = {
    bul: [["plugs", "BC-S8T", 10], ["washers", "BC-AR14", 1.2], ["ties", "BC-P200", 3], ["glue", "BC-C250", 4], ["t2", "BC-T2", 1]],
    hid: [["valve", "SP-LP12", 6, "rq"]], ele: [["cable", "EM-25C", 100], ["insul", "EM-CA20", 10], ["switch", "EM-IE10", 6, "oo"]],
    pin: [["paint", "PM-LI4", 4], ["pva", "PM-CV1", 2]], her: [["disc", "HP-D115", 4], ["gloves", "HP-GM9", 3]]
  };
  var O;
  if (isNew) {
    var sup0 = D.q.get("sup");
    O = { id: "0143", sup: sup0 || null, status: "draft", date: "08/12", made: ["lf", "hoy 11:34"], lines: [] };
    if (sup0 && D.q.get("from") === "tobuy") O.lines = (FROM_TOBUY[sup0] || []).map(function (r) { return { pid: r[0], code: r[1], qty: r[2], got: 0, client: r[3] || null, fresh: true }; });
  } else {
    O = JSON.parse(JSON.stringify(D.order(poId) || D.order("0141")));
    var added = +(D.q.get("added") || 0);
    if (added && O.status === "draft") O.lines = O.lines.concat(FROM_TOBUY[O.sup].slice(0, added).map(function (r) { return { pid: r[0], code: r[1], qty: r[2], got: 0, client: r[3] || null, fresh: true }; }));
  }
  // 11 · R4.3: lo que llega en unidades (lo sugerido de «Para comprar») se redondea a la caja entera y avisa en el renglón
  if (O.status === "draft") O.lines.forEach(function (l) { var p = D.anyProd ? D.anyProd(l.pid) : null; if (p && p.box && l.qty % p.box) { l.qty = Math.ceil(l.qty / p.box) * p.box; l.rounded = l.qty; } });
  document.body.dataset.title = "Pedido N.º " + O.id;

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<span data-head></span>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="dp-detail"><div class="main-col" data-main></div><aside class="side-col" data-side></aside></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  var FB, $, $$, listCtx, S = { removed: null };
  function P(id) { return D.anyProd(id) || D.prod("plugs"); }
  function costs() { return D.can("costs"); }
  function canOrder() { return D.can("orderPurchases"); }
  function draft() { return O.status === "draft"; }
  function waiting() { return O.status === "sent" || O.status === "partial"; }
  function boxesOf(p, c) { return c + " " + (p.boxName ? p.boxName + (c === 1 ? "" : "s") : c === 1 ? "caja" : "cajas"); }
  function qtyLabel(p, n) {
    // 11 · R4.3: lo que se manda dice las dos, «2 cajas de 12 (24 un.)»
    if (p.box && n % p.box === 0 && n >= p.box) { var c = n / p.box; return boxesOf(p, c) + " de " + p.box + " (" + FB.qty(n, p.unit) + ")"; }
    return FB.qty(n, p.unit);
  }
  function estCost() { return O.lines.reduce(function (a, l) { var p = P(l.pid); return a + (p.cost || 0) * l.qty; }, 0); }

  function renderHead() {
    var h = $("[data-head]"), off = FB.offline();
    var html = "";
    if (draft() && canOrder() && O.sup) html += '<button class="btn sm btn-plain" data-act="pdf" data-key="F"><i class="icon-s" data-icon="file-down"></i>En PDF</button><button class="btn btn-primary" data-act="wa" data-key="W"><i class="icon-s" data-icon="message-circle"></i>Mandar por WhatsApp</button>';
    else if (waiting()) {
      if (canOrder()) html += '<button class="btn sm btn-plain" data-act="pdf" data-key="F"><i class="icon-s" data-icon="file-down"></i>PDF</button><button class="btn sm btn-plain" data-act="wa" data-key="W"><i class="icon-s" data-icon="message-circle"></i>Volver a mandar</button>';
      if (D.can("receiveGoods")) html += '<button class="btn btn-primary" data-act="receive" data-key="R"><i class="icon-s" data-icon="package"></i>Recibir</button>';
    } else if (O.sup && O.status !== "draft") html += '<button class="btn sm btn-plain" data-act="pdf" data-key="F"><i class="icon-s" data-icon="file-down"></i>Bajar el PDF</button>';
    h.style.display = "contents"; h.innerHTML = html; FB.decorate(h);
    var b;
    if ((b = $('[data-act="wa"]', h))) b.addEventListener("click", function () { send("wa"); });
    if ((b = $('[data-act="pdf"]', h))) b.addEventListener("click", function () { send(draft() ? "pdf" : "pdf-only"); });
    if ((b = $('[data-act="receive"]', h))) b.addEventListener("click", function () { D.goWith("receive-goods", "rg=order&po=" + O.id); });
  }
  function renderMain() {
    var m = $("[data-main]");
    if (!O.sup) {
      m.innerHTML = '<div class="card"><div class="card-body" style="display:grid;gap:14px"><div class="t-section">¿A qué proveedor se lo pedís? <button class="help-q" data-help="Después sumás los productos que él vende, buscando o escaneando. Se guarda solo mientras lo armás.">?</button></div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' + D.suppliers.map(function (s, i) {
          return '<button class="motive" data-pick="' + s.id + '" data-key="' + (i + 1) + '"><span class="n">' + (i + 1) + '</span><span style="flex:1"><span class="t-row" style="display:block">' + s.name + '</span><span class="t-detail">' + s.phone + "</span></span></button>";
        }).join("") + "</div></div></div>";
      FB.decorate(m);
      $$("[data-pick]", m).forEach(function (b) { b.addEventListener("click", function () { O.sup = b.dataset.pick; renderAll(); var s = $("#po-add"); if (s) s.focus(); }); });
      return;
    }
    var sent = !draft();
    var addBar = draft() && canOrder() ? '<div class="po-add"><label class="search" for="po-add"><i class="icon" data-icon="search"></i><input id="po-add" data-key="S" placeholder="Sumá un producto: descripción o código" autocomplete="off"><span class="hint">Enter</span></label><div class="results" data-results></div>' +
      '<button class="btn" data-act="scan" data-key="E">' + FB.icon("scan-barcode", "icon-s") + "Escanear</button></div>" : "";
    var head = "<tr><th>Código</th><th>Producto</th><th" + (draft() ? "" : ' class="r"') + ">Pedido</th>" + (sent && O.status !== "cancelled" ? '<th class="r">Llegó</th><th class="r">Falta</th>' : "") + (costs() ? '<th class="r">Costo</th>' : "") + (draft() && canOrder() ? "<th></th>" : "") + "</tr>"; // 11 · pantalla 3: con «Ver costos», el costo de cada renglón
    var body = O.lines.length ? O.lines.map(function (l, i) {
      var p = P(l.pid), miss = Math.max(0, l.qty - l.got);
      return '<tr data-row data-i="' + i + '"' + (l.fresh ? ' class="enter-row flash-ok"' : "") + '><td><span class="num quiet">' + l.code + "</span></td>" +
        '<td><div class="dp-prod">' + D.thumb(p) + '<div class="txt"><div class="name">' + FB.esc(p.desc) + '</div><div class="meta">' + FB.esc(p.brand + " · " + p.code) + (p.box ? " · viene de a " + p.box : "") + "</div>" + (l.client ? '<span class="pill pine sm-pill">' + FB.icon("user-check", "icon-s") + "Para " + D.customers[l.client] + "</span>" : "") + "</div></div></td>" +
        (draft() && canOrder() ? '<td><div class="qty"><button data-minus="' + i + '" tabindex="-1" aria-label="Menos">' + FB.icon("minus", "icon-s") + '</button><input data-qty="' + i + '"' + (p.box ? ' data-boxes="1"' : "") + ' inputmode="decimal" value="' + (p.box ? String(Math.round(l.qty / p.box)) : String(l.qty).replace(".", ",")) + '" aria-label="' + (p.box ? "Cuántas " + (p.boxName ? p.boxName + "s" : "cajas") : "Cantidad") + '"><span class="unit">' + (p.box ? (p.boxName ? p.boxName + (l.qty === p.box ? "" : "s") : l.qty === p.box ? "caja" : "cajas") : p.unit) + '</span><button data-plus="' + i + '" tabindex="-1" aria-label="Más">' + FB.icon("plus", "icon-s") + "</button></div>" + (l.err ? '<div class="qty-error">' + l.err + "</div>" : l.rounded === l.qty && p.box ? '<div class="qty-warn">' + FB.icon("package", "icon-s") + "Viene de a " + p.box + ": quedan " + FB.thousands(l.qty) + "</div>" : p.box ? '<div class="t-detail" style="font-size:12px;margin-top:2px">' + FB.qty(l.qty, p.unit) + " · de a " + p.box + "</div>" : "") + "</td>"
          : '<td class="r"><span class="num" style="font-weight:700">' + FB.qty(l.qty, p.unit) + "</span>" + (p.box && l.qty % p.box === 0 ? '<small class="t-detail" style="display:block">' + boxesOf(p, l.qty / p.box) + " de " + p.box + "</small>" : "") + "</td>") +
        (sent && O.status !== "cancelled" ? '<td class="r"><span class="num">' + FB.qty(l.got, p.unit) + '</span></td><td class="r">' + (miss ? '<span class="num" style="font-weight:800;color:' + (O.status === "closed" ? "var(--text-3)" : "var(--urgent-text)") + '">' + FB.qty(miss, p.unit) + "</span>" + (O.status === "closed" ? '<small class="t-detail" style="display:block">no va a llegar</small>' : "") : '<span class="pill success">' + FB.icon("check", "icon-s") + "Completo</span>") + "</td>" : "") +
        (costs() ? '<td class="r">' + (p.cost ? '<span class="num">' + FB.money(p.cost * l.qty, { decimals: 2 }) + '</span><small class="quieter" style="display:block">' + FB.money(p.cost, { decimals: 2 }) + " c/u</small>" : '<span class="t-muted">—</span>') + "</td>" : "") +
        (draft() && canOrder() ? '<td class="r"><button class="btn btn-plain btn-icon sm" data-rm="' + i + '" aria-label="Quitar el renglón">' + FB.icon("x", "icon") + "</button></td>" : "") + "</tr>";
    }).join("") : '<tr><td colspan="8" style="border:0"><div class="empty" style="padding:32px"><div class="badge">' + FB.icon("package-plus", "icon-xl") + '</div><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">El pedido está vacío <button class="help-q" data-help="Buscá o escaneá un producto de ' + FB.esc(D.sup(O.sup).name) + '." aria-label="Cómo se llena">?</button></div></div></td></tr>';
    O.lines.forEach(function (l) { delete l.fresh; });
    m.innerHTML = addBar + '<div class="table-wrap po-lines"><table class="table dense"><thead>' + head + "</thead><tbody data-body>" + body + "</tbody></table></div>" +
      (draft() && canOrder() ? '<div class="quieter" style="display:flex;align-items:center;gap:6px">' + FB.icon("cloud-upload", "icon-s") + 'Se guarda solo <button class="help-q" data-help="Cada cambio se guarda al hacerlo, con «Deshacer». Los nombres de los clientes y los costos no salen en lo que se le manda al proveedor." data-help-title="El borrador">?</button></div>' : "");
    FB.decorate(m);
    listCtx = FB.list($("[data-body]", m), { rows: "tr[data-i]", input: $("#po-add", m), onEnter: function (tr) { var i = $("[data-qty]", tr); if (i) { i.focus(); i.select(); } } });
    wireMain(m);
  }
  function wireMain(m) {
    $$("[data-qty]", m).forEach(function (inp) {
      var i = +inp.dataset.qty;
      inp.addEventListener("change", function () { setQty(i, inp.value, !!inp.dataset.boxes); });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); setQty(i, inp.value, !!inp.dataset.boxes); var a = $("#po-add"); if (a) a.focus(); } });
    });
    $$("[data-minus]", m).forEach(function (b) { b.addEventListener("click", function () { var l = O.lines[+b.dataset.minus], p = P(l.pid), st = p.box || Math.pow(10, -D.dec(p.unit)); if (l.qty - st > 0) setQty(+b.dataset.minus, String(Math.round((l.qty - st) * 100) / 100)); }); });
    $$("[data-plus]", m).forEach(function (b) { b.addEventListener("click", function () { var l = O.lines[+b.dataset.plus], p = P(l.pid), st = p.box || Math.pow(10, -D.dec(p.unit)); setQty(+b.dataset.plus, String(Math.round((l.qty + st) * 100) / 100)); }); });
    $$("[data-rm]", m).forEach(function (b) {
      b.addEventListener("click", function () {
        var i = +b.dataset.rm, l = O.lines[i], tr = b.closest("tr"); tr.classList.add("leave-row");
        setTimeout(function () { O.lines.splice(i, 1); renderAll(); }, 180);
        FB.toast("Quitaste " + P(l.pid).desc.split(" ").slice(0, 3).join(" ") + " del pedido", { ok: true, undo: function () { l.fresh = true; O.lines.splice(i, 0, l); renderAll(); } });
      });
    });
    var add = $("#po-add", m);
    if (add) {
      add.addEventListener("input", function () { search(add.value); });
      add.addEventListener("keydown", function (e) {
        var res = $("[data-results]"); if (!res.classList.contains("is-open")) return;
        var items = $$(".result", res), cur = items.indexOf($(".result.is-marked", res));
        if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); e.stopPropagation(); cur = Math.max(0, Math.min(items.length - 1, cur + (e.key === "ArrowDown" ? 1 : -1))); items.forEach(function (x, j) { x.classList.toggle("is-marked", j === cur); }); }
        if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); if (items[Math.max(0, cur)]) addProduct(items[Math.max(0, cur)].dataset.pid); }
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); res.classList.remove("is-open"); }
      }, true);
    }
    var sc = $('[data-act="scan"]', m);
    if (sc) sc.addEventListener("click", function () {
      FB.scanner({ onCode: function (code) { var p = D.products.filter(function (x) { return x.sup === O.sup; })[0]; addProduct(p.id); return p.desc; } });
    });
  }
  function search(text) {
    var res = $("[data-results]");
    if (!text.trim()) { res.classList.remove("is-open"); return; }
    var mine = D.products.filter(function (p) { return p.sup === O.sup && D.matches(p, text); }).slice(0, 6);
    var others = D.products.filter(function (p) { return p.sup !== O.sup && D.matches(p, text); }).length;
    res.innerHTML = (mine.length ? mine.map(function (p, j) {
      return '<div class="result' + (j === 0 ? " is-marked" : "") + '" data-pid="' + p.id + '">' + D.thumb(p) + '<div style="min-width:0"><div class="name">' + FB.esc(p.desc) + '</div><div class="meta">' + FB.esc(p.brand + " · " + p.code) + (p.box ? " · viene de a " + p.box : "") + "</div></div>" + (costs() ? '<span class="num t-detail">' + FB.money(p.cost, { decimals: 2 }) + "</span>" : "") + "</div>";
    }).join("") : '<div class="results-empty">' + FB.icon("search", "icon") + "Ningún producto de " + D.sup(O.sup).name + " con «" + FB.esc(text) + "».</div>") +
      (others ? '<div class="results-foot">' + FB.icon("info", "icon-s") + others + (others === 1 ? " producto lo vende" : " productos los venden") + " otro proveedor: no van en este pedido.</div>" : "");
    res.classList.add("is-open");
    $$(".result", res).forEach(function (r) { r.addEventListener("mousedown", function (e) { e.preventDefault(); addProduct(r.dataset.pid); }); });
  }
  function addProduct(pid) {
    var p = P(pid), ex = O.lines.filter(function (l) { return l.pid === pid; })[0];
    if (ex) { ex.qty += p.box || 1; ex.fresh = true; }
    else O.lines.push({ pid: pid, code: "BC-" + p.code.split("-")[1], qty: p.box || 1, got: 0, client: null, fresh: true });
    var add = $("#po-add"); renderAll();
    add = $("#po-add"); if (add) { add.value = ""; add.focus(); }
    FB.toast(ex ? "Sumaste " + FB.qty(p.box || 1, p.unit) + " al renglón" : "Sumaste " + p.desc, { ok: true });
  }
  function setQty(i, val, boxes) {
    var l = O.lines[i], p = P(l.pid), r = D.parseQty(val, boxes ? "un." : p.unit, { positive: true });
    if (r.error) { l.err = boxes && /entera/.test(r.error) ? "Se pide en cajas enteras." : r.error; renderMain(); return; }
    if (boxes) r.value = r.value * p.box;
    var n = p.box ? Math.ceil(r.value / p.box) * p.box : r.value;
    var prev = l.qty; l.err = null; l.qty = n; l.rounded = n !== r.value ? n : null; renderAll();   // 11 · R4.3: avisa en el renglón si redondea a la caja
    if (n !== r.value) FB.toast("Viene de a " + p.box + ": quedan " + qtyLabel(p, n), { icon: "package" });
    else if (prev !== n) FB.toast("Cantidad: " + FB.qty(n, p.unit), { ok: true, undo: function () { l.qty = prev; renderAll(); } });
  }
  function renderSide() {
    var s = $("[data-side]"); if (!O.sup) { s.innerHTML = ""; return; }
    var sup = D.sup(O.sup), st = D.status[O.status];
    var facts = '<dt>Lo armó</dt><dd>' + D.person(O.made[0]).name + " · " + O.made[1] + "</dd>" +
      (O.sent ? "<dt>Lo mandó</dt><dd>" + D.person(O.sent[0]).name + " · " + O.sent[1] + "</dd>" : "") +
      (waiting() ? "<dt>Lleva</dt><dd>" + O.days + " días</dd>" : "") +
      (O.end ? "<dt>" + (O.status === "cancelled" ? "Lo canceló" : "Lo cerró") + "</dt><dd>" + D.person(O.end[0]).name + " · " + O.end[1] + "</dd><dt>Motivo</dt><dd>" + (O.end[2] ? FB.esc(O.end[2]) : '<span class="t-muted">Sin motivo</span>') + "</dd>" : "");
    var html = '<div class="card"><div class="card-body">' +
      '<div style="display:flex;align-items:center;gap:10px"><span class="pill ' + st.pill + ' lg">' + FB.icon(st.icon, "icon-s") + st.name + "</span>" + (O.late ? '<span class="pill error lg">Atrasado</span>' : "") + "</div>" +
      '<div><div class="t-section">' + sup.name + '</div><div class="quiet">' + FB.icon("phone", "icon-s") + " " + sup.phone + (sup.contact ? ' · <span class="quieter">' + sup.contact + "</span>" : "") + "</div></div>" +
      '<dl class="facts">' + facts + "</dl>" +
      (O.late ? '<div class="notice urgent">' + FB.icon("clock", "icon") + '<div class="grow">Más de 7 días sin llegar</div><button class="help-q" data-help="Llamá a ' + sup.name + " o, si lo que falta no va a llegar, " + (O.status === "partial" ? "cerralo como incompleto." : "cancelalo.") + '" data-help-title="Atrasado">?</button></div>' : "") +
      "</div></div>";
    if (costs()) html += '<div class="card"><div class="card-body"><div class="acc"><div class="acc-line"><span>' + O.lines.length + (O.lines.length === 1 ? " renglón" : " renglones") + '</span><span class="v num">' + O.lines.filter(function (l) { return l.client; }).length + ' para clientes</span></div><div class="acc-line tot"><span>Costo estimado</span><span class="v num explain" data-explain>' + FB.money(estCost(), { decimals: 2 }) + '</span></div></div><div class="quieter">Sin IVA <button class="help-q" data-help="Con los costos de la lista de ' + sup.name + ', sin IVA. No sale en lo que se le manda." data-help-title="Costo estimado">?</button></div></div></div>';
    if (O.purchases && O.purchases.length) html += '<div class="card"><div class="card-head"><span class="t-section">Lo que se recibió</span></div><div class="card-body" style="padding-top:8px">' + O.purchases.map(function (id) {
      var pu = D.purchase(id);
      return '<a class="po-purchase" href="../purchase/index.html?pu=' + id + '">' + FB.icon("receipt", "icon") + '<span style="flex:1;min-width:0"><span class="t-row" style="display:block">' + D.docLabel(pu) + '</span><span class="quieter">' + pu.date + " · " + D.person(pu.by).name + " · " + pu.units + " un.</span></span>" + FB.icon("chevron-right", "icon-s") + "</a>";
    }).join("") + "</div></div>";
    if (canOrder()) {
      var acts = "";
      if (draft()) acts = '<button class="btn btn-danger block" data-act="delete" data-key="X">' + FB.icon("trash-2", "icon-s") + "Borrar el borrador</button>";
      if (O.status === "sent") acts = '<button class="btn btn-plain block" data-act="cancel" data-key="X">' + FB.icon("ban", "icon-s") + "Cancelar el pedido</button>";
      if (O.status === "partial") acts = '<button class="btn btn-plain block" data-act="close" data-key="X">' + FB.icon("file-x", "icon-s") + "Cerrar como incompleto</button>";
      if (acts) html += '<div style="display:grid;gap:8px">' + acts + "</div>";
    }
    if (!canOrder() && D.can("receiveGoods")) html += '<div class="notice">' + FB.icon("info", "icon") + '<div class="grow">Podés recibir contra este pedido.</div><button class="help-q" data-help="Cambiarlo, cancelarlo o cerrarlo pide «Encargar compras».">?</button></div>';
    s.innerHTML = html; FB.decorate(s);
    var b;
    if ((b = $("[data-explain]", s))) b.addEventListener("click", function () { FB.explain(b, { title: "Costo estimado", lines: O.lines.map(function (l) { var p = P(l.pid); return [FB.qty(l.qty, p.unit) + " × " + FB.money(p.cost || 0, { decimals: 2 }), FB.money((p.cost || 0) * l.qty, { decimals: 2 })]; }), total: ["Costo estimado", FB.money(estCost(), { decimals: 2 })], note: "Costo de la lista del proveedor, sin IVA.", side: "bottom", alignRight: true }); });
    if ((b = $('[data-act="delete"]', s))) b.addEventListener("click", delDraft);
    if ((b = $('[data-act="cancel"]', s))) b.addEventListener("click", function () { endOrder("cancelled"); });
    if ((b = $('[data-act="close"]', s))) b.addEventListener("click", function () { endOrder("closed"); });
  }
  function orderText() {
    return "Ferretería El Tornillo · Pedido N.º " + O.id + " · 08/12/2026\n\n" + O.lines.map(function (l) { var p = P(l.pid); return l.code + " · " + p.desc + " · " + qtyLabel(p, l.qty); }).join("\n") + "\n\nGracias. Cualquier faltante, avisanos.";
  }
  function send(kind) {
    var sup = D.sup(O.sup);
    if (FB.offline()) return;
    if (!O.lines.length) { FB.toast("Un pedido sin renglones no se manda: sumá al menos un producto", { icon: "circle-alert" }); return; }
    var pdf = kind !== "wa";
    if (!pdf) {
      FB.openWhatsApp({ title: draft() ? "Mandar por WhatsApp" : "Volver a mandar por WhatsApp", subtitle: "A " + sup.name + ", tal como va a salir", icon: "message-circle",
        phone: sup.phone, who: sup.name, lockPhone: true, message: orderText(), quiet: draft(),
        note: "Sin costos ni nombres de clientes." + (draft() ? " Al abrir WhatsApp, el pedido queda «Enviado» y ya no se le cambian los renglones." : " Es el mismo pedido: no cambia su estado."),
        onSent: function () {
          if (!draft()) return;
          O.status = "sent"; O.sent = ["lf", "hoy 11:36"]; O.days = 0; O.date = "08/12"; renderAll();
          FB.toast("Se abrió WhatsApp: tocá «Enviar» ahí · el pedido quedó «Enviado»", { ok: true, undo: function () { O.status = "draft"; delete O.sent; renderAll(); } });
        } });
      return;
    }
    var body = FB.h('<div style="display:grid;gap:14px">' +
      (pdf ? '<div class="pdf-out"><div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:16px">Ferretería El Tornillo</b><span>Pedido N.º ' + O.id + " · 08/12/2026</span></div><div>Para: " + sup.name + "</div><table><thead><tr><th>Código</th><th>Descripción</th><th>Cantidad</th></tr></thead><tbody>" +
        O.lines.map(function (l) { var p = P(l.pid); return "<tr><td>" + l.code + "</td><td>" + FB.esc(p.desc) + "</td><td>" + qtyLabel(p, l.qty) + "</td></tr>"; }).join("") + "</tbody></table></div>"
        : '<div class="field"><div class="label">Para</div><div class="input-group"><span class="affix">' + FB.icon("phone", "icon-s") + '</span><input class="input" readonly value="' + sup.phone + " · " + sup.name + '"></div></div><div class="field"><div class="label">Así sale el mensaje</div><div class="msg-out">' + FB.esc(orderText()) + "</div></div>") +
      '<div class="t-detail">' + FB.icon("info", "icon-s") + " Sin costos ni nombres de clientes." + (draft() ? " Al " + (pdf ? "bajarlo" : "abrir WhatsApp") + ", el pedido queda «Enviado» y ya no se le cambian los renglones." : " Es el mismo pedido: no cambia su estado.") + "</div></div>");
    var d = FB.dialog({ size: pdf ? "lg" : "", icon: pdf ? "file-down" : "message-circle", title: pdf ? (draft() ? "Mandar en PDF" : "El PDF del pedido") : draft() ? "Mandar por WhatsApp" : "Volver a mandar por WhatsApp", subtitle: "A " + sup.name + ", tal como va a salir", body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-act="go" data-key="' + (pdf ? "B" : "W") + '">' + FB.icon(pdf ? "download" : "message-circle", "icon-s") + (pdf ? "Bajar el PDF" : "Abrir WhatsApp") + "</button>" });
    $('[data-act="go"]', d.el).addEventListener("click", function () {
      var b = this;
      FB.busy(b, 600, null, function () {
        d.close("ok");
        if (!draft()) { FB.toast(pdf ? "Bajaste pedido_" + O.id + ".pdf" : "Se abrió WhatsApp con el pedido: tocá «Enviar» ahí", { ok: true }); return; }
        O.status = "sent"; O.sent = ["lf", "hoy 11:36"]; O.days = 0; O.date = "08/12"; renderAll();
        FB.toast((pdf ? "Bajaste pedido_" + O.id + ".pdf" : "Se abrió WhatsApp: tocá «Enviar» ahí") + " · el pedido quedó «Enviado»", { ok: true, undo: function () { O.status = "draft"; delete O.sent; renderAll(); } });
      });
    });
  }
  function endOrder(kind) {
    var missing = O.lines.filter(function (l) { return l.qty > l.got; });
    var forClients = missing.filter(function (l) { return l.client; });
    var body = FB.h('<div style="display:grid;gap:14px">' +
      (kind === "cancelled" ? '<p class="t-body" style="margin:0">El pedido N.º ' + O.id + " a " + D.sup(O.sup).name + " no llegó. Cancelarlo dice que ya no se espera nada.</p>"
        : '<p class="t-body" style="margin:0">Llegó una parte. Cerrarlo dice que lo que falta ya no va a llegar:</p><div class="notice">' + FB.icon("package", "icon") + '<div class="grow">' + missing.map(function (l) { var p = P(l.pid); return FB.qty(l.qty - l.got, p.unit) + " · " + FB.esc(p.desc); }).join("<br>") + "</div></div>") +
      (forClients.length ? '<div class="notice info">' + FB.icon("user-check", "icon") + '<div class="grow">Lo que se había pedido para ' + forClients.map(function (l) { return D.customers[l.client]; }).join(", ") + " vuelve a «Para comprar».</div></div>" : "") +
      '<div class="field"><label for="po-why">Motivo <span class="optional">opcional</span></label><input id="po-why" class="input" placeholder="' + (kind === "cancelled" ? "Por ejemplo: no tienen stock hasta enero" : "Por ejemplo: los tomacorrientes los discontinuaron") + '"></div></div>');
    var d = FB.dialog({ size: "", icon: kind === "cancelled" ? "ban" : "file-x", tone: "urgent", title: kind === "cancelled" ? "Cancelar el pedido N.º " + O.id : "Cerrar como incompleto", subtitle: D.sup(O.sup).name, body: body,
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Volver <span class="hint">Esc</span></button><button class="btn btn-primary" data-act="ok" data-key="' + (kind === "cancelled" ? "C" : "C") + '">' + (kind === "cancelled" ? "Cancelar el pedido" : "Cerrar: falta " + missing.length + (missing.length === 1 ? " renglón" : " renglones")) + "</button>", focus: "#po-why" });
    $('[data-act="ok"]', d.el).addEventListener("click", function () {
      var prev = O.status; O.status = kind; O.end = ["lf", "hoy 11:36", $("#po-why", d.el).value]; O.late = false; d.close("ok"); renderAll();
      FB.toast(kind === "cancelled" ? "Cancelaste el pedido N.º " + O.id : "Cerraste el pedido como incompleto", { ok: true, undo: function () { O.status = prev; delete O.end; O.late = !!(D.order(O.id) || {}).late; renderAll(); } });
    });
  }
  function delDraft() {
    var d = FB.dialog({ size: "sm", icon: "trash-2", tone: "error", title: "Borrar el borrador N.º " + O.id, body: '<p class="t-body" style="margin:0">Se borra con sus ' + O.lines.length + " renglones y no queda ningún pedido. Lo de «Para comprar» sigue ahí.</p>",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Volver <span class="hint">Esc</span></button><button class="btn btn-danger" data-act="ok" data-key="B">' + FB.icon("trash-2", "icon-s") + "Borrar el borrador</button>" });
    $('[data-act="ok"]', d.el).addEventListener("click", function () { d.close("ok"); FB.toast("Borraste el borrador N.º " + O.id, { ok: true }); setTimeout(function () { D.goWith("purchase-orders"); }, 900); });
  }
  function renderAll() { renderHead(); renderMain(); renderSide(); }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    renderAll();
    var a = $("#po-add"); if (a) a.focus();
    if (D.q.get("added")) FB.toast("Sumaste " + D.q.get("added") + " renglones de «Para comprar» al borrador", { ok: true });
    else if (isNew && D.q.get("from") === "tobuy") FB.toast("Armaste el pedido con " + O.lines.length + " renglones de «Para comprar»", { ok: true });
    D.urlState("po", "El pedido", "po", [["0141", "N.º 0141 · Enviado"], ["0142", "N.º 0142 · Borrador"], ["0139", "N.º 0139 · Recibido en parte, atrasado"], ["0137", "N.º 0137 · Recibido"], ["0135", "N.º 0135 · Cancelado"], ["0133", "N.º 0133 · Cerrado incompleto"], ["new", "Nuevo, de cero"]], "0141");
    D.permState([["costs", "Sin «Ver costos»"], ["orderPurchases,costs", "Solo «Recibir mercadería»"]]);
  });
})();
