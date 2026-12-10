/* El proveedor en el celular (08 · pantalla 4) con sus partes: Datos, Cómo cobra, Listas, Productos y Ofertas
   (pantalla 7). La misma pantalla es la lista propia (pantalla 8) cuando el body dice data-screen="own-list":
   sin «Cómo cobra» ni «Ofertas» (R14.7). Los mismos datos y productos que ../../desktop/supplier/supplier.js.
   Las partes son una tira de fichas fija arriba; cada campo se guarda al salir, con «Deshacer»; lo que en la
   computadora es una tabla, acá es una lista que se toca. Subir una lista es ../price-lists/upload.js.
   Dirección: ?s=<proveedor>&part=data|billing|lists|products|offers. Estados: ?applying=1, ?own=empty. */
(function () {
  "use strict";
  var CAT = window.CAT;
  var Q = new URLSearchParams(location.search);
  var OWN = document.body.dataset.screen === "own-list";
  var sid = OWN ? "own" : (Q.get("s") && CAT.SUP[Q.get("s")] ? Q.get("s") : "bul");
  var SP = CAT.SUP[sid];
  var FB, $, $$;
  var applying = Q.get("applying") === "1";
  var PARTS = [["data", "Datos", null], ["billing", "Cómo cobra", "costs"], ["lists", "Listas", "costs"], ["products", "Productos", "costs"], ["offers", "Ofertas", "costs"]];
  var S = { part: Q.get("part") || "data", q: "", shown: 50, gone: false };
  if (!OWN) document.body.dataset.title = SP.name;
  document.title = (OWN ? "Lista propia" : SP.name) + " · Ferrebress · celular · versión 1";

  /* ---------------- Sus productos: los del catálogo y, para llenar, otros de mentira ---------------- */
  var TOTAL = { bul: 1231, ace: 640, dis: 2140, ele: 856, her: 486, imp: 210, pin: 412, san: 0, fsu: 0, own: 0 };
  // [descripción, marca, precio de lista de referencia]; las medidas varían el nombre y el precio
  var POOLS = {
    bul: [["Arandela plana", "Fixser", 2100], ["Tuerca hexagonal", "Fixser", 2600], ["Bulón cabeza hexagonal", "Fixser", 380], ["Tornillo para madera", "Fixser", 5200], ["Varilla roscada × 1 m", "Fixser", 4100], ["Tarugo nylon", "Fischer", 3400], ["Grampa omega", "Fixser", 1900], ["Remache pop", "Fixser", 4800], ["Tornillo drywall", "Fixser", 3900], ["Tirafondo", "Fixser", 520]],
    ace: [["Llave combinada", "Bremen", 6200], ["Destornillador plano", "Stanley", 4300], ["Destornillador Phillips", "Stanley", 4300], ["Pinza de punta", "Bahco", 15800], ["Sierra de arco", "Bahco", 21500], ["Mecha HSS", "Ezeta", 1800], ["Formón", "Bremen", 9800], ["Llave francesa", "Bahco", 27600], ["Cinta métrica", "Stanley", 11200], ["Nivel de aluminio", "Stanley", 18900]],
    dis: [["Tarugo nylon", "Fischer", 3100], ["Clavo punta París", "Acindar", 2300], ["Cinta aisladora", "Tacsa", 800], ["Pegamento de contacto", "Pulpito", 3600], ["Silicona transparente", "Fischer", 5200], ["Precinto plástico", "Tacsa", 2900], ["Lija al agua", "Norton", 650], ["Guante de trabajo", "Tacsa", 3800], ["Candado de bronce", "Prive", 9800], ["Alambre galvanizado", "Acindar", 4700]],
    ele: [["Tomacorriente doble", "Jeluz", 3200], ["Interruptor de un punto", "Jeluz", 2700], ["Caja de luz", "Tubelectric", 900], ["Caño corrugado", "Tubelectric", 6900], ["Térmica bipolar", "Sica", 15400], ["Disyuntor diferencial", "Sica", 48700], ["Lámpara LED", "Macroled", 1800], ["Cable unipolar × m", "Pirelli", 760], ["Prolongador", "Jeluz", 8900], ["Ficha macho", "Jeluz", 1300]],
    her: [["Bisagra munición", "Currao", 2100], ["Cerradura de embutir", "Prive", 21000], ["Manija doble balancín", "Currao", 14300], ["Pasador de bronce", "Currao", 3600], ["Canilla monocomando", "FV", 64000], ["Flexible mallado", "Hidro 3", 3300], ["Llave de paso", "FV", 15800], ["Sifón simple", "Hidro 3", 4900], ["Cinta de teflón", "Sellador", 650], ["Picaporte", "Currao", 9800]],
    imp: [["Taladro percutor", "Dowen Pagio", 52], ["Amoladora angular", "Dowen Pagio", 41], ["Sierra circular", "Dowen Pagio", 89], ["Atornillador inalámbrico", "Dowen Pagio", 64], ["Disco de corte", "Tyrolit", 1.1], ["Disco diamantado", "Tyrolit", 9.5], ["Lijadora orbital", "Dowen Pagio", 47], ["Pistola de calor", "Dowen Pagio", 33], ["Juego de mechas", "Dowen Pagio", 12], ["Hidrolavadora", "Dowen Pagio", 118]],
    pin: [["Látex interior", "Alba", 21000], ["Látex exterior", "Alba", 29000], ["Esmalte sintético", "Alba", 12500], ["Fijador sellador", "Alba", 17800], ["Enduido plástico", "Alba", 9200], ["Rodillo de lana", "El Galgo", 6900], ["Pincel", "El Galgo", 2400], ["Lija para madera", "Norton", 520], ["Aguarrás", "Ribera", 3900], ["Thinner", "Ribera", 4600]]
  };
  var SIZES = { bul: ["1/4\"", "5/16\"", "3/8\"", "1/2\"", "6 mm", "8 mm", "10 mm"], ace: ["8 mm", "10 mm", "13 mm", "17 mm", "19 mm", "6\"", "8\"", "10\""], dis: ["× 10", "× 50", "× 100", "20 m", "1 kg", "chico", "grande"], ele: ["10 A", "20 A", "3/4\"", "1\"", "9 W", "12 W", "1,5 mm²", "2,5 mm²"], her: ["3\"", "3 1/2\"", "1/2\"", "3/4\"", "cromo", "bronce platil", "negro"], imp: ["115 mm", "180 mm", "600 W", "850 W", "1200 W", "12 V", "20 V"], pin: ["1 L", "4 L", "10 L", "20 L", "N.º 10", "N.º 20", "22 cm", "blanco", "negro"] };
  var seed = sid.charCodeAt(0) * 31 + sid.charCodeAt(1);
  function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  var prods = [];
  (function build() {
    CAT.PRODUCTS.forEach(function (p) {
      var e = (p.s || []).filter(function (x) { return x.sid === sid; })[0];
      if (e) prods.push({ p: p, e: e, code: e.code, desc: p.desc, brand: p.brand, real: true });
    });
    var pool = POOLS[sid], sizes = SIZES[sid] || [""];
    var n = pool ? Math.max(0, (TOTAL[sid] || 0) - prods.length) : 0, pre = sid.toUpperCase().slice(0, 2), seen = {};
    for (var i = 0; i < n; i++) {
      var b = pool[i % pool.length], si = Math.floor(i / pool.length) % sizes.length, round = Math.floor(i / (pool.length * sizes.length));
      var desc = b[0] + " " + sizes[si] + (round ? " · " + ["x2", "reforzado", "línea económica", "profesional", "x5", "x10"][(round - 1) % 6] + (round > 6 ? " " + round : "") : "");
      var e2 = { sid: sid, code: pre + "-" + String(2000 + i), lp: Math.round(b[2] * (1 + si * 0.18) * (1 + round * 0.07) * (0.92 + rnd() * 0.16) * 100) / 100, list: (CAT.lastApplied(sid) || {}).id };
      prods.push({ p: { vat: 21, brand: b[1] }, e: e2, code: e2.code, desc: desc, brand: b[1] });
    }
    prods.sort(function (a, b) { return a.desc.localeCompare(b.desc); });
  })();
  var GONE = CAT.PRODUCTS.filter(function (p) { return p.discontinued && CAT.list(p.discontinued.from) && CAT.list(p.discontinued.from).sid === sid; });
  if (sid === "bul") GONE = GONE.concat([{ id: "g1", desc: "Tornillo Parker 8 × 1/2\" × 100", brand: "Fixser", code: "FX-P812", discontinued: { from: "bul-1104" }, stock: 0 }, { id: "g2", desc: "Bulón carrocero 1/4 × 1\"", brand: "Fixser", code: "FX-BC14", discontinued: { from: "bul-1104" }, stock: 6 }]);
  if (OWN && Q.get("own") === "empty") { prods = []; CAT.LISTS.forEach(function (l) { if (l.sid === "own") l.status = "x"; }); }

  /* ---------------- Las ofertas (R13) ---------------- */
  var OFFERS = [
    { id: "o1", sid: "bul", brand: "Fischer", pct: 12, until: "2026-12-31", from: "manual", by: "Lucía Ferreyra", at: "01/12 10:05", status: "active" },
    { id: "o2", sid: "bul", pid: "screws", pct: 8, until: "2026-12-15", from: "list", list: "bul-1104", status: "active" },
    { id: "o3", sid: "bul", brand: "Acindar", pct: 5, until: "2026-11-30", from: "manual", by: "Marcos Paz", at: "15/11 9:40", status: "ended" },
    { id: "o4", sid: "pin", pid: "paint", pct: 10, until: "2026-12-31", from: "list", list: "pin-1101", status: "active" },
    { id: "o5", sid: "pin", pid: "roller", pct: 15, until: "2026-12-20", from: "manual", by: "Lucía Ferreyra", at: "03/12 18:20", status: "active" },
    { id: "o6", sid: "pin", brand: "Alba", pct: 7.5, until: "2026-11-15", from: "manual", by: "Lucía Ferreyra", at: "01/11 9:00", status: "voided", voidedBy: "Marcos Paz", voidedAt: "06/11 12:10" }
  ];
  function offersOf() { return OFFERS.filter(function (o) { return o.sid === sid; }); }
  function touches(o) { return o.pid ? 1 : prods.filter(function (x) { return CAT.norm(x.brand) === CAT.norm(o.brand); }).length; }
  function offerTarget(o) { return o.pid ? (CAT.PROD[o.pid] ? CAT.PROD[o.pid].desc : o.pid) : "Toda la marca " + o.brand; }

  /* ---------------- El marcado ---------------- */
  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn btn-icon sm btn-soft" data-act="screen-more" aria-label="Más acciones"><i class="icon" data-icon="ellipsis"></i></button>';
  var bar = document.createElement("template"); bar.id = "action-bar";
  bar.innerHTML = '<div data-up-dock></div><div class="bar-row" data-bar></div>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="sp-meta"></div><div class="sp-parts" role="tablist"></div><div class="sp-part"></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  function visibleParts() { return PARTS.filter(function (p) { return (!p[2] || FB.can(p[2])) && !(OWN && (p[0] === "billing" || p[0] === "offers")); }); }
  function renderHead() {
    var parts = visibleParts();
    if (!parts.some(function (p) { return p[0] === S.part; })) S.part = parts[0][0];
    var tabs = $(".sp-parts");
    tabs.innerHTML = parts.length > 1 ? parts.map(function (p) {
      var n = p[0] === "offers" ? offersOf().filter(function (o) { return o.status === "active"; }).length : p[0] === "lists" ? CAT.listsOf(sid).filter(function (l) { return l.status === "waiting" || l.status === "question"; }).length : 0;
      return '<button class="chip' + (S.part === p[0] ? " is-selected" : "") + '" role="tab" aria-selected="' + (S.part === p[0]) + '" data-part-tab="' + p[0] + '">' + p[1] + (n ? ' <span class="n">' + n + "</span>" : "") + "</button>";
    }).join("") : "";
    tabs.hidden = parts.length < 2;
    var l = CAT.lastApplied(sid);
    $(".sp-meta").innerHTML = SP.inactive ? '<span class="pill urgent">Dado de baja el ' + CAT.long(SP.inactiveSince) + "</span>" : FB.can("costs") ? (l ? "Última lista aplicada: " + CAT.short(l.date) + " · " + CAT.ago(l.date) : "Sin listas todavía") + (SP.currency === "USD" ? ' <span class="pill pine sm">En dólares</span>' : "") : "";
    renderBar();
  }
  function renderBar() {
    var el = $("[data-bar]"); if (!el) return;
    var can = FB.can("loadLists") && !SP.inactive, h = "";
    if (S.part === "offers" && can) h = '<button class="btn btn-primary lg block" data-act="offer-new">' + FB.icon("badge-percent", "icon-s") + "Cargar una oferta</button>";
    else if (can) h = (OWN ? '<button class="btn lg" data-act="model" aria-label="Bajar la planilla modelo">' + FB.icon("file-down", "icon-s") + "Planilla modelo</button>" : "") + '<button class="btn btn-primary lg grow" data-act="upload">' + FB.icon("upload", "icon-s") + "Subir una lista" + "</button>";
    el.innerHTML = h; FB.decorate(el);
  }
  var lastPart = null;
  function render() {
    renderHead();
    var box = $(".sp-part");
    ({ data: partData, billing: partBilling, lists: partLists, products: partProducts, offers: partOffers })[S.part](box);
    FB.decorate(box);
    if (lastPart !== S.part) { box.classList.remove("swap"); void box.offsetWidth; box.classList.add("swap"); lastPart = S.part; }
    var u = new URL(location.href); u.searchParams.set("part", S.part); history.replaceState(null, "", u.toString());
  }

  /* ---------------- Datos ---------------- */
  var FIELDS = [["name", "Nombre"], ["cuit", "CUIT"], ["seller", "Vendedor"], ["phone", "Teléfono o WhatsApp"], ["email", "Correo"], ["note", "Nota"], ["terms", "Plazo de pago"]];
  function partData(box) {
    var edit = FB.can("manageSuppliers") && !SP.inactive;
    if (OWN) {
      box.innerHTML = '<div class="card sp-card"><h3>La lista propia <button class="help-q" data-help="Se carga subiendo una planilla, como la de un proveedor: lo que deja de venir se da de baja. No tiene CUIT, vendedor, teléfono ni correo, no se le cambia el nombre ni se da de baja, y no figura en «Para comprar»." data-help-title="La lista propia" aria-label="Qué es">?</button></h3><p class="quiet" style="margin:0">Productos propios y servicios (copiar una llave, cortar un caño).</p></div>' +
        '<div class="card sp-card"><h3>Lo que tiene</h3>' + ownCounts() + "</div>" +
        '<div class="card sp-card"><h3>La planilla modelo <button class="help-q" data-help="En «precio» va lo que le cuesta a la ferretería; en un servicio, su precio de venta tal cual, sin redondear. En «Servicio», una X si lo es." data-help-title="La planilla modelo" aria-label="Cómo se llena">?</button></h3><div class="model-cols">' + ["código", "descripción", "marca", "precio", "IVA", "código de barras", "Servicio"].map(function (c) { return "<span>" + c + "</span>"; }).join("") + '</div></div>';
      return;
    }
    var h = "";
    if (SP.inactive) h += '<div class="notice urgent">' + FB.icon("ban", "icon-s") + '<span class="grow">Está dado de baja desde el ' + CAT.long(SP.inactiveSince) + " <button class=\"help-q\" data-help=\"Si se reactiva vuelve con sus datos, cómo cobra y sus lectores; sus productos vuelven con su próxima lista.\" data-help-title=\"Dado de baja\" aria-label=\"Qué pasa si se reactiva\">?</button></span></div>" + (FB.can("manageSuppliers") ? '<button class="btn lg" data-act="react">' + FB.icon("rotate-ccw", "icon-s") + "Reactivar</button>" : "");
    h += '<div class="card sp-card">' + FIELDS.map(function (f) {
      var v = f[0] === "terms" ? (SP.terms ? SP.terms + " días" : "") : SP[f[0]] || "";
      if (!edit) return '<div class="sp-field"><div class="label">' + f[1] + '</div><div class="ro' + (v ? "" : " empty") + '">' + (v ? FB.esc(v) + (f[0] === "phone" && SP.whatsapp ? '<span class="pill success sm">WhatsApp</span>' : "") : "Sin cargar") + "</div></div>";
      var attrs = f[0] === "cuit" ? ' inputmode="numeric" placeholder="30-11111111-8"' : f[0] === "phone" ? ' inputmode="tel" placeholder="11 5555-0100"' : f[0] === "email" ? ' inputmode="email" autocapitalize="off"' : "";
      var input = f[0] === "terms" ? '<div class="input-group"><input class="input num" id="f-terms" inputmode="numeric" value="' + (SP.terms || "") + '" placeholder="0"><span class="affix end">días</span></div>'
        : f[0] === "note" ? '<textarea class="textarea" id="f-note" rows="2">' + FB.esc(v) + "</textarea>" : '<input class="input" id="f-' + f[0] + '" value="' + FB.esc(v) + '"' + attrs + ">";
      return '<div class="sp-field"><label for="f-' + f[0] + '">' + f[1] + (f[0] === "terms" ? ' <button class="help-q" data-help="Lo usa Compras para saber cuándo vence cada factura." data-help-title="Plazo de pago" aria-label="Para qué sirve">?</button>' : "") + '<span class="saved">' + FB.icon("check", "icon-s") + "Guardado</span></label>" + input +
        (f[0] === "phone" ? '<label class="check" style="font-size:15px;min-height:40px"><input type="checkbox" id="f-wa"' + (SP.whatsapp ? " checked" : "") + ">Tiene WhatsApp</label>" : "") + "" + '<div class="err"></div></div>';
    }).join("") + '<span class="quieter">' + (edit ? "Se guarda solo, con «Deshacer»" : "Solo lectura: cambiarlo pide «Administrar proveedores»") + "</span></div>";
    h += contactCard();
    box.innerHTML = h;
    if (edit) FIELDS.forEach(function (f) { var el = $("#f-" + f[0]); if (el) { el.dataset.prev = el.value; el.addEventListener("change", function () { saveField(f, el); }); } });
    var wa = $("#f-wa"); if (wa) wa.addEventListener("change", function () { SP.whatsapp = wa.checked; FB.toast(wa.checked ? "Tiene WhatsApp" : "Sin WhatsApp", { ok: true, undo: function () { SP.whatsapp = !wa.checked; render(); } }); });
  }
  function contactCard() {
    var tel = (SP.phone || "").replace(/\D/g, "");
    return '<div class="card sp-card"><h3>Para comunicarse</h3><div class="sp-contact">' +
      (SP.phone ? (SP.whatsapp ? '<a href="#" data-act="wa">' + FB.icon("message-circle", "icon") + "WhatsApp · " + FB.esc(SP.phone) + "</a>" : "") + '<a href="tel:' + tel + '">' + FB.icon("phone", "icon") + "Llamar · " + FB.esc(SP.phone) + "</a>" : "") +
      (SP.email ? '<a href="mailto:' + FB.esc(SP.email) + '">' + FB.icon("mail", "icon") + FB.esc(SP.email) + "</a>" : "") +
      (!SP.phone && !SP.email ? '<span class="t-detail">Sin teléfono ni correo.</span>' : "") + "</div>" +
      (SP.note ? '<div class="notice">' + FB.icon("notebook-pen", "icon-s") + '<span class="grow">' + FB.esc(SP.note) + "</span></div>" : "") +
      "</div>";
  }
  function saveField(f, el) {
    var v = el.value.trim(), prev = el.dataset.prev, fld = el.closest(".sp-field"), err = fld.querySelector(".err");
    err.innerHTML = ""; el.classList.remove("is-invalid");
    function bad(t) { err.innerHTML = '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + t + "</div>"; el.classList.add("is-invalid"); FB.decorate(err); }
    if (f[0] === "name") {
      if (!v) return bad("El nombre es obligatorio.");
      var same = CAT.SUPPLIERS.filter(function (s) { return s !== SP && CAT.norm(s.name) === CAT.norm(v); })[0];
      if (same) return bad(same.inactive ? "Ya hay un proveedor dado de baja con ese nombre: «" + FB.esc(same.name) + "»." : "Ya hay un proveedor «" + FB.esc(same.name) + "».");
    }
    if (f[0] === "cuit" && v && v.replace(/\D/g, "").length !== 11) return bad("El CUIT tiene 11 números (los guiones no importan).");
    if (f[0] === "email" && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return bad("Ese correo no parece completo.");
    if (f[0] === "terms" && v && !/^\d{1,3}$/.test(v)) return bad("Escribí los días, con números.");
    if (v === prev) return;
    var key = f[0];
    SP[key] = key === "terms" ? (+v || 0) : v; el.dataset.prev = v;
    var sv = fld.querySelector(".saved"); if (sv) { sv.classList.add("is-in"); setTimeout(function () { sv.classList.remove("is-in"); }, 1600); }
    if (key === "name") setTitle(v);
    FB.toast(f[1] + (v ? ": " + FB.esc(v) + (key === "terms" ? " días" : "") : " borrado"), { ok: true, undo: function () { SP[key] = key === "terms" ? (+prev || 0) : prev; if (key === "name") setTitle(prev); render(); } });
  }
  function setTitle(v) { $$(".ph-title h1, .ph-bar .ttl, .ph-head h1").forEach(function (h) { h.textContent = v; }); document.body.dataset.title = v; }
  function ownCounts() {
    var svc = prods.filter(function (x) { return x.p.kind === "service"; }).length, own = prods.length - svc;
    if (!prods.length) return '<div class="empty" style="padding:12px 0"><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">Todavía no hay nada <button class="help-q" data-help="Acá van los productos propios y los servicios. Se empieza bajando la planilla modelo y subiéndola completa." aria-label="Cómo se empieza">?</button></div></div>';
    return '<div class="stats"><div class="stat"><span class="label">Productos propios</span><span class="value">' + own + '</span></div><div class="stat"><span class="label">Servicios</span><span class="value">' + svc + "</span></div></div>";
  }
  function dropSupplier() {
    if (applying) { FB.toast("Se está aplicando una lista de " + FB.esc(SP.name) + ": cuando termine se puede dar de baja", { icon: "hourglass" }); return; }
    var lose = prods.filter(function (x) { return x.real ? !x.p.discontinued : true; });
    var only = lose.filter(function (x) { return !x.real || x.p.s.length === 1; }).length;
    var pend = CAT.pendingOf(sid);
    var d = FB.sheet({ icon: "ban", tone: "error", title: "¿Dar de baja " + FB.esc(SP.name) + "?", body:
      '<div style="display:grid;gap:10px;font-size:15px;line-height:22px"><div><b>' + FB.thousands(lose.length) + " productos</b> pierden su costo de " + FB.esc(SP.name) + ".</div>" +
      "<div><b>" + FB.thousands(only) + "</b> quedan dados de baja, porque solo los trae él: conservan su stock y dejan de aparecer al buscar. " + FB.thousands(lose.length - only) + " siguen con el costo de otro proveedor.</div>" +
      (pend ? "<div>Su lista del " + CAT.short(pend.date) + " que está " + (pend.status === "waiting" ? "en espera" : "pendiente") + " se descarta.</div>" : "") +
      '<div class="t-detail">No se recupera con «Deshacer»: se puede reactivar y sus productos vuelven con su próxima lista.</div></div>',
      foot: '<button class="btn btn-danger lg block" data-a="ok" style="white-space:normal;height:auto;min-height:52px;padding-block:10px">Dar de baja: ' + FB.thousands(lose.length) + " pierden el costo, " + FB.thousands(only) + " quedan dados de baja</button>", footClass: "stack-foot" });
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () { d.close("ok"); SP.inactive = true; SP.inactiveSince = "2026-12-08"; if (pend) pend.status = "discarded"; FB.toast(FB.esc(SP.name) + " quedó dado de baja", { icon: "ban" }); render(); });
  }

  /* ---------------- Cómo cobra (R3, R15) ---------------- */
  function snapshot() { return JSON.stringify({ c: SP.currency, v: SP.vatIncluded, d: SP.discounts, dv: SP.defaultVat, oc: SP.onChange }); }
  function restore(s) { var o = JSON.parse(s); SP.currency = o.c; SP.vatIncluded = o.v; SP.discounts = o.d; SP.defaultVat = o.dv; SP.onChange = o.oc; }
  function sample() { return prods.filter(function (x) { return x.real && !x.p.kind; })[0] || prods[0]; }
  function brandsOf() { var b = {}; prods.forEach(function (x) { b[x.brand] = (b[x.brand] || 0) + 1; }); return b; }
  function partBilling(box) {
    var edit = FB.can("manageSuppliers") && !SP.inactive, dis = edit ? "" : " disabled";
    box.innerHTML = '<div class="card" style="padding:0;overflow:hidden">' +
      '<div class="sp-set"><div class="t-label">La moneda de su lista</div><div class="segmented" data-set="currency"><button data-v="ARS" class="' + (SP.currency !== "USD" ? "is-selected" : "") + '"' + dis + '>Pesos</button><button data-v="USD" class="' + (SP.currency === "USD" ? "is-selected" : "") + '"' + dis + ">Dólares</button></div>" + (SP.currency === "USD" ? '<span class="quiet">Pasa a pesos con la cotización' + (CAT.RATE ? " (" + CAT.money2(CAT.RATE.value) + ")" : ", que falta cargar") + "</span>" : "") + "</div>" +
      '<button class="sp-row" data-set="vat"' + dis + '><span class="grow"><span class="lbl">Sus precios incluyen IVA</span></span><span class="switch' + (SP.vatIncluded ? " is-on" : "") + '" role="switch" aria-checked="' + !!SP.vatIncluded + '"></span></button>' +
      '<div class="sp-set"><div class="t-label">Su IVA de arranque <button class="help-q" data-help="Para los productos cuya lista no dice el IVA. No cambia el de los que ya existen." data-help-title="IVA de arranque" aria-label="Para qué sirve">?</button></div><div class="segmented" data-set="defaultVat">' + [21, 10.5, 27].map(function (v) { return '<button data-v="' + v + '" class="' + (SP.defaultVat === v ? "is-selected" : "") + '"' + dis + ">" + CAT.pct(v) + " %</button>"; }).join("") + '</div></div>' +
      '<div class="sp-set"><div class="t-label">Al cambiar cómo cobra, los costos <button class="help-q" data-help="«Ya» quiere decir con la última lista aplicada." data-help-title="Los costos" aria-label="Qué quiere decir">?</button></div><div class="segmented" data-set="onChange"><button data-v="recalc" class="' + (SP.onChange !== "next" ? "is-selected" : "") + '"' + dis + '>Se recalculan ya</button><button data-v="next" class="' + (SP.onChange === "next" ? "is-selected" : "") + '"' + dis + ">Desde la próxima lista</button></div>" + '</div></div>' +
      '<div class="section-title" style="display:flex;align-items:center">Sus descuentos<span class="spacer" style="flex:1"></span></div><div class="card" style="padding:0;overflow:hidden" data-discs></div>' +
      (edit ? '<button class="btn lg" data-act="disc-add">' + FB.icon("plus", "icon-s") + "Agregar un descuento</button>" : "") +
      '<span class="quieter" style="margin:0 4px">' + (edit ? "Los descuentos se encadenan: dan lo mismo en cualquier orden" : "Solo lectura: cambiarlo pide «Administrar proveedores»") + "</span>" +
      '<div class="card calc-card"></div>';
    drawDiscounts(edit);
    drawCalc(sample());
  }
  function drawCalc(ex) {
    var c = $(".calc-card"); if (!c) return;
    if (!ex) { c.innerHTML = '<div class="t-label">Así queda un costo</div><span class="t-detail">Cuando tenga productos, acá se ve la cuenta de uno.</span>'; return; }
    var r = CAT.costOf({ vat: ex.p.vat || 21, brand: ex.brand }, Object.assign({}, ex.e, { offer: null }));
    c.innerHTML = '<div class="t-label" style="color:var(--ink)">Así queda un costo</div><div class="t-detail" style="margin-bottom:6px">' + FB.esc(ex.desc) + " · " + FB.esc(ex.brand) + '</div><div class="calc">' +
      r.lines.map(function (l) { return '<div class="line"><span>' + l[0] + '</span><span class="num">' + l[1] + "</span></div>"; }).join("") +
      '<div class="line total"><span>Costo</span><span class="num">' + (r.value == null ? "falta la cotización" : CAT.money2(r.value)) + "</span></div></div>";
  }
  function drawDiscounts(edit) {
    var box = $("[data-discs]"); if (!box) return;
    if (!SP.discounts.length) { box.innerHTML = '<div class="sp-row"><span class="t-detail">Sin descuentos: el costo es el precio de lista' + (SP.vatIncluded ? " sin el IVA" : "") + ".</span></div>"; return; }
    box.innerHTML = SP.discounts.map(function (d, i) {
      return '<' + (edit ? 'button data-disc="' + i + '"' : "div") + ' class="disc"><span class="grow"><b>' + FB.esc(d.name) + '</b><span class="t-detail">' + (d.brand ? "Solo " + FB.esc(d.brand) : "Todas las marcas") + '</span></span><span class="pct num">' + CAT.pct(d.pct) + " %</span>" + (edit ? FB.icon("chevron-right", "icon-s") : "") + "</" + (edit ? "button" : "div") + ">";
    }).join("");
  }
  // Un descuento, en una hoja: nombre, porcentaje y a qué marcas; «Quitar» si ya existe
  function discSheet(i) {
    var d = i == null ? { name: "Descuento " + (SP.discounts.length + 1), pct: "", brand: null } : SP.discounts[i];
    var bl = Object.keys(brandsOf()).sort();
    var s = FB.sheet({ title: i == null ? "Agregar un descuento" : "El descuento", subtitle: FB.esc(SP.name), icon: "percent",
      body: '<div style="display:grid;gap:14px"><div class="field"><label for="d-name">Nombre</label><input class="input" id="d-name" value="' + FB.esc(d.name) + '"></div>' +
        '<div class="field"><label for="d-pct">Porcentaje</label><div class="input-group"><input class="input num" id="d-pct" inputmode="decimal" placeholder="5" value="' + (d.pct === "" ? "" : CAT.pct(d.pct)) + '"><span class="affix end">%</span></div></div>' +
        '<div class="field"><label for="d-brand">A qué marcas</label><select class="select" id="d-brand"><option value="">Todas las marcas</option>' + bl.map(function (b) { return "<option" + (d.brand === b ? " selected" : "") + ">" + FB.esc(b) + "</option>"; }).join("") + '</select></div><div class="d-err"></div></div>',
      foot: (i == null ? "" : '<button class="btn btn-plain danger" data-a="rm">' + FB.icon("trash-2", "icon-s") + "Quitar</button>") + '<button class="btn btn-primary" data-a="ok">' + (i == null ? "Agregar" : "Guardar") + "</button>" });
    FB.$('[data-a="ok"]', s.el).addEventListener("click", function () {
      var name = FB.$("#d-name", s.el).value.trim(), raw = FB.$("#d-pct", s.el).value.trim().replace(",", "."), n = parseFloat(raw), brand = FB.$("#d-brand", s.el).value || null;
      var err = FB.$(".d-err", s.el);
      function bad(t) { err.innerHTML = '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + t + "</div>"; FB.decorate(err); }
      if (!name) return bad("El nombre es obligatorio.");
      if (!(n > 0 && n < 100) || !/^\d+(\.\d{1,2})?$/.test(raw)) return bad("El descuento va de más de 0 a menos de 100 %, con hasta dos decimales.");
      s.close("ok");
      var nd = { name: name, pct: n, brand: brand };
      changeBilling(function () { SP.discounts = i == null ? SP.discounts.concat([nd]) : SP.discounts.map(function (x, j) { return j === i ? nd : x; }); }, "discounts");
    });
    var rm = FB.$('[data-a="rm"]', s.el);
    if (rm) rm.addEventListener("click", function () { s.close("ok"); changeBilling(function () { SP.discounts = SP.discounts.filter(function (_, j) { return j !== i; }); }, "discounts"); });
  }
  // Con «Se recalculan», antes se ve cuántos costos cambian (R3.5)
  function changeBilling(mutate, what) {
    var before = snapshot(), ex = sample();
    var oldC = ex ? CAT.costOf({ vat: 21, brand: ex.brand }, ex.e).value : null;
    mutate();
    var newC = ex ? CAT.costOf({ vat: 21, brand: ex.brand }, ex.e).value : null;
    var touched = what === "defaultVat" || what === "onChange" ? 0 : prods.length;
    if (oldC === newC && what !== "discounts" && what !== "vat" && what !== "currency") touched = 0;
    if (what === "discounts") {
      var prevD = JSON.parse(before).d, brandOnly = SP.discounts.concat(prevD).filter(function (q) { return q.brand; });
      if (brandOnly.length && JSON.stringify(SP.discounts.filter(function (q) { return !q.brand; })) === JSON.stringify(prevD.filter(function (q) { return !q.brand; }))) touched = prods.filter(function (x) { return brandOnly.some(function (q) { return q.brand === x.brand; }); }).length;
    }
    function done(msg) { render(); FB.toast(msg, { ok: true, undo: function () { restore(before); render(); } }); }
    if (SP.onChange === "next" || !touched || what === "onChange" || what === "defaultVat") { done(what === "defaultVat" ? "IVA de arranque: " + CAT.pct(SP.defaultVat) + " %" : SP.onChange === "next" && touched ? "Se guardó: los costos cambian con la próxima lista" : "Se guardó"); return; }
    var last = CAT.lastApplied(sid);
    var d = FB.sheet({ icon: "calculator", title: "Cambian " + FB.thousands(touched) + " costos", subtitle: FB.esc(SP.name),
      body: '<div style="display:grid;gap:10px;font-size:15px;line-height:22px"><div>Se vuelven a calcular con la lista del ' + (last ? CAT.long(last.date) : "—") + " y cambian sus precios de venta.</div>" + (ex ? '<div class="of-preview"><span>Por ejemplo, ' + FB.esc(ex.desc) + ":</span><span><b>" + CAT.money2(oldC) + "</b> → <b>" + (newC == null ? "sin cotización" : CAT.money2(newC)) + "</b></span></div>" : "") + '<div class="t-detail">Todo o nada: si falla, no cambia ni cómo cobra ni ningún costo.</div></div>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary" data-a="ok">Cambiar ' + FB.thousands(touched) + " costos</button>",
      onClose: function (why) { if (why !== "ok") { restore(before); render(); } } });
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () { d.close("ok"); done("Cambiaron " + FB.thousands(touched) + " costos"); });
  }

  /* ---------------- Listas (R6.7) ---------------- */
  var STATUS = { applied: ["Aplicada", "success"], waiting: ["En espera", "urgent"], unreadable: ["No se pudo leer", "error"], question: ["Con una pregunta", "pine"], discarded: ["Descartada", ""], reading: ["Leyendo", "pine"], applying: ["Aplicándose", "pine"] };
  function partLists(box) {
    var ls = CAT.listsOf(sid).filter(function (l) { return STATUS[l.status]; });
    if (applying && ls[0]) ls[0] = Object.assign({}, ls[0], { status: "applying" });
    if (!ls.length) { box.innerHTML = '<div class="empty"><div class="badge">' + FB.icon("file-spreadsheet", "icon-xl") + '</div><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">Todavía no tiene listas <button class="help-q" data-help="' + (OWN ? "Se empieza bajando la planilla modelo, completándola y subiéndola." : "Subí la primera: los productos salen de ahí.") + '" aria-label="Cómo se empieza">?</button></div></div>'; return; }
    box.innerHTML = '<div class="list">' + ls.map(function (l) {
      var st = STATUS[l.status];
      var act = l.status === "waiting" ? '<button class="link-btn" data-review="' + l.id + '">Ver qué cambia' + FB.icon("chevron-right", "icon-s") + "</button>" : l.status === "question" ? '<button class="link-btn" data-chat="' + l.id + '">' + (FB.can("chatAi") ? "Contestarle a la IA" : "Ver la pregunta") + "</button>" : "";
      return '<div class="item sp-list-row" data-l="' + l.id + '"><div class="main"><div class="t-row">' + CAT.long(l.date) + ' <span class="t-detail" style="font-weight:600">· ' + (l.kind === "full" ? "completa" : "solo cambios") + '</span></div>' +
        '<div class="pills"><span class="pill ' + st[1] + ' sm">' + (l.status === "applying" ? '<span class="spinner" style="width:12px;height:12px;border-width:2px"></span>' : "") + st[0] + "</span>" + (l.generated ? '<span class="pill sm">Lector de la IA</span>' : "") + "</div>" +
        (l.status === "unreadable" ? '<div class="t-detail" style="color:var(--error-text)">' + FB.esc(l.reason) + "</div>" : "") +
        '<div class="t-detail">' + FB.esc(l.file) + (l.kept === false ? " · ya no se guarda el archivo" : "") + "</div>" +
        '<div class="t-detail">Subió ' + FB.esc(l.by) + ", " + FB.esc(l.at.toLowerCase()) + (l.appliedBy ? " · aplicó " + FB.esc(l.appliedBy) + ", " + l.appliedAt : l.discardedBy ? " · descartó " + FB.esc(l.discardedBy) + ", " + l.discardedAt : "") + "</div>" +
        (act ? '<div class="acts">' + act + "</div>" : "") + "</div>" +
        (l.kept !== false ? '<button class="btn btn-icon btn-plain" data-file="' + l.id + '" aria-label="Bajar ' + FB.esc(l.file) + '">' + FB.icon("download", "icon") + "</button>" : "") + "</div>";
    }).join("") + "</div>";
  }

  /* ---------------- Productos (R8; servicios de la lista propia, R14.5) ---------------- */
  function costEnd(x) {
    if (x.p.kind === "service") return '<span class="pill pine sm">Servicio</span><b class="num">' + FB.money(x.p.salePrice) + "</b>";
    if (x.p.kind === "combo") return "<b>—</b>";
    var c = CAT.costOf(x.p, x.e);
    return '<button class="cost-btn" data-cost="' + prods.indexOf(x) + '" aria-label="Así se calcula el costo"><b class="num">' + (c.value == null ? CAT.money2(c.usd, "USD") : CAT.money2(c.value)) + "</b>" + (c.usd != null ? '<span class="t-detail" style="font-size:12.5px">' + (c.value == null ? "sin cotización" : CAT.money2(c.usd, "USD")) + "</span>" : "") + "</button>";
  }
  function partProducts(box) {
    if (!box.querySelector("#sp-q")) {
      box.innerHTML = '<label class="search" for="sp-q">' + FB.icon("search", "icon") + '<input id="sp-q" placeholder="Buscá por código o palabras" autocomplete="off" enterkeyhint="search" value="' + FB.esc(S.q) + '"></label><div data-prods></div>';
      FB.decorate(box);
      $("#sp-q").addEventListener("input", function (e) { S.q = e.target.value; S.shown = 50; drawProducts(); });
    }
    drawProducts();
  }
  function drawProducts() {
    var el = $("[data-prods]"); if (!el) return;
    var w = CAT.norm(S.q.trim()).split(/\s+/).filter(Boolean);
    var rows = prods.filter(function (x) { var hay = CAT.norm(x.code + " " + x.desc + " " + x.brand); return w.every(function (t) { return hay.indexOf(t) >= 0; }); });
    var gone = GONE.filter(function (p) { var hay = CAT.norm((p.code || "") + " " + p.desc + " " + p.brand); return w.every(function (t) { return hay.indexOf(t) >= 0; }); });
    var h = '<div class="pl-chips" style="margin-top:10px;align-items:center">' + (GONE.length ? '<button class="chip' + (S.gone ? " is-selected" : "") + '" data-act="gone">Dados de baja <span class="n">' + GONE.length + "</span></button>" : "") +
      '<span class="pl-count" style="margin:0 4px">' + (S.gone ? "" : FB.thousands(rows.length) + (rows.length === 1 ? " producto" : " productos") + (w.length ? " con «" + FB.esc(S.q) + "»" : "")) + "</span></div>";
    if (S.gone) {
      h += gone.length ? '<div class="list">' + gone.map(function (p) { var L = CAT.list(p.discontinued.from); return '<div class="item pr-row"><div class="main"><span class="code">' + FB.esc(p.code || CAT.codeOf(p) || "—") + '</span><div class="t-row">' + FB.esc(p.desc) + ' <span class="brd">· ' + FB.esc(p.brand) + '</span></div><div class="t-detail">Dejó de venir en la lista del ' + (L ? CAT.long(L.date) : "—") + ((p.stock || 0) > 0 ? " · le quedan " + p.stock + " un." : "") + "</div></div></div>"; }).join("") + "</div>"
        : '<div class="empty"><div class="t-section">No hay dados de baja con «' + FB.esc(S.q) + "»</div></div>";
    } else if (!prods.length) {
      h += '<div class="empty"><div class="badge">' + FB.icon("package", "icon-xl") + '</div><div class="t-section">' + (OWN ? "Todavía no hay productos propios ni servicios" : "Todavía no tiene productos") + ' <button class="help-q" data-help="' + (OWN ? "Se empieza bajando la planilla modelo." : "Salen de su primera lista.") + '" aria-label="Cómo se llena">?</button></div></div>';
    } else if (!rows.length) {
      h += '<div class="empty"><div class="badge">' + FB.icon("search-x", "icon-xl") + '</div><div class="t-section">No hay productos con «' + FB.esc(S.q) + '» <button class="help-q" data-help="Se busca por código o por palabras de la descripción o la marca." aria-label="Cómo se busca">?</button></div></div>';
    } else {
      h += '<div class="list">' + rows.slice(0, S.shown).map(function (x) {
        var of = x.e.offer && CAT.offerActive(x.e.offer) ? x.e.offer : null;
        return '<div class="item pr-row"><div class="main"><span class="code">' + FB.esc(x.code) + '</span><div class="t-row clamp-2">' + FB.esc(x.desc) + ' <span class="brd">· ' + FB.esc(x.brand) + "</span></div>" + (of ? '<div class="pills"><span class="pill action sm">Oferta ' + CAT.pct(of.pct) + " % hasta el " + CAT.short(of.until) + "</span></div>" : "") + '</div><div class="end">' + costEnd(x) + "</div></div>";
      }).join("") + "</div>";
      if (rows.length > S.shown) h += '<div class="rv-more">Se ven ' + FB.thousands(S.shown) + " de " + FB.thousands(rows.length) + '<button class="btn" data-act="more">Traer 50 más</button></div>';
    }
    el.innerHTML = h; FB.decorate(el);
  }

  /* ---------------- Ofertas (pantalla 7, R13) ---------------- */
  function partOffers(box) {
    var all = offersOf(), act = all.filter(function (o) { return o.status === "active"; }), old = all.filter(function (o) { return o.status !== "active"; });
    var can = FB.can("loadLists") && !SP.inactive;
    function row(o, live) {
      var origin = o.from === "list" ? "La trajo la lista del " + CAT.short(CAT.list(o.list).date) : "A mano · " + FB.esc(o.by) + ", " + o.at;
      var n = touches(o);
      return '<div class="item of-row" data-o="' + o.id + '"><div class="main"><div class="t-row">' + FB.esc(offerTarget(o)) + '</div><div class="t-detail">' + (live ? "Hasta el " : o.status === "voided" ? "Anulada · era hasta el " : "Terminó el ") + CAT.long(o.until) + " · " + FB.thousands(n) + (n === 1 ? " producto" : " productos") + '</div><div class="t-detail">' + origin + (o.status === "voided" ? " · anuló " + FB.esc(o.voidedBy) + ", " + o.voidedAt : "") + "</div></div>" +
        '<div class="end"><span class="pct num">' + CAT.pct(o.pct) + " %</span>" + (live && can ? '<button class="btn btn-icon btn-plain sm" data-of-more aria-label="Qué hacer con la oferta">' + FB.icon("ellipsis", "icon") + "</button>" : "") + "</div></div>";
    }
    box.innerHTML = '<div class="sp-of-head"><span class="t-section">Vigentes</span><button class="help-q" data-help="Mientras dura, la oferta se resta del costo como un descuento más, el último, y el precio de venta baja con él. Al terminar, vuelve solo." data-help-title="Ofertas" aria-label="Cómo funciona">?</button></div>' +
      (act.length ? '<div class="list">' + act.map(function (o) { return row(o, true); }).join("") + "</div>"
        : '<div class="empty"><div class="badge">' + FB.icon("badge-percent", "icon-xl") + '</div><div class="t-section">' + FB.esc(SP.name) + ' no tiene ofertas <button class="help-q" data-help="Se cargan acá, para un producto o una marca suya, o llegan con su lista." aria-label="Cómo se cargan">?</button></div></div>') +
      (old.length ? '<div class="section-title">Terminadas y anuladas</div><div class="list" style="opacity:.85">' + old.map(function (o) { return row(o, false); }).join("") + "</div>" : "");
  }
  function offerSheet(o) {
    var editing = !!o, cur = o ? Object.assign({}, o) : { kind: "product", pct: "", until: "", pid: null, brand: "" };
    if (o) cur.kind = o.pid ? "product" : "brand";
    var brands = brandsOf(), bl = Object.keys(brands).sort();
    var d = FB.sheet({ size: "full", icon: "badge-percent", title: editing ? "Cambiar la oferta" : "Cargar una oferta", subtitle: FB.esc(SP.name),
      body: '<div style="display:grid;gap:14px">' +
        (editing ? '<div class="of-preview"><b>' + FB.esc(offerTarget(o)) + "</b></div>" : '<div class="segmented block" data-of-kind><button data-k="product" class="is-selected">Un producto</button><button data-k="brand">Una marca</button></div>' +
          '<div class="field of-prod"><label for="of-q">El producto</label><label class="search" for="of-q">' + FB.icon("search", "icon") + '<input id="of-q" placeholder="Buscá entre sus productos" autocomplete="off"></label><div class="list of-res"></div></div>' +
          '<div class="field of-brand" hidden><label for="of-b">La marca</label><select class="select" id="of-b"><option value="">Elegí una marca</option>' + bl.map(function (b) { return "<option>" + FB.esc(b) + "</option>"; }).join("") + "</select></div>") +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div class="field"><label for="of-pct">Descuento</label><div class="input-group"><input class="input num" id="of-pct" inputmode="decimal" placeholder="10" value="' + (o ? CAT.pct(o.pct) : "") + '"><span class="affix end">%</span></div></div>' +
        '<div class="field"><label for="of-until">Hasta el</label><input class="input" id="of-until" placeholder="31/12/2026" inputmode="numeric" value="' + (o ? CAT.long(o.until) : "") + '"></div></div>' +
        '<div class="of-err"></div><div class="of-preview of-sum"></div></div>',
      foot: '<button class="btn btn-primary lg block" data-a="ok"></button>', footClass: "stack-foot" });
    function count() { return cur.kind === "brand" ? (brands[cur.brand] || 0) : cur.pid ? 1 : 0; }
    function sum() {
      var n = count(), pctV = parseFloat(String(FB.$("#of-pct", d.el).value).replace(",", ".")), until = isoDate(FB.$("#of-until", d.el).value), lines = [];
      if (cur.kind === "product" && cur.pid) {
        var x = prods.filter(function (y) { return y.p.id === cur.pid || y.code === cur.pid; })[0];
        var bo = x && offersOf().filter(function (q) { return q.status === "active" && q.brand && CAT.norm(q.brand) === CAT.norm(x.brand); })[0];
        if (bo) lines.push("Ya tiene la oferta de su marca (" + CAT.pct(bo.pct) + " %): va a mandar la suya, no se suman.");
        if (x && pctV > 0 && pctV < 100) { var c = CAT.costOf(x.p, Object.assign({}, x.e, { offer: null })).value; if (c != null) lines.push("Su costo: " + CAT.money2(c) + " → <b>" + CAT.money2(c * (1 - pctV / 100)) + "</b>"); }
      }
      if (pctV >= CAT.REVIEW_PCT) lines.push("Baja el costo más del " + CAT.REVIEW_PCT + " %: se guarda igual y queda una anomalía para revisar.");
      FB.$(".of-sum", d.el).innerHTML = n ? "<span>Quedan en oferta <b>" + FB.thousands(n) + (n === 1 ? " producto" : " productos") + "</b>" + (until ? " hasta el " + CAT.long(until) : "") + ".</span>" + lines.map(function (l) { return "<span>" + l + "</span>"; }).join("") : '<span class="t-detail">Elegí ' + (cur.kind === "brand" ? "la marca" : "el producto") + ".</span>";
      FB.$('[data-a="ok"]', d.el).textContent = (editing ? "Cambiar la oferta de " : "Poner en oferta ") + FB.thousands(n) + (n === 1 ? " producto" : " productos");
    }
    function results() {
      var q = FB.$("#of-q", d.el); if (!q) return;
      var w = CAT.norm(q.value).split(/\s+/).filter(Boolean);
      var res = prods.filter(function (x) { if (x.p.kind) return false; var hay = CAT.norm(x.code + " " + x.desc + " " + x.brand); return w.every(function (t) { return hay.indexOf(t) >= 0; }); }).slice(0, 5);
      var box = FB.$(".of-res", d.el);
      box.innerHTML = res.map(function (x) { var id = x.p.id || x.code; return '<button class="item' + (cur.pid === id ? " is-selected" : "") + '" data-pid="' + FB.esc(id) + '" style="width:100%;text-align:left' + (cur.pid === id ? ";background:var(--pine-soft)" : "") + '"><span class="main"><span class="t-row">' + FB.esc(x.desc) + '</span><span class="t-detail">' + FB.esc(x.code) + " · " + FB.esc(x.brand) + "</span></span>" + (cur.pid === id ? FB.icon("check", "icon") : "") + "</button>"; }).join("") || '<div class="t-detail" style="padding:12px">Ningún producto de ' + FB.esc(SP.name) + " con «" + FB.esc(q.value) + "».</div>";
      FB.decorate(box);
      FB.$$("[data-pid]", box).forEach(function (r) { r.addEventListener("click", function () { cur.pid = r.dataset.pid; results(); sum(); }); });
    }
    if (!editing) {
      FB.$$("[data-of-kind] button", d.el).forEach(function (b) { b.addEventListener("click", function () { cur.kind = b.dataset.k; FB.$$("[data-of-kind] button", d.el).forEach(function (x) { x.classList.toggle("is-selected", x === b); }); FB.$(".of-prod", d.el).hidden = cur.kind !== "product"; FB.$(".of-brand", d.el).hidden = cur.kind !== "brand"; sum(); }); });
      FB.$("#of-q", d.el).addEventListener("input", results);
      FB.$("#of-b", d.el).addEventListener("change", function () { cur.brand = this.value; sum(); });
      results();
    }
    FB.$("#of-pct", d.el).addEventListener("input", sum); FB.$("#of-until", d.el).addEventListener("input", sum);
    sum();
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () {
      var err = FB.$(".of-err", d.el), raw = String(FB.$("#of-pct", d.el).value).trim().replace(",", "."), pctV = parseFloat(raw), untilTxt = FB.$("#of-until", d.el).value.trim(), until = isoDate(untilTxt);
      function bad(t) { err.innerHTML = '<div class="notice error">' + FB.icon("circle-alert", "icon-s") + '<span class="grow">' + t + "</span></div>"; FB.decorate(err); }
      if (!count()) return bad(cur.kind === "brand" ? "Elegí la marca." : "Elegí el producto.");
      if (!(pctV > 0 && pctV < 100) || !/^\d+(\.\d{1,2})?$/.test(raw)) return bad("El descuento va de más de 0 a menos de 100 %, con hasta dos decimales.");
      if (!untilTxt) return bad("La fecha de fin es obligatoria.");
      if (!until) return bad("Escribí la fecha así: 31/12/2026.");
      if (until < "2026-12-08") return bad("La fecha de fin es de hoy en adelante.");
      d.close("ok");
      if (editing) { var prev = { pct: o.pct, until: o.until }; o.pct = pctV; o.until = until; render(); FB.toast("Se cambió la oferta: " + CAT.pct(pctV) + " % hasta el " + CAT.short(until), { ok: true, undo: function () { o.pct = prev.pct; o.until = prev.until; render(); } }); }
      else { var no = { id: "n" + Date.now(), sid: sid, pid: cur.kind === "product" ? cur.pid : null, brand: cur.kind === "brand" ? cur.brand : null, pct: pctV, until: until, from: "manual", by: FB.person().name, at: "Hoy", status: "active" }; OFFERS.unshift(no); render(); FB.toast("En oferta " + FB.thousands(touches(no)) + (touches(no) === 1 ? " producto" : " productos") + " hasta el " + CAT.short(until), { ok: true, undo: function () { OFFERS.splice(OFFERS.indexOf(no), 1); render(); } }); }
    });
  }
  function isoDate(t) {
    var m = /^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/.exec(String(t).trim()); if (!m) return null;
    var y = m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : 2026, mo = +m[2], da = +m[1];
    var dt = new Date(y, mo - 1, da); if (dt.getMonth() !== mo - 1 || dt.getDate() !== da) return null;
    return y + "-" + (mo < 10 ? "0" : "") + mo + "-" + (da < 10 ? "0" : "") + da;
  }
  function voidOffer(o) {
    var n = touches(o);
    var d = FB.sheet({ icon: "badge-percent", tone: "error", title: "¿Anular la oferta?", subtitle: FB.esc(offerTarget(o)) + " · " + CAT.pct(o.pct) + " % hasta el " + CAT.short(o.until), body: '<p class="t-body" style="margin:0">Los costos de ' + FB.thousands(n) + (n === 1 ? " producto vuelven" : " productos vuelven") + " en el momento, y sus precios de venta con ellos.</p>",
      foot: '<button class="btn btn-plain" data-close>Volver</button><button class="btn btn-danger" data-a="ok">Anular la oferta</button>' });
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () { d.close("ok"); o.status = "voided"; o.voidedBy = FB.person().name; o.voidedAt = "Hoy"; render(); FB.toast("Se anuló la oferta", { ok: true, undo: function () { o.status = "active"; render(); } }); });
  }

  /* ---------------- El menú de la pantalla ---------------- */
  function screenMenu() {
    var can = FB.can("loadLists") && !SP.inactive, mg = FB.can("manageSuppliers");
    FB.menu({ title: OWN ? "Lista propia" : FB.esc(SP.name), items: [
      can ? { icon: "upload", label: OWN ? "Subir la lista propia" : "Subir una lista", onClick: function () { FB.openUpload({ sid: sid }); } } : null,
      OWN && FB.can("loadLists") ? { icon: "file-down", label: "Bajar la planilla modelo", onClick: model } : null,
      !OWN && can && FB.can("costs") && FB.ext.installed("formats-offers") ? { icon: "badge-percent", label: "Cargar una oferta", onClick: function () { S.part = "offers"; render(); offerSheet(null); } } : null,
      !OWN && mg && FB.can("costs") && !SP.inactive ? { icon: "percent", label: "Agregar un descuento", onClick: function () { S.part = "billing"; render(); discSheet(null); } } : null,
      !OWN && mg ? "sep" : null,
      !OWN && mg && !SP.inactive ? { icon: "ban", label: "Dar de baja el proveedor", sub: "Sus productos pierden su costo. Se puede reactivar.", danger: true, onClick: dropSupplier } : null,
      !OWN && mg && SP.inactive ? { icon: "rotate-ccw", label: "Reactivar", onClick: reactivate } : null,
      !can && !mg && !OWN ? { icon: "lock", label: "Cambiarlo pide «Administrar proveedores»", disabled: true } : null
    ] });
  }
  function model() { FB.toast("Bajaste «Lista propia - planilla modelo.xlsx»", { icon: "download" }); }
  function reactivate() { SP.inactive = false; FB.toast(FB.esc(SP.name) + " está activo de nuevo", { ok: true, undo: function () { SP.inactive = true; render(); } }); render(); }

  /* ---------------- Eventos ---------------- */
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    if (!FB.ext.installed("formats-offers")) PARTS = PARTS.filter(function (p) { return p[0] !== "offers"; });   // 00 · R12.2: las ofertas vienen con «Otros formatos y ofertas»
    if (!FB.ext.installed("dollar-products")) document.head.insertAdjacentHTML("beforeend", "<style>.sp-row-set:has([data-set=currency]), .sp-set:has([data-set=currency]) { display: none !important; }</style>");   // la moneda, con «Productos en dólares»
    render();
    document.addEventListener("cat:lists", render);
    document.addEventListener("click", function (e) {
      if (e.target.closest(".mock-states")) return;
      var p = e.target.closest("[data-part-tab]"); if (p) { S.part = p.dataset.partTab; S.q = ""; S.shown = 50; S.gone = false; render(); p.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); return; }
      var cb = e.target.closest("[data-cost]"); if (cb) { var x = prods[+cb.dataset.cost], c = CAT.costOf(x.p, x.e); FB.explain(cb, { title: "Así se calcula", lines: c.lines, total: ["Costo", c.value == null ? "falta la cotización" : CAT.money2(c.value)], note: FB.esc(x.desc) + ". " + (c.list ? "Lista del " + CAT.long(c.list.date) + (c.old ? ": tiene más de " + CAT.OLD_DAYS + " días, no cuenta para el más barato." : ".") : "") }); return; }
      var ch = e.target.closest("[data-chat]"); if (ch) { var l = CAT.list(ch.dataset.chat); FB.openReaderChat({ file: l.file, sid: sid, mode: "question", onAnswered: function () { l.status = "waiting"; render(); } }); return; }
      var rv = e.target.closest("[data-review]"); if (rv) { FB.go("price-list-review", "push", "list=" + rv.dataset.review); return; }
      var fl = e.target.closest("[data-file]"); if (fl) { FB.toast("Bajaste «" + FB.esc(CAT.list(fl.dataset.file).file) + "»", { icon: "download" }); return; }
      var om = e.target.closest("[data-of-more]"); if (om) { var o = OFFERS.filter(function (z) { return z.id === om.closest("[data-o]").dataset.o; })[0]; FB.menu({ title: FB.esc(offerTarget(o)), subtitle: CAT.pct(o.pct) + " % hasta el " + CAT.short(o.until), items: [{ icon: "pencil", label: "Cambiar el descuento o la fecha", onClick: function () { offerSheet(o); } }, { icon: "circle-x", label: "Anular la oferta", danger: true, onClick: function () { voidOffer(o); } }] }); return; }
      var dc = e.target.closest("[data-disc]"); if (dc) { discSheet(+dc.dataset.disc); return; }
      var set = e.target.closest("[data-set]");
      if (set && !set.disabled) {
        var k = set.dataset.set, b = e.target.closest("button[data-v]");
        if (k === "vat") { changeBilling(function () { SP.vatIncluded = !SP.vatIncluded; }, "vat"); return; }
        if (b && !b.disabled && !b.classList.contains("is-selected")) {
          var v = b.dataset.v;
          if (k === "currency") changeBilling(function () { SP.currency = v; }, "currency");
          if (k === "defaultVat") changeBilling(function () { SP.defaultVat = +v; }, "defaultVat");
          if (k === "onChange") changeBilling(function () { SP.onChange = v; }, "onChange");
        }
        return;
      }
      var a = e.target.closest("[data-act]"); if (!a || a.disabled) return;
      switch (a.dataset.act) {
        case "screen-more": screenMenu(); break;
        case "upload": FB.openUpload({ sid: sid }); break;
        case "model": model(); break;
        case "react": reactivate(); break;
        case "more": S.shown += 50; drawProducts(); break;
        case "gone": S.gone = !S.gone; drawProducts(); break;
        case "disc-add": discSheet(null); break;
        case "offer-new": offerSheet(null); break;
        case "wa": e.preventDefault(); FB.toast("Se abre WhatsApp con " + FB.esc(SP.name), { icon: "message-circle" }); break;
      }
    });
    if (!OWN) FB.addState({ id: "sup", label: "El proveedor", value: sid, options: CAT.SUPPLIERS.filter(function (s) { return !s.own; }).map(function (s) { return [s.id, s.name + (s.inactive ? " (dado de baja)" : s.currency === "USD" ? " (en dólares)" : "")]; }), onChange: function (v) { var u = new URL(location.href); u.searchParams.set("s", v); location.href = u.toString(); } });
    if (!OWN) FB.addState({ id: "applying", label: "Una lista suya", value: applying ? "1" : "0", options: [["0", "Ninguna aplicándose"], ["1", "Se está aplicando"]], onChange: function (v) { applying = v === "1"; render(); } });
    if (OWN) FB.addState({ id: "own", label: "La lista propia", value: Q.get("own") || "some", options: [["some", "Con productos y servicios"], ["empty", "Vacía"]], onChange: function (v) { var u = new URL(location.href); if (v === "empty") u.searchParams.set("own", "empty"); else u.searchParams.delete("own"); location.href = u.toString(); } });
    FB.on(render);
  });
})();
