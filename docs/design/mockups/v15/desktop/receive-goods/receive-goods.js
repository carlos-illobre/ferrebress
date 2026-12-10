/* Recibir mercadería (11 · pantalla 5, secciones 5 a 7; R5.13). En la computadora, los pasos en una sola
   pantalla que se baja: primero la foto, de la que sale el proveedor (sin foto, se elige), el comprobante y
   los renglones; el resumen y «Confirmar», abajo y siempre a la vista.
   Estados: ?rg=order&po=0141 (contra un pedido; &resume=1 retoma lo cargado) | blank (sin pedido, de cero) |
   photo (leída de la foto, con renglones para revisar) | correct&pu=0467 (corregir una compra).
   ?photo=ok|limit|nokey|fail (cómo responde la lectura) · ?confirm=ok|fail. */
(function () {
  "use strict";
  var D = window.DEPOT;
  var mode = D.q.get("rg") || "order";
  var photoMode = D.q.get("photo") || "ok";
  var confirmMode = D.q.get("confirm") || "ok";
  var ORDER = mode === "order" ? D.order(D.q.get("po") || "0141") : null;
  var FIX = mode === "correct" ? D.purchase(D.q.get("pu") || "0467") : null;

  function line(pid, o) { var p = D.anyProd(pid); return Object.assign({ pid: pid, got: "", broken: "", price: p ? p.cost : 0, sector: p ? p.sector : null }, o || {}); }
  var S = { sup: null, doc: "A", number: "", date: "08/12/2026", lines: [], photos: 0, reading: false, done: false, typedTotal: null, other: 0, disc: 0, err: null, newSup: null };
  if (ORDER) {
    S.sup = ORDER.sup; S.number = "0002-00010644";
    S.lines = ORDER.lines.filter(function (l) { return l.got < l.qty; }).map(function (l) { return line(l.pid, { ordered: l.qty, missing: l.qty - l.got, client: l.client }); });
    // 1.5: de entrada, con lo que llegó a medio cargar, para que se vea la tarea (Carlos, piloto: «un caso armado»)
    if (D.q.get("resume") || !D.q.get("rg")) { S.lines[0].got = "12"; S.lines[1].got = "20"; }
  } else if (mode === "photo") {
    S.sup = "ele"; S.photos = 1; S.number = "0004-00018870"; S.other = 2100; S.typedTotal = 241430;
    S.lines = [
      line("cable", { got: "200", price: 720, fromPhoto: true }),
      line("insul", { got: "20", fromPhoto: true }),
      line("switch", { got: "12", fromPhoto: true, review: true }),
      line(null, { desc: "TOMA EXT 2P+T IP44 BCO", got: "6", price: 2900, pick: true, fromPhoto: true }),
      line("plug", { got: "24", fromPhoto: true, sector: null })
    ];
  } else if (FIX) {
    S.sup = FIX.sup; S.doc = FIX.type; S.number = FIX.number; S.date = FIX.date + "/2026"; S.other = FIX.other; S.typedTotal = FIX.total;
    S.lines = FIX.lines.map(function (l) { return line(l.pid, { got: String(l.got), price: l.price, notOrdered: l.notOrdered, was: l.got }); });
  }

  if (mode === "photo") S.typedTotal = Math.round((S.lines.reduce(function (a, l) { return a + (l.price || 0) * (parseFloat(l.got) || 0); }, 0)) * 1.21) + S.other - 1200;
  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn sm btn-plain" data-act="leave" data-key="L"><i class="icon-s" data-icon="arrow-left"></i>' + (FIX ? "Volver sin corregir" : "Salir sin confirmar") + "</button>";
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="rg"><div class="rg-main" data-main></div><div class="rg-foot" data-side></div></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);
  if (FIX) document.body.dataset.title = "Corregir la compra N.º " + FIX.id;

  var FB, $, $$;
  function costs() { return D.can("costs") || D.can("supplierDebt"); }
  function off() { return FB.offline(); }
  function P(l) { return l.pid ? D.anyProd(l.pid) : null; }
  function num(v) { if (v === "" || v == null) return 0; var n = parseFloat(String(v).replace(/\./g, "").replace(",", ".")); return isNaN(n) ? 0 : n; }
  function fmtQ(n) { return String(Math.round(n * 100) / 100).replace(".", ","); }
  function net() { return S.lines.reduce(function (a, l) { return a + (l.price || 0) * num(l.got); }, 0); }
  function vat() { return Math.round(net() * 0.21); }
  function cmp(l) { return S.disc && net() ? Math.round(l.price * (1 - S.disc / net())) : l.price; }
  function computed() { return net() - S.disc + vat() + S.other; }
  function docName() { return S.doc === "R" ? "remito" : S.doc === "N" ? "sin comprobante" : "Factura " + S.doc; }

  /* ---------------- De quién es ---------------- */
  function supCard() {
    if (!S.sup) {
      return '<div class="card"><div class="card-body rg-sec"><div class="rg-step"><span class="n">2</span><span class="t-section">¿De qué proveedor es?</span><button class="help-q" data-help="Con la foto, el proveedor sale de ahí. Sin foto, o si la foto no lo reconoce, elegilo de la lista. Si no existe, escribí su nombre y se da de alta." data-help-title="El proveedor">?</button></div>' +
        '<div class="dp-find"><label class="search" for="rg-sup"><i class="icon" data-icon="search"></i><input id="rg-sup" data-key="P" placeholder="Buscá el proveedor o escribí uno nuevo" autocomplete="off"></label><div class="results" data-supres></div></div>' +
        "</div></div>";
    }
    var s = D.sup(S.sup) || S.newSup, waiting = ORDER || FIX ? [] : D.orders.filter(function (o) { return o.sup === S.sup && (o.status === "sent" || o.status === "partial"); });
    return '<div class="card"><div class="card-body rg-sec"><div class="rg-step"><span class="n">2</span><span class="t-section">' + FB.esc(s.name) + "</span>" +
      (S.photos && !ORDER && !FIX ? '<span class="pill pine">' + FB.icon("sparkles", "icon-s") + "Salió de la foto</span>" : "") +
      (S.newSup ? '<span class="pill success">' + FB.icon("user-plus", "icon-s") + "Proveedor nuevo</span>" : "") +
      (ORDER ? '<span class="pill pine">' + FB.icon("clipboard-list", "icon-s") + "Contra el pedido N.º " + ORDER.id + "</span>" : FIX ? "" : '<span class="pill outline">Sin pedido</span>') +
      '<span class="spacer"></span>' + (!ORDER && !FIX ? '<button class="btn sm btn-plain" data-act="chsup">Cambiar</button>' : "") + "</div>" +
      (waiting.length && !off() ? '<div class="notice info">' + FB.icon("clipboard-list", "icon") + '<div class="grow">' + (waiting.length === 1 ? "Tiene un pedido que espera" : "Tiene " + waiting.length + " pedidos que esperan") + ": " + waiting.map(function (o) { return "N.º " + o.id; }).join(", ") + '. ¿Es de ese?</div><button class="btn sm" data-useorder="' + waiting[0].id + '">Recibir contra el N.º ' + waiting[0].id + "</button></div>" : "") +
      "</div></div>";
  }
  function supSearch(text) {
    var res = $("[data-supres]"), t = D.norm(text.trim());
    if (!t) { res.classList.remove("is-open"); return; }
    var hits = D.suppliers.filter(function (s) { return D.norm(s.name).indexOf(t) >= 0; });
    var exact = D.suppliers.filter(function (s) { return D.norm(s.name) === t; })[0];
    res.innerHTML = hits.map(function (s, i) { return '<div class="result' + (i === 0 ? " is-marked" : "") + '" data-sup="' + s.id + '"><span class="thumb">' + FB.icon("truck", "icon") + '</span><div><div class="name">' + s.name + '</div><div class="meta">' + s.phone + " · " + D.termLabel(s.term) + "</div></div><span></span></div>"; }).join("") +
      (exact ? '<div class="results-foot">' + FB.icon("circle-alert", "icon-s") + "«" + FB.esc(exact.name) + "» ya existe: elegilo de la lista.</div>"
        : '<div class="result' + (hits.length ? "" : " is-marked") + '" data-newsup><span class="thumb">' + FB.icon("user-plus", "icon") + '</span><div><div class="name">Dar de alta «' + FB.esc(text.trim()) + '»</div><div class="meta">Proveedor nuevo, con plazo de contado. El resto de su ficha se completa después.</div></div><span></span></div>');
    res.classList.add("is-open");
    $$("[data-sup]", res).forEach(function (r) { r.addEventListener("mousedown", function (e) { e.preventDefault(); S.sup = r.dataset.sup; render(); }); });
    var n = $("[data-newsup]", res); if (n) n.addEventListener("mousedown", function (e) { e.preventDefault(); newSupplier(text.trim()); });
  }
  function newSupplier(name) { S.newSup = { id: "new", name: name, phone: "sin teléfono", term: 0 }; S.sup = "new"; render(); FB.toast("Diste de alta a " + name, { ok: true }); }

  /* ---------------- La foto (sección 7) ---------------- */
  function photoCard() {
    if (FIX) return "";
    var why = off() ? "Sin conexión, la foto no se lee: cargalo a mano." : photoMode === "limit" ? "Se llegó al tope de fotos leídas de este mes: cargalo a mano." : photoMode === "nokey" ? "La lectura de fotos no está configurada: cargalo a mano. La configura el administrador." : null;
    var body;
    if (S.reading) body = '<div class="rg-reading"><span class="spin">' + FB.icon("loader-circle", "icon") + '</span><div style="flex:1"><div class="t-row">Leyendo la foto…</div><div class="rg-bar"><span style="transform:scaleX(' + S.reading + ')"></span></div></div><button class="btn sm btn-plain" data-act="cancelread">Cancelar</button></div>';
    else if (S.photos) body = '<div class="rg-photos">' + Array.apply(null, { length: S.photos }).map(function (_, i) { return '<span class="rg-photo">' + FB.icon("file-text", "icon") + "<small>Foto " + (i + 1) + "</small></span>"; }).join("") +
      '<div style="flex:1"><div class="t-row">' + (S.photos === 1 ? "Una foto leída" : S.photos + " fotos del mismo comprobante") + '</div><div class="quiet">Lo dudoso está marcado en los renglones</div></div><button class="btn sm" data-act="morephoto">' + FB.icon("plus", "icon-s") + "Sumar otra foto</button></div>";
    else body = '<div class="rg-photo-actions"><button class="btn" data-act="phone" data-key="F"' + (why ? " disabled" : "") + ">" + FB.icon("smartphone", "icon-s") + 'Sacar con el celular</button><button class="btn btn-plain"' + (why ? " disabled" : "") + ' data-act="file">' + FB.icon("download", "icon-s") + "Archivo o PDF</button>" +
      "</div>" +
      (S.photoErr ? '<div class="notice error">' + FB.icon("circle-alert", "icon") + '<div class="grow">' + S.photoErr + "</div></div>" : why ? '<div class="notice">' + FB.icon(off() ? "wifi-off" : "info", "icon") + '<div class="grow">' + why + "</div></div>" : "");
    return '<div class="card"><div class="card-body rg-sec"><div class="rg-step"><span class="n">1</span><span class="t-section">La foto del comprobante</span><span class="quieter">opcional</span><button class="help-q" data-help="De la foto salen el proveedor, el comprobante, los renglones y los totales. Se pueden sumar fotos del mismo comprobante. Sin foto, se carga a mano." data-help-title="La foto">?</button></div>' + body + "</div></div>";
  }
  function readPhoto() {
    S.photoErr = null; S.reading = 0.1; render();
    var steps = [0.35, 0.6, 0.85, 1], i = 0;
    S.timer = setInterval(function () {
      if (!S.reading) { clearInterval(S.timer); return; }
      S.reading = steps[i++]; renderPhoto();
      if (i === steps.length) {
        clearInterval(S.timer); S.reading = false;
        if (photoMode === "fail") { S.photoErr = "No se pudo leer: la foto salió movida o el comprobante no se ve entero. Probá con otra o cargalo a mano."; render(); return; }
        D.setParam("rg", "photo");
      }
    }, 450);
  }
  function renderPhoto() { var b = $(".rg-bar span"); if (b) b.style.transform = "scaleX(" + S.reading + ")"; }

  /* ---------------- El comprobante (sección 6) ---------------- */
  function docCard() {
    if (!S.sup) return "";
    var s = D.sup(S.sup) || S.newSup, kinds = [["A", "Factura A"], ["B", "Factura B"], ["C", "Factura C"], ["R", "Remito"], ["N", "Sin comprobante"]];
    var dup = S.number === "0001-00004509" && S.sup === "bul";
    var html = '<div class="card"><div class="card-body rg-sec"><div class="rg-step"><span class="n">3</span><span class="t-section">El comprobante</span>' + (S.photos ? '<span class="pill pine">' + FB.icon("sparkles", "icon-s") + "Leído de la foto</span>" : "") + "</div>" +
      '<div class="segmented rg-kind" role="radiogroup">' + kinds.map(function (k) { return '<button role="radio" aria-checked="' + (S.doc === k[0]) + '" class="' + (S.doc === k[0] ? "is-selected" : "") + '" data-kind="' + k[0] + '">' + k[1] + "</button>"; }).join("") + "</div>" +
      (S.doc !== "N" ? '<div class="rg-fields"><div class="field' + (dup ? " is-invalid" : "") + '"><label for="rg-num">Número</label><input id="rg-num" class="input num" data-key="U" value="' + S.number + '" placeholder="0001-00001234">' + (dup ? '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + 'Ya está cargado en la compra N.º 0465, del 28/11. <a class="link" href="../purchase/index.html?pu=0465">Abrirla</a></div>' : "") + "</div>" +
        '<div class="field"><label for="rg-date">Fecha</label><input id="rg-date" class="input num" value="' + S.date + '"></div>' +
        (S.doc !== "R" ? '<div class="field"><label>Plazo de pago</label><div class="input rg-ro">' + D.termLabel(s.term) + '</div><small class="quieter">' + (s.term ? "Vence el " + (s.term === 30 ? "07/01" : "06/02") : "Vence hoy") + "</small></div>" : "") + "</div>" : '<div class="quiet">Suma el stock, no la deuda.</div>');
    if (costs() && S.doc !== "R" && S.doc !== "N") {
      var diff = S.typedTotal != null ? S.typedTotal - computed() : 0;
      // 1.5: los importes, en un desplegable con el total a la vista; el aviso de que no da, siempre afuera
      html += '<details class="disclosure rg-tot" data-disc="tot"' + (S.totOpen ? " open" : "") + '><summary>Importes<span class="sum-val">Total ' + FB.money(S.typedTotal != null ? S.typedTotal : computed(), { decimals: 2 }) + '</span></summary><div class="disclosure-body"><div class="rg-totals"><div class="acc">' +
        '<div class="acc-line"><span>Neto (suma de los renglones)</span><span class="v num">' + FB.money(net(), { decimals: 2 }) + "</span></div>" +
        '<div class="acc-line"><span>Descuento al pie</span><span class="v"><input class="input num sm rg-money" data-money="disc" value="' + (S.disc ? FB.thousands(S.disc) : "") + '" placeholder="0"></span></div>' +
        (S.disc ? '<details class="rg-cmp"><summary class="t-detail">Así se compara con la lista: cada precio con el ' + String(Math.round(S.disc / net() * 1000) / 10).replace(".", ",") + ' % del descuento</summary>' + S.lines.filter(function (l) { return l.price && l.pid; }).map(function (l) { var p = D.anyProd(l.pid); return '<div class="acc-line"><span>' + FB.esc(p ? p.desc : l.desc) + '</span><span class="v num">' + FB.money(cmp(l), { decimals: 2 }) + (p && p.cost ? ' <span class="t-detail" style="display:inline">· lista ' + FB.money(p.cost, { decimals: 2 }) + "</span>" : "") + "</span></div>"; }).join("") + "</details>" : "") +
        '<div class="acc-line"><span>IVA 21 %</span><span class="v num">' + FB.money(vat(), { decimals: 2 }) + "</span></div>" +
        '<div class="acc-line"><span>Otros impuestos y percepciones</span><span class="v"><input class="input num sm rg-money" data-money="other" value="' + (S.other ? FB.thousands(S.other) : "") + '" placeholder="0"></span></div>' +
        '<div class="acc-line tot"><span>Total del comprobante</span><span class="v"><input class="input num rg-money" data-money="typedTotal" value="' + (S.typedTotal != null ? FB.thousands(S.typedTotal) : "") + '" placeholder="' + FB.thousands(computed()) + '"></span></div></div></div></div></details>' +
        (S.typedTotal != null && Math.abs(diff) >= 1 ? '<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<div class="grow">El total no da por <b>' + FB.money(Math.abs(diff), { decimals: 2 }) + '</b></div><button class="help-q" data-help="El comprobante dice ' + FB.money(S.typedTotal, { decimals: 2 }) + " y los renglones suman " + FB.money(computed(), { decimals: 2 }) + '. Revisá los precios y las cantidades; si está bien así, se puede confirmar igual." data-help-title="El total no da">?</button></div>' : "");
    }
    return html + "</div></div>";
  }

  /* ---------------- Los renglones ---------------- */
  function lineMarks(l, p) {
    var m = [];
    if (l.pick) m.push('<span class="pill error">' + FB.icon("circle-help", "icon-s") + "Elegí el producto o dejalo sin producto</span>");
    if (l.noProduct) m.push('<span class="pill outline">sin producto</span>');
    if (l.review) m.push('<span class="pill urgent">' + FB.icon("eye", "icon-s") + "revisalo</span>");
    if (l.notOrdered || (ORDER && !l.ordered)) m.push('<span class="pill outline">no pedido</span>');
    if (l.client) m.push('<span class="pill pine">' + FB.icon("user-check", "icon-s") + "para " + D.customers[l.client] + "</span>");
    // 11: el renglón muestra un solo precio, el del comprobante; el comparado, con el descuento repartido, va en el detalle del total
    if (costs() && p && l.price && p.cost && cmp(l) !== p.cost) m.push('<span class="pill urgent">' + FB.icon("trending-up", "icon-s") + (cmp(l) > p.cost ? "más caro" : "más barato") + " que la lista</span>");
    return m.join("");
  }
  /* 11 · R5.4: de un producto que «viene de a N», el renglón arranca en cajas, con − y + de a una caja y las
     unidades al lado; si no llegaron cajas enteras, se pasa a unidades. l.got guarda siempre unidades. */
  function inBoxes(l) { var p = P(l); return !!(p && p.box && !l.units && (l.got === "" || num(l.got) % p.box === 0)); }
  function boxWord(p, n) { var w = p.boxName || "caja"; return n === 1 ? w : w + "s"; }
  function boxCell(l, i) {
    var p = P(l), b = num(l.got) / p.box;
    return '<td><div class="qty rg-boxq"><button data-bstep="' + i + '" data-d="-1" tabindex="-1" aria-label="Una ' + boxWord(p, 1) + ' menos">' + FB.icon("minus", "icon-s") + '</button><input data-gotbox="' + i + '" inputmode="numeric" value="' + (l.got === "" ? "" : fmtQ(b)) + '" placeholder="0" aria-label="Cuántas ' + boxWord(p, 2) + ' llegaron"><span class="unit">' + boxWord(p, b === 1 ? 1 : 2) + '</span><button data-bstep="' + i + '" data-d="1" tabindex="-1" aria-label="Una ' + boxWord(p, 1) + ' más">' + FB.icon("plus", "icon-s") + "</button></div>" +
      '<small class="t-detail rg-units">' + (l.got === "" ? "de a " + p.box : FB.qty(num(l.got), p.unit)) + ' · <button class="link" data-tounits="' + i + '">No llegaron ' + boxWord(p, 2) + " enteras</button></small>" + (l.err ? '<div class="qty-error">' + l.err + "</div>" : "") + "</td>";
  }
  function linesCard() {
    if (!S.sup) return "";
    var head = "<tr><th>Producto</th>" + (ORDER ? '<th class="r">Falta</th>' : "") + '<th>Llegó</th><th>Roto</th><th>Sector</th>' + (costs() ? '<th class="r">Precio</th>' : "") + "<th></th></tr>";
    var body = S.lines.map(function (l, i) {
      var p = P(l), sec = p ? D.sector(l.sector) : null, boxes = p && p.box && num(l.got) && num(l.got) % p.box === 0 ? num(l.got) / p.box + " de a " + p.box : "";
      return '<tr data-i="' + i + '"' + (l.fresh ? ' class="enter-row"' : "") + "><td>" +
        (p ? '<div class="dp-prod">' + D.thumb(p) + '<div class="txt"><div class="name">' + FB.esc(p.desc) + '</div><div class="meta">' + FB.esc(p.brand + " · " + p.code) + (p.box ? " · viene de a " + p.box : "") + "</div></div></div>"
          : '<div class="dp-prod"><span class="thumb">' + FB.icon(l.pick ? "circle-help" : "package", "icon") + '</span><div class="txt"><div class="name">' + FB.esc(l.desc) + '</div><div class="meta">' + (l.pick ? "La foto no lo reconoció" : "Sin producto: no suma stock") + "</div></div></div>") +
        '<div class="dp-marks rg-marks">' + lineMarks(l, p) + "</div>" +
        (l.pick ? '<div class="rg-pick"><button class="btn sm" data-pick="' + i + '">' + FB.icon("search", "icon-s") + 'Elegir el producto</button><button class="btn sm btn-plain" data-nop="' + i + '">Dejarlo sin producto</button></div>' : "") + "</td>" +
        (ORDER ? '<td class="r"><span class="num">' + (l.missing ? FB.qty(l.missing, p.unit) : "—") + "</span>" + (l.ordered ? '<small class="t-detail" style="display:block">de ' + FB.qty(l.ordered, p.unit) + "</small>" : "") + "</td>" : "") +
        (inBoxes(l) ? boxCell(l, i)
          : '<td><div class="rg-q"><input class="input num" data-got="' + i + '" value="' + l.got + '" placeholder="0" inputmode="decimal" aria-label="Cuánto llegó"><span class="unit">' + (p ? p.unit : "un.") + "</span></div>" + (boxes ? '<small class="t-detail">' + boxes + "</small>" : "") + (p && p.box ? '<button class="link rg-tobox" data-toboxes="' + i + '">Cargar en ' + boxWord(p, 2) + "</button>" : "") + (l.err ? '<div class="qty-error">' + l.err + "</div>" : "") + "</td>") +
        '<td><div class="rg-q sm"><input class="input num" data-broken="' + i + '" value="' + (inBoxes(l) && l.broken !== "" ? fmtQ(num(l.broken) / p.box) : l.broken) + '" placeholder="0" inputmode="decimal" aria-label="Cuánto llegó roto">' + (inBoxes(l) ? '<span class="unit">' + boxWord(p, 2) + "</span>" : "") + "</div>" + (num(l.broken) ? '<small class="t-detail">' + (inBoxes(l) ? FB.qty(num(l.broken), p.unit) + " " : "") + "a Fallados</small>" : "") + "</td>" +
        "<td>" + (p ? (sec ? '<span class="t-detail" style="color:var(--ink)">' + sec.name + "</span>" : '<button class="btn sm btn-soft" data-sector="' + i + '">' + FB.icon("pin", "icon-s") + "Sin sector · elegir</button>") : '<span class="t-muted">—</span>') + "</td>" +
        (costs() ? '<td class="r"><input class="input num sm rg-price" data-price="' + i + '" value="' + (l.price ? FB.thousands(l.price) : "") + '" aria-label="Precio unitario"></td>' : "") +
        '<td class="r"><button class="btn btn-plain btn-icon sm" data-rm="' + i + '" aria-label="Quitar el renglón">' + FB.icon("x", "icon") + "</button></td></tr>";
    }).join("");
    S.lines.forEach(function (l) { delete l.fresh; });
    return '<div class="card"><div class="card-body rg-sec"><div class="rg-step"><span class="n">4</span><span class="t-section">Lo que llegó</span><span class="quieter">' + S.lines.length + " renglones</span></div>" +
      '<div class="rg-add"><div class="dp-find" style="flex:1"><label class="search" for="rg-add"><i class="icon" data-icon="search"></i><input id="rg-add" data-key="S" placeholder="Sumá un renglón: descripción o código" autocomplete="off"></label><div class="results" data-addres></div></div>' +
      '<button class="btn" data-act="scan" data-key="E">' + FB.icon("scan-barcode", "icon-s") + 'Escanear</button><button class="btn" data-act="noprod" data-key="N">' + FB.icon("plus", "icon-s") + "Sin producto</button></div>" +
      (S.lines.length ? '<div class="table-wrap rg-lines"><table class="table dense"><thead>' + head + "</thead><tbody>" + body + "</tbody></table></div>"
        : '<div class="empty" style="padding:24px"><div class="badge">' + FB.icon("package-plus", "icon-xl") + '</div><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">Todavía no hay renglones <button class="help-q" data-help="Buscá o escaneá lo que llegó, o sacale la foto al comprobante." aria-label="Cómo se llena">?</button></div></div>') +
      "</div></div>";
  }

  /* ---------------- El resumen y confirmar ---------------- */
  function summary() {
    var recv = S.lines.filter(function (l) { return l.pid && num(l.got) > 0; });
    var bad = S.lines.filter(function (l) { return num(l.broken) > 0; });
    var nop = S.lines.filter(function (l) { return !l.pid && !l.pick; });
    var pick = S.lines.filter(function (l) { return l.pick; });
    var missing = ORDER ? S.lines.filter(function (l) { return l.missing && num(l.got) < l.missing; }) : [];
    return { recv: recv, bad: bad, nop: nop, pick: pick, missing: missing };
  }
  function renderSide() {
    var s = $("[data-side]");
    if (!S.sup) { s.innerHTML = '<div class="card"><div class="card-body"><div class="quiet">Elegí el proveedor para empezar</div></div></div>'; return; }
    var m = summary(), debt = S.doc !== "R" && S.doc !== "N";
    var total = S.typedTotal != null ? S.typedTotal : computed();
    var rows = [
      ["package", m.recv.length + (m.recv.length === 1 ? " producto se recibe" : " productos se reciben"), "suman stock"],
      ["triangle-alert", m.bad.length ? m.bad.reduce(function (a, l) { return a + num(l.broken); }, 0) + " un. van a «Fallados»" : "Nada roto", m.bad.length ? "rotos, para reclamarle" : ""],
      ["file-text", m.nop.length + (m.nop.length === 1 ? " renglón sin producto" : " renglones sin producto"), m.nop.length ? "no suman stock" : ""]
    ];
    if (ORDER) rows.push(["clipboard-list", m.missing.length ? "Falta" + (m.missing.length === 1 ? " 1 renglón" : "n " + m.missing.length + " renglones") + " del pedido" : "Llega todo el pedido", m.missing.length ? "el pedido queda «Recibido en parte»" : "el pedido queda «Recibido»"]);
    var fixDiff = FIX ? '<div class="notice info">' + FB.icon("info", "icon") + '<div class="grow"><b>Lo que cambia:</b><br>' + S.lines.filter(function (l) { return l.was != null && num(l.got) !== l.was; }).map(function (l) { var p = P(l), d = num(l.got) - l.was; return FB.esc(p.desc) + ": stock " + (d > 0 ? "+" : "") + fmtQ(d) + " " + p.unit; }).join("<br>") + (S.lines.every(function (l) { return l.was == null || num(l.got) === l.was; }) ? "Nada todavía en el stock." : "") + (costs() ? "<br>Deuda: " + FB.money(computed(), { decimals: 2 }) + " (era " + FB.money(FIX.total, { decimals: 2 }) + ")" : "") + "</div></div>" : "";
    var label = FIX ? "Corregir la compra" : off() ? "Guardar en este dispositivo" : debt && costs() ? "Recibir · suma " + FB.money(total, { decimals: 2 }) + " a la deuda" : "Recibir " + m.recv.length + (m.recv.length === 1 ? " producto" : " productos");
    var block = m.pick.length ? (m.pick.length === 1 ? "Un renglón" : m.pick.length + " renglones") + ": elegí el producto o dejalo sin producto" : !S.lines.length ? "Sumá al menos un renglón." : S.lines.some(function (l) { return l.err; }) ? "Hay una cantidad mal escrita." : null;
    s.innerHTML = '<div class="card"><div class="card-body"><ul class="rg-sum">' + rows.filter(function (r) { return !/^Nada roto|^0 renglones/.test(r[1]); }).map(function (r) { return '<li title="' + r[2] + '">' + FB.icon(r[0], "icon-s") + '<span class="t-row">' + r[1] + "</span></li>"; }).join("") + "</ul>" +
      (debt && costs() && !FIX ? '<span class="rg-debt">Suma a la deuda <b class="num">' + FB.money(total, { decimals: 2 }) + "</b></span>" : "") +
      (S.typedTotal != null && Math.abs(S.typedTotal - computed()) >= 1 && costs() ? '<div class="t-detail" style="color:var(--urgent-text)">' + FB.icon("triangle-alert", "icon-s") + " El total no da por " + FB.money(Math.abs(S.typedTotal - computed()), { decimals: 2 }) + ": se guarda la diferencia.</div>" : "") +
      fixDiff +
      (off() ? '<div class="notice">' + FB.icon("wifi-off", "icon") + '<div class="grow">Sin conexión: se guarda acá y sale sola al volver.</div></div>' : "") +
      (S.err ? '<div class="notice error">' + FB.icon("circle-x", "icon") + '<div class="grow">No se pudo confirmar: se cortó la conexión con el servidor. <b>No se movió nada</b> y lo cargado sigue acá.</div><button class="btn sm" data-act="retry">Reintentar</button></div>' : "") +
      (block ? '<div class="t-detail" style="color:var(--error-text)">' + FB.icon("circle-alert", "icon-s") + " " + block + "</div>" : "") +
      (S.nothing && !block ? '<div class="t-detail fade-in" style="color:var(--error-text)">' + FB.icon("circle-alert", "icon-s") + " No hay nada para recibir: cargá cuánto llegó de al menos un producto.</div>" : "") +
      '<span class="spacer"></span>' + (!FIX ? '<span class="t-detail rg-saved">' + FB.icon("cloud-upload", "icon-s") + " Se guarda solo</span>" + '<button class="btn btn-plain" data-act="discard">' + FB.icon("trash-2", "icon-s") + "Descartar</button>" : "") + '<button class="btn btn-primary" data-act="confirm" data-key="C"' + (block ? " disabled" : "") + ">" + FB.icon("check", "icon-s") + label + "</button>" +
      '</div></div>';
    FB.decorate(s);
    var b;
    if ((b = $('[data-act="confirm"]', s))) b.addEventListener("click", confirm);
    if ((b = $('[data-act="retry"]', s))) b.addEventListener("click", function () { confirmMode = "ok"; S.err = null; confirm(); });
    if ((b = $('[data-act="discard"]', s))) b.addEventListener("click", discard);
  }
  function confirm() {
    var b = $('[data-act="confirm"]');
    // 11 · R5.16: hace falta algo que recibir; si no, se dice en el lugar y lo cargado no se pierde
    if (!FIX && !S.lines.some(function (l) { return (l.pid && num(l.got) > 0) || l.noProduct || (!l.pid && !l.pick); })) { S.nothing = true; renderSide(); return; }
    S.nothing = false;
    FB.busy(b, 900, off() ? "Guardando…" : "Confirmando…", function () {
      if (confirmMode === "fail" && !off()) { S.err = true; renderSide(); return; }
      S.done = true; render();
    });
  }
  function discard() {
    var d = FB.dialog({ size: "sm", icon: "trash-2", tone: "error", title: "Descartar lo cargado", body: '<p class="t-body" style="margin:0">Se borran los ' + S.lines.length + " renglones. No se movió nada del stock ni de la deuda.</p>",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Volver <span class="hint">Esc</span></button><button class="btn btn-danger" data-act="ok" data-key="D">Descartar</button>' });
    $('[data-act="ok"]', d.el).addEventListener("click", function () { d.close("ok"); FB.toast("Descartaste lo cargado", { ok: true }); setTimeout(function () { D.goWith("receive"); }, 700); });
  }
  function renderDone() {
    var m = summary(), s = D.sup(S.sup) || S.newSup, clients = S.lines.filter(function (l) { return l.client && num(l.got) > 0; });
    $("[data-main]").innerHTML = '<div class="card"><div class="card-body rg-done"><div class="badge ok">' + FB.icon("circle-check", "icon-xl") + '</div><div class="t-title">' + (off() ? "Quedó guardada en este dispositivo" : FIX ? "Corregiste la compra N.º " + FIX.id : "Recibiste " + m.recv.length + (m.recv.length === 1 ? " producto de " : " productos de ") + FB.esc(s.name)) + "</div>" +
      '<p class="t-body">' + (off() ? "Sale sola cuando vuelva la conexión. Mientras tanto figura en «Recibir» como «Sin mandar»." : "Compra N.º " + (FIX ? FIX.id : "0469") + " · " + docName() + (S.number && S.doc !== "N" ? " " + S.number : "") + (m.bad.length ? " · " + m.bad.length + " a «Fallados»" : "") + (ORDER ? " · el pedido N.º " + ORDER.id + " quedó «" + (m.missing.length ? "Recibido en parte" : "Recibido") + "»" : "")) + "</p>" +
      (clients.length && !off() ? '<div class="rg-notify"><div class="t-section">Avisales que llegó lo suyo</div>' + clients.map(function (l) { var p = P(l); return '<div class="rg-notify-row">' + FB.icon("user-check", "icon") + '<span style="flex:1"><span class="t-row" style="display:block">' + D.customers[l.client] + '</span><span class="t-detail">' + FB.qty(num(l.got), p.unit) + " " + FB.esc(p.desc) + '</span></span><button class="btn sm btn-dark" data-wa="' + l.client + '" data-key="W">' + FB.icon("message-circle", "icon-s") + "Avisar por WhatsApp</button></div>"; }).join("") + "</div>" : "") +
      '<div class="rg-done-actions">' + (!off() ? '<button class="btn" data-act="see">' + FB.icon("receipt", "icon-s") + "Ver la compra</button>" : "") + '<button class="btn btn-primary" data-act="back" data-key="V">' + FB.icon("arrow-left", "icon-s") + "Volver a Recibir</button></div></div></div>";
    $("[data-side]").innerHTML = "";
    FB.decorate($("[data-main]"));
    $$("[data-wa]").forEach(function (b) { b.addEventListener("click", function () { b.outerHTML = '<span class="pill success">' + FB.icon("check", "icon-s") + "Se abrió WhatsApp</span>"; }); });
    var b;
    if ((b = $('[data-act="see"]'))) b.addEventListener("click", function () { D.goWith("purchase", "pu=" + (FIX ? FIX.id : "0467")); });
    $('[data-act="back"]').addEventListener("click", function () { D.goWith("receive"); });
  }

  /* ---------------- Armar y cablear ---------------- */
  function render() {
    if (S.done) { renderDone(); return; }
    var m = $("[data-main]");
    m.innerHTML = '<div class="rg-top' + (S.sup ? "" : " one") + '"><div class="rg-col">' + photoCard() + supCard() +
      (FIX ? '<div class="notice info">' + FB.icon("pencil", "icon") + '<div class="grow">Corregís la compra N.º ' + FIX.id + '</div><button class="help-q" data-help="Recibida el ' + FIX.date + " por " + D.person(FIX.by).name + '. Antes de confirmar ves, abajo, lo que cambia en el stock y en la deuda. Para dejarla sin efecto, se anula desde la compra." data-help-title="Corregir">?</button></div>' : "") + '</div><div class="rg-col">' + docCard() + "</div></div>" + linesCard();
    FB.decorate(m); wire(m); renderSide();
  }
  function wire(m) {
    var b, i;
    var si = $("#rg-sup", m); if (si) { si.addEventListener("input", function () { supSearch(si.value); }); si.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); var r = $("[data-supres] .result.is-marked"); if (r) r.dispatchEvent(new MouseEvent("mousedown")); } }); }
    if ((b = $('[data-act="chsup"]', m))) b.addEventListener("click", function () { S.sup = null; S.newSup = null; render(); $("#rg-sup").focus(); });
    $$("[data-useorder]", m).forEach(function (x) { x.addEventListener("click", function () { D.goWith("receive-goods", "rg=order&po=" + x.dataset.useorder); }); });
    if ((b = $('[data-act="phone"]', m))) b.addEventListener("click", function () {
      var d = FB.dialog({ size: "sm", icon: "smartphone", title: "Sacar con el celular", body: '<div style="display:grid;gap:12px;justify-items:center;text-align:center"><span class="rg-qr">' + FB.icon("qr-code", "icon-xl") + '</span><p class="t-body" style="margin:0">Escaneá el código con el celular vinculado y sacale la foto al comprobante. Aparece acá sola.</p></div>',
        foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-act="ok">Ya la saqué</button>' });
      $('[data-act="ok"]', d.el).addEventListener("click", function () { d.close("ok"); readPhoto(); });
    });
    if ((b = $('[data-act="file"]', m))) b.addEventListener("click", readPhoto);
    if ((b = $('[data-act="cancelread"]', m))) b.addEventListener("click", function () { S.reading = false; clearInterval(S.timer); render(); FB.toast("Cancelaste la lectura: seguí a mano"); });
    if ((b = $('[data-act="morephoto"]', m))) b.addEventListener("click", function () { S.photos++; render(); FB.toast("Sumaste la foto " + S.photos + " del mismo comprobante", { ok: true }); });
    $$("[data-kind]", m).forEach(function (x) { x.addEventListener("click", function () { S.doc = x.dataset.kind; render(); }); });
    var ni = $("#rg-num", m); if (ni) ni.addEventListener("change", function () { S.number = ni.value.trim(); render(); });
    $$("[data-money]", m).forEach(function (x) { x.addEventListener("change", function () { var v = x.value.trim(); S[x.dataset.money] = v === "" ? (x.dataset.money === "typedTotal" ? null : 0) : num(v); render(); }); });
    $$("[data-got]", m).forEach(function (x) { x.addEventListener("change", function () { setQ(+x.dataset.got, "got", x.value); }); x.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); var n = +x.dataset.got; setQ(n, "got", x.value); var nx = $('[data-got="' + (n + 1) + '"]'); if (nx) { nx.focus(); nx.select(); } else { var a = $("#rg-add"); if (a) a.focus(); } } }); });
    $$("[data-gotbox]", m).forEach(function (x) { x.addEventListener("change", function () { setQ(+x.dataset.gotbox, "gotBox", x.value); }); x.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); setQ(+x.dataset.gotbox, "gotBox", x.value); } }); });
    $$("[data-bstep]", m).forEach(function (x) { x.addEventListener("click", function () { var i = +x.dataset.bstep, l = S.lines[i], p = P(l), n = Math.max(0, Math.round(num(l.got) / p.box) + +x.dataset.d); if (n === 0 && !l.ordered) return; l.err = null; l.got = String(n * p.box); render(); }); });
    $$("[data-tounits]", m).forEach(function (x) { x.addEventListener("click", function () { var l = S.lines[+x.dataset.tounits]; l.units = true; render(); var f = $('[data-got="' + x.dataset.tounits + '"]'); if (f) { f.focus(); f.select(); } }); });
    $$("[data-toboxes]", m).forEach(function (x) { x.addEventListener("click", function () { var l = S.lines[+x.dataset.toboxes], p = P(l); l.units = false; if (l.got !== "") l.got = String(Math.ceil(num(l.got) / p.box) * p.box); render(); }); });
    $$("[data-broken]", m).forEach(function (x) { x.addEventListener("change", function () { setQ(+x.dataset.broken, "broken", x.value); }); });
    $$("[data-price]", m).forEach(function (x) { x.addEventListener("change", function () { S.lines[+x.dataset.price].price = num(x.value); render(); }); });
    $$("[data-rm]", m).forEach(function (x) { x.addEventListener("click", function () { var n = +x.dataset.rm, l = S.lines.splice(n, 1)[0]; render(); FB.toast("Quitaste el renglón", { ok: true, undo: function () { l.fresh = true; S.lines.splice(n, 0, l); render(); } }); }); });
    $$("[data-sector]", m).forEach(function (x) { x.addEventListener("click", function () { var l = S.lines[+x.dataset.sector]; D.pickSector({ title: "El sector de este producto", subtitle: P(l).desc, intro: "Se guarda en la ficha del producto. No hace falta otro permiso.", current: "", onPick: function (s2) { l.sector = s2 ? s2.id : null; render(); FB.toast(s2 ? "Va a " + s2.name : "Quedó «Sin sector»", { ok: true }); } }); }); });
    $$("[data-pick]", m).forEach(function (x) { x.addEventListener("click", function () { pickProduct(+x.dataset.pick); }); });
    $$("[data-nop]", m).forEach(function (x) { x.addEventListener("click", function () { var l = S.lines[+x.dataset.nop]; l.pick = false; l.noProduct = true; render(); FB.toast("Quedó «sin producto»: se une a su producto desde la compra", { ok: true, undo: function () { l.pick = true; l.noProduct = false; render(); } }); }); });
    var add = $("#rg-add", m);
    if (add) {
      add.addEventListener("input", function () { addSearch(add.value); });
      add.addEventListener("keydown", function (e) {
        var res = $("[data-addres]"); if (!res.classList.contains("is-open")) return;
        var items = $$(".result", res), cur = items.indexOf($(".result.is-marked", res));
        if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); e.stopPropagation(); cur = Math.max(0, Math.min(items.length - 1, cur + (e.key === "ArrowDown" ? 1 : -1))); items.forEach(function (x, j) { x.classList.toggle("is-marked", j === cur); }); }
        if (e.key === "Enter" && items[Math.max(0, cur)]) { e.preventDefault(); e.stopPropagation(); addLine(items[Math.max(0, cur)].dataset.pid); }
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); res.classList.remove("is-open"); }
      }, true);
    }
    if ((b = $('[data-act="scan"]', m))) b.addEventListener("click", function () { FB.scanner({ onCode: function () { var l = S.lines.filter(function (x) { return x.pid; })[0]; var p = P(l); l.got = fmtQ(num(l.got) + (p.box || 1)); l.fresh = true; render(); return p.desc + ": " + l.got + " " + p.unit; } }); });
    if ((b = $('[data-act="noprod"]', m))) b.addEventListener("click", noProduct);
  }
  function setQ(i, key, v) {
    var l = S.lines[i], p = P(l), unit = p ? p.unit : "un.";
    if (String(v).trim() === "") { l[key] = ""; l.err = null; render(); return; }
    var asBox = (key === "gotBox" || (key === "broken" && inBoxes(l)));
    var r = D.parseQty(v, asBox ? "un." : unit);
    if (r.error) { l.err = asBox && /entera/.test(r.error) ? "Van " + boxWord(p, 2) + " enteras: si no llegaron enteras, pasalo a unidades." : r.error; render(); return; }
    if (asBox) { r.value = r.value * p.box; if (key === "gotBox") key = "got"; }
    // 11 · R5.3: solo un renglón que vino del pedido puede quedar en 0 (es lo que no llegó y sigue esperando)
    if (key === "got" && r.value === 0 && !l.ordered) { l.err = "Si no llegó, quitá el renglón: el 0 vale solo en lo que vino del pedido."; render(); return; }
    if (key === "broken" && r.value > num(l.got)) { l.err = "Lo roto no puede ser más de lo que llegó."; render(); return; }
    l.err = null; l[key] = fmtQ(r.value); render();
  }
  function addSearch(text) {
    var res = $("[data-addres]");
    if (!text.trim()) { res.classList.remove("is-open"); return; }
    var hits = D.products.filter(function (p) { return D.matches(p, text) && !p.gone; }).slice(0, 6);
    res.innerHTML = (hits.length ? hits.map(function (p, j) { return '<div class="result' + (j === 0 ? " is-marked" : "") + '" data-pid="' + p.id + '">' + D.thumb(p) + '<div style="min-width:0"><div class="name">' + FB.esc(p.desc) + '</div><div class="meta">' + FB.esc(p.brand + " · " + p.code) + (p.sup !== S.sup ? " · lo vende otro proveedor" : "") + "</div></div><span></span></div>"; }).join("")
      : '<div class="results-empty">' + FB.icon("search", "icon") + "Ningún producto con «" + FB.esc(text) + "».</div>") +
      '<div class="results-foot">' + FB.icon("info", "icon-s") + "¿No está? Sumalo «sin producto» con Alt N.</div>";
    res.classList.add("is-open");
    $$(".result[data-pid]", res).forEach(function (r) { r.addEventListener("mousedown", function (e) { e.preventDefault(); addLine(r.dataset.pid); }); });
  }
  function addLine(pid) {
    var ex = S.lines.filter(function (l) { return l.pid === pid; })[0];
    if (ex) { ex.fresh = true; render(); var x = $('[data-got="' + S.lines.indexOf(ex) + '"]'); x.focus(); x.select(); FB.toast("Ya estaba en la lista: completá cuánto llegó"); return; }
    S.lines.push(line(pid, { fresh: true, notOrdered: !!ORDER })); render();
    var inp = $('[data-got="' + (S.lines.length - 1) + '"]'); if (inp) inp.focus();
  }
  function pickProduct(i) {
    var l = S.lines[i];
    var body = FB.h('<div style="display:grid;gap:10px"><div class="t-detail">La foto dice: <b>' + FB.esc(l.desc) + '</b></div><div class="dp-find"><label class="search" for="rg-pk"><i class="icon" data-icon="search"></i><input id="rg-pk" value="toma" autocomplete="off"></label></div><div data-pk style="display:grid;gap:6px"></div></div>');
    var d = FB.dialog({ size: "", icon: "search", title: "Elegir el producto", subtitle: "Para este renglón y, en adelante, para lo que diga lo mismo en las fotos de " + D.sup(S.sup).name, body: body, foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button>', focus: "#rg-pk" });
    function paint() {
      var t = $("#rg-pk", d.el).value, all = D.products.concat(Object.keys({ outlet: 1, socket: 1, plug: 1 }).map(D.anyProd));
      $("[data-pk]", d.el).innerHTML = all.filter(function (p) { return D.matches(p, t); }).slice(0, 5).map(function (p) { return '<button class="motive" data-pp="' + p.id + '">' + D.thumb(p) + '<span style="flex:1;text-align:left"><span class="t-row" style="display:block">' + FB.esc(p.desc) + '</span><span class="t-detail">' + FB.esc(p.brand + " · " + p.code) + "</span></span></button>"; }).join("") || '<div class="t-detail">Ninguno. Dejalo «sin producto» y unilo después.</div>';
      $$("[data-pp]", d.el).forEach(function (b) { b.addEventListener("click", function () { d.close("ok"); l.pid = b.dataset.pp; l.pick = false; var p = D.anyProd(l.pid); l.sector = p.sector || null; l.fresh = true; render(); FB.toast("Es " + p.desc, { ok: true }); }); });
    }
    $("#rg-pk", d.el).addEventListener("input", paint); paint();
  }
  function noProduct() {
    var body = FB.h('<div style="display:grid;gap:12px"><div class="field"><label for="np-d">Descripción</label><input id="np-d" class="input" placeholder="Como figura en el comprobante"><div class="error-text" data-e hidden></div></div>' +
      '<div class="field"><label for="np-q">Cuánto llegó</label><input id="np-q" class="input num" style="max-width:140px" placeholder="0"></div>' +
      '<div class="field"><label for="np-c">¿Es del pedido de un cliente? <span class="optional">opcional</span></label><select id="np-c" class="select"><option value="">No</option>' + Object.keys(D.customers).map(function (k) { return '<option value="' + k + '">' + D.customers[k] + "</option>"; }).join("") + "</select></div>" +
      '<div class="quieter">No suma stock <button class="help-q" data-help="Se une a su producto después, desde la compra.">?</button></div></div>');
    var d = FB.dialog({ size: "sm", icon: "plus", title: "Sumar un renglón sin producto", body: body, focus: "#np-d", foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-act="ok">Sumarlo</button>' });
    $('[data-act="ok"]', d.el).addEventListener("click", function () {
      var desc = $("#np-d", d.el).value.trim();
      if (!desc) { var e = $("[data-e]", d.el); e.innerHTML = FB.icon("circle-alert", "icon-s") + "Escribí qué es, como figura en el comprobante."; e.hidden = false; return; }
      d.close("ok"); S.lines.push(line(null, { desc: desc, got: $("#np-q", d.el).value || "1", noProduct: true, price: 0, client: $("#np-c", d.el).value || null, fresh: true })); render();
    });
  }

  document.addEventListener("fb:ready", function () {
    document.addEventListener("toggle", function (e) { var t = e.target; if (t.dataset && t.dataset.disc === "tot") S.totOpen = t.open; }, true);
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    render();
    var f = $("#rg-sup"); if (f) f.focus({ preventScroll: true });
    if (D.q.get("resume")) FB.toast("Retomaste lo que empezó Ana Gómez: 2 de 4 renglones cargados");
    $('[data-act="leave"]').addEventListener("click", function () { if (!FIX && S.lines.length) FB.toast("Quedó a medio cargar: la retomás desde «Recibir»", { icon: "hourglass" }); setTimeout(function () { D.goWith(FIX ? "purchase" : "receive", FIX ? "pu=" + FIX.id : ""); }, FIX ? 0 : 700); });
    FB.on(function () { render(); });
    D.urlState("rg", "Cómo empieza", "rg", [["order", "Contra el pedido N.º 0141"], ["blank", "Sin pedido, de cero"], ["photo", "Leída de la foto"], ["correct", "Corregir la compra N.º 0467"]]);
    D.urlState("rg-photo", "La lectura de la foto", "photo", [["ok", "Lee bien"], ["fail", "No se pudo leer"], ["limit", "Tope del mes"], ["nokey", "Sin clave configurada"]]);
    D.urlState("rg-confirm", "Al confirmar", "confirm", [["ok", "Sale bien"], ["fail", "Falla"]]);
    D.permState([["costs,supplierDebt", "Sin «Ver costos» ni la deuda"]]);
  });
})();
