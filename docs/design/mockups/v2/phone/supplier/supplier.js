/* Versión 2 · El proveedor en el celular (08 · pantalla 4 y 7; R14 con window.PL_OWN para la lista propia).
   Arriba, quién es y los botones para llamarlo, escribirle por WhatsApp o mandarle un correo. Abajo, sus partes en
   pestañas: Datos, Cómo cobra, Listas, Productos y Ofertas. Cada dato se cambia en una hoja y se guarda solo, con
   «Deshacer». Abajo de todo, «Subir una lista». Parámetros: ?sup= y ?part= como en la computadora. */
(function () {
  "use strict";
  var PL = window.PL, C = PL.C, icon = FB2.icon, esc = FB2.esc, S = FB2.S, OWN = !!window.PL_OWN;
  var Q = new URLSearchParams(location.search);
  var sid = OWN ? "own" : Q.get("sup") || ({ usd: "imp", inactive: "fsu", "new": "san", "no-offers": "pin" }[S["case"]]) || "bul";
  var X = PL.sup(sid), s = X.s, F, part = Q.get("part") || (OWN ? "products" : "data"), prodQ = "";
  var disc = s.discounts.map(function (d) { return Object.assign({}, d); });
  var PARTS = OWN ? [["products", "Productos"], ["lists", "Listas"]] : [["data", "Datos"]].concat(FB2.can("Ver costos") ? [["terms", "Cómo cobra"], ["lists", "Listas"], ["products", "Productos"], ["offers", "Ofertas"]] : []);
  var FIELDS = [["seller", "Vendedor", "person"], ["phone", "Teléfono o WhatsApp", "phone"], ["email", "Correo", "mail"], ["cuit", "CUIT", "number-symbol"], ["note", "Nota", "note"]];

  FB2.screen({
    id: OWN ? "own-list" : "supplier", part: "catalog", tab: "price-lists", title: X.name, icon: "building-retail", back: function () { FB2.go("price-lists"); }, noTabs: true, dock: FB2.can("Cargar listas") && !X.inactive,
    cases: OWN ? [["empty", "Sin productos todavía"]] : [["usd", "En dólares"], ["inactive", "Dado de baja"], ["new", "Recién dado de alta"], ["no-offers", "Sin ofertas"]],
    dots: function () {
      var it = [];
      if (OWN) it.push({ label: "Bajar la planilla modelo", icon: "arrow-download", disabled: !FB2.can("Cargar listas"), act: model });
      else { it.push({ label: "Agregar un descuento", icon: "add", disabled: !FB2.can("Administrar proveedores") || X.inactive || !FB2.can("Ver costos"), why: "Con «Administrar proveedores»", act: function () { part = "terms"; draw(); editDisc(-1); } });
        it.push(X.inactive ? { label: "Reactivar", icon: "arrow-counterclockwise", net: true, disabled: !FB2.can("Administrar proveedores"), act: react } : { label: "Dar de baja", icon: "dismiss-circle", net: true, disabled: !FB2.can("Administrar proveedores"), why: "Con «Administrar proveedores»", act: deactivate }); }
      return it;
    },
    render: function (f) {
      F = f;
      if (f.dock) { f.dock.innerHTML = '<button class="btn touch primary" data-net>' + icon("arrow-upload") + (OWN ? "Subir la lista propia" : "Subir una lista") + "</button>"; FB2.iconize(f.dock); f.dock.firstChild.onclick = function () { FB2.openUpload({ sid: sid }); }; }
      draw();
    }
  });

  function draw() {
    var html = '<div class="ps-top">' + PL.badge(X.name, X.own).replace("pl-badge", "pl-badge lg") + '<div class="grow"><div class="ps-tags">' + (X.inactive ? '<span class="tag">Dado de baja el ' + C.short(s.inactiveSince) + "</span>" : "") + (X.usd && FB2.can("Ver costos") ? '<span class="tag info">En dólares</span>' : "") + (OWN ? '<span class="tag brand">Productos propios y servicios</span>' : "") + "</div>" +
      (FB2.can("Ver costos") && X.last ? '<span class="hint">Última lista: ' + C.short(X.last.date) + " · hace " + X.days + " días</span>" : FB2.can("Ver costos") ? '<span class="hint">Sin listas todavía</span>' : "") + "</div></div>";
    if (!OWN && (s.phone || s.email)) html += '<div class="ps-acts">' + (s.phone ? '<button class="ps-act" data-c="call">' + icon("phone") + "Llamar</button>" : "") + (s.phone && s.whatsapp ? '<button class="ps-act" data-c="wa">' + icon("chat") + "WhatsApp</button>" : "") + (s.email ? '<button class="ps-act" data-c="mail">' + icon("mail") + "Correo</button>" : "") + "</div>";
    if (PARTS.length > 1) html += '<div class="ps-tabs hidden-scroll">' + PARTS.map(function (p) { return '<button class="fchip" data-p="' + p[0] + '" aria-pressed="' + (part === p[0]) + '">' + p[1] + "</button>"; }).join("") + "</div>";
    html += '<div class="ps-body"></div>';
    F.page.innerHTML = html; FB2.iconize(F.page);
    FB2.$$("[data-p]", F.page).forEach(function (b) { b.onclick = function () { part = b.dataset.p; draw(); }; });
    FB2.$$("[data-c]", F.page).forEach(function (b) { b.onclick = function () { FB2.toast({ call: "Se llama a ", wa: "Se abre WhatsApp con ", mail: "Se abre el correo para " }[b.dataset.c] + esc(s.seller || s.name) + ".", { icon: b.dataset.c === "mail" ? "mail" : b.dataset.c === "wa" ? "chat" : "phone" }); }; });
    ({ data: drawData, terms: drawTerms, lists: drawLists, products: drawProducts, offers: drawOffers })[part]();
    if (!FB2.can("Ver costos") && !OWN) { var b = F.page.querySelector(".ps-body"); b.insertAdjacentHTML("beforeend", '<p class="hint ps-lock">' + icon("lock-closed", "ic-16") + "Cómo cobra, sus listas, productos y ofertas, con «Ver costos».</p>"); FB2.iconize(b); }
  }
  function body() { return F.page.querySelector(".ps-body"); }

  /* ---------- Datos ---------- */
  function drawData() {
    var ed = FB2.can("Administrar proveedores") && !X.inactive;
    body().innerHTML = '<div class="p-list">' + (ed ? '<button class="p-row ps-f" data-f="name"><div class="grow"><div class="t2">Nombre</div><div class="t1">' + esc(s.name) + "</div></div>" + icon("chevron-right", "ic-16") + "</button>" : "") + FIELDS.map(function (f) {
      var v = s[f[0]]; return '<button class="p-row ps-f" data-f="' + f[0] + '"' + (ed ? "" : " disabled") + ">" + icon(f[2]) + '<div class="grow"><div class="t2">' + f[1] + '</div><div class="t1' + (v ? "" : " ps-empty") + '">' + esc(v || (ed ? "Agregar" : "Sin cargar")) + "</div></div>" + (ed ? icon("chevron-right", "ic-16") : "") + "</button>";
    }).join("") + '<div class="p-row">' + icon("calendar") + '<div class="grow"><div class="t2">Plazo de pago · lo usa Compras</div><div class="t1">' + (s.terms ? s.terms + " días" : "Sin cargar") + "</div></div></div></div>" +
      (FB2.can("Administrar proveedores") ? (X.inactive ? '<button class="btn touch primary" data-a="react">' + icon("arrow-counterclockwise") + "Reactivar el proveedor</button>" : '<button class="btn touch ps-danger" data-a="deact">' + icon("dismiss-circle") + "Dar de baja el proveedor</button>") : "");
    FB2.iconize(body());
    FB2.$$(".ps-f", body()).forEach(function (b) { b.onclick = function () { editField(b.dataset.f); }; });
    var r = body().querySelector("[data-a=react]"); if (r) r.onclick = react; var d = body().querySelector("[data-a=deact]"); if (d) d.onclick = deactivate;
  }
  function editField(k) {
    var f = k === "name" ? ["name", "Nombre"] : FIELDS.filter(function (x) { return x[0] === k; })[0], old = s[k] || "";
    var l = FB2.sheet({ title: f[1], body: '<div class="input touch"><input id="ps-i" value="' + esc(old) + '"' + (k === "cuit" ? ' inputmode="numeric"' : k === "email" ? ' inputmode="email"' : k === "phone" ? ' inputmode="tel"' : "") + "></div>" + (k === "phone" ? '<label class="switch ps-sw"><input type="checkbox" id="ps-wa"' + (s.whatsapp ? " checked" : "") + "><span>Tiene WhatsApp</span></label>" : "") + '<div class="ps-err"></div>', foot: '<button class="btn touch" data-close>Cancelar</button><button class="btn touch primary" data-a="ok">Guardar</button>' });
    var i = l.el.querySelector("#ps-i"), err = l.el.querySelector(".ps-err"); setTimeout(function () { i.focus(); }, 60);
    l.el.querySelector("[data-a=ok]").onclick = function () {
      var v = i.value.trim(), m = "";
      if (k === "name" && !v) m = "El nombre no puede quedar vacío.";
      if (k === "name" && C.SUPPLIERS.some(function (x) { return x.id !== sid && C.norm(x.name) === C.norm(v); })) m = "Ya hay un proveedor con ese nombre.";
      if (k === "cuit" && v && v.replace(/\D/g, "").length !== 11) m = "El CUIT tiene 11 números.";
      if (k === "email" && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) m = "Falta algo en el correo.";
      if (m) { i.parentNode.classList.add("invalid"); err.innerHTML = '<div class="err">' + icon("error-circle") + "<span>" + m + "</span></div>"; FB2.iconize(err); return; }
      s[k] = v; if (k === "phone") s.whatsapp = l.el.querySelector("#ps-wa").checked; l.close(); draw();
      FB2.toast("Se guardó.", { undo: function () { s[k] = old; draw(); } });
    };
  }

  /* ---------- Cómo cobra ---------- */
  function drawTerms() {
    var ed = FB2.can("Administrar proveedores") && !X.inactive, dis = ed ? "" : " disabled";
    body().innerHTML = '<div class="ps-card"><div class="ps-line"><span>Moneda</span><div class="seg" data-k="currency"><button role="radio" data-v="ARS" aria-checked="' + (s.currency !== "USD") + '"' + dis + '>Pesos</button><button role="radio" data-v="USD" aria-checked="' + (s.currency === "USD") + '"' + dis + ">Dólares</button></div></div>" +
      '<label class="ps-line switch"><span>Sus precios incluyen IVA</span><input type="checkbox" data-k="vat"' + (s.vatIncluded ? " checked" : "") + dis + "></label>" +
      '<div class="ps-line"><span>IVA de arranque</span><div class="seg" data-k="defaultVat">' + [21, 10.5].map(function (v) { return '<button role="radio" data-v="' + v + '" aria-checked="' + (s.defaultVat === v) + '"' + dis + ">" + C.pct(v) + " %</button>"; }).join("") + "</div></div></div>" +
      '<div class="p-section">Descuentos, en este orden</div><div class="p-list">' + (disc.length ? disc.map(function (d, i) { return '<div class="p-row"><span class="ps-ord">' + (i + 1) + '</span><button class="grow ps-dbtn" data-e="' + i + '"' + dis + '><div class="t1">' + esc(d.name) + " · " + C.pct(d.pct) + ' %</div><div class="t2">' + (d.brand ? "Solo " + esc(d.brand) : "Todas las marcas") + "</div></button>" + (ed && disc.length > 1 ? '<button class="p-ib" data-up="' + i + '"' + (i ? "" : " disabled") + ' aria-label="Subir">' + icon("arrow-up") + "</button>" : "") + "</div>"; }).join("") : '<div class="p-row"><span class="hint">Sin descuentos: el costo es su precio de lista.</span></div>') + "</div>" +
      (ed ? '<button class="btn touch" data-a="add">' + icon("add") + "Agregar un descuento</button>" : "") +
      '<div class="p-section">Al cambiar esto</div><div class="seg full" data-k="onChange"><button role="radio" data-v="recalc" aria-checked="' + (s.onChange === "recalc") + '"' + dis + '>Recalcular ahora</button><button role="radio" data-v="next" aria-checked="' + (s.onChange === "next") + '"' + dis + ">Desde su próxima lista</button></div>";
    FB2.iconize(body());
    FB2.$$(".seg[data-k] button", body()).forEach(function (x) { x.onclick = function () { var k = x.parentNode.dataset.k, v = k === "defaultVat" ? +x.dataset.v : x.dataset.v; if (s[k] !== v) change(k, function () { s[k] = v; }); }; });
    var vt = body().querySelector("[data-k=vat]"); if (vt) vt.onchange = function () { var v = vt.checked; change("vat", function () { s.vatIncluded = v; }); };
    FB2.$$("[data-e]", body()).forEach(function (b) { b.onclick = function () { editDisc(+b.dataset.e); }; });
    FB2.$$("[data-up]", body()).forEach(function (b) { b.onclick = function () { var i = +b.dataset.up; change("disc", function () { var t = disc[i]; disc[i] = disc[i - 1]; disc[i - 1] = t; }); }; });
    var a = body().querySelector("[data-a=add]"); if (a) a.onclick = function () { editDisc(-1); };
  }
  function change(k, apply) {
    var snap = JSON.stringify({ s: { currency: s.currency, vatIncluded: s.vatIncluded, defaultVat: s.defaultVat, onChange: s.onChange }, d: disc });
    function undo() { var o = JSON.parse(snap); Object.assign(s, o.s); disc = o.d; draw(); }
    if (k === "onChange" || k === "defaultVat" || s.onChange !== "recalc" || !X.products) { apply(); draw(); FB2.toast("Se guardó.", { undo: undo }); return; }
    FB2.confirm({ title: "¿Recalcular los costos?", text: "Cambian <b>" + PL.thousands(X.products) + " costos</b> de " + esc(X.name) + ".", ok: "Cambiar " + PL.thousands(X.products) + " costos" }).then(function (ok) { if (ok) { apply(); FB2.toast("Se recalcularon " + PL.thousands(X.products) + " costos.", { undo: undo }); } draw(); });
  }
  function editDisc(i) {
    var d = i < 0 ? { name: "", pct: "", brand: null } : disc[i];
    var l = FB2.sheet({ title: i < 0 ? "Descuento nuevo" : "Descuento", body: '<div class="field"><label>Nombre</label><div class="input touch"><input id="dn" value="' + esc(d.name) + '" placeholder="Ej.: Contado"></div></div><div class="field"><label>Porcentaje</label><div class="input touch"><input id="dp" inputmode="decimal" value="' + (d.pct === "" ? "" : C.pct(d.pct)) + '"><span>%</span></div></div>' +
      '<div class="field"><label>Vale para</label><select id="db" class="ps-sel"><option value="">Todas las marcas</option>' + PL.brands(sid).map(function (b) { return "<option" + (d.brand === b.name ? " selected" : "") + ">" + esc(b.name) + "</option>"; }).join("") + '</select></div><div class="ps-err"></div>',
      foot: (i >= 0 ? '<button class="btn touch ps-danger" data-a="del">Quitar</button>' : '<button class="btn touch" data-close>Cancelar</button>') + '<button class="btn touch primary" data-a="ok">Guardar</button>' });
    l.el.querySelector("[data-a=ok]").onclick = function () {
      var n = l.el.querySelector("#dn").value.trim(), p = parseFloat(l.el.querySelector("#dp").value.replace(",", ".")), b = l.el.querySelector("#db").value || null;
      if (!n || !(p > 0 && p < 100)) { l.el.querySelector(".ps-err").innerHTML = '<div class="err">' + icon("error-circle") + "<span>" + (!n ? "Poné un nombre." : "El porcentaje va de 0 a 100.") + "</span></div>"; FB2.iconize(l.el); return; }
      l.close(); change("disc", function () { if (i < 0) disc.push({ name: n, pct: p, brand: b }); else Object.assign(disc[i], { name: n, pct: p, brand: b }); });
    };
    var del = l.el.querySelector("[data-a=del]"); if (del) del.onclick = function () { l.close(); change("disc", function () { disc.splice(i, 1); }); };
  }

  /* ---------- Listas ---------- */
  function drawLists() {
    var ls = C.listsOf(sid);
    body().innerHTML = ls.length ? '<div class="p-list">' + ls.map(function (l) {
      var st = { applied: '<span class="tag ok">Aplicada</span>', discarded: '<span class="tag">Descartada</span>' }[l.status] || PL.statusTag(l.status);
      return '<button class="p-row ps-l" data-l="' + l.id + '" data-st="' + l.status + '"><div class="grow"><div class="t1">Del ' + C.short(l.date) + "/" + l.date.slice(2, 4) + " " + st + '</div><div class="t2">' + esc(l.file) + '</div><div class="t2">Subió ' + esc(l.by) + " · " + esc(l.at) + (l.appliedBy ? " · aplicó " + esc(l.appliedBy) : l.discardedBy ? " · descartó " + esc(l.discardedBy) : "") + "</div></div>" + icon(l.status === "waiting" || l.status === "question" ? "chevron-right" : l.kept ? "arrow-download" : "cloud-off", "ic-16") + "</button>";
    }).join("") + "</div>" : '<div class="empty"><div class="art">' + icon("text-bullet-list-square") + "</div><h3>Sin listas todavía</h3></div>";
    FB2.iconize(body());
    FB2.$$(".ps-l", body()).forEach(function (b) { b.onclick = function () { var st = b.dataset.st; if (st === "waiting") FB2.go("price-list-review", { list: b.dataset.l }); else if (st === "question") FB2.openReaderChat({ listId: b.dataset.l, sid: sid }); else FB2.toast(C.list(b.dataset.l).kept ? "Se bajó el archivo." : "Ya no se guarda el archivo de esta lista.", { kind: C.list(b.dataset.l).kept ? "" : "info" }); }; });
  }

  /* ---------- Productos ---------- */
  function drawProducts() {
    var pr = PL.products(sid);
    if (!pr.list.length) { body().innerHTML = '<div class="empty"><div class="art">' + icon(OWN ? "home" : "box") + "</div><h3>" + (OWN ? "Acá van tus productos propios y los servicios" : "Todavía no tiene productos") + "</h3><p>" + (OWN ? "Empezá bajando la planilla modelo." : "Llegan con su primera lista.") + "</p>" + (OWN && FB2.can("Cargar listas") ? '<button class="btn touch primary" data-a="model">' + icon("arrow-download") + "Bajar la planilla modelo</button>" : "") + "</div>"; FB2.iconize(body()); var m = body().querySelector("[data-a=model]"); if (m) m.onclick = model; return; }
    body().innerHTML = '<div class="input touch">' + icon("search") + '<input id="ps-q" placeholder="Buscá en sus productos" value="' + esc(prodQ) + '"></div><div class="p-list ps-pl"></div>' + (pr.gone.length ? '<div class="p-section">Dados de baja</div><div class="p-list">' + pr.gone.map(function (g) { return '<div class="p-row"><div class="grow"><div class="t1">' + esc(g.desc) + '</div><div class="t2">Desde la lista del ' + esc(g.since) + "</div></div></div>"; }).join("") + "</div>" : "");
    FB2.iconize(body());
    var qi = body().querySelector("#ps-q"); qi.oninput = function () { prodQ = qi.value; rows(pr.list); }; rows(pr.list);
  }
  function rows(list) {
    var nq = C.norm(prodQ), v = list.filter(function (p) { return !nq || C.norm(p.code + " " + p.desc + " " + p.brand).indexOf(nq) >= 0; }).slice(0, 40), box = body().querySelector(".ps-pl");
    box.innerHTML = v.map(function (p, i) {
      var c = p.cost, val = p.service ? FB2.money(p.price || 0) : c.cur === "USD" ? PL.cents(c.usd != null ? c.usd : c.value, "USD") : PL.cents(c.value);
      return '<button class="p-row ps-p" data-i="' + i + '"><div class="grow"><div class="t1">' + esc(p.desc) + '</div><div class="t2">' + esc(p.code) + " · " + (p.service ? '<span class="tag brand">Servicio</span>' : esc(p.brand || "")) + (p.offer ? ' · <span class="tag info">Oferta hasta el ' + C.short(p.offer.until) + "</span>" : "") + '</div></div><div class="ps-c"><b>' + val + "</b>" + (p.service ? '<span class="hint">precio</span>' : "") + "</div></button>";
    }).join("") || '<div class="p-row"><span class="hint">Nada con «' + esc(prodQ) + "»</span></div>";
    FB2.$$(".ps-p", box).forEach(function (b) { b.onclick = function () { var p = v[+b.dataset.i]; if (p.service) return; FB2.sheet({ title: p.desc, body: '<p class="hint">' + esc(p.code) + "</p>" + '<div class="pr-calc">' + p.cost.lines.map(function (l, k) { return '<div class="pr-cl' + (k === p.cost.lines.length - 1 ? " tot" : "") + '"><span>' + esc(l[0]) + "</span><span>" + esc(l[1]) + "</span></div>"; }).join("") + "</div>" }); }; });
  }

  /* ---------- Ofertas ---------- */
  function drawOffers() {
    var of = PL.offers(sid), can = FB2.can("Cargar listas") && !X.inactive;
    function row(o, ended) { return '<div class="p-row' + (ended ? " ps-off" : "") + '"><div class="grow"><div class="t1">' + esc(o.what) + " · − " + C.pct(o.pct) + ' %</div><div class="t2">' + (ended ? esc(o.how) : "Hasta el " + esc(o.until)) + " · " + (o.from === "list" ? "con la lista" : "a mano, " + esc(o.by)) + '</div><div class="t2">' + PL.thousands(o.n) + (o.n === 1 ? " producto" : " productos") + "</div></div>" + (!ended && can ? '<button class="p-ib" data-o="' + o.id + '" aria-label="Más">' + icon("more-vertical") + "</button>" : "") + "</div>"; }
    body().innerHTML = (can ? '<button class="btn touch primary" data-a="new">' + icon("add") + "Cargar una oferta</button>" : "") + (of.live.length ? '<div class="p-section">Vigentes</div><div class="p-list">' + of.live.map(function (o) { return row(o); }).join("") + "</div>" : '<div class="empty"><div class="art">' + icon("tag") + "</div><h3>No tiene ofertas</h3><p>Se cargan acá o llegan con su lista.</p></div>") +
      (of.ended.length ? '<div class="p-section">Terminadas y anuladas</div><div class="p-list">' + of.ended.map(function (o) { return row(o, true); }).join("") + "</div>" : "");
    FB2.iconize(body());
    var nb = body().querySelector("[data-a=new]"); if (nb) nb.onclick = function () { newOffer(); };
    FB2.$$("[data-o]", body()).forEach(function (b) { b.onclick = function () { var o = of.live.filter(function (x) { return x.id === b.dataset.o; })[0]; FB2.menu(b, [{ label: "Cambiar", icon: "edit", act: function () { newOffer(o); } }, { label: "Anular", icon: "dismiss-circle", act: function () { FB2.confirm({ title: "¿Anular la oferta?", text: o.n + " productos vuelven a su costo sin oferta.", ok: "Anular y cambiar " + o.n + " precios", danger: true }).then(function (ok) { if (ok) { of.live.splice(of.live.indexOf(o), 1); of.ended.unshift(Object.assign({}, o, { how: "Anulada recién" })); draw(); } }); } }]); }; });
  }
  function newOffer(o) {
    var br = PL.brands(sid);
    var l = FB2.sheet({ title: o ? "Cambiar la oferta" : "Cargar una oferta", body: (o ? "<p><b>" + esc(o.what) + "</b></p>" : '<div class="field"><label>Marca o producto</label><select id="ob" class="ps-sel"><option value="">Elegí</option><optgroup label="Marcas">' + br.map(function (b) { return '<option value="b:' + esc(b.name) + '" data-n="' + b.n + '">' + esc(b.name) + " · " + b.n + " productos</option>"; }).join("") + '</optgroup><optgroup label="Productos">' + PL.products(sid).list.slice(0, 20).map(function (p) { return '<option value="p:' + esc(p.desc) + '" data-n="1">' + esc(p.desc) + "</option>"; }).join("") + "</optgroup></select></div>") +
      '<div class="ps-two"><div class="field"><label>Descuento</label><div class="input touch"><input id="op" inputmode="decimal" value="' + (o ? o.pct : "") + '"><span>%</span></div></div><div class="field"><label>Hasta</label><div class="input touch"><input id="od" type="date" value="' + (o ? "2026-12-31" : "") + '"></div></div></div><span class="hint">La fecha es obligatoria.</span>',
      foot: '<button class="btn touch" data-close>Cancelar</button><button class="btn touch primary" data-a="ok" disabled>Poner en oferta</button>' });
    var ok = l.el.querySelector("[data-a=ok]");
    function n() { if (o) return o.n; var sel = l.el.querySelector("#ob"); return sel.value ? +sel.selectedOptions[0].dataset.n : 0; }
    function check() { var p = parseFloat((l.el.querySelector("#op").value || "").replace(",", ".")), d = l.el.querySelector("#od").value, k = n(); ok.disabled = !(k && p > 0 && p < 100 && d); ok.textContent = k ? "Poner en oferta " + k + (k === 1 ? " producto" : " productos") : "Poner en oferta"; }
    FB2.$$("input, select", l.el).forEach(function (i) { i.oninput = check; i.onchange = check; });
    ok.onclick = function () { var of = PL.offers(sid), p = parseFloat(l.el.querySelector("#op").value.replace(",", ".")), d = l.el.querySelector("#od").value.split("-").reverse().join("/"); if (o) { o.pct = p; o.until = d; } else { var v = l.el.querySelector("#ob").value; of.live.unshift({ id: "n" + Date.now(), to: v[0] === "b" ? "brand" : "product", what: v.slice(2), pct: p, until: d, from: "manual", by: "vos", n: n() }); } l.close(); draw(); FB2.toast("Quedó en oferta.", { undo: function () {} }); };
    check();
  }

  function deactivate() {
    var lose = sid === "bul" ? 30 : Math.round(X.products * 0.02), alone = X.gone || 12;
    FB2.confirm({ title: "¿Dar de baja " + X.name + "?", danger: true, text: "<b>" + lose + "</b> productos pierden su costo y <b>" + alone + "</b> quedan dados de baja. Se puede reactivar.", ok: "Dar de baja: " + lose + " pierden el costo, " + alone + " quedan dados de baja" }).then(function (ok) { if (ok) { X.inactive = s.inactive = true; s.inactiveSince = "2026-12-09"; if (F.dock) F.dock.remove(); draw(); FB2.toast("Quedó dado de baja."); } });
  }
  function react() { X.inactive = s.inactive = false; draw(); FB2.toast(esc(X.name) + " volvió a estar activo.", { undo: function () { X.inactive = s.inactive = true; draw(); } }); }
  function model() { FB2.toast("Se bajó la planilla modelo.", { icon: "arrow-download" }); }
})();
