/* Recibir mercadería en el celular (11 · pantalla 5, secciones 5 a 7). Para una mano, por pasos y en el orden de
   screens.md (R5.13): 1 de quién es, 2 la foto, 3 el comprobante, 4 los renglones de a uno, 5 escanear lo que llegó y
   6 confirmar. Arriba, en qué paso va; abajo, a mano del pulgar, «Atrás» y «Siguiente».
   Estados: ?rg=order&po=0141 (&resume=1) | blank | photo | correct&pu=0467 · ?photo=ok|fail|limit|nokey ·
   ?confirm=ok|fail. */
(function () {
  "use strict";
  var D = window.DEPOT, PD = window.PD;
  var mode = D.q.get("rg") || "order";
  var photoMode = D.q.get("photo") || "ok";
  var confirmMode = D.q.get("confirm") || "ok";
  var ORDER = mode === "order" ? D.order(D.q.get("po") || "0141") : null;
  var FIX = mode === "correct" ? D.purchase(D.q.get("pu") || "0467") : null;

  function line(pid, o) { var p = D.anyProd(pid); return Object.assign({ pid: pid, got: "", broken: "", price: p ? p.cost : 0, sector: p ? p.sector : null }, o || {}); }
  var S = { sup: null, doc: "A", number: "", date: "08/12/2026", lines: [], photos: 0, reading: false, done: false, typedTotal: null, other: 0, disc: 0, err: null, newSup: null, supText: "", step: 0, cur: 0, dir: 1 };
  function loadPhoto() {
    S.sup = "ele"; S.photos = 1; S.number = "0004-00018870"; S.other = 2100; S.newSup = null;
    S.lines = [
      line("cable", { got: "200", price: 720, fromPhoto: true }),
      line("insul", { got: "20", fromPhoto: true }),
      line("switch", { got: "12", fromPhoto: true, review: true }),
      line(null, { desc: "TOMA EXT 2P+T IP44 BCO", got: "6", price: 2900, pick: true, fromPhoto: true }),
      line("plug", { got: "24", fromPhoto: true, sector: null })
    ];
    S.typedTotal = Math.round((S.lines.reduce(function (a, l) { return a + (l.price || 0) * (parseFloat(l.got) || 0); }, 0)) * 1.21) + S.other - 1200;
  }
  if (ORDER) {
    S.sup = ORDER.sup; S.number = "0002-00010644";
    S.lines = ORDER.lines.filter(function (l) { return l.got < l.qty; }).map(function (l) { return line(l.pid, { ordered: l.qty, missing: l.qty - l.got, client: l.client }); });
    if (D.q.get("resume")) { S.lines[0].got = "12"; S.lines[1].got = "20"; }
  } else if (mode === "photo") loadPhoto();
  else if (FIX) {
    S.sup = FIX.sup; S.doc = FIX.type; S.number = FIX.number; S.date = FIX.date + "/2026"; S.other = FIX.other; S.typedTotal = FIX.total;
    S.lines = FIX.lines.map(function (l) { return line(l.pid, { got: String(l.got), price: l.price, notOrdered: l.notOrdered, was: l.got }); });
  }
  /* Los pasos (11 · R5.13): primero la foto, de la que sale el proveedor; sin foto, se elige. Corregir una compra no lleva foto */
  var STEPS = [["photo", "La foto"], ["sup", "De quién es"], ["doc", "El comprobante"], ["lines", "Lo que llegó"], ["scan", "Escanear"], ["confirm", "Confirmar"]].filter(function (s) { return !(FIX && s[0] === "photo"); });
  function stepIndex(id) { for (var i = 0; i < STEPS.length; i++) if (STEPS[i][0] === id) return i; return 0; }
  S.step = stepIndex(D.q.get("resume") || mode === "photo" ? "lines" : FIX ? "doc" : "photo");
  if (D.q.get("resume")) S.cur = 2;
  if (FIX) { document.body.dataset.title = "Corregir la compra"; document.body.dataset.back = "Compra|purchase"; }

  PD.scaffold({ head: PD.MORE_BTN, bar: '<div class="rg-bar" data-bar></div>', main: '<div class="rg-steps" data-steps></div><div class="rg-body" data-body></div>' });

  var FB, $, $$;
  function costs() { return D.can("costs") || D.can("supplierDebt"); }
  function off() { return FB.offline(); }
  function P(l) { return l.pid ? D.anyProd(l.pid) : null; }
  function supOf() { return D.sup(S.sup) || S.newSup; }
  function num(v) { if (v === "" || v == null) return 0; var n = parseFloat(String(v).replace(/\./g, "").replace(",", ".")); return isNaN(n) ? 0 : n; }
  function boxW(p, c) { return p.boxName ? p.boxName + (c === 1 ? "" : "s") : c === 1 ? "caja" : "cajas"; }
  function fmtQ(n) { return String(Math.round(n * 100) / 100).replace(".", ","); }
  function net() { return S.lines.reduce(function (a, l) { return a + (l.price || 0) * num(l.got); }, 0); }
  function vat() { return Math.round(net() * 0.21); }
  function cmp(l) { return S.disc && net() ? Math.round(l.price * (1 - S.disc / net())) : l.price; }
  function computed() { return net() - S.disc + vat() + S.other; }
  function docName() { return S.doc === "R" ? "remito" : S.doc === "N" ? "sin comprobante" : "Factura " + S.doc; }
  function stepId() { return STEPS[S.step][0]; }

  /* ---------------- Arriba: en qué paso va ---------------- */
  function renderSteps() {
    var el = $("[data-steps]");
    if (S.done) { el.innerHTML = ""; return; }
    el.innerHTML = FB.track(STEPS.length, S.step, ' data-act="steps" aria-label="Ir a un paso"') +
      '<div class="rg-where"><span class="t-label">Paso ' + (S.step + 1) + " de " + STEPS.length + '</span><span class="t-section">' + STEPS[S.step][1] + "</span>" +
      (S.sup && stepId() !== "sup" ? '<span class="t-detail rg-who">' + FB.esc(supOf().name) + (ORDER ? " · pedido N.º " + ORDER.id : FIX ? " · compra N.º " + FIX.id : " · sin pedido") + "</span>" : "") + "</div>";
    $('[data-act="steps"]', el).addEventListener("click", stepsMenu);
  }
  function stepsMenu() {
    FB.menu({ title: "Ir a un paso", subtitle: S.sup ? supOf().name : "Recibir mercadería", items: STEPS.map(function (s, i) {
      return { icon: i < S.step ? "circle-check" : i === S.step ? "circle-dot" : "circle", label: (i + 1) + ". " + s[1], disabled: !S.sup && i > stepIndex("sup"), why: !S.sup && i > stepIndex("sup") ? "Primero, de quién es" : null, onClick: function () { go(i); } };
    }) });
  }
  function go(i, cur) {
    if (i < 0 || i >= STEPS.length) return;
    S.dir = i >= S.step ? 1 : -1; S.step = i; if (cur != null) S.cur = cur; render(true);
    window.scrollTo(0, 0);
  }

  /* ---------------- 1. De quién es ---------------- */
  function supStep() {
    if (S.sup) {
      var s = supOf(), waiting = ORDER || FIX ? [] : D.orders.filter(function (o) { return o.sup === S.sup && (o.status === "sent" || o.status === "partial"); });
      return '<section class="card rg-card"><div class="rg-sup"><span class="tile">' + FB.icon(S.newSup ? "user-plus" : "truck", "icon") + '</span><span class="grow"><span class="t-section">' + FB.esc(s.name) + '</span><span class="t-detail">' + s.phone + " · plazo " + D.termLabel(s.term).toLowerCase() + "</span></span>" +
        (!ORDER && !FIX ? '<button class="btn sm btn-soft" data-act="chsup">Cambiar</button>' : "") + "</div>" +
        '<div class="pills">' + (S.newSup ? '<span class="pill success">' + FB.icon("user-plus", "icon-s") + "Proveedor nuevo</span>" : "") + (ORDER ? '<span class="pill pine">' + FB.icon("clipboard-list", "icon-s") + "Contra el pedido N.º " + ORDER.id + "</span>" : FIX ? '<span class="pill outline">' + FB.icon("pencil", "icon-s") + "Compra N.º " + FIX.id + "</span>" : '<span class="pill outline">Sin pedido</span>') + "</div>" +
        (waiting.length && !off() ? '<div class="notice info">' + FB.icon("clipboard-list", "icon") + '<div class="grow">Tiene ' + (waiting.length === 1 ? "un pedido que espera" : waiting.length + " pedidos que esperan") + ": " + waiting.map(function (o) { return "N.º " + o.id + " (" + o.days + " días)"; }).join(", ") + '. ¿Es de ese?<div class="actions"><button class="btn sm" data-useorder="' + waiting[0].id + '">Recibir contra el N.º ' + waiting[0].id + "</button></div></div></div>" : "") +
        (FIX ? '<div class="notice info">' + FB.icon("pencil", "icon") + '<div class="grow">La recibió ' + D.person(FIX.by).name.split(" ")[0] + " el " + FIX.date + '</div><button class="help-q" data-help="Antes de confirmar ves lo que cambia en el stock y en la deuda." data-help-title="Corregir">?</button></div>' : "") + "</section>";
    }
    var t = D.norm(S.supText), hits = D.suppliers.filter(function (s) { return !t || D.norm(s.name).indexOf(t) >= 0; }), exact = t && D.suppliers.filter(function (s) { return D.norm(s.name) === t; })[0];
    return '<p class="t-detail" style="margin:0 2px 10px">Sin foto, elegí de quién es.</p>' +
      '<div class="field rg-supfind"><label for="rg-sup">El proveedor</label><label class="search" for="rg-sup"><i class="icon" data-icon="search"></i><input id="rg-sup" value="' + FB.esc(S.supText) + '" placeholder="Buscalo o escribí uno nuevo" autocomplete="off" enterkeyhint="search"></label>' +
      (exact ? '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + "«" + FB.esc(exact.name) + "» ya existe: elegilo de la lista.</div>" : "") + "</div>" +
      '<div class="opts">' + hits.map(function (s) { return '<button class="opt" data-sup="' + s.id + '"><span class="tile">' + FB.icon("truck", "icon") + '</span><span class="grow"><span class="t-row">' + s.name + '</span><span class="t-detail">' + s.phone + " · " + D.termLabel(s.term) + "</span></span></button>"; }).join("") +
      (S.supText && !exact ? '<button class="opt" data-newsup><span class="tile action">' + FB.icon("user-plus", "icon") + '</span><span class="grow"><span class="t-row">Dar de alta «' + FB.esc(S.supText) + '»</span><span class="t-detail">Proveedor nuevo, de contado. Su ficha se completa después.</span></span></button>' : "") + "</div>";
  }

  /* ---------------- 2. La foto (sección 7) ---------------- */
  function photoStep() {
    var why = off() ? "Sin conexión la foto no se lee: cargalo a mano." : photoMode === "limit" ? "Se llegó al tope de fotos leídas de este mes: cargalo a mano." : photoMode === "nokey" ? "La lectura de fotos no está configurada: cargalo a mano. La configura el administrador." : null;
    if (S.reading) return '<section class="card rg-card rg-reading"><div class="rg-shot is-reading"><span class="beam"></span>' + FB.icon("file-text", "icon-xl") + '</div><div class="t-row">Leyendo la foto…</div><div class="meter"><b style="transform:scaleX(' + S.reading + ')"></b></div><div class="t-detail">El proveedor, el comprobante, los renglones y los totales.</div><button class="btn block" data-act="cancelread">Cancelar y seguir a mano</button></section>';
    if (S.photos) return '<section class="card rg-card"><div class="rg-photos">' + Array.apply(null, { length: S.photos }).map(function (_, i) { return '<span class="rg-shot sm">' + FB.icon("file-text", "icon-l") + "<small>Foto " + (i + 1) + "</small></span>"; }).join("") + "</div>" +
      '<div class="t-row">' + (S.photos === 1 ? "Una foto leída" : S.photos + " fotos del mismo comprobante") + '</div><div class="t-detail">Lo que no se reconoció queda marcado en los renglones: revisalo antes de confirmar.</div>' +
      '<button class="btn block" data-act="morephoto">' + FB.icon("camera", "icon-s") + "Sumar otra foto del mismo</button></section>";
    return '<section class="card rg-card rg-photo"><div class="rg-shot">' + FB.icon("receipt", "icon-xl") + '</div><p class="t-detail" style="margin:0;text-align:center">Opcional <button class="help-q" data-help="De la foto salen el proveedor, el comprobante, los renglones y los totales. Sin foto, elegís el proveedor y cargás a mano." data-help-title="La foto">?</button></p>' +
      (S.photoErr ? '<div class="notice error">' + FB.icon("circle-alert", "icon") + '<div class="grow">' + S.photoErr + "</div></div>" : why ? '<div class="notice">' + FB.icon(off() ? "wifi-off" : "info", "icon") + '<div class="grow">' + why + "</div></div>" : "") +
      '<button class="btn btn-dark lg block" data-act="camera"' + (why ? " disabled" : "") + ">" + FB.icon("camera", "icon") + 'Sacar foto</button><button class="btn block" data-act="gallery"' + (why ? " disabled" : "") + ">" + FB.icon("image", "icon-s") + "Galería o PDF</button></section>";
  }
  function readPhoto() {
    S.photoErr = null; S.reading = 0.1; renderBody(); renderBar();
    var steps = [0.35, 0.6, 0.85, 1], i = 0;
    S.timer = setInterval(function () {
      if (!S.reading) { clearInterval(S.timer); return; }
      S.reading = steps[i++]; var b = $(".rg-reading .meter b"); if (b) b.style.transform = "scaleX(" + S.reading + ")";
      if (i === steps.length) {
        clearInterval(S.timer);
        setTimeout(function () {
          S.reading = false;
          if (photoMode === "fail") { S.photoErr = "No se pudo leer: salió movida o no se ve entero. Probá con otra o cargalo a mano."; renderBody(); renderBar(); FB.vibrate([10, 40, 10]); return; }
          var had = S.photos; loadPhoto(); S.photos = had + 1; FB.vibrate(12);
          FB.toast("Se leyó: " + supOf().name + ", " + S.lines.length + " renglones", { ok: true });
          go(stepIndex("sup"));
        }, 350);
      }
    }, 450);
  }
  function camera() {
    if (FB.offline()) return;
    FB.sheet({ title: "Sacar foto", subtitle: "Del comprobante entero, derecho y con luz", icon: "camera",
      body: '<div class="rg-cam"><div class="rg-cam-view"><span class="corner tl"></span><span class="corner tr"></span><span class="corner bl"></span><span class="corner br"></span>' + FB.icon("receipt", "icon-xl") + '</div><p class="t-detail" style="margin:0;text-align:center">Maqueta: tocá el disparador</p></div>',
      foot: '<button class="rg-shutter" data-a="shoot" aria-label="Sacar la foto"><span></span></button>' }).el.querySelector('[data-a="shoot"]').addEventListener("click", function () {
      var s = this.closest(".sheet"); FB.vibrate(10); FB.$("[data-close]", s).click(); setTimeout(readPhoto, 280);
    });
  }

  /* ---------------- 3. El comprobante (sección 6) ---------------- */
  function docStep() {
    var s = supOf(), kinds = [["A", "Factura A"], ["B", "Factura B"], ["C", "Factura C"], ["R", "Remito"], ["N", "Sin comprobante"]];
    var dup = S.number === "0001-00004509" && S.sup === "bul";
    var html = '<section class="card rg-card">' + (S.photos ? '<span class="pill pine">' + FB.icon("sparkles", "icon-s") + "Leído de la foto</span>" : "") +
      '<div class="rg-kinds" role="radiogroup" aria-label="Qué trajo">' + kinds.map(function (k) { return '<button class="opt' + (S.doc === k[0] ? " is-selected" : "") + '" role="radio" aria-checked="' + (S.doc === k[0]) + '" data-kind="' + k[0] + '"><span class="radio"></span><span class="grow"><span class="t-row">' + k[1] + "</span></span></button>"; }).join("") + "</div>";
    if (S.doc !== "N") {
      html += '<div class="field' + (dup ? " is-invalid" : "") + '"><label for="rg-num">Número</label><input id="rg-num" class="input num" inputmode="numeric" value="' + S.number + '" placeholder="0001-00001234">' +
        (dup ? '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + 'Ya está en la compra N.º 0465, del 28/11. <a class="link" href="#" data-pu="0465">Abrirla</a></div>' : "") + "</div>" +
        '<div class="rg-two"><div class="field"><label for="rg-date">Fecha</label><input id="rg-date" class="input num" inputmode="numeric" value="' + S.date + '"></div>' +
        (S.doc !== "R" ? '<div class="field"><label>Plazo</label><div class="input rg-ro">' + D.termLabel(s.term) + '</div><div class="help">' + (s.term ? "Vence el " + (s.term === 30 ? "07/01" : "06/02") : "Vence hoy") + "</div></div>" : "") + "</div>";
    } else html += '<p class="t-detail" style="margin:0">Sin comprobante: suma el stock y no suma deuda.</p>';
    html += "</section>";
    if (costs() && S.doc !== "R" && S.doc !== "N") {
      var diff = S.typedTotal != null ? S.typedTotal - computed() : 0;
      html += '<section class="card rg-card"><div class="t-section">Los importes</div><div class="acc">' +
        '<div class="acc-line"><span>Neto de los renglones</span><span class="v num">' + PD.cents(net()) + "</span></div>" +
        '<div class="acc-line"><span>Descuento al pie</span><span class="v"><input class="input num rg-money" inputmode="decimal" data-money="disc" value="' + (S.disc ? FB.thousands(S.disc) : "") + '" placeholder="0"></span></div>' +
        '<div class="acc-line"><span>IVA 21 %</span><span class="v num">' + PD.cents(vat()) + "</span></div>" +
        '<div class="acc-line"><span>Otros impuestos y percepciones</span><span class="v"><input class="input num rg-money" inputmode="decimal" data-money="other" value="' + (S.other ? FB.thousands(S.other) : "") + '" placeholder="0"></span></div>' +
        '<div class="acc-line tot"><span>Total del comprobante</span><span class="v"><input class="input num rg-money" inputmode="decimal" data-money="typedTotal" value="' + (S.typedTotal != null ? FB.thousands(S.typedTotal) : "") + '" placeholder="' + FB.thousands(computed()) + '"></span></div></div>' +
        (S.disc ? '<p class="quieter" style="margin:0">Descuento repartido: ' + String(Math.round(S.disc / net() * 1000) / 10).replace(".", ",") + ' % <button class="help-q" data-help="Cada precio se compara con la lista con el descuento repartido; lo ves en cada renglón." data-help-title="Descuento">?</button></p>' : "") +
        (S.typedTotal != null && Math.abs(diff) >= 1 ? '<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<div class="grow"><b>El total no da por ' + FB.money(Math.abs(diff), { decimals: 2 }) + '</b></div><button class="help-q" data-help="' + "El comprobante dice " + FB.money(S.typedTotal, { decimals: 2 }) + " y los renglones suman " + FB.money(computed(), { decimals: 2 }) + ". Revisá precios y cantidades; si está bien, se confirma igual y se guarda la diferencia." + '" data-help-title="El total no da">?</button></div>' : "") + "</section>";
    }
    return html;
  }

  /* ---------------- 4. Los renglones, de a uno ---------------- */
  function lineMarks(l, p) {
    var m = [];
    if (l.pick) m.push('<span class="pill error">' + FB.icon("circle-help", "icon-s") + "elegí el producto</span>");
    if (l.noProduct) m.push('<span class="pill outline">sin producto</span>');
    if (l.review) m.push('<span class="pill urgent">' + FB.icon("eye", "icon-s") + "revisalo</span>");
    if (l.notOrdered || (ORDER && !l.ordered)) m.push('<span class="pill outline">no pedido</span>');
    if (l.client) m.push('<span class="pill pine">' + FB.icon("user-check", "icon-s") + "para " + D.customers[l.client] + "</span>");
    if (costs() && p && l.price && p.cost && cmp(l) !== p.cost) m.push('<span class="pill urgent">' + FB.icon("trending-up", "icon-s") + (cmp(l) > p.cost ? "más caro" : "más barato") + " que la lista</span>");
    return m.join("");
  }
  function linesStep() {
    if (!S.lines.length) return '<section class="card">' + PD.empty("package-plus", "Todavía no hay renglones <button class=\"help-q\" data-help=\"Buscá o escaneá lo que llegó, o sacale la foto al comprobante.\" aria-label=\"Cómo se llena\">?</button>", "") + "</section>" + addButtons();
    if (S.cur >= S.lines.length) S.cur = S.lines.length - 1;
    var i = S.cur, l = S.lines[i], p = P(l), sec = p ? D.sector(l.sector) : null, unit = p ? p.unit : "un.";
    if (p && p.box && l.inUnits === undefined) l.inUnits = !!(num(l.got) % p.box || num(l.broken) % p.box);
    var bx = !!(p && p.box && !l.inUnits), inBx = function (v) { return v === "" ? "" : fmtQ(num(v) / p.box); };
    var nb = bx ? num(l.got) / p.box : 0;
    var html = '<div class="rg-nav"><button class="btn btn-icon btn-soft" data-act="prev"' + (i ? "" : " disabled") + ' aria-label="Renglón anterior">' + FB.icon("chevron-left", "icon") + '</button><button class="rg-pos" data-act="all"><span class="t-row">Renglón ' + (i + 1) + " de " + S.lines.length + '</span><span class="t-detail">' + S.lines.filter(function (x) { return num(x.got) > 0; }).length + " con cantidad · ver todos</span></button>" +
      '<button class="btn btn-icon btn-soft" data-act="next"' + (i < S.lines.length - 1 ? "" : " disabled") + ' aria-label="Renglón siguiente">' + FB.icon("chevron-right", "icon") + "</button></div>";
    html += '<section class="card rg-card rg-line' + (l.fresh ? " dp-row is-fresh" : "") + '" data-line="' + i + '">' +
      '<div class="rg-prod">' + (p ? D.thumb(p, "lg") : '<span class="thumb lg rg-nothumb">' + FB.icon(l.pick ? "circle-help" : "package", "icon-l") + "</span>") +
      '<div class="grow"><div class="t-section clamp-2">' + FB.esc(p ? p.desc : l.desc) + '</div><div class="t-detail">' + (p ? FB.esc(p.brand + " · " + p.code) + (p.box ? " · de a " + p.box : "") : l.pick ? "La foto no lo reconoció" : "Sin producto: no suma stock") + "</div></div>" +
      '<button class="btn btn-icon btn-plain" data-act="linemenu" aria-label="Más acciones del renglón">' + FB.icon("ellipsis", "icon") + "</button></div>" +
      (lineMarks(l, p) ? '<div class="pills">' + lineMarks(l, p) + "</div>" : "") +
      (l.pick ? '<div class="notice error">' + FB.icon("circle-help", "icon") + '<div class="grow">La foto dice «' + FB.esc(l.desc) + '». ¿Qué producto es?<div class="actions"><button class="btn sm btn-dark" data-act="pick">Elegir el producto</button><button class="btn sm" data-act="nop">Dejarlo sin producto</button></div></div></div>' : "") +
      (ORDER && l.ordered ? '<dl class="facts rg-facts"><dt>Pedido</dt><dd class="num">' + FB.qty(l.ordered, unit) + "</dd><dt>Falta</dt><dd class=\"num\">" + FB.qty(l.missing, unit) + "</dd></dl>" : "") +
      '<div class="field"><label for="rg-got">Llegó</label><div class="qty-big rg-qty"><button class="btn btn-soft btn-icon lg" data-step="got:-1" aria-label="Menos">' + FB.icon("minus", "icon") + '</button><input id="rg-got" class="input num' + (l.errGot ? " is-invalid" : "") + '" data-q="got" inputmode="' + (bx ? "numeric" : "decimal") + '" value="' + (bx ? inBx(l.got) : l.got) + '" placeholder="0" aria-label="' + (bx ? "Cuántas cajas llegaron" : "Cuánto llegó") + '"><span class="unit">' + (bx ? boxW(p, nb) : unit) + "</span>" + '<button class="btn btn-soft btn-icon lg" data-step="got:1" aria-label="Más">' + FB.icon("plus", "icon") + "</button></div>" +
      (l.errGot ? '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + l.errGot + "</div>" : "") +
      (bx ? '<div class="help rg-units">' + (num(l.got) ? "<b>" + FB.qty(num(l.got), unit) + "</b> · " + boxW(p, 2) + " de " + p.box : boxW(p, 2).replace(/^./, function (c) { return c.toUpperCase(); }) + " de " + p.box + ": + y − suman de a una") + '<button class="btn sm btn-plain" data-act="tounits">Llegó suelto</button></div>' :
        p && p.box ? '<div class="help rg-units">En ' + unit + " (viene de a " + p.box + ")" + (num(l.got) % p.box || num(l.broken) % p.box ? "" : '<button class="btn sm btn-plain" data-act="toboxes">En cajas</button>') + "</div>" : "") + "</div>" +
      '<div class="rg-row2"><div class="field"><label for="rg-broken">Roto</label><div class="qty rg-broken"><button data-step="broken:-1" aria-label="Menos">' + FB.icon("minus", "icon-s") + '</button><input id="rg-broken" class="num" data-q="broken" inputmode="decimal" value="' + (bx ? inBx(l.broken) : l.broken) + '" placeholder="0" aria-label="' + (bx ? "Cuántas cajas llegaron rotas" : "Cuánto llegó roto") + '"><button data-step="broken:1" aria-label="Más">' + FB.icon("plus", "icon-s") + "</button></div>" +
      (l.errBroken ? '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + l.errBroken + "</div>" : num(l.broken) ? '<div class="help">' + (bx ? FB.qty(num(l.broken), unit) + " a «Fallados»" : "Va a «Fallados»") + "</div>" : bx ? '<div class="help">En cajas</div>' : "") + "</div>" +
      (costs() ? '<div class="field"><label for="rg-price">Precio c/u</label><div class="input-group"><span class="affix">$</span><input id="rg-price" class="input num" inputmode="decimal" data-price value="' + (l.price ? FB.thousands(l.price) : "") + '" placeholder="0"></div>' + (p && p.cost ? '<div class="help">Lista ' + PD.cents(p.cost) + (S.disc ? " · con desc. " + PD.cents(cmp(l)) : "") + "</div>" : "") + "</div>" : "") + "</div>" +
      (p ? '<button class="st-row rg-sector" data-act="sector"><span class="lbl">Sector</span><span class="val">' + (sec ? sec.name : '<span class="pill outline">Sin sector · elegir</span>') + "</span>" + FB.icon("chevron-right", "icon-s chev") + "</button>" : "") +
      "</section>" + addButtons();
    S.lines.forEach(function (x) { delete x.fresh; });
    return html;
  }
  function addButtons() {
    return '<div class="rg-add"><button class="btn" data-act="addsearch">' + FB.icon("search", "icon-s") + 'Sumar un renglón</button><button class="btn" data-act="noprod">' + FB.icon("plus", "icon-s") + "Sin producto</button></div>";
  }
  function allLines() {
    var s = FB.sheet({ title: "Los renglones", subtitle: S.lines.length + " · tocá uno para ir", icon: "list", size: "tall",
      body: '<div class="list">' + S.lines.map(function (l, i) {
        var p = P(l), u = p ? p.unit : "un.";
        return '<button class="item' + (p ? " has-thumb" : "") + '" data-go-line="' + i + '">' + (p ? D.thumb(p, "sm") : "") + '<span class="main"><span class="t-row clamp-2">' + FB.esc(p ? p.desc : l.desc) + '</span><span class="t-detail">' + (l.pick ? "elegí el producto" : l.noProduct ? "sin producto" : ORDER && l.missing ? "falta " + FB.qty(l.missing, u) : "") + '</span></span><span class="end"><span class="num rg-gotv' + (num(l.got) ? "" : " is-zero") + '">' + (num(l.got) ? FB.qty(num(l.got), u) : "—") + "</span>" + (num(l.broken) ? '<small class="t-detail">' + fmtQ(num(l.broken)) + " roto</small>" : "") + "</span></button>";
      }).join("") + "</div>" });
    FB.decorate(s.el);
    $$("[data-go-line]", s.el).forEach(function (b) { b.addEventListener("click", function () { s.close("ok"); go(stepIndex("lines"), +b.dataset.goLine); }); });
  }
  function lineMenu() {
    var l = S.lines[S.cur], p = P(l);
    FB.menu({ title: p ? p.desc : l.desc, items: [
      !p ? { icon: "search", label: "Elegir el producto", onClick: function () { pickProduct(S.cur); } } : null,
      l.pick ? { icon: "file-text", label: "Dejarlo sin producto", onClick: function () { noProd(S.cur); } } : null,
      !p && !l.pick ? { icon: "user-check", label: l.client ? "Es para " + D.customers[l.client] : "¿Es del pedido de un cliente?", sub: "De los que pidieron por descripción", onClick: function () { pickClient(l); } } : null,
      p ? { icon: "pin", label: "Sector", sub: D.sector(l.sector) ? D.sector(l.sector).name : "Sin sector", onClick: function () { pickSector(l); } } : null,
      "sep",
      { icon: "trash-2", label: "Quitar el renglón", danger: true, onClick: removeLine }
    ] });
  }
  function removeLine() {
    var n = S.cur, l = S.lines.splice(n, 1)[0];
    if (S.cur >= S.lines.length) S.cur = Math.max(0, S.lines.length - 1);
    render();
    FB.toast("Quitaste el renglón", { ok: true, undo: function () { l.fresh = true; S.lines.splice(n, 0, l); S.cur = n; render(); } });
  }
  function setQ(key, v) {
    var l = S.lines[S.cur], p = P(l), unit = p ? p.unit : "un.", ek = key === "got" ? "errGot" : "errBroken";
    if (String(v).trim() === "") { l[key] = ""; l[ek] = null; renderBody(); renderBar(); return; }
    var bx = p && p.box && !l.inUnits;
    var r = bx ? (function () { var n = Number(String(v).replace(",", ".")); return isNaN(n) || n < 0 ? { error: "Va un número de cajas." } : n % 1 ? { error: "En cajas enteras. Si llegó una abierta, tocá «Llegó suelto»." } : { value: n * p.box }; })() : D.parseQty(v, unit);
    if (r.error) { l[ek] = r.error; renderBody(); return; }
    if (key === "broken" && r.value > num(l.got)) { l[ek] = "Lo roto no puede ser más de lo que llegó."; renderBody(); return; }
    l[ek] = null; l[key] = fmtQ(r.value); renderBody(); renderBar();
  }
  function stepQ(key, dir) {
    var l = S.lines[S.cur], p = P(l), bx = p && p.box && !l.inUnits, st = bx ? p.box : p ? Math.pow(10, -D.dec(p.unit)) : 1;
    var n = Math.max(0, Math.round((num(l[key]) + dir * st) * 100) / 100);
    if (key === "broken" && n > num(l.got)) { FB.vibrate([10, 40, 10]); return; }
    FB.vibrate(8); setQ(key, n ? (bx ? fmtQ(n / p.box) : fmtQ(n)) : "");
  }
  function pickSector(l) {
    PD.pickSector({ title: "El sector de este producto", subtitle: P(l).desc, intro: "Se guarda en la ficha del producto. No hace falta otro permiso.", current: l.sector || "", onPick: function (s2) { l.sector = s2 ? s2.id : null; renderBody(); FB.toast(s2 ? "Va a " + s2.name : "Quedó «Sin sector»", { ok: true }); } });
  }
  function pickProduct(i) {
    var l = S.lines[i], all = D.products.concat(["outlet", "socket", "plug"].map(D.anyProd));
    PD.pickFrom({ title: "Elegir el producto", subtitle: "Para este renglón y, en adelante, para lo que diga lo mismo en las fotos de " + supOf().name, icon: "search", search: "Descripción o código",
      intro: "La foto dice: <b>" + FB.esc(l.desc) + "</b>",
      items: all.filter(function (p) { return p && !p.gone; }).map(function (p) { return { value: p.id, label: p.desc, sub: p.brand + " · " + p.code, icon: "package" }; }),
      onPick: function (it) { l.pid = it.value; l.pick = false; var p = D.anyProd(l.pid); l.sector = p.sector || null; l.fresh = true; renderBody(); renderBar(); FB.toast("Es " + FB.esc(p.desc), { ok: true }); } });
  }
  function noProd(i) {
    var l = S.lines[i]; l.pick = false; l.noProduct = true; renderBody(); renderBar();
    FB.toast("Quedó «sin producto»: se une a su producto desde la compra", { ok: true, undo: function () { l.pick = true; l.noProduct = false; renderBody(); renderBar(); } });
  }
  function pickClient(l) {
    PD.pickFrom({ title: "¿Es del pedido de un cliente?", subtitle: "Pedidos por descripción que esperan", icon: "user-check", current: l.client || "",
      items: [{ value: "", label: "No, de ninguno" }].concat(Object.keys(D.customers).map(function (k) { return { value: k, label: D.customers[k], icon: "user" }; })),
      onPick: function (it) { l.client = it.value || null; renderBody(); FB.toast(it.value ? "Es para " + it.label + ": al confirmar, su pedido pasa a «Llegó»" : "No es de ningún cliente", { ok: true }); } });
  }
  function addSearch() {
    PD.pickFrom({ title: "Sumar un renglón", subtitle: "Buscá lo que llegó", icon: "search", search: "Descripción o código",
      items: D.products.filter(function (p) { return !p.gone; }).map(function (p) { return { value: p.id, label: p.desc, sub: p.brand + " · " + p.code + (p.sup !== S.sup ? " · lo vende otro proveedor" : ""), icon: "package" }; }),
      onPick: function (it) { addLine(it.value); } });
  }
  function addLine(pid, got) {
    var ex = S.lines.filter(function (l) { return l.pid === pid; })[0];
    if (ex) { ex.fresh = true; if (got) ex.got = fmtQ(num(ex.got) + got); go(stepIndex("lines"), S.lines.indexOf(ex)); if (!got) FB.toast("Ya estaba: completá cuánto llegó"); return ex; }
    var l = line(pid, { fresh: true, notOrdered: !!ORDER, got: got ? fmtQ(got) : "" }); S.lines.push(l);
    if (!got) go(stepIndex("lines"), S.lines.length - 1);
    return l;
  }
  function noProduct(code) {
    var s = FB.sheet({ title: "Sumar un renglón sin producto", subtitle: code ? "El código " + code + " no es de ningún producto" : "No suma stock: se une a su producto desde la compra", icon: "plus",
      body: '<div class="stack-lg"><div class="field"><label for="np-d">Descripción</label><input id="np-d" class="input" placeholder="Como figura en el comprobante" autocomplete="off"><div class="error-text" hidden></div></div>' +
        '<div class="field"><label for="np-q">Cuánto llegó</label><div class="qty-big"><input id="np-q" class="input num" inputmode="decimal" placeholder="1"><span class="unit">un.</span></div></div>' +
        '<div class="field"><label>¿Es del pedido de un cliente? <span class="optional">opcional</span></label><div class="opts">' + [["", "No"]].concat(Object.keys(D.customers).slice(0, 3).map(function (k) { return [k, D.customers[k]]; })).map(function (c, j) { return '<button class="opt' + (j ? "" : " is-selected") + '" data-cl="' + c[0] + '"><span class="radio"></span><span class="grow"><span class="t-row">' + c[1] + "</span></span></button>"; }).join("") + "</div></div></div>",
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary lg" data-a="ok">' + FB.icon("check", "icon") + "Sumarlo</button>" });
    FB.decorate(s.el);
    var client = "";
    $$("[data-cl]", s.el).forEach(function (b) { b.addEventListener("click", function () { client = b.dataset.cl; $$("[data-cl]", s.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); }); });
    setTimeout(function () { $("#np-d", s.el).focus(); }, 320);
    $('[data-a="ok"]', s.el).addEventListener("click", function () {
      var desc = $("#np-d", s.el).value.trim(), e = $(".error-text", s.el);
      if (!desc) { e.innerHTML = FB.icon("circle-alert", "icon-s") + "Escribí qué es, como figura en el comprobante."; e.hidden = false; $("#np-d", s.el).focus(); return; }
      s.close("ok"); S.lines.push(line(null, { desc: desc, got: $("#np-q", s.el).value || "1", noProduct: true, price: 0, client: client || null, fresh: true }));
      go(stepIndex("lines"), S.lines.length - 1);
    });
  }

  /* ---------------- 5. Escanear lo que llegó ---------------- */
  var CODES = { "7790112003401": "flex", "7790112003418": "teflon", "7790112003425": "silicone", "7790112003432": "faucet", "7791234560012": "nails", "7790045002210": "cable", "7790045002227": "insul", "7790045002234": "switch" };
  function codeOf(pid) { for (var k in CODES) if (CODES[k] === pid) return k; return null; }
  function scanStep() {
    var withQty = S.lines.filter(function (l) { return num(l.got) > 0; }).length;
    return '<section class="card rg-card rg-scan"><div class="rg-scan-ico">' + FB.icon("scan-barcode", "icon-xl") + '</div><div class="t-row" style="text-align:center">Escaneá cada cosa que llegó</div><p class="quiet" style="margin:0;text-align:center">Cada lectura suma ' + (S.lines.some(function (l) { var p = P(l); return p && p.box; }) ? "una caja o una unidad" : "una unidad") + ' <button class="help-q" data-help="Suma a su renglón, o lo agrega si no estaba. Un código que no es de ningún producto se carga «sin producto»." data-help-title="Escanear">?</button></p>' +
      '<button class="btn btn-dark lg block" data-act="scanrun">' + FB.icon("scan-barcode", "icon") + "Escanear lo que llegó</button></section>" +
      '<div class="po-lh"><span class="t-section">Cómo quedó</span><span class="t-detail">' + withQty + " de " + S.lines.length + " con cantidad</span></div>" +
      (S.lines.length ? '<div class="list">' + S.lines.map(function (l, i) {
        var p = P(l), u = p ? p.unit : "un.", short = ORDER && l.missing && num(l.got) < l.missing;
        return '<button class="item" data-go-line="' + i + '"><span class="main"><span class="t-row clamp-2">' + FB.esc(p ? p.desc : l.desc) + '</span>' + (ORDER && l.missing ? '<span class="t-detail">Faltaban ' + FB.qty(l.missing, u) + "</span>" : "") + '</span><span class="end"><span class="num rg-gotv' + (num(l.got) ? "" : " is-zero") + (short ? " is-short" : "") + (l.flash ? " flash-n" : "") + '">' + (num(l.got) ? FB.qty(num(l.got), u) : "—") + "</span></span>" + FB.icon("chevron-right", "icon chev") + "</button>";
      }).join("") + "</div>" : "");
  }
  function scanRun() {
    var sample = S.lines.filter(function (l) { return l.pid && codeOf(l.pid); }).map(function (l) { return codeOf(l.pid); });
    if (!sample.length) sample = ["7790045002210"];
    sample = [sample[0], sample[0]].concat(sample.slice(1, 2)).concat(["7791234560012", "7799999000017"]);
    var n = 0;
    FB.scanner({ title: "Escanear lo que llegó", continuous: true, hint: "Cada lectura suma a su renglón. Sigue abierta hasta que la cierres.", sample: function (i) { return sample[i % sample.length]; },
      onCode: function (code) {
        var pid = CODES[code];
        if (!pid) return { name: "Ningún producto tiene el código " + code, tone: "error", icon: "circle-help", actions: [{ label: "Cargarlo sin producto", fn: function () { noProduct(code); } }] };
        var p = D.anyProd(pid), st = p.box || 1, ex = S.lines.filter(function (l) { return l.pid === pid; })[0];
        n++;
        if (ex) { ex.got = fmtQ(num(ex.got) + st); ex.flash = true; return { name: p.desc, sub: "Renglón " + (S.lines.indexOf(ex) + 1) + " · lleva " + FB.qty(num(ex.got), p.unit) + (ex.missing ? " de " + FB.qty(ex.missing, p.unit) : ""), n: num(ex.got) }; }
        var l = addLine(pid, st); l.flash = true;
        return { name: p.desc, sub: "No estaba: se sumó" + (ORDER ? " como «no pedido»" : "") + " · " + FB.qty(st, p.unit), icon: "plus" };
      },
      onClose: function () { renderBody(); renderBar(); S.lines.forEach(function (l) { delete l.flash; }); if (n) FB.toast("Escaneaste " + n + (n === 1 ? " vez" : " veces"), { ok: true }); } });
  }

  /* ---------------- 6. Confirmar ---------------- */
  function summary() {
    return {
      recv: S.lines.filter(function (l) { return l.pid && num(l.got) > 0; }),
      bad: S.lines.filter(function (l) { return num(l.broken) > 0; }),
      nop: S.lines.filter(function (l) { return !l.pid && !l.pick; }),
      pick: S.lines.filter(function (l) { return l.pick; }),
      missing: ORDER ? S.lines.filter(function (l) { return l.missing && num(l.got) < l.missing; }) : []
    };
  }
  function blockOf() {
    var m = summary();
    return m.pick.length ? "Falta elegir el producto de " + (m.pick.length === 1 ? "un renglón" : m.pick.length + " renglones") + " (o dejarlo sin producto)." : S.lines.some(function (l) { return l.errGot || l.errBroken; }) ? "Hay una cantidad mal escrita." :
      !S.lines.some(function (l) { return (l.pid && num(l.got) > 0) || (!l.pid && !l.pick); }) ? "No hay nada para recibir: cargá cuánto llegó de al menos un producto." : null;
  }
  function total() { return S.typedTotal != null ? S.typedTotal : computed(); }
  function confirmLabel() {
    var m = summary(), debt = S.doc !== "R" && S.doc !== "N";
    return FIX ? "Corregir la compra" : off() ? "Guardar en este dispositivo" : debt && costs() ? "Recibir · suma " + FB.money(total(), { decimals: 2 }) + " a la deuda" : "Recibir " + m.recv.length + (m.recv.length === 1 ? " producto" : " productos");
  }
  function confirmStep() {
    var m = summary(), debt = S.doc !== "R" && S.doc !== "N", block = blockOf();
    var rows = [["package", m.recv.length + (m.recv.length === 1 ? " producto se recibe" : " productos se reciben"), "Suman stock", "lines"]];
    if (m.bad.length) rows.push(["triangle-alert", fmtQ(m.bad.reduce(function (a, l) { return a + num(l.broken); }, 0)) + " un. van a «Fallados»", "Rotos, para reclamarle", "lines"]);
    if (m.nop.length) rows.push(["file-text", m.nop.length + (m.nop.length === 1 ? " renglón sin producto" : " renglones sin producto"), "No suman stock", "lines"]);
    if (m.pick.length) rows.push(["circle-help", m.pick.length + (m.pick.length === 1 ? " renglón sin elegir" : " renglones sin elegir"), "Elegí el producto o dejalo sin producto", "lines", true]);
    if (ORDER) rows.push(["clipboard-list", m.missing.length ? "Falta" + (m.missing.length === 1 ? " 1 renglón" : "n " + m.missing.length + " renglones") + " del pedido" : "Llega todo el pedido", m.missing.length ? "Queda «Recibido en parte»" : "Queda «Recibido»", "scan"]);
    var html = '<section class="card"><div class="rg-sum">' + rows.map(function (r) {
      return '<button class="st-row" data-to="' + r[3] + '"><span class="tile ' + (r[4] ? "danger" : "muted") + '">' + FB.icon(r[0], "icon") + '</span><span class="lbl"><span class="t-row" style="display:block;color:var(--ink)">' + r[1] + '</span><span class="t-detail">' + r[2] + "</span></span>" + FB.icon("chevron-right", "icon-s chev") + "</button>";
    }).join("") + "</div></section>";
    html += '<section class="card rg-card"><dl class="facts"><dt>Proveedor</dt><dd>' + FB.esc(supOf().name) + "</dd><dt>Comprobante</dt><dd>" + docName() + (S.number && S.doc !== "N" ? '<br><span class="num t-detail">' + S.number + "</span>" : "") + "</dd>" +
      (debt && costs() && !FIX ? '<dt>Suma a la deuda</dt><dd class="num rg-debt">' + FB.money(total(), { decimals: 2 }) + "</dd>" : "") + "</dl>" +
      (S.typedTotal != null && Math.abs(S.typedTotal - computed()) >= 1 && costs() && debt ? '<div class="notice urgent">' + FB.icon("triangle-alert", "icon") + '<div class="grow">El total no da por ' + FB.money(Math.abs(S.typedTotal - computed()), { decimals: 2 }) + ": se guarda la diferencia.</div></div>" : "") + "</section>";
    if (FIX) {
      var ch = S.lines.filter(function (l) { return l.was != null && num(l.got) !== l.was; });
      html += '<div class="notice info">' + FB.icon("info", "icon") + '<div class="grow"><b>Lo que cambia</b><br>' + (ch.length ? ch.map(function (l) { var p = P(l), d = num(l.got) - l.was; return FB.esc(p.desc) + ": stock " + (d > 0 ? "+" : "") + fmtQ(d) + " " + p.unit; }).join("<br>") : "Nada en el stock.") + (costs() ? "<br>Deuda: " + FB.money(computed(), { decimals: 2 }) + " (era " + FB.money(FIX.total, { decimals: 2 }) + ")" : "") + "</div></div>";
    }
    if (off()) html += '<div class="notice">' + FB.icon("wifi-off", "icon") + '<div class="grow">Sin conexión · sale sola al volver</div><button class="help-q" data-help="Queda guardada en este celular y se manda sola cuando vuelve la conexión." data-help-title="Sin conexión">?</button></div>';
    if (S.err) html += '<div class="notice error">' + FB.icon("circle-x", "icon") + '<div class="grow">No se pudo confirmar: se cortó la conexión con el servidor. <b>No se movió nada</b> y lo cargado sigue acá.<div class="actions"><button class="btn sm" data-act="retry">Reintentar</button></div></div></div>';
    if (block) html += '<p class="error-text rg-block">' + FB.icon("circle-alert", "icon-s") + block + "</p>";
    if (!FIX) html += '<p class="t-detail rg-saved">' + FB.icon("cloud-upload", "icon-s") + ' Se guarda solo <button class="help-q" data-help="Si salís, queda «a medio cargar» en Recibir para retomarla." data-help-title="Se guarda solo">?</button></p>';
    return html;
  }
  function confirm(b) {
    FB.busy(b, 900, off() ? "Guardando…" : "Confirmando…", function () {
      if (confirmMode === "fail" && !off()) { S.err = true; FB.vibrate([10, 40, 10]); renderBody(); return; }
      S.done = true; FB.vibrate([12, 60, 12]); render();
    });
  }
  function renderDone() {
    var m = summary(), s = supOf(), clients = S.lines.filter(function (l) { return l.client && num(l.got) > 0; });
    $("[data-body]").innerHTML = '<section class="card done rg-donecard"><div class="badge pop">' + FB.icon("circle-check", "icon-xl") + '</div><div class="t-title">' + (off() ? "Quedó guardada en este celular" : FIX ? "Corregiste la compra N.º " + FIX.id : "Recibiste " + m.recv.length + (m.recv.length === 1 ? " producto" : " productos")) + "</div>" +
      "<p>" + (off() ? "Sale sola cuando vuelva la conexión. Mientras, figura en «Recibir» como «Sin mandar»." : FB.esc(s.name) + " · compra N.º " + (FIX ? FIX.id : "0469") + " · " + docName() + (m.bad.length ? " · " + m.bad.length + " a «Fallados»" : "") + (ORDER ? ". El pedido N.º " + ORDER.id + " quedó «" + (m.missing.length ? "Recibido en parte" : "Recibido") + "»." : "")) + "</p></section>" +
      (clients.length && !off() ? '<div class="po-lh"><span class="t-section">Avisales que llegó lo suyo</span></div><div class="list">' + clients.map(function (l) { var p = P(l); return '<div class="item"><span class="tile">' + FB.icon("user-check", "icon") + '</span><span class="main"><span class="t-row">' + D.customers[l.client] + '</span><span class="t-detail">' + FB.qty(num(l.got), p ? p.unit : "un.") + " " + FB.esc(p ? p.desc : l.desc) + '</span></span><span class="end"><button class="btn sm btn-dark" data-wa="' + l.client + '">' + FB.icon("message-circle", "icon-s") + "Avisar</button></span></div>"; }).join("") + "</div>" : "");
    FB.decorate($("[data-body]"));
    $$("[data-wa]").forEach(function (b) { b.addEventListener("click", function () { var who = D.customers[b.dataset.wa]; FB.openWhatsApp({ title: "Avisarle a " + who, subtitle: "Que llegó lo de su pedido", icon: "message-circle", phone: "11 5555-0" + (100 + who.length * 7), who: who, message: "Hola, te escribimos de Ferretería El Tornillo: ya llegó lo que pediste. Te lo guardamos hasta el sábado.", onSent: function () { b.outerHTML = '<span class="pill success pop">' + FB.icon("check", "icon-s") + "Avisado</span>"; } }); }); });
  }

  /* ---------------- La barra de abajo ---------------- */
  function renderBar() {
    var bar = $("[data-bar]"), id = stepId(), html, next = STEPS[S.step + 1];
    if (S.done) html = '<div class="dp-ab-acts">' + (!off() ? '<button class="btn" data-act="see">' + FB.icon("receipt", "icon-s") + "Ver la compra</button>" : "") + '<button class="btn btn-primary" data-act="back" style="flex:1.4">Volver a Recibir</button></div>';
    else {
      var back = S.step ? '<button class="btn btn-icon lg rg-back" data-act="prevstep" aria-label="Paso anterior">' + FB.icon("arrow-left", "icon") + "</button>" : "";
      var label, dis = false, act = "nextstep", primary = true;
      if (id === "sup") { label = "Siguiente: el comprobante"; dis = !S.sup; }
      else if (id === "photo") { label = S.photos || S.sup ? "Siguiente: de quién es" : "Seguir a mano"; dis = !!S.reading; primary = !!S.photos || !!(S.photoErr || off() || photoMode === "limit" || photoMode === "nokey"); }
      else if (id === "doc") label = "Siguiente: lo que llegó";
      else if (id === "lines") { var last = S.cur >= S.lines.length - 1; label = last || !S.lines.length ? "Siguiente: escanear" : "Siguiente renglón"; act = last || !S.lines.length ? "nextstep" : "nextline"; }
      else if (id === "scan") label = "Siguiente: confirmar";
      else { label = confirmLabel(); act = "confirm"; dis = !!blockOf(); }
      html = '<div class="rg-actions">' + back + '<button class="btn ' + (primary ? "btn-primary" : "btn-dark") + ' lg" data-act="' + act + '"' + (dis ? " disabled" : "") + ">" + (act === "confirm" ? FB.icon("check", "icon") : "") + "<span>" + label + "</span>" + (act !== "confirm" ? FB.icon(act === "nextline" ? "chevron-right" : "arrow-right", "icon") : "") + "</button></div>";
    }
    bar.innerHTML = html; FB.decorate(bar);
    var b;
    if ((b = $('[data-act="prevstep"]', bar))) b.addEventListener("click", function () { go(S.step - 1); });
    if ((b = $('[data-act="nextstep"]', bar))) b.addEventListener("click", function () { if (stepId() === "photo" && S.reading) return; go(S.step + 1); });
    if ((b = $('[data-act="nextline"]', bar))) b.addEventListener("click", function () { S.dir = 1; S.cur++; renderBody(true); renderBar(); window.scrollTo(0, 0); });
    if ((b = $('[data-act="confirm"]', bar))) b.addEventListener("click", function () { confirm(this); });
    if ((b = $('[data-act="see"]', bar))) b.addEventListener("click", function () { PD.go("purchase", "pu=" + (FIX ? FIX.id : "0467")); });
    if ((b = $('[data-act="back"]', bar))) b.addEventListener("click", function () { PD.go("receive", "", "back"); });
  }

  /* ---------------- Armar y cablear ---------------- */
  function renderBody(anim) {
    var el = $("[data-body]"), id = stepId();
    el.innerHTML = id === "sup" ? supStep() : id === "photo" ? photoStep() : id === "doc" ? docStep() : id === "lines" ? linesStep() : id === "scan" ? scanStep() : confirmStep();
    if (anim) FB.stepIn(el, S.dir); else el.classList.remove("step-in-next", "step-in-prev");
    FB.decorate(el); wire(el);
  }
  function render(anim) {
    renderSteps();
    if (S.done) { renderDone(); renderBar(); return; }
    renderBody(anim); renderBar();
  }
  function wire(m) {
    var b;
    var si = $("#rg-sup", m);
    if (si) si.addEventListener("input", function () { var pos = si.selectionStart; S.supText = si.value.trim(); renderBody(); var n = $("#rg-sup"); n.focus(); n.setSelectionRange(pos, pos); });
    $$("[data-sup]", m).forEach(function (x) { x.addEventListener("click", function () { S.sup = x.dataset.sup; S.supText = ""; renderSteps(); renderBody(); renderBar(); FB.vibrate(8); }); });
    if ((b = $("[data-newsup]", m))) b.addEventListener("click", function () { S.newSup = { id: "new", name: S.supText, phone: "sin teléfono", term: 0 }; S.sup = "new"; S.supText = ""; render(); FB.toast("Diste de alta a " + FB.esc(S.newSup.name), { ok: true }); });
    if ((b = $('[data-act="chsup"]', m))) b.addEventListener("click", function () { S.sup = null; S.newSup = null; render(); });
    if ((b = $('[data-act="tounits"]', m))) b.addEventListener("click", function () { S.lines[S.cur].inUnits = true; renderBody(); FB.toast("El renglón pasó a " + P(S.lines[S.cur]).unit + ": cargá cuántas llegaron", { icon: "info" }); });
    if ((b = $('[data-act="toboxes"]', m))) b.addEventListener("click", function () { S.lines[S.cur].inUnits = false; renderBody(); });
    $$("[data-useorder]", m).forEach(function (x) { x.addEventListener("click", function () { location.href = "index.html?rg=order&po=" + x.dataset.useorder; }); });
    if ((b = $('[data-act="camera"]', m))) b.addEventListener("click", camera);
    if ((b = $('[data-act="gallery"]', m))) b.addEventListener("click", function () { if (!FB.offline()) readPhoto(); });
    if ((b = $('[data-act="cancelread"]', m))) b.addEventListener("click", function () { S.reading = false; clearInterval(S.timer); renderBody(); renderBar(); FB.toast("Cancelaste la lectura: seguí a mano"); });
    if ((b = $('[data-act="morephoto"]', m))) b.addEventListener("click", function () { S.photos++; renderBody(); FB.toast("Sumaste la foto " + S.photos + " del mismo comprobante", { ok: true }); });
    $$("[data-kind]", m).forEach(function (x) { x.addEventListener("click", function () { S.doc = x.dataset.kind; renderBody(); FB.vibrate(6); }); });
    var ni = $("#rg-num", m); if (ni) ni.addEventListener("change", function () { S.number = ni.value.trim(); renderBody(); });
    $$("[data-pu]", m).forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); PD.go("purchase", "pu=" + a.dataset.pu); }); });
    $$("[data-money]", m).forEach(function (x) { x.addEventListener("change", function () { var v = x.value.trim(); S[x.dataset.money] = v === "" ? (x.dataset.money === "typedTotal" ? null : 0) : num(v); renderBody(); }); });
    $$("[data-q]", m).forEach(function (x) { x.addEventListener("focus", function () { x.select(); }); x.addEventListener("change", function () { setQ(x.dataset.q, x.value); }); x.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); x.blur(); } }); });
    $$("[data-step]", m).forEach(function (x) { x.addEventListener("click", function () { var a = x.dataset.step.split(":"); stepQ(a[0], +a[1]); }); });
    if ((b = $("[data-price]", m))) b.addEventListener("change", function () { S.lines[S.cur].price = num(b.value); renderBody(); });
    if ((b = $('[data-act="prev"]', m))) b.addEventListener("click", function () { S.dir = -1; S.cur--; renderBody(true); renderBar(); });
    if ((b = $('[data-act="next"]', m))) b.addEventListener("click", function () { S.dir = 1; S.cur++; renderBody(true); renderBar(); });
    if ((b = $('[data-act="all"]', m))) b.addEventListener("click", allLines);
    if ((b = $('[data-act="linemenu"]', m))) b.addEventListener("click", lineMenu);
    if ((b = $('[data-act="pick"]', m))) b.addEventListener("click", function () { pickProduct(S.cur); });
    if ((b = $('[data-act="nop"]', m))) b.addEventListener("click", function () { noProd(S.cur); });
    if ((b = $('[data-act="sector"]', m))) b.addEventListener("click", function () { pickSector(S.lines[S.cur]); });
    if ((b = $('[data-act="addsearch"]', m))) b.addEventListener("click", addSearch);
    if ((b = $('[data-act="noprod"]', m))) b.addEventListener("click", function () { noProduct(null); });
    if ((b = $('[data-act="scanrun"]', m))) b.addEventListener("click", scanRun);
    $$("[data-go-line]", m).forEach(function (x) { x.addEventListener("click", function () { go(stepIndex("lines"), +x.dataset.goLine); }); });
    $$("[data-to]", m).forEach(function (x) { x.addEventListener("click", function () { var to = x.dataset.to, i = to === "lines" ? (S.lines.findIndex(function (l) { return l.pick; }) + 1 || 1) - 1 : null; go(stepIndex(to), i); }); });
    if ((b = $('[data-act="retry"]', m))) b.addEventListener("click", function () { confirmMode = "ok"; S.err = null; renderBody(); confirm($('[data-act="confirm"]')); });
  }
  function screenMenu() {
    FB.menu({ title: FIX ? "Corregir la compra N.º " + FIX.id : "Recibir mercadería", subtitle: S.sup ? supOf().name : null, items: [
      { icon: "list-ordered", label: "Ir a un paso", sub: "Paso " + (S.step + 1) + " de " + STEPS.length, onClick: stepsMenu },
      "sep",
      { icon: "log-out", label: FIX ? "Volver sin corregir" : "Salir sin confirmar", sub: FIX ? "No cambia nada" : "Queda a medio cargar: la retomás desde «Recibir»", onClick: leave },
      !FIX ? { icon: "trash-2", label: "Descartar lo cargado", danger: true, disabled: !S.lines.length, onClick: discard } : null
    ] });
  }
  function leave() {
    if (!FIX && S.lines.length) FB.toast("Quedó a medio cargar: la retomás desde «Recibir»", { icon: "hourglass" });
    setTimeout(function () { PD.go(FIX ? "purchase" : "receive", FIX ? "pu=" + FIX.id : "", "back"); }, FIX ? 0 : 700);
  }
  function discard() {
    var s = FB.sheet({ icon: "trash-2", tone: "error", title: "Descartar lo cargado", body: '<p class="t-body" style="margin:0">Se borran los ' + S.lines.length + " renglones. No se movió nada del stock ni de la deuda.</p>",
      foot: '<button class="btn btn-plain" data-close>Volver</button><button class="btn btn-danger" data-a="ok">' + FB.icon("trash-2", "icon-s") + "Descartar</button>" });
    FB.decorate(s.el);
    $('[data-a="ok"]', s.el).addEventListener("click", function () { s.close("ok"); FB.toast("Descartaste lo cargado", { ok: true }); setTimeout(function () { PD.go("receive", "", "back"); }, 700); });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    $('[data-act="screen-more"]').addEventListener("click", screenMenu);
    render();
    if (D.q.get("resume")) FB.toast("Retomaste lo que empezó Ana: 2 de 4 renglones cargados");
    FB.on(function () { if (!S.done) { renderBody(); renderBar(); } });
    PD.state("rg", "Cómo empieza", "rg", [["order", "Contra el pedido N.º 0141"], ["blank", "Sin pedido, de cero"], ["photo", "Leída de la foto"], ["correct", "Corregir la compra N.º 0467"]]);
    PD.state("rg-photo", "La lectura de la foto", "photo", [["ok", "Lee bien"], ["fail", "No se pudo leer"], ["limit", "Tope del mes"], ["nokey", "Sin clave configurada"]]);
    PD.state("rg-confirm", "Al confirmar", "confirm", [["ok", "Sale bien"], ["fail", "Falla"]]);
    D.permState([["costs,supplierDebt", "Sin «Ver costos» ni la deuda"]]);
  });
})();
