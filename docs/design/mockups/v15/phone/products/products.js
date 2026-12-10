/* Catálogo → Productos en el celular (07 · pantallas 1 y 2, la 7 y lo de la 8).
   La lista, sus filtros y su cuenta arriba; buscar, buscar con una foto y escanear abajo, a mano del pulgar.
   La ficha ocupa la pantalla (FB.page) y «atrás» vuelve a la lista, donde estaba.
   Estados: ?p=<id> abre la ficha · ?catalog=full|empty · ?ia=on|off · ?race=1 · ?applying=1 · ?fail=1 */
(function () {
  "use strict";
  var FB, $, $$, D = window.PDATA;
  var q0 = new URLSearchParams(location.search);
  var S = { q: "", brand: null, only: null /* noPrice | gone */, noPhoto: false, picking: null, changed: {},
    catalog: q0.get("catalog") || "full", ai: q0.get("ia") || "on", race: q0.get("race") === "1", applying: q0.get("applying") === "1", fail: q0.get("fail") === "1" };
  var lastUndo = null;
  // Los productos: los de la única fuente (common/phone-data.js), que son también los de Duplicados y Listas
  var list = D.PRODUCTS.filter(function (p) { return true; });

  /* ---------------- El marcado ---------------- */
  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<button class="btn btn-icon sm btn-soft" data-act="screen-more" aria-label="Más acciones de Productos"><i class="icon" data-icon="ellipsis"></i></button>';
  var bar = document.createElement("template"); bar.id = "action-bar";
  bar.innerHTML = '<div class="pb"><label class="search" for="pr-q"><i class="icon" data-icon="search"></i><input id="pr-q" placeholder="Buscá un producto" autocomplete="off" spellcheck="false" enterkeyhint="search">' +
    '<button class="clear" data-act="clear-q" hidden aria-label="Borrar"><i class="icon-s" data-icon="x"></i></button>' +
    '<button class="in-btn" data-act="photo" data-net aria-label="Buscar con una foto"><i class="icon" data-icon="camera"></i></button></label>' +
    '<button class="btn btn-dark scan" data-act="scan" aria-label="Escanear"><i class="icon-l" data-icon="scan-barcode"></i></button></div>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div data-pick></div><div class="pr-filters" data-filters></div><div class="pr-counts" data-counts></div><div data-list></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  /* ---------------- Ayudas ---------------- */
  function price(p) { return p.p; }
  function priceHtml(p) {
    if (p.noPrice) return '<b class="t-muted">sin precio</b>';
    if (p.offer) return "<b>" + FB.money(price(p)) + '</b><span class="pill action sm">Oferta</span>';
    if (p.noCost) return '<b class="t-muted">sin costo</b>';
    return "<b>" + FB.money(price(p)) + "</b>";
  }
  function stockText(p) {
    if (p.kind === "service") return "";
    if (p.kind === "combo") return "Hay para 4";
    if (p.stock == null) return "Sin contar";
    return "Hay " + FB.qty(p.stock, p.unit);
  }
  function marks(p) {
    var out = [];
    if (p.discontinued) out.push('<span class="pill">Dado de baja</span>');
    if (p.kind === "combo") out.push('<span class="pill pine">Combo</span>');
    if (p.kind === "service") out.push('<span class="pill pine">Servicio</span>');
    if (p.stock == null && !p.kind) out.push('<span class="pill urgent">Sin contar</span>');
    if (p.low) out.push('<span class="pill error">' + FB.icon("triangle-alert", "icon-s") + "Stock bajo</span>");
    if (p.reserved) out.push('<span class="pill outline">' + p.reserved + (p.reserved === 1 ? " apartado" : " apartados") + "</span>");
    return out.join("");
  }
  function filtered() {
    if (S.catalog === "empty") return [];
    var base = S.q ? D.search(S.q, list) : list.slice().sort(function (a, b) { return a.desc.localeCompare(b.desc, "es"); });
    return base.filter(function (p) {
      if (S.changed[p.id]) return true; // R: el cambiado se queda en su lugar hasta la próxima búsqueda
      if (S.brand && p.brand !== S.brand) return false;
      if (S.only === "noPrice" && !p.noPrice) return false;
      if (S.only === "gone" && !p.discontinued) return false;
      if (S.only !== "gone" && p.discontinued && !S.q) return false;
      if (S.noPhoto && p.photo) return false;
      return true;
    });
  }
  function brands() { var b = {}; list.forEach(function (p) { if (!p.kind) b[p.brand] = (b[p.brand] || 0) + 1; }); return Object.keys(b).sort(); }

  /* ---------------- La lista ---------------- */
  function renderFilters() {
    var f = $("[data-filters]");
    f.innerHTML = '<button class="chip' + (S.brand ? " is-selected" : "") + '" data-f="brand">' + FB.icon("tag", "icon-s") + (S.brand ? FB.esc(S.brand) + FB.icon("x", "icon-s x") : "Marca" + FB.icon("chevron-down", "icon-s")) + "</button>" +
      '<button class="chip' + (S.only === "noPrice" ? " is-selected" : "") + '" data-f="noPrice">Sin precio</button>' +
      '<button class="chip' + (S.only === "gone" ? " is-selected" : "") + '" data-f="gone">Dados de baja</button>' +
      '<button class="chip' + (S.noPhoto ? " is-selected" : "") + '" data-f="noPhoto">Sin foto</button>';
    FB.decorate(f);
    $$("[data-f]", f).forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.dataset.f; S.changed = {};
        if (k === "brand") { if (S.brand) { S.brand = null; render(); } else pickBrand(); return; }
        if (k === "noPhoto") S.noPhoto = !S.noPhoto;
        else S.only = S.only === k ? null : k; // «Sin precio» y «Dados de baja» no van juntos
        render();
      });
    });
  }
  function renderCounts() {
    var c = $("[data-counts]"), pool = list.filter(function (p) { return !S.brand || p.brand === S.brand; });
    if (S.catalog === "empty") { c.textContent = ""; return; }
    if (S.only === "gone") {
      var g = pool.filter(function (p) { return p.discontinued; });
      c.textContent = g.length + (g.length === 1 ? " dado de baja" : " dados de baja") + " · " + g.filter(function (p) { return !p.photo; }).length + " sin foto" + (S.brand ? " · " + S.brand : "");
      return;
    }
    var act = pool.filter(function (p) { return !p.discontinued; });
    c.textContent = act.length + " productos · " + act.filter(function (p) { return p.noPrice; }).length + " sin precio · " + act.filter(function (p) { return !p.photo; }).length + " sin foto" + (S.brand ? " · " + S.brand : "");
  }
  function rowHtml(p) {
    var costs = FB.can("viewCosts");
    var right = '<div class="end">' + priceHtml(p) + (costs && p.m != null && !p.kind ? '<span class="quieter">' + p.m + " %</span>" : "") + "</div>";
    return '<button class="item has-thumb pr-row' + (S.changed[p.id] ? " is-changed" : "") + '" data-p="' + p.id + '">' + D.thumb(p) +
      '<div class="main"><div class="t-row clamp-2">' + FB.esc(p.desc) + '</div><div class="quieter">' + FB.esc(p.brand) + (stockText(p) ? " · " + stockText(p) : "") + "</div>" +
      (marks(p) ? '<div class="pills">' + marks(p) + "</div>" : "") + "</div>" + right + "</button>";
  }
  function renderList() {
    var el = $("[data-list]"), items = filtered();
    if (S.catalog === "empty") {
      el.innerHTML = '<div class="empty"><div class="badge">' + FB.icon("tags", "icon-xl") + '</div><div class="t-section">Todavía no hay productos</div><p>Los productos salen de las listas de precios de los proveedores: subí una y se cargan solos.</p><button class="btn btn-dark" data-go="price-lists">' + FB.icon("file-spreadsheet", "icon-s") + "Ir a Listas</button></div>";
    } else if (!items.length) {
      var hasF = S.brand || S.only || S.noPhoto;
      el.innerHTML = '<div class="empty"><div class="badge">' + FB.icon("search-x", "icon-xl") + '</div><div class="t-section">No hay productos' + (S.q ? " con «" + FB.esc(S.q) + "»" : "") + (hasF ? " con estos filtros" : "") + "</div><p>Probá con menos palabras" + (hasF ? " o sacá los filtros" : "") + ".</p>" + (hasF ? '<button class="btn" data-act="no-filters">' + FB.icon("filter-x", "icon-s") + "Sacar los filtros</button>" : "") + "</div>";
      var nf = $('[data-act="no-filters"]', el); if (nf) nf.addEventListener("click", function () { S.brand = null; S.only = null; S.noPhoto = false; render(); });
    } else {
      el.innerHTML = '<div class="list">' + items.map(rowHtml).join("") + "</div>" + (items.length > 12 ? '<div class="pr-more">Llegaste al final: no hay más</div>' : "");
      $$("[data-p]", el).forEach(function (b) { b.addEventListener("click", function () { if (S.picking) assignCode(D.product(b.dataset.p)); else openFicha(D.product(b.dataset.p)); }); });
    }
    FB.decorate(el);
    $$("[data-go]", el).forEach(function (b) { b.addEventListener("click", function () { FB.go(b.dataset.go); }); });
  }
  function renderPick() {
    var el = $("[data-pick]");
    if (!S.picking) { el.innerHTML = ""; return; }
    el.innerHTML = '<div class="notice info pr-pick fade-in">' + FB.icon("barcode", "icon") + '<div class="grow"><b>Elegí a qué producto cargarle el código ' + S.picking + '</b><div class="t-detail" style="color:inherit">Buscalo por palabras abajo y tocalo.</div><div class="actions"><button class="btn sm" data-act="cancel-pick">Cancelar</button></div></div></div>';
    FB.decorate(el);
    $('[data-act="cancel-pick"]', el).addEventListener("click", function () { S.picking = null; render(); });
  }
  function render() { renderPick(); renderFilters(); renderCounts(); renderList(); }

  function pickBrand() {
    var all = brands();
    var body = FB.h('<div class="stack"><label class="search" for="br-q">' + FB.icon("search", "icon") + '<input id="br-q" placeholder="Escribí la marca" autocomplete="off"></label><div class="list" data-b></div></div>');
    var s = FB.sheet({ title: "Filtrar por marca", icon: "tag", size: "tall", body: body });
    function paint(t) {
      var hits = all.filter(function (b) { return !t || D.norm(b).indexOf(D.norm(t)) >= 0; });
      $("[data-b]", body).innerHTML = hits.length ? hits.map(function (b) { var n = list.filter(function (p) { return p.brand === b; }).length; return '<button class="item" data-brand="' + FB.esc(b) + '"><div class="main"><div class="t-row">' + FB.esc(b) + '</div></div><span class="t-detail">' + n + "</span></button>"; }).join("") : '<div class="item"><div class="main t-detail">Ninguna marca del catálogo empieza así</div></div>';
      $$("[data-brand]", body).forEach(function (x) { x.addEventListener("click", function () { S.brand = x.dataset.brand; s.close("pick"); S.changed = {}; render(); }); });
    }
    paint(""); $("#br-q", body).addEventListener("input", function (e) { paint(e.target.value); });
  }

  /* ---------------- Escanear y buscar con una foto (R7.5, R7.6; pantalla 7) ---------------- */
  function setQuery(v) { var inp = $("#pr-q"); inp.value = v; S.q = v; $('[data-act="clear-q"]').hidden = !v; S.changed = {}; render(); }
  function handleCode(code) {
    var hits = list.filter(function (p) { return p.barcode === code; });
    var live = hits.filter(function (p) { return !p.discontinued; });
    if (live.length === 1) { setQuery(code); setTimeout(function () { openFicha(live[0]); }, 280); return live[0].desc; }
    if (hits.length === 1) { setQuery(code); return { name: "Lo tiene " + hits[0].desc + ", dado de baja", sub: code, icon: "archive", actions: [{ label: "Ver su ficha", fn: function () { openFicha(hits[0]); } }] }; }
    if (hits.length > 1) { setQuery(code); return { name: hits.length + " productos tienen este código", sub: "Quedan en la lista", icon: "list" }; }
    var actions = FB.can("productData") ? [{ label: "Cargarlo a un producto", fn: function () { S.picking = code; setQuery(""); $("#pr-q").focus(); } }] : null;
    return { name: "Ningún producto tiene el código " + code, sub: actions ? "Podés cargárselo a uno" : "", tone: "error", actions: actions };
  }
  function scan() {
    var samples = ["7790001000017", "7798000555123", "7790001000123"];
    FB.scanner({ title: "Escanear para buscar", hint: "Apuntá al código de barras: se lee una vez y se cierra", sample: function (i) { return samples[i % samples.length]; }, onCode: handleCode });
  }
  function assignCode(p) {
    var code = S.picking, was = p.barcode; S.picking = null;
    p.barcode = code; p.barcodeManual = true; D.BARCODES[code] = p; S.changed[p.id] = true; render();
    undoToast("Le cargaste el código " + code + " a " + FB.esc(p.desc), function () { p.barcode = was; delete D.BARCODES[code]; render(); });
  }
  function photoSearch() {
    if (S.ai === "off" || FB.offline()) return;
    FB.toast("Se abre la cámara del teléfono: sacale una foto a la pieza", { icon: "camera", ms: 1400 });
    var inp = $("#pr-q");
    setTimeout(function () {
      inp.value = ""; inp.placeholder = "Claude está mirando la foto…";
      var lab = inp.closest(".search"), sp = FB.h('<span class="spinner" style="width:16px;height:16px;border-width:2px;color:var(--pine)"></span>'); lab.insertBefore(sp, inp);
      var t, cancel = function () { clearTimeout(t); sp.remove(); inp.placeholder = "Buscá por palabras o código"; inp.removeEventListener("input", cancel); };
      inp.addEventListener("input", cancel);
      t = setTimeout(function () { cancel(); if (q0.get("photo") === "unknown") { FB.toast("No pude reconocerla: escribí qué es", { icon: "image-off" }); inp.focus(); return; } setQuery("martillo carpintero"); }, 1800);
    }, 1500);
  }
  function paintPhotoBtn() {
    var b = $('[data-act="photo"]'); if (!b) return;
    var off = S.ai === "off";
    b.classList.toggle("is-off", off); b.setAttribute("aria-label", off ? "Buscar con una foto: la IA está apagada" : "Buscar con una foto");
    b.style.opacity = off ? ".35" : "";
  }

  /* ---------------- El aviso con «Deshacer»: uno solo (R1.4) ---------------- */
  function undoToast(text, undo) {
    if (lastUndo) lastUndo.close();
    lastUndo = FB.toast(text, { ok: true, undo: undo });
  }
  function saveOr(fn, okText, undo, restore) {
    if (S.applying) { FB.toast("Se está aplicando una lista de este proveedor: probá en un momento", { icon: "clock", tone: "urgent" }); if (restore) restore(); return; }
    if (S.fail) { S.fail = false; FB.toast("No se pudo guardar. Probá de nuevo.", { icon: "circle-alert", tone: "error" }); if (restore) restore(); return; }
    fn(); if (okText) undoToast(okText, undo);
  }

  /* ---------------- La ficha (pantalla 2) ---------------- */
  var ficha = null;
  function openFicha(p) {
    var pg = FB.page({ title: "", back: "Productos", right: '<button class="btn btn-icon sm btn-soft" data-act="ficha-more" aria-label="Más acciones del producto">' + FB.icon("ellipsis", "icon") + "</button>",
      body: '<div class="fc" data-fc></div>', onClose: function () { ficha = null; render(); } });
    ficha = { p: p, page: pg, calcOpen: false, open: {} }; // 1.5: «Así se calcula» arranca plegado, con el precio final a la vista (lo decidió Carlos en el piloto)
    // 1.5: los desplegables de la ficha recuerdan si quedaron abiertos (la ficha se redibuja en cada cambio)
    pg.el.addEventListener("toggle", function (e) { var d = e.target; if (ficha && d.dataset && d.dataset.disc) ficha.open[d.dataset.disc] = d.open; }, true);
    $('[data-act="ficha-more"]', pg.el).addEventListener("click", function () { fichaMenu(p); });
    paintFicha();
    if (S.race && p.id === "hammer") setTimeout(function () {
      if (!ficha) return; p.m = 50; p.p = D.calc(p, 50).price; paintFicha();
      FB.toast("Lo cambió otra persona recién: ahora dice margen 50 %", { icon: "users", tone: "urgent", ms: 6000 });
    }, 2500);
  }
  function card(inner, cls) { return '<div class="card ' + (cls || "") + '">' + inner + "</div>"; }
  function paintFicha() {
    if (!ficha) return;
    var p = ficha.p, el = $("[data-fc]", ficha.page.el), costs = FB.can("viewCosts"), canData = FB.can("productData"), canM = FB.can("margins");
    
    var html = "";
    // La foto
    var src = D.photoSrc(p);
    html += '<button class="fc-photo' + (src ? "" : " is-empty") + '" data-act="viewer" aria-label="' + (src ? "Ver la foto grande" : "Sin foto") + '">' + (src ? '<img src="' + src + '" alt="">' : FB.icon("image-off", "icon-xl") + "<span>Sin foto</span>") + "</button>";
    if (canData && p.kind !== "service") html += '<div class="fc-photo-acts"><button class="btn sm btn-plain" data-act="cam" data-net>' + FB.icon("camera", "icon-s") + (src ? "Sacar otra foto" : "Sacar la foto") + '</button><button class="btn sm btn-plain" data-act="gallery" data-net>' + FB.icon("images", "icon-s") + "Elegir de la galería</button></div><div data-upload></div>";
    // El nombre
    html += '<div><h1 class="fc-name">' + FB.esc(p.desc) + '</h1><div class="quieter" style="margin-top:2px">' + FB.esc(p.brand) + " · " + p.code + "</div>" + (marks(p) ? '<div class="pills" style="margin-top:8px">' + marks(p) + "</div>" : "") + "</div>";
    if (p.discontinued) html += '<div class="notice">' + FB.icon("archive", "icon") + '<div class="grow"><b>Dado de baja</b>' + (costs ? '<div class="t-detail">' + (p.discontinued.gone ? "Su proveedor se dio de baja." : "Desde la lista del " + p.discontinued.since + ".") + " " + (p.stock > 0 ? "Se vende hasta que se termine." : "No aparece al buscar.") + "</div>" : "") + "</div></div>";
    // El precio
    var c = D.calc(p), priceTxt = p.noPrice ? '<span class="t-muted">sin precio</span>' : FB.moneyHtml(p.p);
    var pr = '<div class="fc-price"><div><div class="t-label">Precio</div><div class="big">' + priceTxt + "</div></div>" +
      (costs && !p.kind ? '<div class="side"><span class="t-label">Margen</span><b style="font-size:20px">' + (p.m == null ? "—" : p.m + " %") + "</b></div>" : "") + "</div>";
    if (costs && c && !p.kind) {
      var s0 = p.s && p.s[0], sup = s0 ? D.SUPPLIERS[s0.sid] : null;
      pr += '<button class="fc-fold" data-act="fold" aria-expanded="' + ficha.calcOpen + '">' + FB.icon("calculator", "icon-s") + "Así se calcula" + FB.icon("chevron-down", "icon-s chev") + "</button>";
      if (ficha.calcOpen) pr += '<div class="fc-calc calc fade-in">' + calcLines(p, c, sup, s0) + "</div>";
    }
    html += card(pr);
    // Los márgenes rápidos
    if (canM && !p.kind && p.c != null) {
      html += '<div><div class="section-title">Cambiar el margen</div><div class="fc-margins" data-margins>' + D.QUICK.map(function (m) {
        return '<button class="mg' + (p.m === m ? " is-selected" : "") + '" data-m="' + m + '"><b>' + m + ' %</b><span>' + FB.money(D.calc(p, m).price) + "</span></button>";
      }).join("") + '<button class="mg" data-act="own-toggle"><b>Otro</b><span>de 1 a 10.000</span></button>' +
        '<div class="mg-own" data-own hidden><div class="input-group"><input class="input num" id="mg-own" inputmode="numeric" placeholder="Margen"><span class="affix">%</span></div><button class="btn btn-dark" data-act="own-save">Poner</button></div></div><div class="error-text" data-mg-err hidden></div></div>';
    }
    // Combo o servicio
    if (p.kind === "combo") html += '<div><div class="section-title">Lo que trae</div><div class="list">' + p.components.map(function (x) { return '<div class="item"><div class="main"><div class="t-row">' + x.qty + " × " + FB.esc(x.desc) + '</div><div class="t-detail">' + FB.esc(x.brand) + '</div></div><div class="end"><b>' + FB.money(x.price * x.qty) + "</b></div></div>"; }).join("") + '<div class="item"><div class="main t-detail">Descuento del combo: 10 %</div><div class="end"><b>' + FB.money(p.p) + "</b></div></div></div></div>";
    if (p.kind === "service") html += '<div class="notice">' + FB.icon("hand", "icon") + '<div class="grow">Es un servicio: no tiene stock, costo ni margen.</div></div>';
    // El stock
    if (!p.kind) {
      var sec = p.sector ? D.sector(p.sector).name : "Sin sector";
      var st = '<div class="fc-stock"><div style="flex:1"><div class="t-label">Stock</div><div class="n num">' + (p.stock == null ? "Sin contar" : FB.qty(p.stock, p.unit)) + "</div>" +
        (p.stock == null && p.entered ? '<div class="t-detail">Entraron ' + p.entered + " " + p.unit + " desde que se cargó</div>" : "") + (p.reservedFor ? '<div class="t-detail">' + p.reserved + " apartados para " + FB.esc(p.reservedFor) + "</div>" : "") + "</div>" + (p.low ? '<span class="pill error">Stock bajo</span>' : "") + "</div>";
      if (FB.can("adjustStock")) st += '<div class="fc-stock-acts"><button class="btn" data-act="have" data-net>' + FB.icon("clipboard-check", "icon-s") + 'Hay N</button><button class="btn" data-act="take" data-net>' + FB.icon("package-minus", "icon-s") + "Sacar N</button></div>";
      st += '<details class="disclosure fc-disc" data-disc="stock"' + (ficha.open.stock ? " open" : "") + '><summary>Sector y mínimo<span class="sum-val">' + sec + "</span></summary><div class=\"disclosure-body\">" +
        row("sector", "Sector", sec, FB.can("countStock")) + row("min", "Mínimo", p.min ? FB.qty(p.min, p.unit) : "Sin mínimo", canData) + row("pack", "Viene de a", p.pack ? p.pack + " " + p.unit : "—", canData) + "</div></details>";
      html += card(st);
    }
    // Los datos
    var bc = p.barcode ? p.barcode + (p.barcodeManual ? '<div class="t-detail">Cargado a mano</div>' : "") : '<span class="t-muted">Sin código de barras</span>';
    html += card('<details class="disclosure fc-disc" data-disc="data"' + (ficha.open.data ? " open" : "") + '><summary>Datos<span class="sum-val">' + p.unit + " · IVA " + String(p.vat).replace(".", ",") + " %</span></summary><div class=\"disclosure-body\">" +
      row("barcode", "Código de barras", bc, canData) + row("unit", "Unidad", p.unit, canData && !p.kind) + row("vat", "IVA", String(p.vat).replace(".", ",") + " %" + (p.vatManual ? '<div class="t-detail">Puesto a mano</div>' : ""), canData && !p.kind) +
      '<div class="fc-row"><span class="lbl">Código del proveedor</span><span class="val">' + (p.s && p.s[0] ? p.s[0].code : p.code) + "</span></div></div></details>");
    // Los proveedores (R10.1)
    if (costs && p.s && p.s.length) {
      html += card('<details class="disclosure fc-disc" data-disc="sup"' + (ficha.open.sup ? " open" : "") + '><summary>' + (p.s.length > 1 ? p.s.length + " proveedores" : "Proveedor") + '<span class="sum-val">' + D.SUPPLIERS[p.s[0].sid].name + "</span></summary><div class=\"disclosure-body\">" + p.s.map(function (x, i) {
        var su = D.SUPPLIERS[x.sid];
        return '<div class="sup' + (i === 0 && p.s.length > 1 ? " in-use" : "") + '"><div class="r1"><span class="t-row">' + su.name + "</span>" + (i === 0 && p.s.length > 1 ? '<span class="pill pine">' + (x.manual ? "Elegido a mano" : "En uso") + "</span>" : "") +
          ((FB.can("mergeProducts") || FB.can("margins")) && p.s.length > 1 ? '<button class="btn btn-icon sm btn-plain" data-sup="' + i + '" aria-label="Más acciones de ' + su.name + '">' + FB.icon("ellipsis", "icon") + "</button>" : "") + "</div>" +
          '<div class="t-detail">' + x.code + " · costo " + (x.cost == null ? "falta la cotización" : D.cents(x.cost)) + (x.offer ? " · oferta " + x.offer.pct + " %" : "") + " · lista del " + su.list + (su.days > 30 ? ' · <span style="color:var(--urgent-text)">lista de hace ' + su.days + " días</span>" : "") + "</div>" +
          (i > 0 && x.cost > p.s[0].cost ? "" : "") + "</div>";
      }).join("") + manualTip(p) + "</div></details>");
    }
    // Lo demás
    html += '<div class="list">' + (FB.ext.installed("duplicates-history") ? '<button class="item" data-act="history">' + FB.icon("history", "icon") + '<div class="main"><div class="t-row">Historia</div></div>' + FB.icon("chevron-right", "icon chev") + "</button>" : "") +
      (FB.can("mergeProducts") && !p.kind ? '<button class="item" data-act="merge" data-net>' + FB.icon("merge", "icon") + '<div class="main"><div class="t-row">Unir con…</div></div>' + FB.icon("chevron-right", "icon chev") + "</button>" : "") + "</div>";
    el.innerHTML = html;
    FB.decorate(el);
    bindFicha(p, el);
    if (FB.offline()) $$("[data-net]", el).forEach(function (b) { b.disabled = true; });
  }
  function row(id, label, val, can) {
    return can ? '<button class="fc-row" data-row="' + id + '"><span class="lbl">' + label + '</span><span class="val">' + val + "</span>" + FB.icon("chevron-right", "icon-s chev") + "</button>"
      : '<div class="fc-row"><span class="lbl">' + label + '</span><span class="val">' + val + "</span></div>";
  }
  /* «Así se calcula» (07 · R2.6, R10.6): de qué proveedor sale el costo, con su propia cuenta (08 · R3.3),
     × (1 + margen), × (1 + IVA), el precio sin redondear y el redondeo */
  function calcLines(p, c, sup, s0) {
    var L = [];
    if (sup && s0) {
      L.push(["De " + sup.name + ' <span class="sub">lista del ' + sup.list + (s0.manual ? ", elegido a mano" : "") + "</span>", ""]);
      (s0.lines || []).forEach(function (l) { L.push([l[0], l[1].replace(/^= /, "")]); });
    }
    L.push(["Costo", D.cents(c.cost)]);
    L.push(["× (1 + margen " + c.margin + " %)", D.cents(c.withM)]);
    L.push(["× (1 + IVA " + String(c.vat).replace(".", ",") + " %)", D.cents(c.withVat)]);
    L.push(["Redondeo al $ 1.000", "+ " + D.cents(c.rounding)]);
    return L.map(function (l) { return '<div class="line"><span>' + l[0] + '</span><span class="num">' + l[1] + "</span></div>"; }).join("") +
      '<div class="line total"><span>Precio de venta</span><span class="num">' + FB.money(c.price) + "</span></div>";
  }
  function bindFicha(p, el) {
    function on(sel, fn) { var b = $(sel, el); if (b) b.addEventListener("click", fn); }
    on('[data-act="viewer"]', function () { if (D.photoSrc(p)) viewer(p); });
    on('[data-act="fold"]', function () { ficha.calcOpen = !ficha.calcOpen; paintFicha(); });
    on('[data-act="cam"]', function () { photo(p, "cam"); });
    on('[data-act="gallery"]', function () { photo(p, "gal"); });
    on('[data-act="have"]', function () { stockAdjust(p, "set"); });
    on('[data-act="take"]', function () { stockAdjust(p, "take"); });
    on('[data-act="history"]', function () { openHistory(p); });
    on('[data-act="merge"]', function () { mergeWith(p); });
    on('[data-act="own-toggle"]', function () { var o = $("[data-own]", el); o.hidden = !o.hidden; if (!o.hidden) $("#mg-own", el).focus(); });
    on('[data-act="own-save"]', function () {
      var v = $("#mg-own", el).value.trim(), n = /^\d+$/.test(v) ? parseInt(v, 10) : NaN, err = $("[data-mg-err]", el);
      if (!(n >= 1 && n <= 10000)) { err.innerHTML = FB.icon("circle-alert", "icon-s") + "Un número entero de 1 a 10.000"; err.hidden = false; FB.decorate(err); return; }
      setMargin(p, n);
    });
    $$("[data-m]", el).forEach(function (b) { b.addEventListener("click", function () { setMargin(p, +b.dataset.m); }); });
    $$("[data-row]", el).forEach(function (b) { b.addEventListener("click", function () { editRow(p, b.dataset.row); }); });
    $$("[data-sup]", el).forEach(function (b) { b.addEventListener("click", function () { supMenu(p, +b.dataset.sup); }); });
    $$("[data-tip-act]", el).forEach(function (b) { b.addEventListener("click", function () {
      var ch = cheapestIdx(p), name = D.SUPPLIERS[p.s[ch].sid].name;
      if (b.dataset.tipAct === "pass") useSup(p, +b.dataset.i, "Ahora está en uso " + name);
      else useSup(p, ch, "Volvió al más barato: " + name);
    }); });
  }
  function setMargin(p, m) {
    var was = { m: p.m, p: p.p, noPrice: p.noPrice }, box = $("[data-margins]", ficha.page.el);
    if (box) box.classList.add("is-saving");
    setTimeout(function () {
      saveOr(function () { p.m = m; p.p = D.calc(p, m).price; p.noPrice = false; S.changed[p.id] = true; }, "Margen " + m + " %: ahora sale " + FB.money(D.calc(p, m).price),
        function () { p.m = was.m; p.p = was.p; p.noPrice = was.noPrice; paintFicha(); });
      paintFicha();
    }, 90);
  }
  function fichaMenu(p) {
    var canData = FB.can("productData"), src = D.photoSrc(p);
    FB.menu({ title: p.desc, subtitle: p.brand + " · " + p.code, items: [
      FB.can("margins") && p.m != null && !p.kind ? { icon: "circle-slash", label: "Sacar el margen", sub: "Queda «sin precio»", onClick: function () {
        var was = { m: p.m, p: p.p }; saveOr(function () { p.m = null; p.p = null; p.noPrice = true; S.changed[p.id] = true; }, "Le sacaste el margen: quedó sin precio", function () { p.m = was.m; p.p = was.p; p.noPrice = false; paintFicha(); }); paintFicha(); } } : null,
      canData ? { icon: "scan-barcode", label: "Escanear el código de barras", onClick: function () { scanBarcode(p); } } : null,
      canData && p.barcode ? { icon: "x", label: "Sacar el código", sub: p.barcode, onClick: function () { var was = p.barcode; saveOr(function () { p.barcode = ""; }, "Le sacaste el código de barras", function () { p.barcode = was; paintFicha(); }); paintFicha(); } } : null,
      canData && src ? { icon: "image-off", label: "Quitar la foto", onClick: function () { var was = p.photo; saveOr(function () { p.photo = null; S.changed[p.id] = true; }, "Le quitaste la foto", function () { p.photo = was; paintFicha(); }); paintFicha(); } } : null,
      FB.can("countStock") && !p.kind ? { icon: "map-pin", label: "Cambiar el sector", sub: p.sector ? D.sector(p.sector).name : "Sin sector", onClick: function () { editRow(p, "sector"); } } : null,
      "sep",
      { icon: "history", label: "Historia", onClick: function () { openHistory(p); } },
      FB.can("mergeProducts") && !p.kind ? { icon: "merge", label: "Unir con…", net: true, disabled: FB.offline(), why: FB.offline() ? "Necesita conexión" : null, onClick: function () { mergeWith(p); } } : null
    ].filter(function (x, i, a) { return x !== "sep" || (i > 0 && a[i - 1]); }) });
  }

  /* Unidad, IVA, código, sector, mínimo, «Viene de a N» */
  function choose(title, opts, cur, fn) {
    FB.menu({ title: title, items: opts.map(function (o) { return { label: o[1], end: String(o[0]) === String(cur) ? FB.icon("check", "icon") : "", onClick: function () { fn(o[0]); } }; }) });
  }
  function numberSheet(title, help, val, unit, fn) {
    var s = FB.sheet({ title: title, icon: "pencil", body: '<div class="field"><div class="input-group"><input id="ns" class="input num" inputmode="numeric" value="' + (val || "") + '"><span class="affix">' + unit + '</span></div><div class="help">' + help + '</div><div class="error-text" hidden></div></div>',
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-dark" data-a="ok">Guardar</button>' });
    setTimeout(function () { $("#ns", s.el).focus(); }, 300);
    $('[data-a="ok"]', s.el).addEventListener("click", function () {
      var v = $("#ns", s.el).value.trim(), n = v === "" ? null : parseInt(v, 10);
      if (v !== "" && !(n > 0)) { var e = $(".error-text", s.el); e.textContent = "Va un número entero mayor que 0, o vacío."; e.hidden = false; return; }
      s.close("ok"); fn(n);
    });
  }
  function editRow(p, id) {
    if (id === "unit") return choose("Unidad", [["un.", "Unidad (un.)"], ["kg", "Kilo (kg)"], ["m", "Metro (m)"], ["L", "Litro (L)"]], p.unit, function (v) { var was = p.unit; saveOr(function () { p.unit = v; }, "Unidad: " + v, function () { p.unit = was; paintFicha(); }); paintFicha(); });
    if (id === "vat") return choose("IVA", [[21, "21 %"], [10.5, "10,5 %"], [27, "27 %"]], p.vat, function (v) { var was = { v: p.vat, m: p.vatManual }; saveOr(function () { p.vat = v; p.vatManual = true; }, "IVA " + String(v).replace(".", ",") + " %, puesto a mano", function () { p.vat = was.v; p.vatManual = was.m; paintFicha(); }); paintFicha(); });
    if (id === "sector") return choose("Sector", D.SECTORS.map(function (s) { return [s.id, s.name]; }).concat([["", "Sin sector"]]), p.sector || "", function (v) { var was = p.sector; saveOr(function () { p.sector = v || null; }, v ? "Ahora está en " + D.sector(v).name : "Quedó sin sector", function () { p.sector = was; paintFicha(); }); paintFicha(); });
    if (id === "min") return numberSheet("Mínimo", "Con menos que esto, el stock queda «bajo». Vacío: sin mínimo.", p.min, p.unit, function (n) { var was = p.min; saveOr(function () { p.min = n; }, n ? "Mínimo: " + n + " " + p.unit : "Le sacaste el mínimo", function () { p.min = was; paintFicha(); }); paintFicha(); });
    if (id === "pack") return numberSheet("Viene de a", "Cuántas trae la caja del proveedor. Vacío: sueltas.", p.pack, p.unit, function (n) { var was = p.pack; saveOr(function () { p.pack = n; }, n ? "Viene de a " + n : "Ya no dice de a cuántas viene", function () { p.pack = was; paintFicha(); }); paintFicha(); });
    if (id === "barcode") {
      var s = FB.sheet({ title: "Código de barras", icon: "barcode", body: '<div class="stack"><button class="btn btn-dark lg" data-a="scan">' + FB.icon("scan-barcode", "icon") + 'Escanear el código</button><div class="field"><label for="bc">O tipealo</label><input id="bc" class="input" value="' + (p.barcode || "") + '" autocomplete="off"><div class="help">De 4 a 32 letras y números.</div><div class="error-text" hidden></div></div></div>',
        foot: (p.barcode ? '<button class="btn btn-plain" data-a="rm">Sacar el código</button>' : '<button class="btn btn-plain" data-close>Cancelar</button>') + '<button class="btn btn-dark" data-a="ok">Guardar</button>' });
      $('[data-a="scan"]', s.el).addEventListener("click", function () { s.close("pick"); setTimeout(function () { scanBarcode(p); }, 200); });
      var rm = $('[data-a="rm"]', s.el); if (rm) rm.addEventListener("click", function () { s.close("ok"); var was = p.barcode; saveOr(function () { p.barcode = ""; }, "Le sacaste el código de barras", function () { p.barcode = was; paintFicha(); }); paintFicha(); });
      $('[data-a="ok"]', s.el).addEventListener("click", function () {
        var v = $("#bc", s.el).value.trim();
        if (!/^[A-Za-z0-9]{4,32}$/.test(v)) { var e = $(".error-text", s.el); e.innerHTML = FB.icon("circle-alert", "icon-s") + "Un código de 4 a 32 letras y números"; e.hidden = false; FB.decorate(e); return; }
        s.close("ok"); setBarcode(p, v);
      });
    }
  }
  function setBarcode(p, v) {
    var was = { b: p.barcode, m: p.barcodeManual };
    saveOr(function () { p.barcode = v; p.barcodeManual = true; }, "Le cargaste el código " + v, function () { p.barcode = was.b; p.barcodeManual = was.m; paintFicha(); });
    paintFicha();
  }
  function scanBarcode(p) {
    FB.scanner({ title: "Escanear el código", hint: "El código queda cargado en " + p.desc, sample: function () { return "7791234500018"; }, onCode: function (code) { setTimeout(function () { setBarcode(p, code); }, 700); return { name: "Código " + code, sub: "Se carga en este producto" }; } });
  }

  /* La foto (R8.2, R8.3, R8.4, R8.8) */
  function photo(p, how) {
    if (FB.offline()) return;
    FB.toast(how === "cam" ? "Se abre la cámara del teléfono" : "Se abre la galería del teléfono", { icon: how === "cam" ? "camera" : "images", ms: 1200 });
    setTimeout(function () {
      var up = $("[data-upload]", ficha.page.el); if (!up) return;
      $$(".fc-photo-acts .btn", ficha.page.el).forEach(function (b) { b.disabled = true; });
      // 07 · R8.4: la foto que no se acepta no cambia nada y lo dice
      var bad = { heic: "Ese formato no se puede usar: sacala con la cámara", unreadable: "No se pudo leer la foto", nospace: "No hay lugar para más fotos: avisale al administrador", many: "Muchos pedidos seguidos: esperá un momento." }[q0.get("photo")];
      if (bad) { up.innerHTML = '<div class="notice error fade-in">' + FB.icon("circle-alert", "icon") + '<div class="grow">' + bad + '</div></div>'; FB.decorate(up); $$(".fc-photo-acts .btn", ficha.page.el).forEach(function (b) { b.disabled = false; }); return; }
      up.innerHTML = '<div class="fade-in"><div class="row-flex" style="justify-content:space-between;margin-bottom:6px"><b>Subiendo la foto…</b><span class="num t-detail" data-pc>0 %</span></div><div class="meter"><b data-mt style="transform:scaleX(0)"></b></div></div>';
      var n = 0, t = setInterval(function () {
        n += 25; $("[data-pc]", up).textContent = n + " %"; $("[data-mt]", up).style.transform = "scaleX(" + n / 100 + ")";
        if (n >= 100) { clearInterval(t); var was = p.photo; saveOr(function () { p.photo = p.photo || "wall-plugs"; S.changed[p.id] = true; }, "Le pusiste la foto", function () { p.photo = was; paintFicha(); }); paintFicha(); }
      }, 300);
    }, 1300);
  }
  function viewer(p) {
    var pg = FB.page({ title: "", back: "Ficha", body: '<img src="' + D.photoSrc(p) + '" alt="' + FB.esc(p.desc) + '">' });
    pg.el.classList.add("viewer");
  }
  function stockAdjust(p, mode) {
    if (!FB.openStockAdjust) return;
    var was = p.stock;
    FB.openStockAdjust({ desc: p.desc, brand: p.brand, code: p.code, sectorName: p.sector ? D.sector(p.sector).name : "", unit: p.unit, stock: p.stock, entered: p.entered, reserved: p.reserved, reservedFor: p.reservedFor, supplierName: p.s && p.s[0] ? D.SUPPLIERS[p.s[0].sid].name : "" }, mode, {
      onSave: function (r) { p.stock = r.after; p.low = p.min ? r.after < p.min : false; S.changed[p.id] = true; paintFicha(); },
      onUndo: function () { p.stock = was; paintFicha(); }
    });
  }
  /* El proveedor elegido a mano (07 · R10.4): si hay uno más barato que cuenta, lo avisa; y siempre
     «Volver al más barato», que saca la elección a mano. Pide «Cambiar márgenes»; se guarda al tocarlo, con «Deshacer». */
  function cheapestIdx(p) { var b = -1; p.s.forEach(function (x, i) { if (x.cost != null && (b < 0 || x.cost < p.s[b].cost)) b = i; }); return b; }
  function useSup(p, i, text) {
    var before = p.s.slice(), was = p.s.map(function (x) { return x.manual; }), c = p.c, price = p.p, ch = cheapestIdx(p);
    var a = p.s.splice(i, 1)[0]; p.s.forEach(function (x) { x.manual = false; }); a.manual = i !== ch; p.s.unshift(a);
    p.c = a.cost; p.p = D.calc(p).price; paintFicha();
    undoToast(text + ": sale " + FB.money(p.p), function () { p.s = before; before.forEach(function (x, k) { x.manual = was[k]; }); p.c = c; p.p = price; paintFicha(); });
  }
  function manualTip(p) {
    if (!p.s[0] || !p.s[0].manual) return "";
    var ch = cheapestIdx(p), can = FB.can("margins");
    if (ch > 0 && p.s[ch].cost < p.s[0].cost) {
      var name = D.SUPPLIERS[p.s[ch].sid].name, less = Math.round((1 - p.s[ch].cost / p.s[0].cost) * 100);
      return '<div class="notice urgent" style="margin-top:10px">' + FB.icon("trending-down", "icon") + '<div class="grow">' + name + " lo tiene a <b>" + D.cents(p.s[ch].cost) + "</b>, un " + less + " % menos." +
        (can ? '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-soft sm" data-tip-act="cheapest">Volver al más barato</button></div>' : "") + "</div></div>";
    }
    return can ? '<div class="t-detail" style="margin-top:8px">Elegido a mano. <button class="link" data-tip-act="cheapest">Volver al más barato</button></div>' : "";
  }
  function supMenu(p, i) {
    var su = D.SUPPLIERS[p.s[i].sid];
    FB.menu({ title: su.name, subtitle: p.s[i].code + " · " + D.cents(p.s[i].cost), items: [
      FB.can("margins") && i > 0 ? { icon: "circle-check", label: "Ponerlo en uso", sub: "El precio sale de su costo", onClick: function () { useSup(p, i, "Ahora está en uso " + su.name); } } : null,
      { icon: "truck", label: "Ver el proveedor", onClick: function () { FB.go("supplier"); } },
      FB.can("mergeProducts") ? { icon: "split", label: "Separar", sub: "Hace otro producto con lo de " + su.name, net: true, onClick: function () { split(p, i); } } : null
    ] });
  }

  /* Separar (pantalla 5): una hoja en la ficha */
  function split(p, i) {
    var x = p.s[i], su = D.SUPPLIERS[x.sid];
    var body = FB.h('<div class="stack-lg"><div class="notice">' + FB.icon("split", "icon") + '<div class="grow">Se hace un producto nuevo con el código ' + x.code + " de " + su.name + ", con la descripción, la marca y el código de barras de su lista; el margen, el sector y la unidad de este. Sin foto, mínimo ni «Viene de a».</div></div>" +
      '<dl class="facts"><dt>Stock de ahora</dt><dd>' + FB.qty(p.stock, p.unit) + "</dd><dt>Las ventas pasadas</dt><dd>Quedan en este</dd>" + (i === 0 ? "<dt>Este queda con</dt><dd>" + D.SUPPLIERS[p.s[1].sid].name + " · " + (p.m != null && p.s[1].cost != null ? FB.money(D.calc({ c: p.s[1].cost, m: p.m, vat: p.vat }).price) : "sin precio") + "</dd>" : "") + "</dl>" +
      '<div class="field"><label for="sp-n">¿Cuánto se lleva? <span class="optional">opcional</span></label><div class="input-group"><input id="sp-n" class="input num" inputmode="numeric"><span class="affix">' + p.unit + '</span></div><div class="help">Sin decirlo, el nuevo queda «sin contar».</div><div class="error-text" hidden></div></div></div>');
    var s = FB.sheet({ title: "Separar " + su.name, icon: "split", size: "tall", body: body, foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-dark" data-a="ok">Separar ' + su.name + "</button>" });
    var inp = $("#sp-n", s.el), ok = $('[data-a="ok"]', s.el);
    inp.addEventListener("input", function () {
      var n = parseInt(inp.value, 10), e = $(".error-text", s.el);
      e.hidden = !(n > p.stock); if (n > p.stock) e.textContent = "Hay " + FB.qty(p.stock, p.unit) + ": no se puede llevar más.";
      ok.disabled = n > p.stock; ok.textContent = "Separar " + su.name + (n > 0 ? " y llevarse " + n + " " + p.unit : "");
    });
    ok.addEventListener("click", function () { var n = parseInt(inp.value, 10) || 0; s.close("ok"); p.s.splice(i, 1); if (n) p.stock -= n; if (i === 0) { p.c = p.s[0].cost; p.p = D.calc(p).price; } paintFicha(); FB.toast("Separaste " + su.name + ": es un producto nuevo" + (n ? ", con " + n + " " + p.unit : ", sin contar"), { ok: true }); });
  }

  /* Historia (pantalla 6): una página encima de la ficha */
  function openHistory(p) {
    var costs = FB.can("viewCosts");
    var rows = [
      { k: "price", when: "hoy 9:40", what: "Precio de venta", from: "$ 22.000", to: "$ 24.000", why: "Lista de Aceros Litoral del 20/11/2026", who: "Lucía", cost: false },
      { k: "price", when: "hoy 9:40", what: "Costo", from: "$ 14.410,30", to: "$ 15.850,12", why: "Lista de Aceros Litoral del 20/11/2026", who: "Lucía", cost: true },
      { k: "stock", when: "ayer 17:12", what: "Stock", from: "9 un.", to: "8 un.", why: "Venta de las 17:12", who: "Tomás" },
      { k: "data", when: "02/12", what: "Código de barras", from: "Sin código", to: "7790001000017", why: "Cargado a mano", who: "Lucía" },
      { k: "stock", when: "28/11", what: "Stock", from: "Sin contar", to: "9 un.", why: "Conteo de Pasillo 2 · Herramientas", who: "Marcos Paz" },
      { k: "price", when: "15/10", what: "Margen", from: "30 %", to: "25 %", why: "Cambio de margen", who: "Lucía", cost: true },
      { k: "data", when: "15/10", what: "Se unió", from: "Martillo carpintero 27 mm (BC-M27)", to: "este", why: "Unir productos", who: "Lucía" }
    ].filter(function (r) { return costs || !r.cost; });
    var on = { price: true, stock: true, data: true };
    var body = FB.h('<div class="stack-lg"><div class="card hs-chart"><div class="t-label" style="padding:0 4px 4px">Precio de venta, últimos 6 meses</div><svg viewBox="0 0 320 110" preserveAspectRatio="none" aria-label="De $ 17.000 en junio a $ 24.000 hoy">' +
      '<polyline fill="none" stroke="var(--pine)" stroke-width="3" stroke-linejoin="round" points="0,92 60,92 60,74 140,74 140,52 220,52 220,40 300,40 300,14 320,14"/>' +
      [[60, 74], [140, 52], [220, 40], [300, 14]].map(function (pt, i) { return '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="6" fill="var(--surface)" stroke="var(--pine)" stroke-width="3" data-pt="' + i + '"/>'; }).join("") +
      '</svg><div class="row-flex t-detail" style="justify-content:space-between;padding:4px 4px 0"><span>jun · $ 17.000</span><span>hoy · $ 24.000</span></div></div>' +
      '<div class="chips" data-hf><button class="chip is-selected" data-k="price">Precio</button><button class="chip is-selected" data-k="stock">Stock</button><button class="chip is-selected" data-k="data">Datos</button></div><div class="card" data-rows></div></div>');
    var pg = FB.page({ title: "Historia", back: "Ficha", body: body });
    if (FB.offline()) { $("[data-rows]", body).outerHTML = '<div class="empty"><div class="badge">' + FB.icon("wifi-off", "icon-xl") + '</div><div class="t-section">La historia necesita conexión</div><button class="btn" data-a="retry">Reintentar</button></div>'; FB.decorate(body); return; }
    function paint() {
      var r = rows.filter(function (x) { return on[x.k]; });
      $("[data-rows]", body).innerHTML = r.length ? r.map(function (x) { return '<div class="hs-row"><div class="what"><span class="t-row">' + x.what + '</span><span class="t-detail">' + x.when + '</span></div><div style="font-weight:650">' + x.from + " → <b>" + x.to + '</b></div><div class="t-detail">' + x.why + " · " + x.who + "</div></div>"; }).join("") : '<div class="empty" style="padding:24px"><p>Con estos filtros no hay nada.</p></div>';
    }
    paint();
    $$("[data-k]", body).forEach(function (b) { b.addEventListener("click", function () { on[b.dataset.k] = !on[b.dataset.k]; b.classList.toggle("is-selected", on[b.dataset.k]); paint(); }); });
    $$("[data-pt]", body).forEach(function (c) { c.addEventListener("click", function () { var first = $(".hs-row", body); if (first) { first.scrollIntoView({ behavior: "smooth", block: "center" }); first.classList.add("flash-ok"); } }); });
  }

  /* Unir (pantalla 4) desde «Unir con…»: buscar el otro, elegir el principal, ver qué pasa, unir. La persona se queda en la ficha (R12.11). */
  function firstWord(p) { return D.norm(p.desc).split(/\s+/)[0]; }
  function mergeWith(p) {
    var q = firstWord(p);
    var body = FB.h('<div class="stack"><label class="search" for="mg-q">' + FB.icon("search", "icon") + '<input id="mg-q" placeholder="Buscá el otro producto" autocomplete="off" value="' + FB.esc(q) + '"></label><div class="list" data-r></div></div>');
    var pg = FB.page({ title: "Unir con…", back: "Ficha", body: body });
    function paint(t) {
      var hits = t ? D.search(t, list).filter(function (x) { return x.id !== p.id && !x.kind; }).slice(0, 8) : [];
      $("[data-r]", body).innerHTML = hits.map(function (x) { return '<button class="item has-thumb" data-o="' + x.id + '">' + D.thumb(x) + '<div class="main"><div class="t-row clamp-2">' + FB.esc(x.desc) + '</div><div class="t-detail">' + FB.esc(x.brand) + " · " + x.code + '</div></div><div class="end"><b>' + (x.p ? FB.money(x.p) : "sin precio") + "</b></div></button>"; }).join("") ||
        '<div class="item"><div class="main t-detail">' + (t ? "Ningún otro producto con «" + FB.esc(t) + "»" : "Escribí una palabra de la descripción") + "</div></div>";
      FB.decorate(body);
      $$("[data-o]", body).forEach(function (b) { b.addEventListener("click", function () { var o = D.product(b.dataset.o); pg.close("pick"); setTimeout(function () { mergeReview(p, o); }, 120); }); });
    }
    paint(q); $("#mg-q", body).addEventListener("input", function (e) { paint(e.target.value.trim()); });
  }
  function supName(x) { return x.s && x.s[0] ? D.SUPPLIERS[x.s[0].sid].name : "Sin proveedor"; }
  function secName(x) { var s = x.sector ? D.sector(x.sector) : null; return s ? s.name : "Sin sector"; }
  function stockOf(x) { return x.stock == null ? 0 : x.stock; }
  function mergeReview(p, o) {
    var mainIsP = true;
    var shared = p.s.some(function (a) { return o.s.some(function (b) { return a.sid === b.sid; }); });
    var body = FB.h('<div class="stack-lg"><p class="t-detail" style="margin:0">Tocá el que queda: el otro se le suma.</p><div class="mp" data-mp></div><div data-what></div></div>');
    var pg = FB.page({ title: "Unir", back: "Ficha", body: body, foot: '<div class="t-detail" data-left style="text-align:center;margin-bottom:8px"></div><button class="btn btn-primary lg" data-a="ok" style="width:100%" data-net>' + FB.icon("merge", "icon") + "Unir en este</button>" });
    function cardOf(x, isMain, o2) {
      function d(a, b) { return a !== b ? ' class="diff"' : ""; }
      return '<button class="mp-card' + (isMain ? " is-main" : "") + '" data-main="' + x.id + '">' + D.thumb(x) + '<div><div class="t-row clamp-2">' + FB.esc(x.desc) + '</div><div class="t-detail">' + FB.esc(x.brand) + " · " + x.code + '</div></div><span class="radio"></span>' +
        '<dl class="facts"><dt>Proveedor</dt><dd' + d(supName(x), supName(o2)) + ">" + supName(x) + "</dd><dt>Costo</dt><dd" + d(x.c, o2.c) + ">" + (x.c == null ? "—" : D.cents(x.c)) + "</dd><dt>Código de barras</dt><dd" + d(x.barcode, o2.barcode) + ">" + (x.barcode || "Sin código") + "</dd><dt>Unidad</dt><dd" + d(x.unit, o2.unit) + ">" + x.unit + "</dd><dt>Stock</dt><dd>" + (x.stock == null ? "Sin contar" : FB.qty(x.stock, x.unit)) + "</dd><dt>Sector</dt><dd" + d(x.sector, o2.sector) + ">" + secName(x) + "</dd></dl></button>";
    }
    function paint() {
      var m = mainIsP ? p : o, s = mainIsP ? o : p, total = stockOf(m) + stockOf(s);
      var sups = m.s.concat(s.s), best = sups.filter(function (x) { return x.cost != null; }).sort(function (a, b) { return a.cost - b.cost; })[0];
      var price = best && m.m != null ? D.calc({ c: best.cost, m: m.m, vat: m.vat }).price : null;
      $("[data-mp]", body).innerHTML = cardOf(p, mainIsP, o) + cardOf(o, !mainIsP, p);
      var blocked = shared ? "Comparten un proveedor: no se pueden unir." : p.unit !== o.unit ? "Tienen distinta unidad (" + p.unit + " y " + o.unit + "): igualala en una de las fichas." : "";
      $("[data-what]", body).innerHTML = '<div class="section-title">Lo que va a pasar</div><div class="card" style="padding:12px 16px"><dl class="facts stacked">' +
        "<dt>Queda</dt><dd>" + FB.esc(m.desc) + ". La descripción la sigue poniendo la lista de " + supName(m) + ".</dd>" +
        "<dt>Stock</dt><dd>" + FB.qty(total, m.unit) + " (" + stockOf(m) + " + " + stockOf(s) + ")" + (m.stock == null || s.stock == null ? " · queda «sin contar»" : "") + "</dd>" +
        "<dt>Sector</dt><dd>" + secName(m) + (m.sector !== s.sector ? ' <span class="pill urgent">eran distintos</span>' : "") + "</dd>" +
        (m.vat !== s.vat ? "<dt>IVA</dt><dd>" + String(m.vat).replace(".", ",") + ' % <span class="pill urgent">eran distintos</span></dd>' : "") +
        "<dt>Proveedores</dt><dd>" + sups.map(function (x) { return D.SUPPLIERS[x.sid].name; }).join(" y ") + (best ? "; en uso, el más barato: " + D.SUPPLIERS[best.sid].name : "") + "</dd>" +
        "<dt>Precio de venta</dt><dd>" + (price ? FB.money(price) : "sin precio") + "</dd></dl></div>";
      var ok = $('[data-a="ok"]', pg.el), left = $("[data-left]", pg.el);
      ok.hidden = !!blocked;
      left.innerHTML = blocked ? '<span class="error-text" style="justify-content:center">' + FB.icon("circle-alert", "icon-s") + blocked + "</span>" : "Queda " + FB.esc(m.desc) + ", con " + FB.qty(total, m.unit) + ".";
      FB.decorate(pg.el);
      $$("[data-main]", body).forEach(function (b) { b.addEventListener("click", function () { mainIsP = b.dataset.main === p.id; paint(); }); });
    }
    paint();
    $('[data-a="ok"]', pg.el).addEventListener("click", function () {
      var btn = this;
      FB.busy(btn, 700, null, function () {
        var was = p.stock; p.stock = stockOf(p) + stockOf(o); pg.close("ok"); paintFicha();
        if (lastUndo) lastUndo.close();
        lastUndo = FB.toast("Se unieron: queda " + FB.esc(p.desc), { ok: true, ms: 5000, undo: function () { p.stock = was; paintFicha(); } });
      });
    });
  }
  function screenMenu() {
    FB.menu({ title: "Productos", items: [
      { icon: "tag", label: "Filtrar por marca", sub: S.brand || "Todas", onClick: pickBrand },
      { icon: "badge-dollar-sign", label: "Sin precio", end: S.only === "noPrice" ? FB.icon("check", "icon") : "", onClick: function () { S.only = S.only === "noPrice" ? null : "noPrice"; render(); } },
      { icon: "archive", label: "Dados de baja", end: S.only === "gone" ? FB.icon("check", "icon") : "", onClick: function () { S.only = S.only === "gone" ? null : "gone"; render(); } },
      { icon: "image-off", label: "Sin foto", end: S.noPhoto ? FB.icon("check", "icon") : "", onClick: function () { S.noPhoto = !S.noPhoto; render(); } },
      FB.can("productData") ? "sep" : null,
      FB.can("productData") ? { icon: "boxes", label: "Armar un combo", sub: "Varios productos con un descuento", net: true, onClick: function () { FB.toast("Armar un combo: su recorrido es de Vender y todavía no está en el celular de esta maqueta", { icon: "info" }); } } : null
    ] });
  }

  /* ---------------- Arranque ---------------- */
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    render(); paintPhotoBtn();
    var inp = $("#pr-q"), clr = $('[data-act="clear-q"]'), t;
    inp.addEventListener("input", function () { clr.hidden = !inp.value; clearTimeout(t); t = setTimeout(function () { S.q = inp.value; S.changed = {}; render(); }, 180); });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { var v = inp.value.trim(), c = list.filter(function (p) { return p.barcode === v && !p.discontinued; }); if (c.length === 1) { inp.blur(); openFicha(c[0]); } } });
    clr.addEventListener("click", function (e) { e.preventDefault(); setQuery(""); });
    var pb = $('[data-act="photo"]');
    if (!(FB.ext.installed("duplicates-history") && FB.ext.installed("ai"))) pb.parentNode.removeChild(pb);   // 07 · R17.2, R17.3: sin las dos, no está
    else pb.addEventListener("click", function (e) { e.preventDefault(); if (S.ai === "off") FB.toast("La IA está apagada: buscá tipeando o escaneá", { icon: "sparkles" }); else photoSearch(); });
    $('[data-act="scan"]').addEventListener("click", scan);
    $('[data-act="screen-more"]').addEventListener("click", screenMenu);
    FB.on(function () { render(); paintFicha(); });
    FB.addState({ id: "catalog", label: "El catálogo", value: S.catalog, options: [["full", "Con productos"], ["empty", "Vacío: todavía no hay listas"]], onChange: function (v) { FB.reloadWith("catalog", v); } });
    FB.addState({ id: "open", label: "Abrir la ficha de", value: q0.get("p") || "hammer", options: [["none", "Ninguno: la lista"], ["hammer", "Martillo · dos proveedores"], ["teflon", "Cinta de teflón · sin precio"], ["holesaw", "Sierra copa · dado de baja"], ["kit", "Kit canilla · combo"], ["key", "Copia de llave · servicio"]], onChange: function (v) { FB.reloadWith("p", v); } });
    if (FB.ext.installed("duplicates-history") && FB.ext.installed("ai")) FB.addState({ id: "ia", label: "Buscar con una foto (IA)", value: S.ai, options: [["on", "Prendida"], ["off", "Apagada en Administración"]], onChange: function (v) { FB.reloadWith("ia", v); } });
    FB.addState({ id: "photo", label: "La foto", value: q0.get("photo") || "", options: [["", "Sale bien"], ["heic", "Formato que no sirve (HEIC)"], ["unreadable", "No se puede leer"], ["nospace", "No hay lugar en el servidor"], ["many", "Muchos pedidos seguidos"], ["unknown", "Claude no la reconoce (al buscar)"]], onChange: function (v) { FB.reloadWith("photo", v); } });
    FB.addState({ id: "save", label: "Al guardar un cambio", value: S.race ? "race" : S.applying ? "applying" : S.fail ? "fail" : "", options: [["", "Se guarda"], ["race", "Otra persona lo cambia (Martillo, a los 2,5 s)"], ["applying", "Se está aplicando una lista"], ["fail", "Falla una vez"]], onChange: function (v) {
      var u = new URL(location.href); ["race", "applying", "fail"].forEach(function (k) { u.searchParams.delete(k); }); if (v) u.searchParams.set(v, "1"); location.href = u.toString(); } });
    // 1.5: de entrada, un producto buscado y su ficha abierta (la tarea de la pantalla); «Ninguno» en Estados
    var open = q0.has("p") ? q0.get("p") : "hammer"; if (open && D.product(open)) setTimeout(function () { openFicha(D.product(open)); }, 200);
  });
})();
