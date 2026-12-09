/* Versión 2 · Catálogo → Productos en la computadora (07 · pantallas 1, 2 y 8): la lista y la ficha, lado a lado.
   Ocho letras fijas entre las dos (00 · R2.8): «/» busca · Alt + E escanea · Alt + 1 a 5 los márgenes rápidos ·
   Alt + M el margen. Lo demás de la ficha, en su «…» (Alt + .); los filtros y «Armar un combo», en el de la pantalla. */
(function () {
  "use strict";
  var D = window.D2, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var costs = FB2.can("Ver costos"), margins = FB2.can("Cambiar márgenes"), edit = FB2.can("Cambiar los datos de un producto");
  var F, sel = null, filt = { brand: "", noPrice: false, gone: false, noPhoto: false }, q = "", howOpen = true;
  if (S["case"] === "selected" || S["case"] === "offer" || S["case"] === "changed" || S["case"] === "combo") sel = { selected: "plugs", offer: "paint", changed: "hammer", combo: "kit" }[S["case"]];
  var askP = new URLSearchParams(location.search).get("p"); if (askP && D.product(askP)) sel = askP;   // ?p=<id> abre ese producto

  if (S["case"] === "no-phone") S.link = "none";                              // 07 · R15.1: sin celular, sin «Buscar con una foto»
  FB2.screen({
    id: "products", part: "catalog", tab: "products", title: "Productos", icon: "box",
    sub: "El catálogo. Elegí un producto para ver su ficha: el precio, cómo se calcula, el stock y sus proveedores.",
    cases: [["selected", "Con un producto elegido"], ["offer", "En oferta, con apartados"], ["combo", "Un combo"], ["changed", "Lo cambió otra persona"], ["empty", "Catálogo vacío"], ["nocode", "Código que no es de nadie"], ["no-phone", "Sin celular vinculado (sin la cámara)"], ["photo-unknown", "Foto que no reconoce"], ["ai-off", "La IA apagada"]],
    dots: function () {
      return [{ head: "Filtros" },
        { label: (filt.noPrice ? "Sacar «Sin precio»" : "Solo sin precio"), icon: "filter", key: "P", act: function () { toggle("noPrice"); } },
        { label: (filt.gone ? "Sacar «Dados de baja»" : "Solo dados de baja"), icon: "dismiss-circle", key: "B", act: function () { toggle("gone"); } },
        { label: (filt.noPhoto ? "Sacar «Sin foto»" : "Solo sin foto"), icon: "image-off", key: "F", act: function () { toggle("noPhoto"); } },
        { label: "Marca…", icon: "tag", key: "M", act: function () { FB2.$("#brand").focus(); } },
        { sep: true },
        { label: "Armar un combo", icon: "box-multiple", key: "C", perm: "Cambiar los datos de un producto", act: function () { FB2.toast("Armar un combo: se buscan los componentes como en Vender.", { kind: "info" }); }, net: true }];
    },
    onKey: onKey,
    render: function (f) { F = f; build(); }
  });

  function build() {
    F.page.classList.add("noscroll");
    F.aside.innerHTML = '<span class="hint">' + icon("info", "ic-16") + " Los precios salen de las listas de los proveedores</span>";
    F.page.innerHTML = '<div class="pr"><section class="card pr-list">' +
      '<div class="pr-top"><div class="input lg pr-q">' + icon("search") + '<input id="q" placeholder="Descripción, marca o código" autocomplete="off"><span class="kbd">/</span></div>' +
      '<button class="btn lg" data-key="E" data-a="scan">' + icon("barcode-scanner") + "Escanear</button></div>" +
      '<div class="pr-filters"><div class="input pr-brand">' + icon("tag", "ic-16") + '<input id="brand" list="brands" placeholder="Marca"><datalist id="brands">' + uniq(D.PRODUCTS.map(function (p) { return p.brand; })).map(function (b) { return "<option>" + esc(b) + "</option>"; }).join("") + "</datalist></div>" +
      chip("noPrice", "Sin precio") + chip("gone", "Dados de baja") + chip("noPhoto", "Sin foto") + "</div>" +
      '<div class="pr-sum"></div><div class="pr-rows scroll-thin" data-list></div></section>' +
      '<section class="card pr-card scroll-thin"></section></div>';
    FB2.iconize(F.page);
    var qi = FB2.$("#q");
    qi.oninput = function () { clearTimeout(qi._t); qi._t = setTimeout(function () { q = qi.value; drawList(); }, 150); };
    qi.onkeydown = function (e) { if (e.key === "Enter") { var code = qi.value.trim(); if (/^\d{8,14}$/.test(code)) readCode(code); } };
    FB2.$("#brand").onchange = function () { filt.brand = this.value; drawList(); };
    FB2.$$("[data-f]").forEach(function (b) { b.onclick = function () { toggle(b.dataset.f); }; });
    FB2.$("[data-a=scan]").onclick = function () { FB2.scanner({ purpose: "Productos", onRead: readCode }); };
    var cam = FB2.photoButton && FB2.photoButton(qi, "Productos");               // 07 · R15.1: solo con el celular vinculado
    if (cam) FB2.$(".pr-top").insertBefore(cam, FB2.$("[data-a=scan]"));
    drawList(); drawCard();
    var sr = FB2.$(".pr-row.sel"); if (sr) sr.scrollIntoView({ block: "center" });
    setTimeout(function () { qi.focus(); }, 40);
    if (S["case"] === "nocode") setTimeout(function () { readCode("7799999000001"); }, 300);
  }
  function uniq(a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }).sort(); }
  function chip(k, t) { return '<button class="pr-chip" data-f="' + k + '" aria-pressed="' + filt[k] + '">' + (filt[k] ? icon("checkmark", "ic-16") : "") + t + "</button>"; }
  function toggle(k) {
    filt[k] = !filt[k];
    if (k === "noPrice" && filt.noPrice) filt.gone = false; if (k === "gone" && filt.gone) filt.noPrice = false;   // no van juntos (07 · 1)
    FB2.$$("[data-f]").forEach(function (b) { b.outerHTML = chip(b.dataset.f, b.textContent); });
    FB2.$$("[data-f]").forEach(function (b) { b.onclick = function () { toggle(b.dataset.f); }; }); FB2.iconize(F.page);
    drawList();
  }
  function listed() {
    if (S["case"] === "empty") return [];
    var base = q ? D.search(q) : D.PRODUCTS.slice().sort(function (a, b) { return a.desc.localeCompare(b.desc); });
    return base.filter(function (p) {
      if (filt.brand && p.brand !== filt.brand) return false;
      if (filt.noPrice && p.p != null) return false;
      if (filt.gone ? !p.discontinued : p.discontinued && !(p.stock > 0)) return false;
      if (filt.noPhoto && p.photo) return false;
      return true;
    });
  }
  function drawList() {
    var ps = listed(), all = D.PRODUCTS.filter(function (p) { return !filt.brand || p.brand === filt.brand; });
    var sum = FB2.$(".pr-sum");
    sum.innerHTML = filt.gone ? "<b>" + all.filter(function (p) { return p.discontinued; }).length + " dados de baja</b> · " + all.filter(function (p) { return p.discontinued && !p.photo; }).length + " sin foto"
      : "<b>" + all.length + " productos</b> · " + all.filter(function (p) { return p.p == null; }).length + " sin precio · " + all.filter(function (p) { return !p.photo; }).length + " sin foto" + (q || filt.noPrice || filt.noPhoto ? ' · <span class="hint">se ven ' + ps.length + "</span>" : "");
    var rows = FB2.$(".pr-rows");
    if (!ps.length) {
      rows.innerHTML = S["case"] === "empty" ? '<div class="empty"><div class="art">' + icon("box") + '</div><h3>Todavía no hay productos</h3><p>Los productos salen de las listas de precios de los proveedores: subí la primera y, al aplicarla, el catálogo se llena solo.</p><button class="btn primary" data-go="price-lists">' + icon("text-bullet-list-square") + "Ir a Listas</button></div>"
        : '<div class="empty"><div class="art">' + icon("search") + "</div><h3>No hay productos con eso</h3><p>Probá con otra palabra o sacá los filtros.</p><button class=\"btn\" data-a=\"clear\">Sacar los filtros</button></div>";
      FB2.iconize(rows); FB2.wireGo(rows);
      var cl = rows.querySelector("[data-a=clear]"); if (cl) cl.onclick = function () { filt = { brand: "", noPrice: false, gone: false, noPhoto: false }; FB2.$("#brand").value = ""; FB2.$("#q").value = q = ""; build(); };
      return;
    }
    rows.innerHTML = ps.map(function (p) {
      var st = p.kind === "service" ? '<span class="tag">Servicio</span>' : p.kind === "combo" ? '<span class="tag info">Combo</span>' : p.stock == null ? '<span class="tag">Sin contar</span>' : '<span class="tag ' + (p.stock <= 0 ? "bad" : p.low ? "warn" : "") + '">' + FB2.qty(p.stock, p.unit) + (p.low ? " · bajo" : "") + "</span>";
      return '<div class="row pr-row' + (p.id === sel ? " sel" : "") + '" data-row data-p="' + p.id + '">' + D.thumb(p) + '<div class="pr-d"><b>' + esc(p.desc) + '</b><span class="hint">' + esc(p.brand) + (p.code ? " · " + esc(p.code) : "") + (p.discontinued ? ' · <span style="color:var(--bad-fg)">Dado de baja</span>' : "") + "</span></div>" + st +
        '<div class="r pr-p"><b class="money">' + (p.p != null ? money(p.p) : p.noCost ? '<span class="pr-np">sin costo</span>' : '<span class="pr-np">sin precio</span>') + "</b>" + (p.offer ? '<span class="tag warn" style="height:18px">' + icon("star") + "Oferta</span>" : costs && p.m != null ? '<span class="hint">' + p.m + " %</span>" : "") + "</div></div>";
    }).join("");
    FB2.iconize(rows);
    FB2.$$(".pr-row", rows).forEach(function (r) { r.onclick = function () { choose(r.dataset.p); }; });
  }
  function choose(id) { sel = id; FB2.$$(".pr-row").forEach(function (r) { r.classList.toggle("sel", r.dataset.p === id); }); drawCard(); }
  function onKey(e) {
    var qi = FB2.$("#q");
    if (e.key === "/" && document.activeElement !== qi && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { qi.focus(); qi.select(); return true; }
    if (e.key === "Escape" && document.activeElement === qi && qi.value) { qi.value = q = ""; drawList(); return true; }
    if (e.altKey && /^Digit[1-5]$/.test(e.code) && sel && margins) { setMargin(D.QUICK[+e.code.slice(5) - 1]); return true; }
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && (document.activeElement === qi || !/INPUT/.test(document.activeElement.tagName))) {
      var rows = FB2.$$(".pr-row"); if (!rows.length) return false;
      var i = rows.findIndex(function (r) { return r.dataset.p === sel; });
      i = i < 0 ? 0 : Math.max(0, Math.min(rows.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)));
      choose(rows[i].dataset.p); rows[i].scrollIntoView({ block: "nearest" }); return true;
    }
    return false;
  }
  function readCode(code) {
    var p = D.BARCODES[code];
    FB2.$("#q").value = code;
    if (p) { q = code; drawList(); choose(p.id); return; }
    var box = FB2.$(".pr-sum");
    box.innerHTML = '<div class="msgbar warn">' + icon("barcode-scanner") + '<span class="grow">Ningún producto tiene el código <b>' + code + "</b></span>" + (edit ? '<button class="btn" data-a="assign">Cargarlo a un producto</button>' : "") + "</div>";
    FB2.iconize(box);
    var a = box.querySelector("[data-a=assign]"); if (a) a.onclick = function () { box.innerHTML = '<div class="msgbar">' + icon("barcode-scanner") + '<span class="grow">Elegí a qué producto cargarle el código <b>' + code + '</b>: buscalo por palabras.</span><button class="btn" data-a="cancel">Cancelar</button></div>'; FB2.iconize(box); FB2.$("#q").value = ""; FB2.$("#q").focus(); box.querySelector("[data-a=cancel]").onclick = function () { drawList(); }; };
  }

  /* ---------------- La ficha ---------------- */
  function drawCard() {
    var box = FB2.$(".pr-card"), p = sel ? D.product(sel) : null;
    if (!p) {
      box.innerHTML = '<div class="pr-none"><div class="empty"><div class="art">' + icon("box") + '</div><h3>Elegí un producto</h3><p>Su ficha se ve acá, al lado de la lista, sin perder lo que buscaste.</p></div>' +
        '<div class="coach">' + icon("keyboard") + '<b>Con el teclado, sin soltar la búsqueda</b><ul><li><span class="kbd">↓</span> <span class="kbd">↑</span> cambian de producto y la ficha lo sigue</li><li><span class="kbd">Alt</span> + <span class="kbd">1</span> a <span class="kbd">5</span> ponen un margen rápido</li><li><span class="kbd">Alt</span> + <span class="kbd">.</span> abre el «…» de la ficha: unidad, IVA, código, foto, stock</li></ul></div>' +
        '<div class="coach">' + icon("lightbulb") + "<b>¿Un producto sin precio?</b><p>Tiene costo pero no margen. Filtrá «Sin precio», elegí el primero y poné un margen rápido: el precio aparece al instante y la lista pasa al siguiente.</p></div></div>";
      FB2.iconize(box); return;
    }
    var c = costs ? D.calc(p) : null, sup = p.s || [];
    var photo = p.photo ? '<img src="' + D.photoSrc(p) + '" alt="">' : '<span class="pr-nophoto">' + icon("image-off", "ic-32") + "<span>Sin foto</span></span>";
    var html = (S["case"] === "changed" ? '<div class="msgbar warn">' + icon("people") + '<span class="grow">Lo cambió otra persona recién: ahora el margen dice <b>' + p.m + ' %</b>.</span></div>' : "") +
      '<header class="pr-h"><button class="pr-photo" data-a="photo" aria-label="Ver la foto">' + photo + '</button><div class="pr-ht"><div class="pr-tags">' +
      (p.discontinued ? '<span class="tag bad">' + icon("dismiss-circle") + "Dado de baja</span>" : "") + (p.kind === "combo" ? '<span class="tag info">' + icon("box-multiple") + "Combo</span>" : "") + (p.kind === "service" ? '<span class="tag">' + icon("wrench") + "Servicio</span>" : "") +
      (p.offer ? '<span class="tag warn">' + icon("star") + "En oferta hasta el 31/12</span>" : "") + "</div><h2>" + esc(p.desc) + '</h2><p class="hint">' + esc(p.brand) + " · Código " + esc(p.code) + " · " + (p.barcode ? icon("barcode-scanner", "ic-16") + " " + p.barcode + (p.barcodeManual ? " (cargado a mano)" : "") : "Sin código de barras") + "</p>" +
      '<p class="hint">Unidad ' + p.unit + " · IVA " + String(p.vat).replace(".", ",") + " %" + (p.vatManual ? " (puesto a mano)" : "") + "</p></div>" +
      '<button class="dots-btn boxed" data-dots="card" aria-label="Más acciones de la ficha" title="Más (Alt + .)">' + icon("more-horizontal") + "</button></header>";
    html += '<div class="pr-price"><div><span class="hint">Precio de venta</span><div class="pr-big money">' + (p.p != null ? money(p.p) : p.noCost ? "sin costo" : "sin precio") + "</div></div>" + (costs && p.m != null ? '<div class="pr-kpi"><span class="hint">Margen</span><b>' + p.m + ' %</b></div><div class="pr-kpi"><span class="hint">Costo</span><b class="money">' + D.cents(p.c) + "</b></div>" : "") + "</div>";
    if (margins && !p.kind) {
      html += '<div class="pr-sec"><div class="pr-sec-h"><h3>Margen</h3><span class="hint">Se guarda al elegirlo · Alt + 1 a 5</span></div><div class="pr-quick">' + D.QUICK.map(function (m, i) {
        var pr = p.c != null ? D.calc(p, m).price : null;
        return '<button class="pr-m" data-m="' + m + '" aria-pressed="' + (p.m === m) + '"><span class="kbd">' + (i + 1) + "</span><b>" + m + ' %</b><span class="money">' + (pr ? money(pr) : "—") + "</span></button>";
      }).join("") + '<div class="pr-m pr-mi" data-key="M"><span class="hint">Otro</span><div class="input"><input id="mi" inputmode="numeric" value="' + (D.QUICK.indexOf(p.m) < 0 && p.m != null ? p.m : "") + '" placeholder="1 a 10.000">%</div></div></div></div>';
    }
    if (c) {
      html += '<details class="pr-sec pr-how"' + (howOpen ? " open" : "") + '><summary><h3>Así se calcula</h3>' + icon("chevron-down", "ic-16") + '</summary><div class="pr-calc">' +
        '<div><span>Costo</span><span class="hint">' + (sup[0] ? esc(D.SUPPLIERS[sup[0].sid].name) + ", lista del " + D.SUPPLIERS[sup[0].sid].list : "") + "</span><b>" + D.cents(c.cost) + "</b></div>" +
        "<div><span>× (1 + margen " + c.margin + ' %)</span><span></span><b>' + D.cents(c.withM) + "</b></div>" +
        "<div><span>× (1 + IVA " + c.vat + ' %)</span><span class="hint">sin redondear</span><b>' + D.cents(c.withVat) + "</b></div>" +
        '<div><span>+ redondeo al paso de ' + money(D.STEP) + '</span><span></span><b>' + D.cents(c.rounding) + "</b></div>" +
        '<div class="tot"><span>Precio</span><span></span><b>' + money(c.price) + "</b></div></div></details>";
    }
    if (p.kind === "combo") html += '<div class="pr-sec"><h3>Componentes</h3>' + p.components.map(function (x) { return '<div class="pr-kv"><span>' + x.qty + " × " + esc(x.desc) + '</span><b class="money">' + money(x.price * x.qty) + "</b></div>"; }).join("") + "</div>";
    if (!p.kind) {
      html += '<div class="pr-sec"><div class="pr-sec-h"><h3>Stock</h3><button class="link" data-a="shist">Historia del stock</button><button class="link" data-go="stock">Ver en Stock</button></div><div class="pr-stock">' +
        kpi("En el local", p.stock == null ? "Sin contar" : FB2.qty(p.stock, p.unit), p.stock != null && p.low ? "warn" : "") + kpi("Sector", p.sector ? D.sector(p.sector).name : "Sin sector") + kpi("Mínimo", p.min ? FB2.qty(p.min, p.unit) : "Sin mínimo") + kpi("Viene de a", p.pack ? p.pack + " un." : "—") + "</div>" + abcNote(p) +
        (p.reserved ? '<div class="msgbar">' + icon("lock-closed") + '<span class="grow"><b>' + p.reserved + " apartados</b>" + (p.reservedFor ? " para " + esc(p.reservedFor) : "") + '</span><button class="btn subtle" data-go="customer-orders">Ver pedidos</button></div>' : "") + "</div>";
    }
    if (costs && sup.length) {
      html += '<div class="pr-sec"><div class="pr-sec-h"><h3>Proveedores</h3>' + (margins ? '<span class="hint">El más barato queda en uso, salvo elegido a mano</span>' : "") + '</div><div class="pr-sups">' + sup.map(function (s) {
        var Sx = D.SUPPLIERS[s.sid];
        return '<div class="pr-sup' + (s.inUse ? " use" : "") + '">' + icon(s.inUse ? "checkmark-circle-f" : "circle") + '<div style="flex:1;min-width:0"><b>' + esc(Sx.name) + '</b><span class="hint">' + esc(s.code) + " · lista del " + Sx.list + (s.old ? " · vieja" : "") + (s.offer ? " · oferta " + s.offer.pct + " %" : "") + '</span></div><b class="money">' + (s.cost != null ? D.cents(s.cost) : "—") + "</b>" + (s.inUse ? '<span class="tag ' + (s.manual ? "warn" : "info") + '">' + (s.manual ? "Elegido a mano" : "En uso") + "</span>" : "") + "</div>";
      }).join("") + "</div>" + (p.id === "plugs" ? '<div class="msgbar">' + icon("lightbulb") + '<span class="grow">Distribuidora Norte lo tiene más barato, pero su lista es de hace 151 días.</span>' + (margins ? '<button class="btn" data-a="cheap">Volver al más barato</button>' : "") + "</div>" : "") + "</div>";
    }
    box.innerHTML = html; FB2.iconize(box); FB2.wireGo(box);
    box.querySelector("[data-dots=card]").onclick = function (e) { FB2.menu(e.currentTarget, cardDots(p)); };
    FB2.$$("[data-m]", box).forEach(function (b) { b.onclick = function () { setMargin(+b.dataset.m); }; });
    var mi = box.querySelector("#mi"); if (mi) mi.onkeydown = function (e) { if (e.key === "Enter") { var v = +mi.value; if (!(v >= 1 && v <= 10000) || v % 1) { FB2.toast("Un número entero de 1 a 10.000", { kind: "warn" }); return; } setMargin(v); } if (e.key === "Escape") { FB2.$("#q").focus(); } };
    var how = box.querySelector(".pr-how"); if (how) how.ontoggle = function () { howOpen = how.open; };
    var ph = box.querySelector("[data-a=photo]"); ph.onclick = function () { if (p.photo) FB2.dialog({ title: p.desc, body: '<img src="' + D.photoSrc(p) + '" style="width:100%;border-radius:8px">', foot: '<button class="btn" data-close>Cerrar</button>' }); else if (edit) photoMenu(p, ph); };
    var sh = box.querySelector("[data-a=shist]"); if (sh) sh.onclick = function () { FB2.openStockHistory(p); };
    var ch = box.querySelector("[data-a=cheap]"); if (ch) ch.onclick = function () { FB2.toast("En uso: el más barato de las listas nuevas.", { undo: function () {} }); };
  }
  /* La letra para contar (16 · R7.1): sale de lo que se vende; se explica al lado */
  function abcNote(p) {
    var l = D.abc(p.id); if (!l) return "";
    return '<div class="pr-abc"><span class="abc-letter abc-' + l + '" aria-label="Letra ' + l + '">' + l + '</span><span class="grow"><b>Letra para contar: ' + l + " · se cuenta " + D.ABC_EVERY[l] +
      '</b><span class="hint">Sale de lo que se vende: el costo por las unidades vendidas en 90 días. Los que más mueven son A y se cuentan más seguido. No cambia el precio ni lo que se compra.</span></span></div>';
  }
  function kpi(l, v, tone) { return '<div class="pr-kpi2 ' + (tone || "") + '"><span class="hint">' + l + "</span><b>" + esc(v) + "</b></div>"; }
  function setMargin(m) {
    var p = D.product(sel); if (!p || p.c == null) return;
    var old = p.m, oldP = p.p; p.m = m; p.p = D.calc(p, m).price; p.noPrice = false;
    drawCard(); drawList();
    FB2.toast("Margen de " + esc(p.desc) + ": " + m + " %, precio " + money(p.p) + ".", { undo: function () { p.m = old; p.p = oldP; drawCard(); drawList(); } });
  }
  function adjust(p, mode) { FB2.openStockAdjust({ p: p, mode: mode, onDone: function () { drawCard(); drawList(); } }); }
  function photoMenu(p, anchor) {
    FB2.menu(anchor, [{ label: "Elegir un archivo", icon: "image", key: "E", act: function () { FB2.toast("Elegí la foto (o arrastrala a la ficha, o pegala con Ctrl + V).", { kind: "info" }); } },
      { label: "Sacar con el celular", icon: "phone", key: "S", net: true, act: function () { FB2.photoRequest({ purpose: "Foto de " + p.desc, onPhoto: function () { FB2.toast("Llegó la foto del celular.", { undo: function () {} }); } }); } },
      { label: "Quitar la foto", icon: "image-off", key: "Q", disabled: !p.photo, act: function () {} }]);
  }
  function cardDots(p) {
    var items = [
      { label: "Unidad", icon: "number-symbol", key: "U", perm: "Cambiar los datos de un producto", act: function () { FB2.toast("Unidad: un., kg, m o L, de su lista.", { kind: "info" }); } },
      { label: "IVA", icon: "receipt", key: "I", perm: "Cambiar los datos de un producto", act: function () { FB2.toast("IVA: 21 % o 10,5 %.", { kind: "info" }); } },
      { label: howOpen ? "Plegar «Así se calcula»" : "Desplegar «Así se calcula»", icon: "calculator", key: "A", perm: "Ver costos", act: function () { howOpen = !howOpen; drawCard(); } },
      { label: "Código de barras", icon: "barcode-scanner", key: "C", perm: "Cambiar los datos de un producto", act: function () { FB2.scanner({ purpose: "el código de " + p.desc, onRead: function (c) { FB2.toast("Código " + c + " cargado.", { undo: function () {} }); } }); } },
      { label: "Foto", icon: "image", key: "F", perm: "Cambiar los datos de un producto", act: function () { photoMenu(p, FB2.$(".pr-photo")); } },
      { label: "Sacar el margen", icon: "subtract-circle", key: "S", perm: "Cambiar márgenes", disabled: p.m == null, act: function () { var old = p.m, oldP = p.p; p.m = null; p.p = null; drawCard(); drawList(); FB2.toast("Quedó sin precio.", { undo: function () { p.m = old; p.p = oldP; drawCard(); drawList(); } }); } },
      { sep: true },
      { label: "Proveedores", icon: "building-retail", key: "P", perm: "Ver costos", act: function () { var x = FB2.$(".pr-sups"); if (x) x.scrollIntoView({ behavior: "smooth" }); } },
      { label: "Hay N", icon: "add-circle", key: "H", perm: "Ajustar stock", net: true, act: function () { adjust(p, "have"); } },
      { label: "Sacar N", icon: "subtract-circle", key: "N", perm: "Ajustar stock", net: true, act: function () { adjust(p, "take"); } },
      { label: "Historia del stock", icon: "history", key: "K", act: function () { FB2.openStockHistory(p); } },
      { label: "Mínimo y «Viene de a N»", icon: "box-checkmark", key: "M", perm: "Cambiar los datos de un producto", net: true, act: function () {} },
      { label: "Sector", icon: "location", key: "R", perm: "Contar stock", net: true, act: function () {} },
      { label: "Unir con…", icon: "copy", key: "J", perm: "Unir productos", net: true, act: function () { FB2.openMerge({ a: p.id }); } }].concat((p.s || []).length > 1 ? [
      { label: "Separar…", icon: "arrow-split", key: "X", perm: "Unir productos", net: true, act: function () { FB2.openUnmerge({ pid: p.id }); } }] : []).concat([
      { label: "Historia", icon: "history", key: "T", net: true, act: function () { FB2.openHistory({ pid: p.id }); } }
    ]);
    return items;
  }
})();
