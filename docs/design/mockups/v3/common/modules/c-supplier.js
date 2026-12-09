/* supplier, supplier-offers y own-list · El proveedor (08 · pantallas 4, 7 y 8)
   El bibliorato del proveedor: lo que en el negocio se guarda de cada proveedor en una carpeta de lomo ancho,
   con separadores de plástico de colores que asoman del costado. Cada separador es una parte (Datos, Cómo cobra,
   Listas, Productos, Ofertas): se tira de él y la carpeta se abre ahí. Al lado, la ranura para subirle una lista.
   La lista propia es el mismo bibliorato, verde, con menos separadores y la planilla modelo. */
(function () {
  "use strict";
  var V3 = window.V3, C3 = V3.C3, CAT = window.CAT, D = window.D2, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, PH = V3.device === "phone";
  var C = V3.S["case"];
  var OWN = document.body.getAttribute("data-screen") === "own-list";
  var COSTS = V3.can("Ver costos"), ADMIN = V3.can("Administrar proveedores"), LOAD = V3.can("Cargar listas");
  var sid = OWN ? "own" : (C === "usd" ? "imp" : C === "inactive" ? "fsu" : C === "nolists" ? "san" : V3.param("sup") || "bul");
  var S = JSON.parse(JSON.stringify(CAT.SUP[sid] || CAT.SUP.bul)); sid = S.id;
  var main, st = { part: V3.param("part") || (C === "offers-empty" || C === "offer-new" ? "offers" : C === "recalc" ? "how" : "data"), q: "" };

  /* Las ofertas (08 · R13): las del proveedor, vigentes y terminadas */
  var OFFERS = {
    bul: [{ id: "o1", to: "brand", what: "Fischer", pct: 8, until: "2026-12-15", from: "manual", by: "Lucía Ferreyra", n: 37 },
      { id: "o2", to: "product", what: "Tornillos autoperforantes 8 × 1\" × 100", pct: 12, until: "2026-12-31", from: "list", list: "bul-1104", n: 1 }],
    pin: [{ id: "o3", to: "product", what: "Látex interior blanco mate 4 L", pct: 10, until: "2026-12-31", from: "list", list: "pin-1101", n: 1 },
      { id: "o4", to: "product", what: "Rodillo lana 22 cm con mango", pct: 15, until: "2026-12-20", from: "manual", by: "Lucía Ferreyra", n: 1 }],
    imp: [{ id: "o5", to: "brand", what: "Dowen Pagio", pct: 5, until: "2026-12-12", from: "list", list: "imp-1202", n: 14 }]
  };
  var ENDED = {
    bul: [{ to: "brand", what: "Acindar", pct: 5, until: "2026-11-30", how: "Terminó el 30/11", n: 22 }, { to: "product", what: "Tuerca hexagonal M8 × 100", pct: 10, until: "2026-12-31", how: "Anulada el 2/12 por Lucía Ferreyra", n: 1 }],
    pin: [{ to: "brand", what: "Alba", pct: 7, until: "2026-10-31", how: "Terminó el 31/10", n: 41 }]
  };
  var offers = C === "offers-empty" ? [] : (OFFERS[sid] || []).slice(), ended = C === "offers-empty" ? [] : (ENDED[sid] || []);
  var BRANDS = { bul: ["Fischer", "Fixser", "Acindar", "Bulonfer"], pin: ["Alba", "El Galgo", "Ribera"], imp: ["Dowen Pagio", "Tyrolit"], ace: ["Bahco", "Bremen", "Stanley", "Ezeta"] };
  var COUNT = { bul: 1240, ace: 2210, dis: 640, ele: 890, her: 486, imp: 312, pin: 520, san: 0, fsu: 0, own: 14 };

  function parts() {
    var p = [{ k: "data", name: OWN ? "La lista" : "Datos", key: "D", tone: "#e7a235", icon: "card" }];
    if (!OWN && COSTS) p.push({ k: "how", name: "Cómo cobra", key: "C", tone: "#2f6bbd", icon: "coins" });
    if (COSTS) p.push({ k: "lists", name: "Listas", key: "L", tone: "#3f9a4f", icon: "mail" });
    if (COSTS) p.push({ k: "products", name: "Productos", key: "P", tone: "#c23b22", icon: "tag" });
    if (!OWN && COSTS) p.push({ k: "offers", name: "Ofertas", key: "O", tone: "#b6e12a", icon: "percent" });
    return p;
  }

  function boot() {
    var cases = OWN ? [["empty", "Todavía sin productos"], ["services", "Mirar los servicios"]] :
      [["usd", "En dólares (Importadora Delta)"], ["inactive", "Dado de baja (Ferretera Sur)"], ["nolists", "Sin listas todavía"], ["recalc", "El cambio recalcula costos"], ["dupname", "Nombre repetido"], ["offer-new", "Cargar una oferta"], ["offers-empty", "Sin ofertas"]];
    V3.screen({
      id: OWN ? "own-list" : "supplier", title: OWN ? "La lista propia" : S.name, drawer: "price-lists", needsNet: true, cases: cases,
      render: function (m) {
        main = m; m.classList.add("c-sup"); if (OWN) m.classList.add("own");
        if (OWN && C === "services") st.part = "products";
        if (!parts().some(function (p) { return p.k === st.part; })) st.part = "data";
        draw();
        if (C === "recalc") setTimeout(function () { recalcConfirm("Sus precios pasan a incluir IVA", function () { }); }, 300);
        if (C === "dupname") setTimeout(function () { var f = $('[data-f="name"]', main); if (f) { f.click(); var i = $("input", f.parentNode); if (i) { i.value = "Aceros Litoral"; save(i, "name"); } } }, 200);
        if (C === "offer-new") setTimeout(newOffer, 300);
      }
    });
  }

  function draw() {
    var P = parts(), gone = S.inactive;
    main.innerHTML = '<section class="c-binder' + (gone ? " is-gone" : "") + '">' +
      '<div class="c-spine"><button class="btn sm ghost" data-go="price-lists">' + icon("back") + 'Listas</button><span class="c-ring"></span><span class="c-ring"></span>' +
        '<div class="c-spine-label"><b class="hand">' + esc(OWN ? "Lista propia" : S.name) + "</b>" + (S.currency === "USD" ? '<span class="mark blue">En dólares</span>' : "") + "</div>" +
        (gone ? '<span class="c-gone-stamp">Dado de baja<small>desde el ' + CAT.long(S.inactiveSince) + "</small></span>" : "") + "</div>" +
      '<div class="c-pages"><div class="c-page" id="c-page"></div>' +
        '<nav class="c-dividers" aria-label="Las partes">' + P.map(function (p, i) {
          return '<button class="c-div' + (p.k === st.part ? " is-open" : "") + '" data-part="' + p.k + '" data-key="' + p.key + '" style="--tone:' + p.tone + ";--i:" + i + '" aria-pressed="' + (p.k === st.part) + '">' + icon(p.icon) + "<span>" + p.name + "</span></button>";
        }).join("") + "</nav></div></section>" +
      '<aside class="c-sup-side" id="c-side"></aside>';
    $$("[data-part]", main).forEach(function (b) { b.onclick = function () { st.part = b.getAttribute("data-part"); st.q = ""; draw(); }; });
    drawPart(); drawSide();
  }

  /* ---------------- La mesa de al lado: la ranura y Otras cosas ---------------- */
  function drawSide() {
    var s = $("#c-side", main), html = "";
    if (S.inactive) html = '<div class="c-side-panel"><p>Dado de baja el ' + CAT.long(S.inactiveSince) + ". Sus listas, productos y datos siguen guardados.</p>" + (ADMIN ? '<button class="btn main lg" data-key="R" data-react>' + icon("refresh") + "Reactivar</button>" : "") + "</div>";
    else if (!LOAD) html = "";
    else {
      html = '<div class="c-side-panel"><div class="c-slot-wrap">' + C3.art.slot() + "</div>" +
        (LOAD ? '<button class="btn main lg" data-key="S" data-up data-needs-net>' + icon("mail") + (OWN ? "Subir la lista propia" : "Subir una lista") + "</button>" : '<p class="muted small c-noload">' + icon("lock") + " Para subirle una lista hace falta «Cargar listas».</p>") +
        (OWN && LOAD ? '<button class="btn c-model" data-key="M" data-model>' + '<span class="c-pad-mini">' + C3.art.pad() + "</span>Bajar la planilla modelo</button>" : "") + "</div>" +
        '<div class="c-inbox c-inbox-float is-empty" id="c-inbox"></div>';
    }
    s.innerHTML = html;
    var u = $("[data-up]", s); if (u) u.onclick = function () { C3.upload.pick({ sid: sid }); };
    var md = $("[data-model]", s); if (md) md.onclick = function () { V3.note("Bajando «Lista propia - planilla modelo.xlsx»: código, descripción, marca, unidad, IVA, costo o precio de venta, y si es un servicio."); };
    var r = $("[data-react]", s); if (r) r.onclick = function () { V3.busy(r, 700, "Reactivando…").then(function () { S.inactive = false; draw(); V3.done("Reactivaste a " + esc(S.name) + ". Sus productos vuelven a tomar el costo de su última lista."); }); };
    var inb = $("#c-inbox", s); if (inb && C3.upload.mount) C3.upload.mount(inb);
    var items = [];
    if (!OWN && ADMIN && !S.inactive) items.push({ label: "Agregar un descuento", icon: "percent", letter: "A", needsNet: true, onClick: function () { st.part = "how"; draw(); addDiscount(); } });
    if (!OWN && ADMIN && !S.inactive) items.push({ label: "Dar de baja el proveedor", icon: "trash", letter: "B", needsNet: true, sub: "Sin Deshacer: se vuelve con «Reactivar»", onClick: baja });
    if (OWN && LOAD) items.push({ label: "Bajar la planilla modelo", icon: "download", letter: "M", onClick: function () { md && md.click(); } });
    if (items.length) s.appendChild(V3.cajon([{ title: OWN ? "La lista propia" : "El proveedor", items: items }]));
  }

  function drawPart() {
    var pg = $("#c-page", main); pg.className = "c-page p-" + st.part + " anim-rise";
    ({ data: pData, how: pHow, lists: pLists, products: pProducts, offers: pOffers })[st.part](pg);
  }

  /* ---------------- Datos: la tarjeta personal ---------------- */
  function field(k, label, val, ph, ic) {
    var can = ADMIN && !S.inactive && !(OWN && k === "name");
    return '<div class="c-cf"><span class="c-cf-l">' + (ic ? icon(ic) : "") + label + "</span>" + (can ? '<button class="c-cf-v" data-f="' + k + '">' + (val ? esc(val) : '<i class="muted">' + ph + "</i>") + '<span class="c-pencil">' + icon("pencil") + "</span></button>" : '<span class="c-cf-v ro">' + (val ? esc(val) : '<i class="muted">—</i>') + "</span>") + "</div>";
  }
  function pData(pg) {
    if (OWN) {
      pg.innerHTML = '<div class="c-bizcard own"><div class="c-bc-head"><b class="hand">Lista propia</b><span class="muted small">Los productos propios y los servicios de la ferretería</span></div>' +
        '<p>No tiene CUIT, vendedor, teléfono ni correo, y no figura en «Para comprar». Sus productos llegan con la planilla modelo; los servicios, con su precio de venta.</p>' +
        '<div class="c-ofacts"><div><b class="hand">' + (C === "empty" ? 0 : 11) + "</b><span>productos</span></div><div><b class=\"hand\">" + (C === "empty" ? 0 : 3) + "</b><span>servicios</span></div><div><b class=\"hand\">" + (C === "empty" ? "—" : "15/10") + "</b><span>la última lista</span></div></div></div>" +
        (C === "empty" ? emptyOwn() : "");
      return;
    }
    pg.innerHTML = '<div class="c-bizcard"><div class="c-bc-head">' + field("name", "Nombre", S.name, "", null) + "</div>" +
      '<div class="c-bc-grid">' + field("cuit", "CUIT", S.cuit, "sin CUIT", "card") + field("seller", "Vendedor", S.seller, "sin vendedor", "person") +
        field("phone", "Teléfono", S.phone, "sin teléfono", "phone") + field("email", "Correo", S.email, "sin correo", "mail") + "</div>" +
      (S.phone ? '<button class="switch c-wa-sw" data-wa aria-pressed="' + !!S.whatsapp + '"' + (ADMIN && !S.inactive ? "" : " disabled") + '><span class="plate"></span>Tiene WhatsApp</button>' : "") +
      '<div class="c-terms">' + icon("calendar") + "<span>Plazo de pago <b>" + (S.terms ? S.terms + " días" : "sin plazo") + "</b></span><small class=\"muted\">Lo usa Compras para las facturas.</small></div></div>" +
      '<div class="c-postit-note">' + field("note", "Nota", S.note, "sin nota: escribí algo para acordarte", "note") + "</div>";
    wireFields(pg);
    var wa = $("[data-wa]", pg); if (wa) wa.onclick = function () { var on = wa.getAttribute("aria-pressed") !== "true"; wa.setAttribute("aria-pressed", on); S.whatsapp = on; V3.done(on ? "Anotado: el " + S.phone + " tiene WhatsApp." : "Anotado: sin WhatsApp.", function () { S.whatsapp = !on; wa.setAttribute("aria-pressed", !on); }); };
  }
  function wireFields(pg) {
    $$("[data-f]", pg).forEach(function (b) {
      b.onclick = function () {
        var k = b.getAttribute("data-f"), big = k === "note";
        var inp = h(big ? '<textarea class="c-cf-in" rows="3" maxlength="500"></textarea>' : '<input class="c-cf-in" autocomplete="off">');
        inp.value = S[k] || ""; b.replaceWith(inp); inp.focus();
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); inp.blur(); } if (e.key === "Escape") { inp.value = S[k] || ""; inp.blur(); } });
        inp.addEventListener("blur", function () { save(inp, k); });
      };
    });
  }
  function save(inp, k) {
    if (inp.__saved) return;
    var v = inp.value.trim(), old = S[k] || "";
    var holder = inp.closest(".c-cf");
    if (k === "name") {
      if (!v) return err(holder, inp, "El nombre no puede quedar vacío.");
      var dup = CAT.SUPPLIERS.filter(function (x) { return x.id !== sid && CAT.norm(x.name) === CAT.norm(v); })[0];
      if (dup) return err(holder, inp, "Ya hay un proveedor «" + dup.name + "»" + (dup.inactive ? ", dado de baja." : ".") + " Elegí otro nombre.");
    }
    if (k === "cuit" && v && !/^\d{2}-?\d{8}-?\d$/.test(v)) return err(holder, inp, "El CUIT son 11 números, como 30-11111111-8.");
    inp.__saved = true; S[k] = v; drawPart();
    if (v !== old) {
      var card = $(".c-bizcard", main); if (card) { card.classList.remove("anim-pop"); void card.offsetWidth; card.classList.add("anim-pop"); }
      V3.done("Guardado: " + ({ name: "el nombre", cuit: "el CUIT", seller: "el vendedor", phone: "el teléfono", email: "el correo", note: "la nota" })[k] + ".", function () { S[k] = old; drawPart(); });
      if (k === "name") { var t = $(".c-spine-label .hand", main); if (t) t.textContent = v; }
    }
  }
  function err(holder, inp, msg) {
    var e = $(".err-note", holder); if (!e) { e = h('<div class="err-note"></div>'); holder.appendChild(e); }
    e.innerHTML = icon("warning") + "<span>" + esc(msg) + "</span>"; inp.classList.add("is-bad"); inp.focus();
  }

  /* ---------------- Cómo cobra: el talonario de condiciones ---------------- */
  function pHow(pg) {
    var ro = !ADMIN || S.inactive;
    pg.innerHTML = '<div class="c-how">' +
      '<div class="c-how-row"><span class="c-how-l">Sus precios</span><button class="switch" data-vat aria-pressed="' + !!S.vatIncluded + '"' + (ro ? " disabled" : "") + '><span class="plate"></span>Incluyen IVA</button></div>' +
      '<div class="c-how-row"><span class="c-how-l">Su moneda</span><div class="c-coins">' + [["ARS", "$", "Pesos"], ["USD", "US$", "Dólares"]].map(function (c) {
        return '<button class="c-coin' + (S.currency === c[0] ? " is-on" : "") + '" data-cur="' + c[0] + '"' + (ro ? " disabled" : "") + ' aria-pressed="' + (S.currency === c[0]) + '"><b>' + c[1] + "</b><small>" + c[2] + "</small></button>"; }).join("") + "</div>" +
        (S.currency === "USD" ? '<small class="muted">Al oficial: ' + (CAT.RATE ? CAT.money2(CAT.RATE.value) + " desde el " + CAT.short(CAT.RATE.since) : "falta cargar la cotización") + "</small>" : "") + "</div>" +
      '<div class="c-how-row"><span class="c-how-l">IVA de arranque</span><div class="c-vats">' + [21, 10.5, 27].map(function (v) {
        return '<button class="stamp c-vat' + (S.defaultVat === v ? " is-on" : "") + '" data-dvat="' + v + '"' + (ro ? " disabled" : "") + ">" + String(v).replace(".", ",") + " %</button>"; }).join("") + '</div><small class="muted">Lo toma un producto nuevo de este proveedor.</small></div>' +
      '<div class="c-how-row top"><span class="c-how-l">Sus descuentos<small>en este orden, uno sobre otro</small></span><div class="c-coupons" id="c-coupons"></div></div>' +
      '<div class="c-how-row"><span class="c-how-l">Si cambia algo de esto</span><div class="c-lever-wrap"><button class="c-lever2' + (S.onChange === "next" ? " is-down" : "") + '" data-lever' + (ro ? " disabled" : "") + ' aria-label="Cambiar qué pasa con los costos"><span class="c-lever-knob"></span></button>' +
        '<span><b>' + (S.onChange === "next" ? "Se usa desde la próxima lista" : "Se recalculan los costos ya") + "</b><small class=\"muted\">" + (S.onChange === "next" ? "Los costos de hoy quedan como están." : "Antes se ve cuántos cambian y se confirma.") + "</small></span></div></div>" +
      (ro && !S.inactive ? '<p class="muted small c-noload">' + icon("lock") + " Para cambiar esto hace falta «Administrar proveedores».</p>" : "") + "</div>";
    drawCoupons();
    if (ro) return;
    $("[data-vat]", pg).onclick = function () { var b = this, nv = !S.vatIncluded; change("Sus precios pasan a " + (nv ? "incluir" : "no incluir") + " IVA", function () { S.vatIncluded = nv; }, function () { S.vatIncluded = !nv; }); };
    $$("[data-cur]", pg).forEach(function (b) { b.onclick = function () { var c = b.getAttribute("data-cur"), o = S.currency; if (c === o) return; change("Su lista pasa a estar en " + (c === "USD" ? "dólares" : "pesos"), function () { S.currency = c; }, function () { S.currency = o; }); }; });
    $$("[data-dvat]", pg).forEach(function (b) { b.onclick = function () { var o = S.defaultVat, v = +b.getAttribute("data-dvat"); S.defaultVat = v; drawPart(); V3.done("El IVA de arranque queda en " + String(v).replace(".", ",") + " %. No cambia ningún costo.", function () { S.defaultVat = o; drawPart(); }); }; });
    $("[data-lever]", pg).onclick = function () { var o = S.onChange; S.onChange = o === "next" ? "recalc" : "next"; drawPart(); V3.done(S.onChange === "next" ? "Los cambios se usan desde la próxima lista." : "Los cambios recalculan los costos al hacerlos.", function () { S.onChange = o; drawPart(); }); };
  }
  function change(what, apply, undo) {
    if (S.onChange === "next") { apply(); drawPart(); V3.done(what + ". Se usa desde su próxima lista.", function () { undo(); drawPart(); }); return; }
    recalcConfirm(what, function () { apply(); drawPart(); });
  }
  function recalcConfirm(what, go) {
    var n = sid === "bul" ? 1180 : Math.round((COUNT[sid] || 100) * .9);
    var s = V3.sheet({ title: "¿Recalcular los costos?", width: 560, cls: "c-recalc",
      body: '<p><b>' + esc(what) + ".</b> Cambian " + V3.num(n) + " costos de " + esc(S.name) + " y, con ellos, los precios de venta.</p>" +
        '<div class="c-recalc-ex"><span class="muted small">Por ejemplo</span><div><span>Tarugos nylon S8 con tope × 100</span><span class="c-oldtag">$ 3.990,00</span>' + icon("next") + '<span class="tag"><span>$ 3.297,52</span></span></div></div>',
      foot: '<button class="btn ghost" data-no>No cambiar nada</button><button class="btn main" data-yes data-key="R">' + icon("refresh") + "Recalcular " + V3.num(n) + " costos</button>" });
    $("[data-no]", s.el).onclick = function () { s.close(); };
    $("[data-yes]", s.el).onclick = function () { var b = this; V3.busy(b, 900, "Recalculando…").then(function () { s.close(); go(); V3.done("Recalculados " + V3.num(n) + " costos de " + esc(S.name) + "."); }); };
  }
  /* los descuentos: cupones recortables, en fila, que se reordenan */
  function drawCoupons() {
    var box = $("#c-coupons", main); if (!box) return;
    var ro = !ADMIN || S.inactive;
    if (!S.discounts.length) { box.innerHTML = '<div class="empty-hint small"><span>Sin descuentos: el costo es el precio de lista.</span></div>'; }
    else box.innerHTML = S.discounts.map(function (d, i) {
      return '<div class="c-coupon" data-d="' + i + '" tabindex="0"><span class="c-cp-n">' + (i + 1) + '</span><b class="hand">− ' + String(d.pct).replace(".", ",") + ' %</b><span class="c-cp-t"><b>' + esc(d.name) + "</b><small>" + (d.brand ? "solo la marca " + esc(d.brand) : "todas las marcas") + "</small></span>" +
        (ro ? "" : '<span class="c-cp-tools"><button class="btn icon sm ghost" data-up2="' + i + '" title="Más arriba (Alt + ↑)"' + (i === 0 ? " disabled" : "") + ">" + icon("chevU") + '</button><button class="btn icon sm ghost" data-dn="' + i + '" title="Más abajo (Alt + ↓)"' + (i === S.discounts.length - 1 ? " disabled" : "") + ">" + icon("chevD") + '</button><button class="btn icon sm ghost" data-rm="' + i + '" title="Quitarlo">' + icon("scissors" in V3.ICONS ? "scissors" : "trash") + "</button></span>") + "</div>";
    }).join("");
    if (!ro) box.appendChild(h('<button class="c-coupon add" data-add>' + icon("plus") + "Agregar un descuento</button>"));
    if (ro) return;
    var add = $("[data-add]", box); if (add) add.onclick = addDiscount;
    function move(i, j) { var o = S.discounts.slice(); change("Cambia el orden de los descuentos", function () { var a = S.discounts.splice(i, 1)[0]; S.discounts.splice(j, 0, a); }, function () { S.discounts = o; }); }
    $$("[data-up2]", box).forEach(function (b) { b.onclick = function () { var i = +b.getAttribute("data-up2"); move(i, i - 1); }; });
    $$("[data-dn]", box).forEach(function (b) { b.onclick = function () { var i = +b.getAttribute("data-dn"); move(i, i + 1); }; });
    $$("[data-rm]", box).forEach(function (b) { b.onclick = function () { var i = +b.getAttribute("data-rm"), o = S.discounts.slice(), c = b.closest(".c-coupon"); c.classList.add("anim-crumple"); setTimeout(function () { change("Se quita el descuento «" + o[i].name + "»", function () { S.discounts.splice(i, 1); }, function () { S.discounts = o; }); }, 380); }; });
    $$(".c-coupon[data-d]", box).forEach(function (c) { c.addEventListener("keydown", function (e) { var i = +c.getAttribute("data-d"); if (e.altKey && e.key === "ArrowUp" && i > 0) { e.preventDefault(); move(i, i - 1); } if (e.altKey && e.key === "ArrowDown" && i < S.discounts.length - 1) { e.preventDefault(); move(i, i + 1); } }); });
  }
  function addDiscount() {
    var brands = BRANDS[sid] || [];
    var s = V3.sheet({ title: "Agregar un descuento", width: 520, cls: "c-adddisc",
      body: '<div class="c-coupon big"><label class="field"><span>Nombre</span><input id="c-dn" placeholder="Contado, Volumen, General…" maxlength="40"></label><label class="field c-pctf"><span>Porcentaje</span><input id="c-dp" inputmode="decimal" placeholder="10"><b>%</b></label></div>' +
        '<div class="c-brandpick"><span class="muted small">Vale para</span><button class="stamp is-on" data-b="">Todas las marcas</button>' + brands.map(function (b) { return '<button class="stamp" data-b="' + esc(b) + '">' + esc(b) + "</button>"; }).join("") + "</div><div id=\"c-de\"></div>",
      foot: '<button class="btn ghost" data-no>Cancelar</button><button class="btn main" data-ok data-key="G">' + icon("check") + "Agregarlo</button>" });
    var br = ""; $$("[data-b]", s.el).forEach(function (b) { b.onclick = function () { $$("[data-b]", s.el).forEach(function (x) { x.classList.toggle("is-on", x === b); }); br = b.getAttribute("data-b"); }; });
    $("[data-no]", s.el).onclick = function () { s.close(); };
    setTimeout(function () { $("#c-dn", s.el).focus(); }, 50);
    $("[data-ok]", s.el).onclick = function () {
      var n = $("#c-dn", s.el).value.trim(), p = parseFloat($("#c-dp", s.el).value.replace(",", "."));
      var e = !n ? "Ponele un nombre." : !(p > 0 && p < 100) ? "El porcentaje va de 0,01 a 99,99." : S.discounts.some(function (d) { return CAT.norm(d.name) === CAT.norm(n); }) ? "Ya tiene un descuento «" + n + "»." : "";
      if (e) { $("#c-de", s.el).innerHTML = '<div class="err-note">' + icon("warning") + "<span>" + esc(e) + "</span></div>"; return; }
      s.close(); var o = S.discounts.slice();
      change("Se agrega el descuento «" + n + "» de " + String(p).replace(".", ",") + " %", function () { S.discounts.push({ name: n, pct: p, brand: br || null }); }, function () { S.discounts = o; });
    };
  }

  /* ---------------- Listas: los sobres archivados ---------------- */
  var STATUS = { applied: ["Aplicada", "green"], waiting: ["En espera", "blue"], discarded: ["Descartada", "gray"], unreadable: ["No se pudo leer", "red"], question: ["Con una pregunta", "amber"], reading: ["Leyéndose", "amber"], applying: ["Aplicándose", "amber"] };
  function pLists(pg) {
    var L = C === "nolists" ? [] : CAT.listsOf(sid);
    if (!L.length) { pg.innerHTML = '<div class="empty-hint c-sup-empty">' + C3.art.envelope("") + '<span class="hand">Todavía no le subiste ninguna lista</span><span>Sus listas aparecen acá, de la más nueva a la más vieja.</span></div>'; return; }
    pg.innerHTML = '<div class="c-envstack">' + L.map(function (l) {
      var s = STATUS[l.status], who = l.status === "applied" ? "Aplicó " + l.appliedBy + ", " + l.appliedAt : l.status === "discarded" ? "Descartó " + l.discardedBy + ", " + l.discardedAt : "";
      return '<div class="c-envrow s-' + l.status + '"><span class="c-er-env">' + C3.art.envelope(l.status === "unreadable" ? "bad" : l.status === "question" ? "ask" : "") + "</span>" +
        '<span class="c-er-txt"><b>' + CAT.long(l.date) + ' <span class="muted">· ' + (l.kind === "changes" ? "Solo cambios" : "Lista completa") + '</span></b><span class="print">' + esc(l.file) + "</span><small>Subió " + esc(l.by) + ", " + esc(l.at) + (who ? " · " + esc(who) : "") + (l.reason ? " · " + esc(l.reason) : "") + "</small></span>" +
        '<span class="c-er-stamp t-' + s[1] + '">' + s[0] + "</span>" +
        '<span class="c-er-act">' + (l.status === "waiting" ? '<button class="btn sm" data-gowith="price-list-review" data-list="' + l.id + '">' + icon("eye") + "Ver qué cambia</button>" : "") +
          (l.status === "question" ? '<button class="btn sm" data-chat="' + l.id + '">' + icon("chat") + "Contestar</button>" : "") +
          (l.kept === false ? '<span class="muted small c-nofile" title="Se borra solo con el tiempo">Ya no se guarda el archivo</span>' : '<button class="btn sm ghost" data-dl="' + esc(l.file) + '">' + icon("download") + "Bajar</button>") + "</span></div>";
    }).join("") + "</div>";
    $$("[data-dl]", pg).forEach(function (b) { b.onclick = function () { V3.note("Bajando «" + b.getAttribute("data-dl") + "»…"); }; });
    $$("[data-chat]", pg).forEach(function (b) { b.onclick = function () { C3.readerChat(b.getAttribute("data-chat")); }; });
  }

  /* ---------------- Productos: el cuaderno de costos ---------------- */
  function pProducts(pg) {
    if (OWN && C === "empty") { pg.innerHTML = emptyOwn(); return; }
    var all = CAT.PRODUCTS.filter(function (p) { return (p.s || []).some(function (e) { return e.sid === sid; }); });
    var gone = CAT.PRODUCTS.filter(function (p) { return p.discontinued && CAT.list(p.discontinued.from) && CAT.list(p.discontinued.from).sid === sid; });
    if (sid === "bul" && !gone.length) gone = [];
    pg.innerHTML = '<label class="field c-ps">' + icon("search") + '<input id="c-pq" placeholder="Buscar en sus productos" autocomplete="off" data-key="B"></label><div class="c-prows" id="c-prows"></div>';
    var q = $("#c-pq", pg); q.addEventListener("input", function () { st.q = q.value; rows(); });
    function rows() {
      var nq = CAT.norm(st.q);
      var list = all.filter(function (p) { return !nq || CAT.norm(p.desc + " " + p.brand + " " + p.s.map(function (e) { return e.code; }).join(" ")).indexOf(nq) >= 0; }).sort(function (a, b) { return a.desc.localeCompare(b.desc); });
      var box = $("#c-prows", pg);
      box.innerHTML = (list.length ? list.map(function (p) {
        var e = p.s.filter(function (x) { return x.sid === sid; })[0], c = CAT.costOf(p, e), off = CAT.offerActive(e.offer) ? e.offer : null, svc = p.kind === "service";
        return '<button class="c-prow" data-pid="' + p.id + '"><span class="print c-rcode">' + esc(e.code) + '</span><span class="c-rdesc"><b>' + esc(p.desc) + "</b><small>" + esc(p.brand) + "</small></span>" +
          (off ? '<span class="c-fluo-mini">− ' + off.pct + " % hasta el " + CAT.short(off.until) + "</span>" : svc ? '<span class="mark blue">Servicio</span>' : "<span></span>") +
          '<span class="tag c-cost"><span>' + (svc ? V3.money(p.salePrice) : c.value == null ? "sin cotización" : D.cents(c.value)) + "</span></span>" + (svc ? '<small class="c-cost-l muted">precio de venta</small>' : c.cur === "USD" ? '<small class="c-cost-l muted">US$ ' + window.FBnum2(c.usd) + "</small>" : '<small class="c-cost-l muted">costo</small>') + "</button>";
      }).join("") : '<div class="empty-hint"><span class="hand">Nada con «' + esc(st.q) + '»</span></div>') +
        (!nq && COUNT[sid] > all.length ? '<div class="c-more muted small">… y ' + V3.num(COUNT[sid] - all.length) + " más, en orden alfabético.</div>" : "") +
        (gone.length && !nq ? '<div class="c-gone-box"><div class="stamp-line">Dados de baja</div>' + gone.map(function (p) { var l = CAT.list(p.discontinued.from); return '<div class="c-prow gone"><span class="print c-rcode">—</span><span class="c-rdesc"><b>' + esc(p.desc) + "</b><small>Dejó de venir con la lista del " + CAT.long(l.date) + "</small></span><span></span><span class=\"mark gray\">De baja</span></div>"; }).join("") + "</div>" : "");
      $$(".c-prow[data-pid]", box).forEach(function (b) { b.onclick = function () { tapeOf(b.getAttribute("data-pid")); }; });
    }
    rows();
    if (!PH) V3.markList($("#c-prows", pg), ".c-prow[data-pid]", { onEnter: function (el) { tapeOf(el.getAttribute("data-pid")); } });
  }
  function tapeOf(pid) {
    var p = CAT.PROD[pid], e = p.s.filter(function (x) { return x.sid === sid; })[0], c = CAT.costOf(p, e);
    var body = p.kind === "service" ? "<p>Es un servicio: no tiene costo; su precio de venta es <b>" + V3.money(p.salePrice) + "</b>, el de la lista propia.</p>" :
      '<div class="c-tape-ttl">Cómo sale su costo</div><div class="c-tape-paper print">' + c.lines.map(function (l, i) { return "<div" + (i === c.lines.length - 1 ? ' class="tot"' : "") + "><span>" + esc(l[0]) + "</span><span>" + esc(l[1]) + "</span></div>"; }).join("") + "</div>" +
      '<p class="muted small">Sale de la lista del ' + CAT.long(c.list.date) + (c.old ? " · tiene más de 90 días" : "") + ".</p>";
    V3.sheet({ title: p.desc, width: 520, cls: "c-tape-sheet", foot: false, body: '<p class="muted small">' + esc(e.code) + " · " + esc(p.brand) + "</p>" + body + '<button class="btn sm" data-gowith="products" data-p="' + pid + '">' + icon("tag") + "Ver su ficha</button>" });
  }
  function emptyOwn() {
    return '<div class="empty-hint c-sup-empty"><span class="c-pad-big">' + C3.art.pad() + '</span><span class="hand">Acá van los productos propios y los servicios de la ferretería</span><span>Se empieza bajando la planilla modelo, completándola y subiéndola.</span></div>';
  }

  /* ---------------- Ofertas: los carteles fluo ---------------- */
  function pOffers(pg) {
    pg.innerHTML = '<div class="c-offers-head"><span class="muted">Las vigentes, pegadas en la vidriera. Las terminadas y anuladas, en la pila de abajo.</span>' + (LOAD && !S.inactive ? '<button class="btn" data-newoff data-key="N" data-needs-net>' + icon("plus") + "Cargar una oferta</button>" : "") + "</div>" +
      '<div class="c-posters" id="c-posters"></div>' + (ended.length ? '<div class="c-ended"><div class="stamp-line">Terminadas y anuladas</div><div class="c-ended-pile">' + ended.map(function (o, i) {
        return '<div class="c-poster old" style="--r:' + ((i % 2 ? 1 : -1) * (2 + i)) + 'deg"><b class="hand">− ' + o.pct + ' %</b><span>' + (o.to === "brand" ? "Toda la marca " : "") + esc(o.what) + "</span><small>" + esc(o.how) + " · " + o.n + (o.n === 1 ? " producto" : " productos") + "</small></div>"; }).join("") + "</div></div>" : "");
    var nb = $("[data-newoff]", pg); if (nb) nb.onclick = newOffer;
    drawPosters();
  }
  function drawPosters() {
    var box = $("#c-posters", main); if (!box) return;
    box.innerHTML = "";
    if (!offers.length) { box.innerHTML = '<div class="empty-hint c-sup-empty"><span class="c-poster ghost"><b class="hand">%</b></span><span class="hand">' + esc(S.name) + ' no tiene ofertas</span><span>Se cargan acá o llegan con su lista.</span></div>'; return; }
    offers.forEach(function (o, i) {
      var front = '<div class="c-poster" style="--r:' + (i % 2 ? 1.5 : -1.5) + 'deg"><span class="c-tape-bit"></span><b class="hand">− ' + String(o.pct).replace(".", ",") + ' %</b><span class="c-po-what">' + (o.to === "brand" ? "Toda la marca <b>" + esc(o.what) + "</b>" : esc(o.what)) + "</span>" +
        '<span class="c-po-until">hasta el ' + CAT.long(o.until) + "</span><small>" + (o.from === "list" ? "Vino con la lista del " + CAT.short(CAT.list(o.list).date) : "La cargó " + esc(o.by)) + " · " + o.n + (o.n === 1 ? " producto" : " productos") + "</small></div>";
      var el = V3.flipRow(front, LOAD && !S.inactive ? [{ label: "Cambiarla", icon: "pencil", needsNet: true, onClick: function () { newOffer(o); } }, { label: "Anularla", icon: "x", tone: "red", needsNet: true, onClick: function () { cancelOffer(o); } }] : [], { cls: "c-poster-flip", backTitle: "La oferta" });
      box.appendChild(el);
    });
  }
  function cancelOffer(o) {
    var s = V3.sheet({ title: "¿Anular la oferta?", width: 500, body: "<p>" + o.n + (o.n === 1 ? " producto vuelve" : " productos vuelven") + " a su costo sin oferta, y con él, a su precio de venta.</p>",
      foot: '<button class="btn ghost" data-no>No anular</button><button class="btn main" data-yes>' + icon("x") + "Anular: " + o.n + (o.n === 1 ? " producto" : " productos") + "</button>" });
    $("[data-no]", s.el).onclick = function () { s.close(); };
    $("[data-yes]", s.el).onclick = function () { s.close(); var i = offers.indexOf(o); offers.splice(i, 1); drawPosters(); V3.done("Anulaste la oferta de " + esc(o.what) + ".", function () { offers.splice(i, 0, o); drawPosters(); }); };
  }
  function newOffer(edit) {
    var brands = BRANDS[sid] || [], prods = CAT.PRODUCTS.filter(function (p) { return (p.s || []).some(function (e) { return e.sid === sid; }); });
    var pick = edit ? { to: edit.to, what: edit.what } : null;
    var s = V3.sheet({ title: edit ? "Cambiar la oferta" : "Cargar una oferta", width: 620, cls: "c-offer-sheet",
      body: (edit ? "" : '<div class="c-of-step"><span class="c-of-n">1</span><b>¿A qué vale?</b></div><div class="c-of-pick"><label class="field">' + icon("search") + '<input id="c-ofq" placeholder="Un producto de ' + esc(S.name) + '" autocomplete="off"></label><div class="c-of-res" id="c-ofr"></div>' +
          '<div class="c-brandpick"><span class="muted small">o toda una marca</span>' + brands.map(function (b) { return '<button class="stamp" data-ob="' + esc(b) + '">' + esc(b) + "</button>"; }).join("") + "</div></div>") +
        '<div class="c-of-step"><span class="c-of-n">' + (edit ? 1 : 2) + '</span><b>¿Cuánto y hasta cuándo?</b></div><div class="c-of-row"><label class="field c-pctf"><span>Porcentaje</span><input id="c-op" inputmode="decimal" value="' + (edit ? edit.pct : "") + '" placeholder="10"><b>%</b></label><label class="field"><span>Hasta el (obligatorio)</span><input id="c-ou" inputmode="numeric" placeholder="31/12/2026" value="' + (edit ? CAT.long(edit.until) : "") + '"></label></div>' +
        '<div class="c-poster preview" id="c-oprev"><b class="hand">− ? %</b><span>' + (edit ? esc(edit.what) : "Elegí a qué vale") + "</span></div><div id=\"c-oe\"></div>",
      foot: '<button class="btn ghost" data-no>Cancelar</button><button class="btn main" data-ok data-key="G">' + icon("percent") + "Poner en oferta</button>" });
    var q = $("#c-ofq", s.el);
    function prev() {
      var p = $("#c-op", s.el).value, n = !pick ? 0 : pick.to === "brand" ? (pick.what === "Fischer" ? 37 : 12) : 1;
      $("#c-oprev", s.el).innerHTML = '<b class="hand">− ' + (p || "?") + ' %</b><span>' + (pick ? (pick.to === "brand" ? "Toda la marca " : "") + esc(pick.what) : "Elegí a qué vale") + "</span>" + (pick && pick.warn ? '<small class="c-of-warn">' + esc(pick.warn) + "</small>" : "");
      $("[data-ok]", s.el).innerHTML = icon("percent") + (n ? "Poner en oferta " + n + (n === 1 ? " producto" : " productos") : "Poner en oferta");
    }
    if (q) {
      q.addEventListener("input", function () { var nq = CAT.norm(q.value); $("#c-ofr", s.el).innerHTML = !nq ? "" : prods.filter(function (p) { return CAT.norm(p.desc).indexOf(nq) >= 0; }).slice(0, 4).map(function (p) { return '<button class="c-jcard" data-op="' + p.id + '"><b>' + esc(p.desc) + "</b><small>" + esc(p.brand) + "</small></button>"; }).join("");
        $$("[data-op]", s.el).forEach(function (b) { b.onclick = function () { var p = CAT.PROD[b.getAttribute("data-op")]; var bo = offers.filter(function (o) { return o.to === "brand" && o.what === p.brand; })[0];
          pick = { to: "product", what: p.desc, warn: bo ? "Ya tiene la oferta de la marca " + bo.what + " (− " + bo.pct + " %): va a mandar la suya." : "" }; q.value = p.desc; $("#c-ofr", s.el).innerHTML = ""; $$("[data-ob]", s.el).forEach(function (x) { x.classList.remove("is-on"); }); prev(); }; }); });
      $$("[data-ob]", s.el).forEach(function (b) { b.onclick = function () { $$("[data-ob]", s.el).forEach(function (x) { x.classList.toggle("is-on", x === b); }); pick = { to: "brand", what: b.getAttribute("data-ob") }; q.value = ""; prev(); }; });
      if (C === "offer-new") { q.value = "tarugos"; q.dispatchEvent(new Event("input")); }
    }
    $("#c-op", s.el).addEventListener("input", prev); prev();
    $("[data-no]", s.el).onclick = function () { s.close(); };
    $("[data-ok]", s.el).onclick = function () {
      var p = parseFloat($("#c-op", s.el).value.replace(",", ".")), um = $("#c-ou", s.el).value.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/), u = um ? um[3] + "-" + ("0" + um[2]).slice(-2) + "-" + ("0" + um[1]).slice(-2) : $("#c-ou", s.el).value.trim() ? "x" : "";
      var e = !pick ? "Elegí un producto o una marca." : !(p > 0 && p < 100) ? "El porcentaje va de 0,01 a 99,99." : !u ? "La fecha de fin es obligatoria." : u === "x" ? "Escribí la fecha como 31/12/2026." : u < "2026-12-08" ? "La fecha de fin tiene que ser de hoy en adelante." : "";
      if (e) { $("#c-oe", s.el).innerHTML = '<div class="err-note">' + icon("warning") + "<span>" + esc(e) + "</span></div>"; return; }
      s.close();
      if (edit) { var o0 = JSON.parse(JSON.stringify(edit)); edit.pct = p; edit.until = u; drawPosters(); V3.done("Cambiaste la oferta de " + esc(edit.what) + ".", function () { edit.pct = o0.pct; edit.until = o0.until; drawPosters(); }); return; }
      var n = pick.to === "brand" ? (pick.what === "Fischer" ? 37 : 12) : 1;
      var no = { id: "n" + Date.now(), to: pick.to, what: pick.what, pct: p, until: u, from: "manual", by: V3.me().name, n: n };
      offers.unshift(no); drawPosters(); var f = $(".c-poster-flip", main); if (f) f.classList.add("anim-drop");
      V3.done("Quedaron en oferta " + n + (n === 1 ? " producto" : " productos") + ".", function () { offers.splice(offers.indexOf(no), 1); drawPosters(); });
    };
  }

  /* ---------------- Dar de baja (R2.4) ---------------- */
  function baja() {
    var n = COUNT[sid] || 0, lost = Math.round(n * .26);
    var s = V3.sheet({ title: "¿Dar de baja a " + S.name + "?", width: 560, cls: "c-baja",
      body: '<div class="c-baja-facts"><div><b class="hand">' + V3.num(n) + "</b><span>productos pierden su costo de " + esc(S.name) + "</span></div><div><b class=\"hand\">" + V3.num(lost) + "</b><span>quedan dados de baja: no los trae otro proveedor</span></div></div>" +
        "<p>No tiene «Deshacer». Sus listas y sus datos quedan guardados, y se vuelve atrás con «Reactivar».</p>",
      foot: '<button class="btn ghost" data-no>No dar de baja</button><button class="btn danger" data-yes>' + icon("trash") + "Dar de baja a " + esc(S.name) + "</button>" });
    $("[data-no]", s.el).onclick = function () { s.close(); };
    $("[data-yes]", s.el).onclick = function () { var b = this; V3.busy(b, 900, "Dando de baja…").then(function () { s.close(); S.inactive = true; S.inactiveSince = "2026-12-08"; var bd = $(".c-binder", main); bd.classList.add("anim-into-drawer"); setTimeout(function () { draw(); V3.note(esc(S.name) + " quedó dado de baja. " + V3.num(lost) + " productos quedaron dados de baja."); }, 420); }); };
  }

  boot();
})();
