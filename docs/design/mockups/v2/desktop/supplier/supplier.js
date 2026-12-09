/* Versión 2 · El proveedor en la computadora (08 · pantalla 4, R1 a R3, R6.7, R8; con las ofertas, pantalla 7, R13, y
   la moneda, R15). También es la pantalla de la lista propia (pantalla 8, R14): own-list la carga con window.PL_OWN.
   A la izquierda, la tarjeta con sus datos, que se cambian en el lugar y se guardan solos con «Deshacer». A la derecha,
   sus partes: Cómo cobra, Listas, Productos y Ofertas, cada una con su letra.
   Teclado: Alt + D datos, Alt + C cómo cobra, Alt + L listas, Alt + P productos, Alt + O ofertas, Alt + S subir una
   lista. En el «…» de la ficha, agregar un descuento y dar de baja o reactivar; en el de cada descuento, quitarlo; ↑ ↓
   con Alt cambian el orden del descuento elegido.
   Parámetros: ?sup=bul (de arranque), ace, imp (en dólares), pin (con ofertas), san (nuevo, sin listas), fsu (dado de
   baja); ?part=terms|lists|products|offers abre esa parte. */
(function () {
  "use strict";
  var PL = window.PL, C = PL.C, icon = FB2.icon, esc = FB2.esc, S = FB2.S, OWN = !!window.PL_OWN;
  var Q = new URLSearchParams(location.search);
  var sid = OWN ? "own" : Q.get("sup") || ({ usd: "imp", inactive: "fsu", "new": "san", "no-offers": "pin" }[S["case"]]) || "bul";
  var X = PL.sup(sid), s = X.s, F, part = Q.get("part") || (FB2.can("Ver costos") ? (OWN ? "products" : "terms") : "data"), selDisc = 0, prodQ = "";
  var disc = s.discounts.map(function (d) { return Object.assign({}, d); });
  var PARTS = (OWN ? [["products", "Productos", "box", "P"], ["lists", "Listas", "text-bullet-list-square", "L"]] : [["terms", "Cómo cobra", "receipt-money", "C"], ["lists", "Listas", "text-bullet-list-square", "L"], ["products", "Productos", "box", "P"], ["offers", "Ofertas", "tag", "O"]]);

  var FIELDS = [["cuit", "CUIT", "number-symbol", "11 números, sin guiones"], ["seller", "Vendedor", "person", "Nombre de quien te atiende"], ["phone", "Teléfono o WhatsApp", "phone", ""], ["email", "Correo", "mail", ""], ["note", "Nota", "note", "Ej.: pasa los martes"]];

  FB2.screen({ back: "price-lists",
    id: OWN ? "own-list" : "supplier", part: "catalog", tab: "price-lists", title: X.name, icon: OWN ? "home" : "building-retail",
    crumb: "Catálogo › Listas › " + X.name,
    sub: '<button class="link" data-go="price-lists">Listas</button> › ' + (OWN ? "Tus productos propios y los servicios, como un proveedor más. Se carga con la planilla modelo." : X.inactive ? "Dado de baja el " + C.long(s.inactiveSince) + ". Sus datos quedan para consultarlos." : "Todo lo de este proveedor. Lo que cambies se guarda solo, con «Deshacer»."),
    cases: OWN ? [["empty", "Sin productos todavía"]] : [["usd", "En dólares"], ["inactive", "Dado de baja"], ["new", "Recién dado de alta"], ["no-offers", "Sin ofertas"]],
    dots: function () {
      var it = [];
      if (!OWN) it.push({ label: "Agregar un descuento", icon: "add", key: "A", disabled: !FB2.can("Administrar proveedores") || X.inactive, why: "Con «Administrar proveedores»", act: function () { go("terms"); addDisc(); } });
      if (OWN) it.push({ label: "Bajar la planilla modelo", icon: "arrow-download", key: "M", disabled: !FB2.can("Cargar listas"), why: "Con «Cargar listas»", act: model });
      if (!OWN) it.push({ sep: true }, X.inactive ? { label: "Reactivar el proveedor", icon: "arrow-counterclockwise", key: "R", net: true, disabled: !FB2.can("Administrar proveedores"), why: "Con «Administrar proveedores»", act: react }
        : { label: "Dar de baja el proveedor", icon: "dismiss-circle", key: "B", net: true, disabled: !FB2.can("Administrar proveedores"), why: "Con «Administrar proveedores»", act: deactivate });
      return it;
    },
    onKey: onKey,
    render: function (f) { F = f; build(); }
  });

  function build() {
    FB2.wireGo(document.querySelector(".page-head"));
    if (FB2.can("Cargar listas") && !X.inactive) { var b = FB2.h('<button class="btn primary" data-key="S" data-net>' + icon("arrow-upload") + (OWN ? "Subir la lista propia" : "Subir una lista") + "</button>"); F.actions.insertBefore(b, F.actions.firstChild); b.onclick = function () { FB2.openUpload({ sid: sid }); }; }
    if (OWN && FB2.can("Cargar listas")) { var m = FB2.h('<button class="btn" data-key="M">' + icon("arrow-download") + "Bajar la planilla modelo</button>"); F.actions.insertBefore(m, F.actions.firstChild.nextSibling); m.onclick = model; }
    F.page.classList.add("noscroll");
    F.page.innerHTML = '<div class="sp"><aside class="card sp-card" data-key="D" tabindex="-1"></aside><section class="sp-main">' + (FB2.can("Ver costos") ? '<div class="sp-pills" role="tablist">' + PARTS.map(function (p) { return '<button class="sp-pill" role="tab" data-p="' + p[0] + '" data-key="' + p[3] + '">' + icon(p[2]) + p[1] + '<span class="n"></span></button>'; }).join("") + "</div>" : "") + '<div class="card sp-body scroll-thin"></div></section></div>';
    FB2.iconize(F.page);
    FB2.$$("[data-p]", F.page).forEach(function (b) { b.onclick = function () { go(b.dataset.p); }; });
    drawCard(); go(part === "data" ? null : part);
  }
  function go(p) {
    if (!FB2.can("Ver costos") || !p) { F.page.querySelector(".sp-body").innerHTML = '<div class="empty"><div class="art">' + icon("lock-closed") + "</div><h3>Lo demás de este proveedor, con «Ver costos»</h3><p>Cómo cobra, sus listas, sus productos con sus costos y sus ofertas los ve quien tiene «Ver costos». Sus datos de contacto, a la izquierda, los ve cualquiera.</p></div>"; FB2.iconize(F.page.querySelector(".sp-body")); return; }
    part = p; FB2.$$("[data-p]", F.page).forEach(function (b) { b.setAttribute("aria-selected", b.dataset.p === p); });
    var pr = PL.products(sid), of = PL.offers(sid), ls = C.listsOf(sid);
    var n = { lists: ls.length, products: pr.list.length ? X.products : 0, offers: of.live.length, terms: "" };
    FB2.$$("[data-p]", F.page).forEach(function (b) { b.querySelector(".n").textContent = n[b.dataset.p] === "" ? "" : PL.thousands(n[b.dataset.p]); });
    ({ terms: drawTerms, lists: drawLists, products: drawProducts, offers: drawOffers })[p]();
  }

  /* ======================= Los datos (R2.1): se cambian en el lugar ======================= */
  function drawCard() {
    var c = F.page.querySelector(".sp-card"), ed = FB2.can("Administrar proveedores") && !X.inactive;
    c.innerHTML = '<div class="sp-id">' + PL.badge(X.name, X.own).replace("pl-badge", "pl-badge lg") + '<div class="grow">' + (ed && !OWN ? '<button class="sp-name" data-f="name" title="Cambiar el nombre">' + esc(s.name) + icon("edit", "ic-16") + "</button>" : '<h2 class="sp-name">' + esc(s.name) + "</h2>") +
      '<div class="sp-tags">' + (OWN ? "" : X.inactive ? '<span class="tag">Dado de baja</span>' : '<span class="tag ok">Activo</span>') + (X.usd && FB2.can("Ver costos") ? '<span class="tag info">En dólares</span>' : "") + (OWN ? '<span class="tag brand">Lista propia</span>' : "") + "</div></div></div>" +
      (OWN ? '<p class="sp-own">' + icon("info", "ic-16") + "La lista propia no tiene CUIT, vendedor ni contacto, no se le cambia el nombre ni se da de baja, y no figura en «Para comprar».</p>" +
        '<div class="coach">' + icon("lightbulb") + "<b>Cómo se carga</b><ul><li>Bajá la <b>planilla modelo</b>.</li><li>Completala con lo que fabricás o fraccionás y con los servicios (copias de llaves, cortes, fletes).</li><li>Subila como cualquier lista: antes de aplicarla ves qué cambia.</li></ul></div>" +
        (FB2.can("Ver costos") && X.last ? '<div class="sp-last"><span class="hint">Última vez que se subió</span><b>' + C.long(X.last.date) + '</b><span class="hint">hace ' + X.days + " días</span></div>" : "") :
        '<dl class="sp-fields">' + FIELDS.map(function (f) {
          var v = s[f[0]] || "";
          return '<div class="sp-f" data-f="' + f[0] + '"><dt>' + icon(f[2], "ic-16") + f[1] + "</dt><dd>" + (v ? '<span class="v">' + esc(v) + "</span>" + (f[0] === "phone" && s.whatsapp ? '<span class="tag ok">' + icon("chat") + "WhatsApp</span>" : "") : '<span class="hint">' + (ed ? "Agregar" : "Sin cargar") + "</span>") + (ed ? '<button class="btn subtle icon sp-e" aria-label="Cambiar ' + f[1] + '">' + icon("edit") + "</button>" : "") + "</dd></div>";
        }).join("") +
        '<div class="sp-f ro"><dt>' + icon("calendar", "ic-16") + "Plazo de pago</dt><dd>" + (s.terms ? s.terms + " días" : '<span class="hint">Sin cargar</span>') + '<span class="hint sp-from">Lo usa Compras</span></dd></div></dl>' +
        (FB2.can("Ver costos") && X.last ? '<div class="sp-last"><span class="hint">Última lista aplicada</span><b>' + C.long(X.last.date) + '</b><span class="hint">hace ' + X.days + " días · " + PL.thousands(X.products) + " productos</span></div>" : "") +
        (FB2.can("Administrar proveedores") ? '<div class="sp-foot">' + (X.inactive ? '<button class="btn primary" data-a="react">' + icon("arrow-counterclockwise") + "Reactivar el proveedor</button>" : '<button class="btn subtle sp-danger" data-a="deact">' + icon("dismiss-circle") + "Dar de baja el proveedor</button>") + "</div>" : ""));
    FB2.iconize(c);
    FB2.$$(".sp-f[data-f]", c).forEach(function (row) { var e = row.querySelector(".sp-e"); if (e) { e.onclick = function () { editField(row); }; row.querySelector("dd").ondblclick = function () { editField(row); }; } });
    var nm = c.querySelector("button.sp-name"); if (nm) nm.onclick = function () { editName(nm); };
    var r = c.querySelector("[data-a=react]"); if (r) r.onclick = react;
    var d = c.querySelector("[data-a=deact]"); if (d) d.onclick = deactivate;
  }
  function editField(row) {
    var k = row.dataset.f, f = FIELDS.filter(function (x) { return x[0] === k; })[0], old = s[k] || "", dd = row.querySelector("dd");
    dd.innerHTML = '<div class="input"><input value="' + esc(old) + '" placeholder="' + esc(f[3]) + '"' + (k === "cuit" ? ' inputmode="numeric"' : k === "email" ? ' inputmode="email"' : "") + "></div>" + '<div class="sp-err"></div>';
    var i = dd.querySelector("input"), err = dd.querySelector(".sp-err"); i.focus(); i.select();
    function bad(t) { i.parentNode.classList.add("invalid"); err.innerHTML = '<div class="err">' + icon("error-circle") + "<span>" + t + "</span></div>"; FB2.iconize(err); }
    function save() {
      var v = i.value.trim();
      if (k === "cuit" && v && v.replace(/\D/g, "").length !== 11) return bad("El CUIT tiene 11 números."), false;
      if (k === "cuit" && v.replace(/\D/g, "") === "30111111118" && sid !== "bul") return bad("Ese CUIT ya es de Bulonera Centro."), false;
      if (k === "email" && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return bad("Falta algo en el correo: tiene que ser como nombre@dominio.com."), false;
      if (k === "cuit" && v) { var dgt = v.replace(/\D/g, ""); v = dgt.slice(0, 2) + "-" + dgt.slice(2, 10) + "-" + dgt.slice(10); }
      s[k] = v; drawCard();
      if (v !== old) FB2.toast("Se guardó " + f[1].toLowerCase() + ".", { undo: function () { s[k] = old; drawCard(); } });
      return true;
    }
    i.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); save(); } if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); drawCard(); } };
    i.onblur = function () { setTimeout(function () { if (document.contains(i)) save(); }, 120); };
  }
  function editName(btn) {
    var old = s.name; btn.outerHTML = '<div class="input lg sp-ni"><input value="' + esc(old) + '"></div><div class="sp-err"></div>';
    var c = F.page.querySelector(".sp-card"), i = c.querySelector(".sp-ni input"), err = c.querySelector(".sp-err"); i.focus(); i.select();
    function save() {
      var v = i.value.trim(), dup = C.SUPPLIERS.filter(function (x) { return x.id !== sid && C.norm(x.name) === C.norm(v); })[0];
      if (!v) { i.parentNode.classList.add("invalid"); err.innerHTML = '<div class="err">' + icon("error-circle") + "<span>El nombre no puede quedar vacío.</span></div>"; FB2.iconize(err); return; }
      if (dup) { i.parentNode.classList.add("invalid"); err.innerHTML = '<div class="err">' + icon("error-circle") + "<span>Ya hay un proveedor llamado «" + esc(dup.name) + "».</span></div>"; FB2.iconize(err); return; }
      s.name = v; drawCard(); if (v !== old) FB2.toast("Se cambió el nombre.", { undo: function () { s.name = old; drawCard(); } });
    }
    i.onkeydown = function (e) { if (e.key === "Enter") save(); if (e.key === "Escape") { e.stopPropagation(); drawCard(); } };
  }

  /* ======================= Cómo cobra (R3, R15.1) ======================= */
  function drawTerms() {
    var b = F.page.querySelector(".sp-body"), ed = FB2.can("Administrar proveedores") && !X.inactive, dis = ed ? "" : " disabled";
    b.innerHTML = '<div class="sp-sec"><div class="sp-h"><h2>Cómo cobra</h2><span class="hint">Con esto se calcula el costo de cada producto a partir de su precio de lista.</span></div>' +
      '<div class="sp-grid"><div class="field"><span class="label">Moneda de su lista</span><div class="seg" role="radiogroup" data-k="currency"><button role="radio" data-v="ARS" aria-checked="' + (s.currency !== "USD") + '"' + dis + '>Pesos</button><button role="radio" data-v="USD" aria-checked="' + (s.currency === "USD") + '"' + dis + ">Dólares</button></div></div>" +
      '<div class="field"><span class="label">Sus precios</span><label class="switch"><input type="checkbox" data-k="vat"' + (s.vatIncluded ? " checked" : "") + dis + "><span>" + (s.vatIncluded ? "Incluyen IVA" : "No incluyen IVA") + "</span></label></div>" +
      '<div class="field"><span class="label">IVA de arranque</span><div class="seg" role="radiogroup" data-k="defaultVat">' + [21, 10.5, 27].map(function (v) { return '<button role="radio" data-v="' + v + '" aria-checked="' + (s.defaultVat === v) + '"' + dis + ">" + C.pct(v) + " %</button>"; }).join("") + '</div><span class="hint">El de los productos nuevos de su lista</span></div></div>' +
      '<div class="sp-h2"><h3>Descuentos</h3><span class="hint">Se aplican en este orden, uno sobre otro</span>' + (ed ? '<button class="btn" data-a="add" data-key="A">' + icon("add") + "Agregar un descuento</button>" : "") + "</div>" +
      (disc.length ? '<div class="sp-disc"><div class="grid-h sp-dg"><span></span><span>Nombre</span><span class="r">Porcentaje</span><span>Vale para</span><span></span></div>' + disc.map(function (d, i) {
        return '<div class="row sp-dg' + (i === selDisc ? " sel" : "") + '" data-row data-i="' + i + '"><span class="sp-ord">' + (i + 1) + "</span>" + (ed ? '<div class="input"><input data-d="name" value="' + esc(d.name) + '"></div><div class="input sp-pct"><input data-d="pct" inputmode="decimal" value="' + C.pct(d.pct) + '"><span>%</span></div>' +
          '<select class="sp-sel" data-d="brand"><option value="">Todas las marcas</option>' + PL.brands(sid).map(function (br) { return "<option" + (d.brand === br.name ? " selected" : "") + ">" + esc(br.name) + "</option>"; }).join("") + "</select>" : "<span>" + esc(d.name) + '</span><span class="r num">' + C.pct(d.pct) + " %</span><span>" + (d.brand ? "Solo " + esc(d.brand) : "Todas las marcas") + "</span>") +
          '<span class="sp-da">' + (ed ? '<button class="btn subtle icon" data-a="up" aria-label="Subir"' + (i ? "" : " disabled") + ">" + icon("arrow-up") + '</button><button class="btn subtle icon" data-a="down" aria-label="Bajar"' + (i < disc.length - 1 ? "" : " disabled") + ">" + icon("arrow-down") + '</button><button class="dots-btn" data-dots="row" aria-label="Más">' + icon("more-horizontal") + "</button>" : "") + "</span></div>";
      }).join("") + "</div>" : '<div class="sp-none">' + icon("receipt-money") + "<span>No tiene descuentos: el costo es su precio de lista" + (s.vatIncluded ? " sin IVA" : "") + ".</span></div>") +
      (ed && disc.length > 1 ? '<p class="hint sp-kh"><span class="kbd">Alt</span> + <span class="kbd">↑</span> <span class="kbd">↓</span> cambian el orden del elegido</p>' : "") +
      '<div class="sp-h2"><h3>Al cambiar esto</h3></div><div class="seg" role="radiogroup" data-k="onChange"><button role="radio" data-v="recalc" aria-checked="' + (s.onChange === "recalc") + '"' + dis + '>Recalcular los costos ahora</button><button role="radio" data-v="next" aria-checked="' + (s.onChange === "next") + '"' + dis + ">Esperar su próxima lista</button></div>" +
      '<p class="hint">' + (s.onChange === "recalc" ? "Antes de recalcular se ve cuántos costos cambian y se confirma." : "Los costos de ahora no se tocan: lo nuevo vale desde la próxima lista.") + "</p>" + example() + "</div>";
    FB2.iconize(b);
    FB2.$$(".seg[data-k] button", b).forEach(function (x) { x.onclick = function () { var k = x.parentNode.dataset.k, v = k === "defaultVat" ? +x.dataset.v : x.dataset.v; if (s[k] === v) return; change(k === "onChange" ? null : "Cambiar la moneda", function () { s[k] = v; }, k); }; });
    var vt = b.querySelector("[data-k=vat]"); if (vt) vt.onchange = function () { var v = vt.checked; change("vat", function () { s.vatIncluded = v; }); };
    var ad = b.querySelector("[data-a=add]"); if (ad) ad.onclick = addDisc;
    FB2.$$(".sp-dg[data-i]", b).forEach(function (row) {
      var i = +row.dataset.i;
      row.addEventListener("focusin", function () { selDisc = i; FB2.$$(".sp-dg.sel", b).forEach(function (r) { r.classList.remove("sel"); }); row.classList.add("sel"); });
      FB2.$$("[data-d]", row).forEach(function (inp) { inp.onchange = function () { var k = inp.dataset.d, v = k === "pct" ? parseFloat(inp.value.replace(",", ".")) : inp.value || null; if (k === "pct" && !(v > 0 && v < 100)) { inp.parentNode.classList.add("invalid"); FB2.toast("El porcentaje va de 0 a 100.", { kind: "bad" }); return; } var old = disc[i][k]; change("disc", function () { disc[i][k] = v; }, null, function () { disc[i][k] = old; }); }; });
      var up = row.querySelector("[data-a=up]"); if (up) up.onclick = function () { move(i, -1); };
      var dn = row.querySelector("[data-a=down]"); if (dn) dn.onclick = function () { move(i, 1); };
      var dt = row.querySelector("[data-dots]"); if (dt) dt.onclick = function () { FB2.menu(dt, [{ label: "Quitar «" + disc[i].name + "»", icon: "delete", key: "Q", act: function () { var gone = disc[i]; change("disc", function () { disc.splice(i, 1); }, null, function () { disc.splice(i, 0, gone); }); } }]); };
    });
  }
  function example() {
    var lp = 10000, v = lp, lines = ['<div class="rv-cl"><span>Precio de lista</span><span class="num">' + PL.cents(lp, s.currency === "USD" ? "USD" : "ARS") + "</span></div>"];
    if (s.vatIncluded) { v = v / 1.21; lines.push('<div class="rv-cl"><span>Sin IVA</span><span class="num">= ' + PL.cents(v, s.currency) + "</span></div>"); }
    disc.forEach(function (d) { if (d.brand) return; v = v * (1 - d.pct / 100); lines.push('<div class="rv-cl"><span>− ' + C.pct(d.pct) + " % " + esc(d.name) + '</span><span class="num">= ' + PL.cents(v, s.currency) + "</span></div>"); });
    return '<div class="sp-ex"><h4>' + icon("calculator", "ic-16") + "Así queda un precio de lista de " + PL.cents(lp, s.currency) + "</h4>" + lines.join("") + '<div class="rv-cl tot"><span>Costo</span><span class="num">' + PL.cents(v, s.currency) + "</span></div></div>";
  }
  function change(kind, apply, k, undo) {
    var n = X.products, snap = JSON.stringify({ s: { currency: s.currency, vatIncluded: s.vatIncluded, defaultVat: s.defaultVat, onChange: s.onChange }, d: disc });
    function restore() { var o = JSON.parse(snap); Object.assign(s, o.s); disc = o.d; drawTerms(); }
    if (k === "onChange" || k === "defaultVat" || s.onChange !== "recalc" || !n) { apply(); drawTerms(); FB2.toast("Se guardó." + (s.onChange === "next" && k !== "onChange" ? " Vale desde su próxima lista." : ""), { undo: undo ? function () { undo(); drawTerms(); } : restore }); return; }
    FB2.confirm({ title: "¿Recalcular los costos de " + X.name + "?", icon: "calculator", text: "Cambian <b>" + PL.thousands(n) + " costos</b> y, con ellos, los precios de venta que dependen de este proveedor. Se puede deshacer enseguida.", ok: "Cambiar " + PL.thousands(n) + " costos" }).then(function (ok) {
      if (!ok) { drawTerms(); return; }
      apply(); drawTerms(); FB2.toast("Se recalcularon " + PL.thousands(n) + " costos.", { undo: undo ? function () { undo(); drawTerms(); } : restore });
    });
  }
  function addDisc() { if (!FB2.can("Administrar proveedores")) return; change("disc", function () { disc.push({ name: "Descuento " + (disc.length + 1), pct: 5, brand: null }); selDisc = disc.length - 1; }, null, function () { disc.pop(); }); setTimeout(function () { var r = F.page.querySelectorAll(".sp-dg[data-i] [data-d=name]"); if (r.length) { r[r.length - 1].focus(); r[r.length - 1].select(); } }, 50); }
  function move(i, d) { var j = i + d; if (j < 0 || j >= disc.length) return; change("disc", function () { var t = disc[i]; disc[i] = disc[j]; disc[j] = t; selDisc = j; }, null, function () { var t = disc[i]; disc[i] = disc[j]; disc[j] = t; }); }

  /* ======================= Listas (R6.7) ======================= */
  function drawLists() {
    var b = F.page.querySelector(".sp-body"), ls = C.listsOf(sid);
    b.innerHTML = '<div class="sp-sec"><div class="sp-h"><h2>Listas</h2><span class="hint">De la más nueva a la más vieja. Los archivos se guardan un tiempo (lo fija Administración).</span></div>' +
      (ls.length ? '<div class="grid-h sp-lg"><span>Fecha</span><span>Archivo</span><span>Estado</span><span>La subió</span><span>La aplicó o descartó</span><span></span></div>' + ls.map(function (l) {
        var st = { applied: '<span class="tag ok">' + icon("checkmark") + "Aplicada</span>", discarded: '<span class="tag">Descartada</span>' }[l.status] || PL.statusTag(l.status);
        return '<div class="row sp-lg" data-row><b class="num">' + C.short(l.date) + "/" + l.date.slice(2, 4) + '</b><span class="sp-file">' + icon(/\.pdf$/i.test(l.file) ? "document-pdf" : "document-table", "ic-16") + '<span class="grow">' + esc(l.file) + '<span class="hint">' + (l.kind === "full" ? "Completa" : "Solo cambios") + (l.generated ? " · lector de la IA" : "") + "</span></span></span>" + "<span>" + st + (l.reason ? '<span class="hint sp-rs">' + esc(l.reason) + "</span>" : "") + "</span>" +
          '<span class="sp-by">' + esc(l.by) + '<span class="hint">' + esc(l.at) + "</span></span>" + '<span class="sp-by">' + (l.appliedBy ? esc(l.appliedBy) + '<span class="hint">' + esc(l.appliedAt) + "</span>" : l.discardedBy ? esc(l.discardedBy) + '<span class="hint">' + esc(l.discardedAt) + "</span>" : '<span class="hint">—</span>') + "</span>" +
          '<span class="sp-la">' + (l.status === "waiting" ? '<button class="btn" data-go="price-list-review" data-go-params=\'{"list":"' + l.id + '"}\'>Ver qué cambia</button>' : l.status === "question" ? '<button class="btn" data-a="chat" data-l="' + l.id + '">' + (FB2.can("Chatear con la IA") ? "Contestar" : "Ver") + "</button>" : "") +
          (l.kept ? '<button class="btn subtle icon" data-a="dl" title="Bajar el archivo">' + icon("arrow-download") + "</button>" : '<span class="hint sp-nk" title="Ya no se guarda el archivo">' + icon("cloud-off", "ic-16") + "</span>") + "</span></div>";
      }).join("") : '<div class="empty"><div class="art">' + icon("text-bullet-list-square") + "</div><h3>Sin listas todavía</h3><p>" + (OWN ? "Bajá la planilla modelo, completala con tus productos y servicios y subila." : "Subí su primera lista: se lee sola y antes de aplicarla ves qué cambia.") + "</p>" + (FB2.can("Cargar listas") ? '<button class="btn primary" data-a="up">' + icon("arrow-upload") + "Subir su primera lista</button>" : "") + "</div>") + "</div>";
    FB2.iconize(b); FB2.wireGo(b);
    FB2.$$("[data-a=dl]", b).forEach(function (x) { x.onclick = function () { FB2.toast("Se bajó el archivo.", { icon: "arrow-download" }); }; });
    FB2.$$("[data-a=chat]", b).forEach(function (x) { x.onclick = function () { FB2.openReaderChat({ listId: x.dataset.l, sid: sid }); }; });
    var u = b.querySelector("[data-a=up]"); if (u) u.onclick = function () { FB2.openUpload({ sid: sid }); };
  }

  /* ======================= Productos (R8, R14.5) ======================= */
  function costTxt(c) {
    if (!c) return "—";
    if (c.cur === "USD") { var u = c.usd != null ? c.usd : c.value, p = c.usd != null ? c.value : c.peso; return PL.cents(u, "USD") + '<span class="hint">' + (p != null ? PL.cents(p) : "sin cotización") + "</span>"; }
    return PL.cents(c.value);
  }
  function drawProducts() {
    var b = F.page.querySelector(".sp-body"), pr = PL.products(sid);
    if (!pr.list.length && !pr.gone.length) {
      b.innerHTML = '<div class="empty"><div class="art">' + icon(OWN ? "home" : "box") + "</div><h3>" + (OWN ? "Acá van tus productos propios y los servicios" : "Todavía no tiene productos") + "</h3><p>" + (OWN ? "Se empieza bajando la planilla modelo: la completás con lo que fabricás o hacés (cortes, copias de llaves, fletes) y la subís como cualquier lista." : "Llegan con su primera lista.") + "</p>" +
        (FB2.can("Cargar listas") ? (OWN ? '<button class="btn primary" data-a="model">' + icon("arrow-download") + "Bajar la planilla modelo</button>" : '<button class="btn primary" data-a="up">' + icon("arrow-upload") + "Subir su primera lista</button>") : "") + "</div>";
      FB2.iconize(b); var mm = b.querySelector("[data-a=model]"); if (mm) mm.onclick = model; var uu = b.querySelector("[data-a=up]"); if (uu) uu.onclick = function () { FB2.openUpload({ sid: sid }); }; return;
    }
    b.innerHTML = '<div class="sp-sec"><div class="sp-h"><h2>Productos</h2><div class="input sp-pq">' + icon("search") + '<input id="sp-q" placeholder="Buscá por código, descripción o marca" value="' + esc(prodQ) + '" autocomplete="off"></div></div>' +
      '<div class="grid-h sp-pg"><span>Código</span><span>Descripción</span><span>Marca</span><span class="r">' + (OWN ? "Costo o precio" : "Costo") + "</span><span></span></div><div class=\"sp-pl\"></div>" +
      (pr.gone.length ? '<div class="sp-h2"><h3>Dados de baja</h3><span class="hint">Ya no vienen en sus listas</span></div>' + pr.gone.map(function (g) { return '<div class="row sp-pg off"><span class="num">' + esc(g.code) + "</span><span>" + esc(g.desc) + '</span><span class="hint">' + esc(g.brand || "") + '</span><span class="r hint">Desde la lista del ' + esc(g.since) + "</span><span></span></div>"; }).join("") : "") + "</div>";
    FB2.iconize(b);
    var qi = b.querySelector("#sp-q"); qi.oninput = function () { prodQ = qi.value; rowsP(pr.list); };
    rowsP(pr.list);
  }
  function rowsP(list) {
    var box = F.page.querySelector(".sp-pl"), nq = C.norm(prodQ), v = list.filter(function (p) { return !nq || C.norm(p.code + " " + p.desc + " " + p.brand).indexOf(nq) >= 0; });
    box.innerHTML = v.length ? v.slice(0, 60).map(function (p, i) {
      return '<div class="row sp-pg" data-row><span class="num">' + esc(p.code) + '</span><span class="sp-pd">' + esc(p.desc) + (p.offer ? ' <span class="tag info">' + icon("tag") + "Oferta " + C.pct(p.offer.pct) + " % hasta el " + C.short(p.offer.until) + "</span>" : "") + "</span>" +
        "<span>" + (p.service ? '<span class="tag brand">Servicio</span>' : '<span class="hint">' + esc(p.brand || "") + "</span>") + '</span><span class="r num sp-pc">' + (p.service ? FB2.money(p.price || 0) + '<span class="hint">precio de venta</span>' : costTxt(p.cost)) + "</span>" +
        "<span>" + (p.service ? "" : '<button class="btn subtle icon" data-i="' + i + '" title="Ver la cuenta">' + icon("calculator") + "</button>") + "</span></div>";
    }).join("") + (v.length > 60 ? '<p class="hint sp-more">Se ven 60 de ' + PL.thousands(X.products) + ": buscá para encontrar el resto.</p>" : "") : '<div class="empty"><h3>Nada con «' + esc(prodQ) + "»</h3></div>";
    FB2.iconize(box);
    FB2.$$("[data-i]", box).forEach(function (bt) { bt.onclick = function () { var p = v[+bt.dataset.i]; FB2.flyout(bt, { title: "La cuenta del costo", icon: "calculator", body: '<p class="hint">' + esc(p.desc) + "</p>" + p.cost.lines.map(function (l, k) { return '<div class="rv-cl' + (k === p.cost.lines.length - 1 ? " tot" : "") + '"><span>' + esc(l[0]) + '</span><span class="num">' + esc(l[1]) + "</span></div>"; }).join("") }); }; });
  }

  /* ======================= Ofertas (pantalla 7, R13) ======================= */
  function drawOffers() {
    var b = F.page.querySelector(".sp-body"), of = PL.offers(sid), can = FB2.can("Cargar listas") && !X.inactive;
    function row(o, ended) {
      return '<div class="row sp-og' + (ended ? " off" : "") + '" data-row><span class="sp-ow">' + icon(o.to === "brand" ? "tag-multiple" : "box", "ic-16") + '<span class="grow"><b>' + esc(o.what) + '</b><span class="hint">' + (o.to === "brand" ? "Toda la marca" : esc(o.code)) + "</span></span></span>" +
        '<b class="num sp-op">− ' + C.pct(o.pct) + ' %</b><span>' + (ended ? esc(o.how) : "Hasta el " + esc(o.until)) + "</span><span>" + (o.from === "list" ? '<span class="tag info">Vino con la lista</span>' : '<span class="tag">A mano</span>') + '<span class="hint">' + esc(o.by) + "</span></span>" +
        '<span class="r">' + PL.thousands(o.n) + (o.n === 1 ? " producto" : " productos") + "</span><span>" + (!ended && can ? '<button class="dots-btn" data-dots="row" data-o="' + o.id + '" aria-label="Más">' + icon("more-horizontal") + "</button>" : "") + "</span></div>";
    }
    b.innerHTML = '<div class="sp-sec"><div class="sp-h"><h2>Ofertas</h2><span class="hint">Bajan el costo hasta su fecha; el precio de venta baja con él.</span>' + (can ? '<button class="btn primary" data-a="new" data-key="N">' + icon("add") + "Cargar una oferta</button>" : "") + "</div>" +
      (of.live.length ? '<div class="grid-h sp-og"><span>A qué vale</span><span>Descuento</span><span>Vigencia</span><span>Origen</span><span class="r">Toca</span><span></span></div>' + of.live.map(function (o) { return row(o, false); }).join("")
        : '<div class="empty"><div class="art">' + icon("tag") + "</div><h3>" + esc(X.name) + " no tiene ofertas</h3><p>Se cargan acá, para un producto o una marca, o llegan solas con su lista.</p></div>") +
      (of.ended.length ? '<div class="sp-h2"><h3>Terminadas y anuladas</h3></div>' + of.ended.map(function (o) { return row(o, true); }).join("") : "") + "</div>";
    FB2.iconize(b);
    var nb = b.querySelector("[data-a=new]"); if (nb) nb.onclick = function () { offerDialog(); };
    FB2.$$("[data-o]", b).forEach(function (d) { d.onclick = function () { var o = of.live.filter(function (x) { return x.id === d.dataset.o; })[0]; FB2.menu(d, [{ label: "Cambiar el porcentaje o la fecha", icon: "edit", key: "C", act: function () { offerDialog(o); } }, { label: "Anular la oferta", icon: "dismiss-circle", key: "A", act: function () { FB2.confirm({ title: "¿Anular la oferta?", icon: "tag", text: "Los " + o.n + " productos de «" + esc(o.what) + "» vuelven a su costo sin oferta, y sus precios de venta suben con él.", ok: "Anular y cambiar " + o.n + " precios", danger: true }).then(function (ok) { if (ok) { of.live.splice(of.live.indexOf(o), 1); of.ended.unshift(Object.assign({}, o, { how: "Anulada recién" })); drawOffers(); FB2.toast("Se anuló la oferta."); } }); } }]); }; });
  }
  function offerDialog(o) {
    var br = PL.brands(sid), pr = PL.products(sid).list, to = o ? o.to : "product", pick = o ? o.what : null, pct = o ? o.pct : "", until = o ? "2026-12-31" : "";
    var body = '<div class="of">' + (o ? "" : '<div class="field"><span class="label">Vale para</span><div class="seg" role="radiogroup"><button role="radio" data-to="product" aria-checked="true">Un producto</button><button role="radio" data-to="brand" aria-checked="false">Una marca</button></div></div>') +
      '<div class="field of-pick"></div><div class="of-row"><div class="field"><label for="of-p">Descuento</label><div class="input"><input id="of-p" inputmode="decimal" value="' + pct + '" placeholder="10"><span>%</span></div></div>' +
      '<div class="field"><label for="of-d">Hasta</label><div class="input"><input id="of-d" type="date" value="' + until + '" min="2026-12-10"></div><span class="hint">Obligatoria: una oferta siempre termina</span></div></div><div class="of-err"></div><div class="of-sum"></div></div>';
    var d = FB2.dialog({ title: o ? "Cambiar la oferta" : "Cargar una oferta", icon: "tag", body: body, foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok" disabled>Poner en oferta</button>' });
    d.el.style.width = "520px";
    var pickBox = d.el.querySelector(".of-pick"), sum = d.el.querySelector(".of-sum"), ok = d.el.querySelector("[data-a=ok]"), err = d.el.querySelector(".of-err");
    function drawPick() {
      if (o) { pickBox.innerHTML = '<span class="label">' + (to === "brand" ? "Marca" : "Producto") + "</span><b>" + esc(o.what) + "</b>"; return; }
      if (to === "brand") pickBox.innerHTML = '<label class="label" for="of-b">Marca</label><select id="of-b" class="sp-sel"><option value="">Elegí una marca</option>' + br.map(function (x) { return "<option" + (pick === x.name ? " selected" : "") + ' value="' + esc(x.name) + '">' + esc(x.name) + " · " + PL.thousands(x.n) + " productos</option>"; }).join("") + "</select>";
      else pickBox.innerHTML = '<label class="label" for="of-s">Producto</label><div class="input">' + icon("search") + '<input id="of-s" placeholder="Buscá entre sus productos" value="' + esc(pick || "") + '" autocomplete="off"></div><div class="of-hits"></div>';
      FB2.iconize(pickBox);
      var sel = pickBox.querySelector("#of-b"); if (sel) sel.onchange = function () { pick = sel.value || null; check(); };
      var si = pickBox.querySelector("#of-s"); if (si) { si.oninput = function () { pick = null; var nq = C.norm(si.value), hits = nq ? pr.filter(function (p) { return C.norm(p.code + " " + p.desc).indexOf(nq) >= 0; }).slice(0, 5) : []; var hb = pickBox.querySelector(".of-hits"); hb.innerHTML = hits.map(function (p) { return '<button class="ps-it" data-d="' + esc(p.desc) + '"><span>' + esc(p.desc) + '</span><span class="hint">' + esc(p.code) + "</span></button>"; }).join(""); FB2.$$("[data-d]", hb).forEach(function (h) { h.onclick = function () { pick = h.dataset.d; si.value = pick; hb.innerHTML = ""; check(); }; }); check(); }; setTimeout(function () { si.focus(); }, 30); }
    }
    function count() { if (o) return o.n; if (!pick) return 0; if (to === "brand") return (br.filter(function (x) { return x.name === pick; })[0] || {}).n || 0; return 1; }
    function check() {
      var p = parseFloat((d.el.querySelector("#of-p").value || "").replace(",", ".")), dt = d.el.querySelector("#of-d").value, n = count(), msg = "";
      if (d.el.querySelector("#of-p").value && !(p > 0 && p < 100)) msg = "El descuento va de 0 a 100 %.";
      d.el.querySelector("#of-p").parentNode.classList.toggle("invalid", !!msg);
      err.innerHTML = msg ? '<div class="err">' + icon("error-circle") + "<span>" + msg + "</span></div>" : ""; FB2.iconize(err);
      var brandOffer = to === "product" && pick && (PL.offers(sid).live.filter(function (x) { return x.to === "brand"; })[0]);
      var prodBrand = brandOffer && pr.filter(function (x) { return x.desc === pick; })[0];
      sum.innerHTML = n && p > 0 && p < 100 && dt ? '<div class="msgbar">' + icon("tag") + '<span class="grow">Quedan en oferta <b>' + PL.thousands(n) + (n === 1 ? " producto" : " productos") + "</b> con " + C.pct(p) + " % hasta el " + dt.split("-").reverse().join("/") + ". Sus precios de venta bajan con el costo.</span></div>" +
        (prodBrand && prodBrand.brand === brandOffer.what ? '<div class="msgbar warn">' + icon("info") + '<span class="grow">Ya tiene la oferta de la marca ' + esc(brandOffer.what) + " (" + brandOffer.pct + " %): va a mandar esta.</span></div>" : "") : "";
      FB2.iconize(sum);
      ok.disabled = !(n && p > 0 && p < 100 && dt); ok.textContent = n ? "Poner en oferta " + PL.thousands(n) + (n === 1 ? " producto" : " productos") : "Poner en oferta";
    }
    FB2.$$("[data-to]", d.el).forEach(function (b) { b.onclick = function () { to = b.dataset.to; pick = null; FB2.$$("[data-to]", d.el).forEach(function (x) { x.setAttribute("aria-checked", x === b); }); drawPick(); check(); }; });
    d.el.querySelector("#of-p").oninput = check; d.el.querySelector("#of-d").oninput = check;
    ok.onclick = function () {
      var p = parseFloat(d.el.querySelector("#of-p").value.replace(",", ".")), dt = d.el.querySelector("#of-d").value.split("-").reverse().join("/"), of = PL.offers(sid);
      if (o) { o.pct = p; o.until = dt; } else of.live.unshift({ id: "n" + Date.now(), to: to, what: pick, code: to === "product" ? (pr.filter(function (x) { return x.desc === pick; })[0] || {}).code : "", pct: p, until: dt, from: "manual", by: "Vos, recién", n: count() });
      d.close(); drawOffers(); go("offers"); FB2.toast("Quedaron en oferta " + PL.thousands(count()) + (count() === 1 ? " producto." : " productos."), { undo: function () { if (!o) { of.live.shift(); drawOffers(); go("offers"); } } });
    };
    drawPick(); check();
  }

  /* ======================= Dar de baja, reactivar, la planilla modelo (R2.4, R2.5, R14.3) ======================= */
  function deactivate() {
    var lose = sid === "bul" ? 30 : Math.round(X.products * 0.02), alone = X.gone || 12;
    FB2.confirm({ title: "¿Dar de baja " + X.name + "?", icon: "dismiss-circle", danger: true,
      text: "<b>" + lose + " productos pierden su costo</b>: los sigue trayendo otro proveedor, que pasa a ser el que vale. <b>" + alone + " quedan dados de baja</b>: solo los traía " + esc(X.name) + ". Sus listas, sus datos y cómo cobra se guardan, y se puede reactivar.",
      ok: "Dar de baja: " + lose + " pierden el costo, " + alone + " quedan dados de baja" }).then(function (ok) {
      if (!ok) return; X.inactive = s.inactive = true; s.inactiveSince = "2026-12-09"; F.actions.querySelector("[data-key=S]") && F.actions.querySelector("[data-key=S]").remove(); drawCard(); go(part);
      FB2.toast(esc(X.name) + " quedó dado de baja.", { action: ["Ir a Listas", function () { FB2.go("price-lists"); }] });
    });
  }
  function react() { X.inactive = s.inactive = false; drawCard(); go(part); FB2.toast(esc(X.name) + " volvió a estar activo, con sus datos, cómo cobra y sus lectores. Sus productos vuelven con su próxima lista.", { undo: function () { X.inactive = s.inactive = true; drawCard(); } }); }
  function model() { FB2.toast("Se bajó «Lista propia - planilla modelo.xlsx»: código, descripción, marca, unidad, costo o precio de venta, y si es un servicio.", { icon: "arrow-download", ms: 6000 }); }

  function onKey(e) {
    if (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown") && part === "terms" && disc.length > 1 && FB2.can("Administrar proveedores")) { move(selDisc, e.key === "ArrowUp" ? -1 : 1); return true; }
    if (e.altKey && (e.code === "KeyD")) { var c = F.page.querySelector(".sp-card .sp-e, .sp-card button"); if (c) c.focus(); return true; }
    return false;
  }
})();
