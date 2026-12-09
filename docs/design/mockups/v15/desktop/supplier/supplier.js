/* El proveedor (08 · pantalla 4) con sus partes: Datos, Cómo cobra, Listas, Productos y Ofertas
   (pantalla 7). La misma pantalla es la lista propia (pantalla 8) cuando el body dice data-screen="own-list".
   Subir una lista es ../price-lists/upload.js; el chat, ../price-list-review/reader-chat.js.
   Dirección: ?s=<proveedor>&part=data|billing|lists|products|offers. Estados: ?applying=1 (una lista
   suya se está aplicando), ?own=empty (la lista propia sin productos). */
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
  document.body.dataset.title = SP.name;
  document.title = SP.name + " · Ferrebress · versión 1";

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
  tpl.innerHTML = (OWN ? '<button class="btn sm" data-act="model" data-key="P" data-need="loadLists"><i class="icon-s" data-icon="file-down"></i>Bajar la planilla modelo</button>' : "") +
    (SP.inactive ? "" : '<button class="btn sm btn-primary" data-act="upload" data-key="S" data-need="loadLists"><i class="icon-s" data-icon="upload"></i>Subir una lista</button>');
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="sp"><div class="sp-head"><div class="segmented sp-parts" role="tablist"></div><span class="spacer"></span><span class="t-detail sp-meta"></span></div><div class="sp-part"></div></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  // La lista propia no tiene «Cómo cobra» ni «Ofertas» (08 · R14.7): sus precios son en pesos, sin descuentos
  function visibleParts() { return PARTS.filter(function (p) { return (!p[2] || FB.can(p[2])) && !(OWN && (p[0] === "billing" || p[0] === "offers")); }); }
  function renderHead() {
    var parts = visibleParts();
    if (!parts.some(function (p) { return p[0] === S.part; })) S.part = parts[0][0];
    $(".sp-parts").innerHTML = parts.length > 1 ? parts.map(function (p, i) { return '<button role="tab" data-part="' + p[0] + '" data-key="' + (i + 1) + '" class="' + (S.part === p[0] ? "is-selected" : "") + '">' + p[1] + "</button>"; }).join("") : "";
    $(".sp-parts").hidden = parts.length < 2;
    var l = CAT.lastApplied(sid);
    $(".sp-meta").innerHTML = SP.inactive ? '<span class="pill urgent">Dado de baja el ' + CAT.long(SP.inactiveSince) + "</span>" : FB.can("costs") ? (l ? "Última lista aplicada: " + CAT.long(l.date) + " · " + CAT.ago(l.date) : "Sin listas todavía") + (SP.currency === "USD" ? ' · <span class="pill pine" style="height:20px;font-size:12px">En dólares</span>' : "") : "";
    FB.decorate($(".sp-head"));
    // 1.5: «Dar de baja» deja la pantalla y va al «…» (pantalla 4, teclado: «Otras cosas» de la ficha)
    FB.screenDots(function () {
      if (OWN || !FB.can("manageSuppliers")) return [];
      return SP.inactive ? [{ label: "Reactivar el proveedor", icon: "rotate-ccw", fn: function () { SP.inactive = false; FB.toast(SP.name + " está activo de nuevo", { ok: true, undo: function () { SP.inactive = true; render(); } }); render(); } }]
        : [{ label: "Dar de baja el proveedor", icon: "ban", key: "D", danger: true, fn: dropSupplier }];
    });
  }
  function render() {
    renderHead();
    var box = $(".sp-part");
    ({ data: partData, billing: partBilling, lists: partLists, products: partProducts, offers: partOffers })[S.part](box);
    FB.decorate(box);
    var u = new URL(location.href); u.searchParams.set("part", S.part); history.replaceState(null, "", u.toString());
  }
  function savedFlash(el) { var f = el && el.closest(".field") && el.closest(".field").querySelector(".sp-saved"); if (f) { f.classList.add("is-in"); setTimeout(function () { f.classList.remove("is-in"); }, 1600); } }

  /* ---------------- Datos ---------------- */
  var FIELDS = [["name", "Nombre", "wide"], ["cuit", "CUIT", ""], ["seller", "Vendedor", ""], ["phone", "Teléfono o WhatsApp", ""], ["email", "Correo", ""], ["note", "Nota", "wide"], ["terms", "Plazo de pago", ""]];
  function partData(box) {
    var edit = FB.can("manageSuppliers") && !SP.inactive;
    if (OWN) {
      box.innerHTML = '<div class="sp-cols"><div class="card sp-card"><h3>La lista propia <button class="help-q" data-help="Se carga subiendo una planilla, como la de cualquier proveedor: lo que deja de traer se da de baja. No tiene CUIT, vendedor, teléfono ni correo, no se le cambia el nombre ni se da de baja, y no figura en «Para comprar»." data-help-title="La lista propia" aria-label="Qué es">?</button></h3><p class="quiet" style="margin:0">Productos propios y servicios (copiar una llave, cortar un caño).</p>' +
        '<div class="sp-row-set"><div class="t-label">La planilla modelo <button class="help-q" data-help="En «precio» va lo que le cuesta a la ferretería; en un servicio, su precio de venta tal cual, sin redondear. En «Servicio», una X si lo es." data-help-title="La planilla modelo" aria-label="Cómo se llena">?</button></div><div class="model-cols">' + ["código", "descripción", "marca", "precio", "IVA", "código de barras", "Servicio"].map(function (c) { return "<span>" + c + "</span>"; }).join("") + '</div></div>' +
        "</div>" +   // 1.5: «Bajar la planilla modelo» y «Subir» ya están arriba, en la cabecera
        '<div class="card sp-card"><h3>Lo que tiene</h3>' + ownCounts() + "</div></div>";
      return;
    }
    box.innerHTML = '<div class="sp-cols"><div style="display:grid;gap:14px"><div class="card sp-card">' +
      (SP.inactive ? '<div class="notice urgent">' + FB.icon("ban", "icon-s") + '<span class="grow">Dado de baja desde el ' + CAT.long(SP.inactiveSince) + ' <button class="help-q" data-help="Si se reactiva vuelve con sus datos, cómo cobra y sus lectores; sus productos vuelven al aplicar su próxima lista." data-help-title="Dado de baja" aria-label="Qué pasa si se reactiva">?</button></span>' + (FB.can("manageSuppliers") ? '<button class="btn sm" data-act="react">' + FB.icon("rotate-ccw", "icon-s") + "Reactivar</button>" : "") + "</div>" : "") +
      '<div class="sp-form">' + FIELDS.map(function (f) {
        var v = f[0] === "terms" ? (SP.terms ? SP.terms + " días" : "") : SP[f[0]] || "";
        if (!edit) return '<div class="field ' + f[2] + '"><div class="label">' + f[1] + '</div><div class="ro' + (v ? "" : " empty") + '">' + (v ? FB.esc(v) + (f[0] === "phone" && SP.whatsapp ? ' <span class="pill success" style="height:20px;font-size:12px;margin-left:8px">WhatsApp</span>' : "") : "Sin cargar") + "</div></div>";
        var input = f[0] === "terms" ? '<div class="input-group"><input class="input num" id="f-terms" inputmode="numeric" value="' + (SP.terms || "") + '" placeholder="0"><span class="affix end">días</span></div>' : '<input class="input" id="f-' + f[0] + '" value="' + FB.esc(v) + '"' + (f[0] === "cuit" ? ' placeholder="30-11111111-8"' : f[0] === "phone" ? ' placeholder="11 5555-0100"' : "") + ">";
        return '<div class="field ' + f[2] + '"><label for="f-' + f[0] + '">' + f[1] + (f[0] === "terms" ? ' <button class="help-q" data-help="Lo usa Compras para saber cuándo vence cada factura." data-help-title="Plazo de pago" aria-label="Para qué sirve">?</button>' : "") + '<span class="spacer" style="flex:1"></span><span class="sp-saved">' + FB.icon("check", "icon-s") + "Guardado</span></label>" + input +
          (f[0] === "phone" ? '<label class="check" style="font-size:14px"><input type="checkbox" id="f-wa"' + (SP.whatsapp ? " checked" : "") + ">Tiene WhatsApp</label>" : "") + "" + '<div class="err"></div></div>';
      }).join("") + "</div>" +
      '<div class="quieter sp-foot">' + (edit ? FB.icon("check", "icon-s") + "Se guarda solo, con «Deshacer»" : FB.icon("lock", "icon-s") + "Solo lectura: cambiarlo pide «Administrar proveedores»") + "</div></div>" +
      "</div>" + contactCard() + "</div>";
    if (edit) FIELDS.forEach(function (f) { var el = $("#f-" + f[0]); if (el) { el.dataset.prev = el.value; el.addEventListener("change", function () { saveField(f, el); }); el.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); el.blur(); } }); } });
    var wa = $("#f-wa"); if (wa) wa.addEventListener("change", function () { SP.whatsapp = wa.checked; FB.toast(wa.checked ? "Tiene WhatsApp" : "Sin WhatsApp", { ok: true, undo: function () { SP.whatsapp = !wa.checked; render(); } }); });
  }
  function contactCard() {
    return '<div class="card sp-card"><h3>Para comunicarse</h3>' +
      (SP.phone ? '<div style="display:flex;gap:10px;align-items:center;font-weight:700">' + FB.icon(SP.whatsapp ? "message-circle" : "phone", "icon") + FB.esc(SP.phone) + "</div>" : "") +
      (SP.email ? '<div style="display:flex;gap:10px;align-items:center;font-weight:700">' + FB.icon("mail", "icon") + FB.esc(SP.email) + "</div>" : "") +
      (!SP.phone && !SP.email ? '<span class="t-detail">Sin teléfono ni correo.</span>' : "") +
      (SP.note ? '<div class="notice">' + FB.icon("notebook-pen", "icon-s") + '<span class="grow">' + FB.esc(SP.note) + "</span></div>" : "") + "</div>";
  }
  function saveField(f, el) {
    var v = el.value.trim(), prev = el.dataset.prev, err = el.closest(".field").querySelector(".err");
    err.innerHTML = ""; el.classList.remove("is-invalid");
    function bad(t) { err.innerHTML = '<div class="error-text">' + FB.icon("circle-alert", "icon-s") + t + "</div>"; el.classList.add("is-invalid"); el.closest(".input-group") && el.closest(".input-group").classList.add("is-invalid"); }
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
    SP[key] = key === "terms" ? (+v || 0) : v; el.dataset.prev = v; savedFlash(el);
    if (key === "name") { $(".header h1").textContent = v; document.body.dataset.title = v; }
    FB.toast(f[1] + (v ? ": " + v + (key === "terms" ? " días" : "") : " borrado"), { ok: true, undo: function () { SP[key] = key === "terms" ? (+prev || 0) : prev; if (key === "name") $(".header h1").textContent = prev; render(); } });
  }
  function ownCounts() {
    var svc = prods.filter(function (x) { return x.p.kind === "service"; }).length, own = prods.length - svc;
    if (!prods.length) return '<div class="empty" style="padding:20px 0"><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">Todavía no hay nada <button class="help-q" data-help="Acá van los productos propios y los servicios. Se empieza bajando la planilla modelo y subiéndola completa." aria-label="Cómo se empieza">?</button></div></div>';
    return '<div class="stats" style="grid-template-columns:1fr 1fr"><div class="stat"><span class="ico">' + FB.icon("package", "icon") + '</span><span><span class="label">Productos propios</span><span class="value" style="display:block">' + own + '</span></span></div><div class="stat"><span class="ico">' + FB.icon("hand", "icon") + '</span><span><span class="label">Servicios</span><span class="value" style="display:block">' + svc + "</span></span></div></div>";
  }
  function dropSupplier() {
    if (applying) { FB.toast("Se está aplicando una lista de " + SP.name + ": cuando termine se puede dar de baja", { icon: "hourglass" }); return; }
    var lose = prods.filter(function (x) { return x.real ? !x.p.discontinued : true; });
    var only = lose.filter(function (x) { return !x.real || x.p.s.length === 1; }).length;
    var pend = CAT.pendingOf(sid);
    var d = FB.dialog({ icon: "ban", tone: "error", title: "¿Dar de baja " + FB.esc(SP.name) + "?", body:
      '<div style="display:grid;gap:10px;font-size:15px;line-height:22px"><div><b>' + FB.thousands(lose.length) + " productos</b> pierden su costo de " + FB.esc(SP.name) + ".</div>" +
      "<div><b>" + FB.thousands(only) + "</b> quedan dados de baja, porque solo los trae él: conservan su stock y dejan de aparecer al buscar. " + FB.thousands(lose.length - only) + " siguen con el costo de otro proveedor.</div>" +
      (pend ? "<div>Su lista del " + CAT.short(pend.date) + " que está " + (pend.status === "waiting" ? "en espera" : "pendiente") + " se descarta.</div>" : "") +
      '<div class="t-detail">No se recupera con «Deshacer»: se puede reactivar y sus productos vuelven al aplicar su próxima lista.</div></div>',
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Volver <span class="hint">Esc</span></button><button class="btn btn-danger" data-a="ok">Dar de baja: ' + FB.thousands(lose.length) + " pierden el costo, " + FB.thousands(only) + " quedan dados de baja</button>" });   // 08 · R2.4
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () { d.close("ok"); SP.inactive = true; SP.inactiveSince = "2026-12-08"; if (pend) pend.status = "discarded"; FB.toast(SP.name + " quedó dado de baja", { icon: "ban" }); var up = $('[data-act="upload"]'); if (up) up.remove(); render(); });
  }

  /* ---------------- Cómo cobra (R3, R15) ---------------- */
  var bState = null;
  function snapshot() { return JSON.stringify({ c: SP.currency, v: SP.vatIncluded, d: SP.discounts, dv: SP.defaultVat, oc: SP.onChange }); }
  function restore(s) { var o = JSON.parse(s); SP.currency = o.c; SP.vatIncluded = o.v; SP.discounts = o.d; SP.defaultVat = o.dv; SP.onChange = o.oc; }
  function sample() { return prods.filter(function (x) { return x.real && !x.p.kind; })[0] || prods[0]; }
  function partBilling(box) {
    var edit = FB.can("manageSuppliers") && !SP.inactive;
    var ex = sample();
    var brands = {}; prods.forEach(function (x) { brands[x.brand] = 1; }); brands = Object.keys(brands).sort();
    var dis = edit ? "" : " disabled";
    box.innerHTML = '<div class="sp-cols"><div class="card sp-card">' +
      '<div class="sp-row-set"><div class="t-label">La moneda de su lista</div><div class="segmented" data-set="currency"><button data-v="ARS" class="' + (SP.currency !== "USD" ? "is-selected" : "") + '"' + dis + '>Pesos</button><button data-v="USD" class="' + (SP.currency === "USD" ? "is-selected" : "") + '"' + dis + ">Dólares</button></div>" + (SP.currency === "USD" ? '<span class="quiet">Pasa a pesos con la cotización' + (CAT.RATE ? " (" + CAT.money2(CAT.RATE.value) + ")" : ", que falta cargar") + "</span>" : "") + "</div>" +
      '<button class="sp-switch" data-set="vat"' + dis + '><span class="switch' + (SP.vatIncluded ? " is-on" : "") + '"></span>Sus precios incluyen IVA</button>' +
      '<div class="sp-row-set"><div class="t-label" style="display:flex;align-items:center;gap:8px">Sus descuentos <button class="help-q" data-help="Se encadenan: dan lo mismo en cualquier orden. Cada uno vale para todas las marcas o para una." data-help-title="Descuentos" aria-label="Cómo se aplican">?</button><span class="spacer" style="flex:1"></span>' + (edit ? '<button class="btn sm" data-act="disc-add" data-key="A">' + FB.icon("plus", "icon-s") + "Agregar un descuento</button>" : "") + '</div><div class="disc-list"></div></div>' +
      '<div class="sp-row-set"><div class="t-label">Su IVA de arranque <button class="help-q" data-help="Para los productos cuya lista no dice el IVA. Cambiarlo no cambia el IVA de los que ya existen." data-help-title="IVA de arranque" aria-label="Para qué sirve">?</button></div><div class="segmented" data-set="defaultVat">' + [21, 10.5, 27].map(function (v) { return '<button data-v="' + v + '" class="' + (SP.defaultVat === v ? "is-selected" : "") + '"' + dis + ">" + CAT.pct(v) + " %</button>"; }).join("") + '</div></div>' +
      '<div class="sp-row-set"><div class="t-label">Al cambiar cómo cobra, los costos</div><div class="segmented" data-set="onChange"><button data-v="recalc" class="' + (SP.onChange !== "next" ? "is-selected" : "") + '"' + dis + '>Se recalculan con la última lista</button><button data-v="next" class="' + (SP.onChange === "next" ? "is-selected" : "") + '"' + dis + ">Cambian desde la próxima lista</button></div></div>" +
      (edit ? "" : '<div class="quieter sp-foot">' + FB.icon("lock", "icon-s") + "Solo lectura: cambiarlo pide «Administrar proveedores»</div>") +
      '</div><div class="card calc-card"></div></div>';
    drawDiscounts(edit, brands);
    drawCalc(ex);
  }
  function drawCalc(ex) {
    var c = $(".calc-card"); if (!c) return;
    if (!ex) { c.innerHTML = '<div class="t-label">Así queda un costo</div><span class="t-detail">Cuando tenga productos, acá se ve la cuenta de uno.</span>'; return; }
    var r = CAT.costOf({ vat: ex.p.vat || 21, brand: ex.brand }, Object.assign({}, ex.e, { offer: null }));
    c.innerHTML = '<div class="t-label" style="color:var(--ink)">Así queda un costo</div><div class="t-detail" style="font-size:13px;margin-bottom:4px">' + FB.esc(ex.desc) + " · " + FB.esc(ex.brand) + "</div>" +
      r.lines.map(function (l) { return '<div class="line"><span>' + l[0] + '</span><span class="num">' + l[1] + "</span></div>"; }).join("") +
      '<div class="line total"><span>Costo</span><span class="num">' + (r.value == null ? "falta la cotización" : CAT.money2(r.value)) + "</span></div>";
  }
  function drawDiscounts(edit, brands) {
    var box = $(".disc-list"); if (!box) return;
    if (!SP.discounts.length) { box.innerHTML = '<div class="disc-empty">Sin descuentos: el costo es el precio de lista' + (SP.vatIncluded ? " sin el IVA" : "") + ".</div>"; return; }
    box.innerHTML = SP.discounts.map(function (d, i) {
      if (!edit) return '<div class="disc"><span class="n">' + FB.icon("percent", "icon-s") + '</span><b>' + FB.esc(d.name) + '</b><span class="num" style="font-weight:800">' + CAT.pct(d.pct) + ' %</span><span class="t-detail">' + (d.brand ? "Solo " + FB.esc(d.brand) : "Todas las marcas") + "</span><span></span></div>";
      return '<div class="disc" data-i="' + i + '"><span class="n">' + FB.icon("percent", "icon-s") + '</span><input class="input" data-f="name" value="' + FB.esc(d.name) + '" aria-label="Nombre del descuento"><div class="input-group"><input class="input num" data-f="pct" value="' + CAT.pct(d.pct) + '" inputmode="decimal" aria-label="Porcentaje"><span class="affix end">%</span></div>' +
        '<select class="select" data-f="brand" aria-label="A qué marcas"><option value="">Todas las marcas</option>' + brands.map(function (b) { return "<option" + (d.brand === b ? " selected" : "") + ">" + FB.esc(b) + "</option>"; }).join("") + "</select>" +
        '<span class="moves"><button class="btn btn-plain btn-icon sm" data-rm aria-label="Quitar">' + FB.icon("trash-2", "icon-s") + "</button></span></div>";
    }).join("");
  }
  // Un cambio de cómo cobra: con «Recalcular», antes se ve cuántos costos cambian (R3.5)
  function changeBilling(mutate, what, focusSel) {
    var before = snapshot();
    var ex = sample();
    var oldC = ex ? CAT.costOf({ vat: 21, brand: ex.brand }, ex.e).value : null;
    mutate();
    var newC = ex ? CAT.costOf({ vat: 21, brand: ex.brand }, ex.e).value : null;
    var touched = what === "defaultVat" || what === "onChange" ? 0 : prods.filter(function (x) { var d = SP.discounts.concat(JSON.parse(before).d); return !d.some(function (q) { return q.brand; }) || true; }).length;
    if (oldC === newC && what !== "discounts" && what !== "vat" && what !== "currency") touched = 0;
    if (what === "discounts" || what === "vat" || what === "currency") {
      var brandOnly = SP.discounts.concat(JSON.parse(before).d).filter(function (q) { return q.brand; });
      if (brandOnly.length && JSON.stringify(SP.discounts.filter(function (q) { return !q.brand; })) === JSON.stringify(JSON.parse(before).d.filter(function (q) { return !q.brand; })) && what === "discounts") touched = prods.filter(function (x) { return brandOnly.some(function (q) { return q.brand === x.brand; }); }).length;
    }
    function done(msg) { render(); if (focusSel) { var f = $(focusSel); if (f) f.focus(); } FB.toast(msg, { ok: true, undo: function () { restore(before); render(); } }); }
    if (SP.onChange === "next" || !touched || what === "onChange" || what === "defaultVat") { done(what === "defaultVat" ? "IVA de arranque: " + CAT.pct(SP.defaultVat) + " %" : what === "onChange" ? "Se guardó" : SP.onChange === "next" && touched ? "Se guardó: los costos cambian con la próxima lista" : "Se guardó"); return; }
    var last = CAT.lastApplied(sid);
    var d = FB.dialog({ icon: "calculator", title: "Cambian " + FB.thousands(touched) + " costos", body: '<div style="display:grid;gap:10px;font-size:15px;line-height:22px"><div>Se vuelven a calcular con la lista del ' + (last ? CAT.long(last.date) : "—") + " y cambian sus precios de venta.</div>" + (ex ? '<div class="of-preview"><span>Por ejemplo, ' + FB.esc(ex.desc) + ":</span><span><b>" + CAT.money2(oldC) + "</b> → <b>" + (newC == null ? "sin cotización" : CAT.money2(newC)) + "</b></span></div>" : "") + '<div class="t-detail">Todo o nada: si falla, no cambia ni cómo cobra ni ningún costo.</div></div>',
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-a="ok">Cambiar ' + FB.thousands(touched) + " costos</button>",
      onClose: function (why) { if (why !== "ok") { restore(before); render(); } } });
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () { d.close("ok"); done("Cambiaron " + FB.thousands(touched) + " costos"); });
  }

  /* ---------------- Listas (R6.7) ---------------- */
  var STATUS = { applied: ["Aplicada", "success"], waiting: ["En espera", "urgent"], unreadable: ["No se pudo leer", "error"], question: ["Con una pregunta", "pine"], discarded: ["Descartada", ""], reading: ["Leyendo", "pine"], applying: ["Aplicándose", "pine"] };
  function partLists(box) {
    var ls = CAT.listsOf(sid).filter(function (l) { return STATUS[l.status]; });
    if (applying && ls[0]) ls[0] = Object.assign({}, ls[0], { status: "applying" });
    if (!ls.length) { box.innerHTML = '<div class="card"><div class="empty"><div class="badge">' + FB.icon("file-spreadsheet", "icon-xl") + '</div><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">Todavía no tiene listas <button class="help-q" data-help="' + (OWN ? "Se empieza bajando la planilla modelo, completándola y subiéndola." : "Subí la primera: los productos salen de ahí.") + '" aria-label="Cómo se empieza">?</button></div>' + (FB.can("loadLists") && !SP.inactive ? '<button class="btn btn-primary" data-act="upload">' + FB.icon("upload", "icon-s") + "Subir una lista</button>" : "") + "</div></div>"; return; }
    box.innerHTML = '<div class="table-wrap sp-table"><table class="table"><thead><tr><th>Fecha</th><th>Estado</th><th>Archivo</th><th>Subió</th><th>Aplicó o descartó</th><th></th></tr></thead><tbody>' + ls.map(function (l) {
      var st = STATUS[l.status];
      var act = l.status === "waiting" ? '<a class="link" href="../price-list-review/index.html?list=' + l.id + '">Ver qué cambia</a>' : l.status === "question" ? '<button class="link" data-chat="' + l.id + '">' + (FB.can("chatAi") ? "Contestarle a la IA" : "Ver la pregunta") + "</button>" : l.status === "unreadable" ? '<span class="t-detail" style="max-width:260px;display:block;white-space:normal">' + FB.esc(l.reason) + "</span>" : "";
      return '<tr data-l="' + l.id + '"><td style="font-weight:800;white-space:nowrap">' + CAT.long(l.date) + '<span class="t-detail" style="font-size:12px">' + (l.kind === "full" ? "completa" : "solo cambios") + '</span></td><td><span class="pill ' + st[1] + '">' + (l.status === "applying" ? '<span class="spinner" style="width:12px;height:12px;border-width:2px"></span>' : "") + st[0] + "</span>" + (l.generated ? '<span class="t-detail" style="font-size:12px">lector de la IA</span>' : "") + "</td>" +
        "<td>" + (l.kept !== false ? '<button class="link" data-file="' + l.id + '">' + FB.icon("download", "icon-s") + " " + FB.esc(l.file) + "</button>" : '<span class="t-detail">' + FB.esc(l.file) + "<br>Ya no se guarda el archivo</span>") + "</td>" +
        '<td style="white-space:nowrap">' + FB.esc(l.by) + '<span class="t-detail" style="font-size:12px">' + FB.esc(l.at) + "</span></td>" +
        '<td style="white-space:nowrap">' + (l.appliedBy ? FB.esc(l.appliedBy) + '<span class="t-detail" style="font-size:12px">aplicó · ' + l.appliedAt + "</span>" : l.discardedBy ? FB.esc(l.discardedBy) + '<span class="t-detail" style="font-size:12px">descartó · ' + l.discardedAt + "</span>" : "—") + "</td><td>" + act + "</td></tr>";
    }).join("") + "</tbody></table></div>";
  }

  /* ---------------- Productos (R8; servicios de la lista propia, R14.5) ---------------- */
  function costCell(x) {
    if (x.p.kind === "service") return '<span class="pill pine" style="height:20px;font-size:12px;margin-right:6px">Servicio</span><b>' + FB.money(x.p.salePrice) + "</b>";
    if (x.p.kind === "combo") return "—";
    var c = CAT.costOf(x.p, x.e);
    return '<button class="cost-btn" data-cost="' + prods.indexOf(x) + '">' + (c.value == null ? CAT.money2(c.usd, "USD") + " · sin cotización" : CAT.money2(c.value)) + "</button>" + (c.usd != null && c.value != null ? '<span class="t-detail" style="font-size:12px">' + CAT.money2(c.usd, "USD") + "</span>" : "");
  }
  var plist;
  function partProducts(box) {
    var w = CAT.norm(S.q.trim()).split(/\s+/).filter(Boolean);
    var rows = prods.filter(function (x) { var hay = CAT.norm(x.code + " " + x.desc + " " + x.brand); return w.every(function (t) { return hay.indexOf(t) >= 0; }); });
    var gone = GONE.filter(function (p) { var hay = CAT.norm((p.code || "") + " " + p.desc + " " + p.brand); return w.every(function (t) { return hay.indexOf(t) >= 0; }); });
    box.innerHTML = '<div class="sp-bar"><label class="search" for="sp-q"><i class="icon" data-icon="search"></i><input id="sp-q" placeholder="Buscá por código o palabras" autocomplete="off" value="' + FB.esc(S.q) + '"><span class="hint">/</span></label>' +
      (GONE.length ? '<button class="chip' + (S.gone ? " is-selected" : "") + '" data-act="gone" data-key="J">Dados de baja <span class="n">' + GONE.length + "</span></button>" : "") +
      '<span class="spacer"></span><span class="t-detail">' + (S.gone ? "" : FB.thousands(rows.length) + (rows.length === 1 ? " producto" : " productos") + (w.length ? " con «" + FB.esc(S.q) + "»" : "")) + "</span></div>" +
      '<div class="table-wrap sp-table"><table class="table"><thead><tr><th>Código</th><th>Descripción</th><th>Marca</th><th class="r">' + (OWN ? "Costo o precio" : "Costo") + '</th></tr></thead><tbody></tbody></table></div>';
    var tb = $("tbody", box), h = "";
    if (S.gone) {
      h = gone.length ? gone.map(function (p) { var L = CAT.list(p.discontinued.from); return '<tr><td class="code">' + FB.esc(p.code || CAT.codeOf(p) || "—") + "</td><td><b>" + FB.esc(p.desc) + '</b></td><td>' + FB.esc(p.brand) + '</td><td class="r t-detail">Dejó de venir en la lista del ' + (L ? CAT.long(L.date) : "—") + ((p.stock || 0) > 0 ? " · le quedan " + p.stock + " un." : "") + "</td></tr>"; }).join("") : '<tr><td colspan="4" class="t-detail" style="padding:20px">No hay dados de baja con «' + FB.esc(S.q) + "».</td></tr>";
    } else if (!prods.length) {
      h = '<tr><td colspan="4"><div class="empty"><div class="t-section">' + (OWN ? "Todavía no hay productos propios ni servicios" : "Todavía no tiene productos") + ' <button class="help-q" data-help="' + (OWN ? "Se empieza bajando la planilla modelo." : "Salen de su primera lista.") + '" aria-label="Cómo se llena">?</button></div>' + (OWN && FB.can("loadLists") ? '<button class="btn btn-primary" data-act="model">' + FB.icon("file-down", "icon-s") + "Bajar la planilla modelo</button>" : "") + "</div></td></tr>";
    } else if (!rows.length) {
      h = '<tr><td colspan="4"><div class="empty" style="padding:28px"><div class="t-section">No hay productos con «' + FB.esc(S.q) + '» <button class="help-q" data-help="Se busca por código o por palabras de la descripción o la marca." aria-label="Cómo se busca">?</button></div></div></td></tr>';
    } else {
      h = rows.slice(0, S.shown).map(function (x) { var of = x.e.offer && CAT.offerActive(x.e.offer) ? x.e.offer : null; return '<tr data-i="' + prods.indexOf(x) + '"><td class="code">' + FB.esc(x.code) + "</td><td><b>" + FB.esc(x.desc) + "</b>" + (of ? ' <span class="pill action" style="height:20px;font-size:11px">Oferta ' + CAT.pct(of.pct) + " % hasta el " + CAT.short(of.until) + "</span>" : "") + "</td><td>" + FB.esc(x.brand) + '</td><td class="r">' + costCell(x) + "</td></tr>"; }).join("");
      if (rows.length > S.shown) h += '<tr class="more"><td colspan="4"><button class="btn sm" data-act="more" data-key="M">Traer 50 más · se ven ' + FB.thousands(S.shown) + " de " + FB.thousands(rows.length) + "</button></td></tr>";
    }
    tb.innerHTML = h;
    var q = $("#sp-q");
    plist = FB.list(tb, { rows: "tr[data-i]", input: q, onEnter: function (el) { var b = $(".cost-btn", el); if (b) b.click(); } });
    q.addEventListener("input", function () { S.q = q.value; S.shown = 50; var pos = q.selectionStart; render(); var nq = $("#sp-q"); nq.focus(); nq.setSelectionRange(pos, pos); });
  }

  /* ---------------- Ofertas (pantalla 7, R13) ---------------- */
  function partOffers(box) {
    var all = offersOf(), act = all.filter(function (o) { return o.status === "active"; }), old = all.filter(function (o) { return o.status !== "active"; });
    var can = FB.can("loadLists") && !SP.inactive;
    function row(o, live) {
      var origin = o.from === "list" ? "La trajo la lista del " + CAT.short(CAT.list(o.list).date) : "A mano · " + FB.esc(o.by) + ", " + o.at;
      return '<tr data-o="' + o.id + '"><td><b>' + FB.esc(offerTarget(o)) + "</b>" + (o.brand ? "" : '<span class="t-detail" style="font-size:12px">un producto</span>') + '</td><td class="r" style="font-weight:800">' + CAT.pct(o.pct) + ' %</td><td style="white-space:nowrap">' + (live ? "hasta el " : o.status === "voided" ? "anulada · era hasta el " : "terminó el ") + CAT.long(o.until) + "</td><td>" + origin + (o.status === "voided" ? '<span class="t-detail" style="font-size:12px">anuló ' + FB.esc(o.voidedBy) + ", " + o.voidedAt + "</span>" : "") + '</td><td class="r">' + FB.thousands(touches(o)) + (touches(o) === 1 ? " producto" : " productos") + "</td>" +
        '<td class="r" style="white-space:nowrap">' + (live && can ? '<button class="btn sm btn-plain" data-of="edit">Cambiar</button><button class="btn sm btn-plain" data-of="void">Anular</button>' : "") + "</td></tr>";
    }
    var head = "<thead><tr><th>A qué vale</th><th class=\"r\">Descuento</th><th>Hasta</th><th>De dónde sale</th><th class=\"r\">Toca</th><th></th></tr></thead>";
    box.innerHTML = '<div class="sp-bar"><span class="t-section">Vigentes</span><button class="help-q" data-help="Mientras dura, la oferta se resta del costo como un descuento más, el último, y el precio de venta baja con él. Al terminar, vuelve solo." data-help-title="Ofertas" aria-label="Cómo funciona">?</button><span class="spacer"></span>' + (can ? '<button class="btn btn-dark sm" data-act="offer-new" data-key="C">' + FB.icon("badge-percent", "icon-s") + "Cargar una oferta</button>" : "") + "</div>" +
      (act.length ? '<div class="table-wrap sp-table"><table class="table">' + head + "<tbody>" + act.map(function (o) { return row(o, true); }).join("") + "</tbody></table></div>"
        : '<div class="card"><div class="empty" style="padding:36px"><div class="badge">' + FB.icon("badge-percent", "icon-xl") + '</div><div class="t-section">' + FB.esc(SP.name) + ' no tiene ofertas <button class="help-q" data-help="Se cargan acá, para un producto o una marca suya, o llegan con su lista." aria-label="Cómo se cargan">?</button></div></div></div>') +
      (old.length ? '<details class="disclosure sp-old"><summary>Terminadas y anuladas <span class="count">' + old.length + '</span></summary><div class="disclosure-body"><div class="table-wrap sp-table" style="opacity:.85"><table class="table">' + head + "<tbody>" + old.map(function (o) { return row(o, false); }).join("") + "</tbody></table></div></div></details>" : "");
  }
  function offerDialog(o) {
    var editing = !!o, cur = o ? Object.assign({}, o) : { kind: "product", pct: "", until: "", pid: null, brand: "" };
    if (o) cur.kind = o.pid ? "product" : "brand";
    var brands = {}; prods.forEach(function (x) { brands[x.brand] = (brands[x.brand] || 0) + 1; }); var bl = Object.keys(brands).sort();
    var body = FB.h('<div style="display:grid;gap:14px">' +
      (editing ? '<div class="of-preview"><b>' + FB.esc(offerTarget(o)) + "</b></div>" : '<div class="segmented block" data-of-kind><button data-k="product" class="' + (cur.kind === "product" ? "is-selected" : "") + '">Un producto</button><button data-k="brand" class="' + (cur.kind === "brand" ? "is-selected" : "") + '">Una marca</button></div>' +
        '<div class="field of-prod"><label for="of-q">El producto</label><label class="search" for="of-q"><i class="icon" data-icon="search"></i><input id="of-q" placeholder="Buscá entre los productos de ' + FB.esc(SP.name) + '" autocomplete="off"></label><div class="sp-list of-res" style="max-height:170px"></div></div>' +
        '<div class="field of-brand" hidden><label for="of-b">La marca</label><select class="select" id="of-b"><option value="">Elegí una marca</option>' + bl.map(function (b) { return "<option>" + FB.esc(b) + "</option>"; }).join("") + "</select></div>") +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px"><div class="field"><label for="of-pct">Descuento</label><div class="input-group"><input class="input num" id="of-pct" inputmode="decimal" placeholder="10" value="' + (o ? CAT.pct(o.pct) : "") + '"><span class="affix end">%</span></div></div>' +
      '<div class="field"><label for="of-until">Hasta el</label><input class="input" id="of-until" placeholder="31/12/2026" inputmode="numeric" value="' + (o ? CAT.long(o.until) : "") + '"></div></div>' +
      '<div class="of-err"></div><div class="of-preview of-sum"></div></div>');
    var d = FB.dialog({ size: "lg", icon: "badge-percent", title: editing ? "Cambiar la oferta" : "Cargar una oferta", subtitle: SP.name, body: body,
      foot: (editing ? "" : "") + '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-a="ok"></button>', focus: editing ? "#of-pct" : "#of-q" });
    var plist2 = null;
    function count() { return cur.kind === "brand" ? (brands[cur.brand] || 0) : cur.pid ? 1 : 0; }
    function sum() {
      var n = count(), pctV = parseFloat(String(FB.$("#of-pct", d.el).value).replace(",", ".")), until = isoDate(FB.$("#of-until", d.el).value);
      var lines = [];
      if (cur.kind === "product" && cur.pid) {
        var x = prods.filter(function (y) { return y.p.id === cur.pid || y.code === cur.pid; })[0];
        var brandOffer = x && offersOf().filter(function (q) { return q.status === "active" && q.brand && CAT.norm(q.brand) === CAT.norm(x.brand); })[0];
        if (brandOffer) lines.push("Ya tiene la oferta de su marca (" + CAT.pct(brandOffer.pct) + " %): va a mandar la suya, no se suman.");
        if (x && pctV > 0 && pctV < 100) { var c = CAT.costOf(x.p, Object.assign({}, x.e, { offer: null })).value; if (c != null) lines.push("Su costo: " + CAT.money2(c) + " → <b>" + CAT.money2(c * (1 - pctV / 100)) + "</b>"); }
      }
      if (pctV >= CAT.REVIEW_PCT) lines.push("Baja el costo más del " + CAT.REVIEW_PCT + " %: se guarda igual y queda una anomalía para revisar.");
      FB.$(".of-sum", d.el).innerHTML = n ? "<span>Quedan en oferta <b>" + FB.thousands(n) + (n === 1 ? " producto" : " productos") + "</b>" + (until ? " hasta el " + CAT.long(until) : "") + ".</span>" + lines.map(function (l) { return "<span>" + l + "</span>"; }).join("") : '<span class="t-detail">Elegí ' + (cur.kind === "brand" ? "la marca" : "el producto") + ".</span>";
      FB.$('[data-a="ok"]', d.el).textContent = editing ? "Cambiar la oferta de " + FB.thousands(n) + (n === 1 ? " producto" : " productos") : "Poner en oferta " + FB.thousands(n) + (n === 1 ? " producto" : " productos");
    }
    function results() {
      var q = FB.$("#of-q", d.el); if (!q) return;
      var w = CAT.norm(q.value).split(/\s+/).filter(Boolean);
      var res = prods.filter(function (x) { if (x.p.kind) return false; var hay = CAT.norm(x.code + " " + x.desc + " " + x.brand); return w.every(function (t) { return hay.indexOf(t) >= 0; }); }).slice(0, 6);
      var box = FB.$(".of-res", d.el);
      box.innerHTML = res.map(function (x) { var id = x.p.id || x.code; return '<div class="sp-row' + (cur.pid === id ? " is-open" : "") + '" data-pid="' + FB.esc(id) + '" style="' + (cur.pid === id ? "background:var(--pine-soft)" : "") + '"><span>' + FB.esc(x.desc) + '</span><span class="t-detail">' + FB.esc(x.code) + " · " + FB.esc(x.brand) + "</span></div>"; }).join("") || '<div class="t-detail" style="padding:8px">Ningún producto de ' + FB.esc(SP.name) + " con «" + FB.esc(q.value) + "».</div>";
      FB.$$(".sp-row", box).forEach(function (r) { r.addEventListener("click", function () { cur.pid = r.dataset.pid; results(); sum(); FB.$("#of-pct", d.el).focus(); }); });
      if (!plist2) plist2 = FB.list(box, { rows: ".sp-row", input: q });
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
      function bad(t) { err.innerHTML = '<div class="notice error">' + FB.icon("circle-alert", "icon-s") + '<span class="grow">' + t + "</span></div>"; }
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
  function isoDate(t) { // «31/12», «31/12/26» o «31/12/2026»
    var m = /^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/.exec(String(t).trim()); if (!m) return null;
    var y = m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : 2026, mo = +m[2], da = +m[1];
    var dt = new Date(y, mo - 1, da); if (dt.getMonth() !== mo - 1 || dt.getDate() !== da) return null;
    return y + "-" + (mo < 10 ? "0" : "") + mo + "-" + (da < 10 ? "0" : "") + da;
  }
  function voidOffer(o) {
    var n = touches(o);
    var d = FB.dialog({ icon: "badge-percent", tone: "error", title: "¿Anular la oferta?", subtitle: FB.esc(offerTarget(o)) + " · " + CAT.pct(o.pct) + " % hasta el " + CAT.short(o.until), body: '<div style="font-size:15px;line-height:22px">Los costos de ' + FB.thousands(n) + (n === 1 ? " producto vuelven" : " productos vuelven") + " en el momento, y sus precios de venta con ellos.</div>",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Volver <span class="hint">Esc</span></button><button class="btn btn-danger" data-a="ok">Anular la oferta de ' + FB.thousands(n) + (n === 1 ? " producto" : " productos") + "</button>" });
    FB.$('[data-a="ok"]', d.el).addEventListener("click", function () { d.close("ok"); o.status = "voided"; o.voidedBy = FB.person().name; o.voidedAt = "Hoy"; render(); FB.toast("Se anuló la oferta", { ok: true, undo: function () { o.status = "active"; render(); } }); });
  }

  /* ---------------- Eventos ---------------- */
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    if (!FB.ext.installed("formats-offers")) PARTS = PARTS.filter(function (p) { return p[0] !== "offers"; });   // 00 · R12.2: las ofertas vienen con «Otros formatos y ofertas»
    if (!FB.ext.installed("dollar-products")) document.head.insertAdjacentHTML("beforeend", "<style>.sp-row-set:has([data-set=currency]), .sp-set:has([data-set=currency]) { display: none !important; }</style>");   // la moneda, con «Productos en dólares»
    $$("[data-need]").forEach(function (b) { if (!FB.can(b.dataset.need)) b.remove(); });
    if (OWN) { var crumbH = $(".header h1"); if (crumbH) crumbH.textContent = "Lista propia"; }
    render();
    document.addEventListener("cat:lists", render);
    document.addEventListener("click", function (e) {
      var p = e.target.closest("[data-part]"); if (p && p.closest(".sp-parts")) { S.part = p.dataset.part; S.q = ""; S.shown = 50; render(); return; }
      var cb = e.target.closest("[data-cost]"); if (cb) { var x = prods[+cb.dataset.cost], c = CAT.costOf(x.p, x.e); FB.explain(cb, { title: "Así se calcula · " + x.desc, lines: c.lines, total: ["Costo", c.value == null ? "falta la cotización" : CAT.money2(c.value)], note: c.list ? "Lista del " + CAT.long(c.list.date) + (c.old ? ": tiene más de " + CAT.OLD_DAYS + " días, no cuenta para el más barato." : ".") : "", alignRight: true }); return; }
      var ch = e.target.closest("[data-chat]"); if (ch) { var l = CAT.list(ch.dataset.chat); FB.openReaderChat({ file: l.file, sid: sid, mode: "question", onAnswered: function () { l.status = "waiting"; render(); } }); return; }
      var fl = e.target.closest("[data-file]"); if (fl) { FB.toast("Se bajó «" + CAT.list(fl.dataset.file).file + "»", { icon: "download" }); return; }
      var of = e.target.closest("[data-of]"); if (of) { var o = OFFERS.filter(function (z) { return z.id === of.closest("tr").dataset.o; })[0]; if (of.dataset.of === "edit") offerDialog(o); else voidOffer(o); return; }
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
      var dsc = e.target.closest(".disc[data-i]");
      if (dsc) {
        var i = +dsc.dataset.i, mv = e.target.closest("[data-mv]"), rm = e.target.closest("[data-rm]");
        if (rm) { var gone = SP.discounts[i]; changeBilling(function () { SP.discounts = SP.discounts.filter(function (_, j) { return j !== i; }); }, "discounts"); return; }
      }
      var a = e.target.closest("[data-act]"); if (!a || a.disabled) return;
      switch (a.dataset.act) {
        case "upload": FB.openUpload({ sid: sid }); break;
        case "model": FB.toast("Se bajó «Lista propia - planilla modelo.xlsx»", { icon: "download" }); break;
        case "drop": dropSupplier(); break;
        case "react": SP.inactive = false; FB.toast(SP.name + " está activo de nuevo", { ok: true, undo: function () { SP.inactive = true; render(); } }); render(); break;
        case "more": S.shown += 50; render(); break;
        case "gone": S.gone = !S.gone; render(); break;
        case "disc-add": changeBilling(function () { SP.discounts = SP.discounts.concat([{ name: "Descuento " + (SP.discounts.length + 1), pct: 5, brand: null }]); }, "discounts", ".disc:last-child [data-f=name]"); break;
        case "offer-new": offerDialog(null); break;
      }
    });
    // Los campos de un descuento: se guardan al salir del campo
    document.addEventListener("change", function (e) {
      var dsc = e.target.closest(".disc[data-i]"); if (!dsc) return;
      var i = +dsc.dataset.i, f = e.target.dataset.f, v = e.target.value.trim();
      if (f === "pct") {
        var raw = v.replace(",", "."), n = parseFloat(raw);
        if (!(n > 0 && n < 100) || !/^\d+(\.\d{1,2})?$/.test(raw)) { e.target.closest(".input-group").classList.add("is-invalid"); FB.toast("El descuento va de más de 0 a menos de 100 %, con hasta dos decimales", { icon: "circle-alert" }); return; }
        changeBilling(function () { SP.discounts = SP.discounts.map(function (d, j) { return j === i ? Object.assign({}, d, { pct: n }) : d; }); }, "discounts");
      } else if (f === "name") {
        if (!v) { e.target.classList.add("is-invalid"); return; }
        var before = snapshot(); SP.discounts = SP.discounts.map(function (d, j) { return j === i ? Object.assign({}, d, { name: v }) : d; });
        FB.toast("Descuento: " + v, { ok: true, undo: function () { restore(before); render(); } });
      } else if (f === "brand") changeBilling(function () { SP.discounts = SP.discounts.map(function (d, j) { return j === i ? Object.assign({}, d, { brand: v || null }) : d; }); }, "discounts");
    });
    FB.onKey = function (e) {
      var q = $("#sp-q");
      if (e.key === "/" && q && document.activeElement !== q && !FB.top()) { q.focus(); q.select(); return true; }
    };
    if (!OWN) FB.addState({ id: "sup", label: "El proveedor", value: sid, options: CAT.SUPPLIERS.filter(function (s) { return !s.own; }).map(function (s) { return [s.id, s.name + (s.inactive ? " (dado de baja)" : s.currency === "USD" ? " (en dólares)" : "")]; }), onChange: function (v) { var u = new URL(location.href); u.searchParams.set("s", v); location.href = u.toString(); } });
    if (!OWN) FB.addState({ id: "applying", label: "Una lista suya", value: applying ? "1" : "0", options: [["0", "Ninguna aplicándose"], ["1", "Se está aplicando"]], onChange: function (v) { applying = v === "1"; render(); } });
    if (OWN) FB.addState({ id: "own", label: "La lista propia", value: Q.get("own") || "some", options: [["some", "Con productos y servicios"], ["empty", "Vacía"]], onChange: function (v) { var u = new URL(location.href); if (v === "empty") u.searchParams.set("own", "empty"); else u.searchParams.delete("own"); location.href = u.toString(); } });
    FB.on(render);
  });
})();
