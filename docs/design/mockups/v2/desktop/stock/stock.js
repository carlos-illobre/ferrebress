/* Versión 2 · Depósito → Stock en la computadora (09 · pantallas 1 a 4).
   A la izquierda la lista: el buscador, Escanear, los filtros con cuántos tiene cada uno (se combinan) y el sector; los
   productos en orden alfabético con su cantidad y sus marcas. A la derecha, la parte de stock de la ficha del elegido:
   la cantidad, las marcas, el sector, el mínimo, «Hay N», «Sacar N», la historia y «Ver la ficha completa»
   (09 · R3.6: lleva a products?p=<id>). Nunca un costo.
   Letras fijas: Alt + B busca · Alt + E escanea · Alt + H «Hay N» · Alt + N «Sacar N». Los filtros y «Elegir varios», en
   el «…» de la pantalla; el mínimo, el sector y la historia, en el «…» de la ficha. */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, qty = FB2.qty;
  var adjust = FB2.can("Ajustar stock"), sectors = FB2.can("Contar stock"), edit = FB2.can("Cambiar los datos de un producto");
  var F, q = "", f = { low: false, unc: false, res: false, gone: false }, sec = new URLSearchParams(location.search).get("sec") || "", picking = S["case"] === "pick", picked = {};
  var all = D.PRODUCTS.filter(function (p) { return !p.kind; }).sort(function (a, b) { return a.desc.localeCompare(b.desc); });
  var sel = S["case"] === "empty" ? null : D.product(S["case"] === "uncounted" ? "tape" : S["case"] === "reserved" ? "paint" : S["case"] === "gone" ? "holesaw" : "plugs");
  if (S["case"] === "low") f.low = true;
  var FILTERS = [["low", "Stock bajo", "arrow-trending-down", function (p) { return p.low; }], ["unc", "Sin contar", "question-circle", function (p) { return p.stock == null; }],
    ["res", "Con apartados", "lock-closed", function (p) { return p.reserved > 0; }], ["gone", "Dados de baja con stock", "dismiss-circle", function (p) { return p.discontinued && p.stock > 0; }]];

  FB2.screen({
    id: "stock", part: "deposit", tab: "stock", title: "Stock", icon: "box-checkmark",
    sub: "Cuánto hay de cada producto. Elegí uno para ver su stock, corregirlo con «Hay N» o «Sacar N» y ver su historia.",
    cases: [["low", "Filtro «Stock bajo»"], ["uncounted", "Un producto sin contar"], ["reserved", "Con apartados"], ["gone", "Dado de baja con stock"], ["pick", "Elegir varios para el sector"], ["conflict", "«Hay N»: lo cambió otra persona"], ["empty", "Sin productos"]],
    dots: function () {
      return [{ head: "Filtros" }].concat(FILTERS.map(function (x) { return { label: (f[x[0]] ? "Sacar «" + x[1] + "»" : x[1]), icon: x[2], act: function () { toggle(x[0]); } }; }),
        [{ label: "Sector…", icon: "location", key: "S", act: function () { FB2.$("#sec").focus(); } }, { sep: true },
          { label: picking ? "Dejar de elegir" : "Elegir varios para ponerles un sector", icon: "checkmark-circle", key: "V", perm: "Contar stock", act: function () { picking = !picking; picked = {}; drawList(); } }]);
    },
    onKey: onKey,
    render: function (fr) { F = fr; build(); }
  });

  function build() {
    F.page.classList.add("noscroll");
    F.aside.innerHTML = '<span class="hint">' + icon("info", "ic-16") + " Sin costos: lo que vale, en Negocio</span>";
    F.page.innerHTML = (FB2.offline() ? '<div class="msgbar warn">' + icon("cloud-off") + '<span class="grow"><b>Sin conexión: es el stock de las 11:58.</b> Se puede mirar; corregir el stock, el mínimo y el sector esperan a la conexión.</span></div>' : "") +
      '<div class="dp"><section class="card dp-list">' +
      '<div class="dp-top"><div class="input lg dp-q" data-key="B">' + icon("search") + '<input id="q" placeholder="Buscá por descripción, marca o código" autocomplete="off"></div>' +
      '<button class="btn lg" data-key="E" data-a="scan">' + icon("barcode-scanner") + "Escanear</button></div>" +
      '<div class="fchips inset"></div><div class="dp-sum"></div><div class="dp-rows scroll-thin" data-list></div></section>' +
      '<aside class="dp-side scroll-thin"></aside></div>';
    FB2.iconize(F.page);
    var qi = FB2.$("#q");
    qi.oninput = function () { q = qi.value; drawList(); };
    qi.onkeydown = function (e) { if (e.key === "Enter" && /^\d{8,14}$/.test(qi.value.trim())) { e.preventDefault(); readCode(qi.value.trim()); } };
    FB2.$("[data-a=scan]").onclick = function () { FB2.scanner({ purpose: "Stock", onRead: readCode }); };
    drawList(); drawSide();
    setTimeout(function () { qi.focus(); var r = FB2.$(".dp-row.sel"); if (r) r.scrollIntoView({ block: "center" }); }, 40);
    if (S["case"] === "conflict") setTimeout(function () { FB2.openStockAdjust({ p: sel, mode: "have", conflict: true, onDone: refresh }); }, 300);
  }
  function readCode(c) { var p = D.BARCODES[c]; if (p) { sel = p; q = ""; FB2.$("#q").value = ""; drawList(); drawSide(); FB2.toast("Leído: " + esc(p.desc), { kind: "info", icon: "barcode-scanner", ms: 1800 }); } else FB2.toast("Ningún producto tiene el código " + c + ".", { kind: "warn" }); }
  function toggle(k) { f[k] = !f[k]; drawList(); }
  function listed() {
    if (S["case"] === "empty") return [];
    var base = q ? D.search(q, all) : all;
    return base.filter(function (p) {
      if (!q && p.discontinued && !(p.stock > 0) && !f.gone) return false;
      for (var i = 0; i < FILTERS.length; i++) if (f[FILTERS[i][0]] && !FILTERS[i][3](p)) return false;
      if (sec === "none" && p.sector) return false; if (sec && sec !== "none" && p.sector !== sec) return false;
      return true;
    });
  }
  function drawList() {
    var ch = FB2.$(".fchips", F.page);
    ch.innerHTML = FILTERS.map(function (x) { var n = all.filter(x[3]).length; return '<button class="fchip' + (x[0] === "low" ? " warn" : "") + '" data-f="' + x[0] + '" aria-pressed="' + f[x[0]] + '">' + icon(f[x[0]] ? "checkmark" : x[2]) + x[1] + '<span class="n">' + n + "</span></button>"; }).join("") +
      '<label class="fchip" aria-pressed="' + !!sec + '">' + icon("location") + '<select id="sec" aria-label="Sector"><option value="">Todos los sectores</option>' + D.SECTORS.map(function (s) { return '<option value="' + s.id + '"' + (sec === s.id ? " selected" : "") + ">" + esc(s.name) + "</option>"; }).join("") + '<option value="none"' + (sec === "none" ? " selected" : "") + ">Sin sector</option></select></label>";
    FB2.iconize(ch);
    FB2.$$("[data-f]", ch).forEach(function (b) { b.onclick = function () { toggle(b.dataset.f); }; });
    FB2.$("#sec").onchange = function () { sec = this.value; drawList(); };
    var ps = listed(), box = FB2.$("[data-list]", F.page), sum = FB2.$(".dp-sum", F.page), active = FILTERS.filter(function (x) { return f[x[0]]; }).map(function (x) { return "«" + x[1] + "»"; });
    if (sec) active.push("«" + (sec === "none" ? "Sin sector" : D.sector(sec).name) + "»");
    if (picking) {
      var n = Object.keys(picked).length;
      sum.innerHTML = icon("checkmark-circle", "ic-16") + '<span class="grow"><b>' + n + " elegido" + (n === 1 ? "" : "s") + "</b> · tildá los productos y elegí el sector</span>" +
        '<button class="btn" data-a="setsec" data-net' + (n ? "" : " disabled") + ">" + icon("location") + "Poner sector</button><button class=\"btn subtle\" data-a=\"endpick\">Listo</button>";
    } else sum.innerHTML = '<span class="grow">' + ps.length + " producto" + (ps.length === 1 ? "" : "s") + (active.length ? " con " + active.join(" y ") : " · en orden alfabético") + (q ? " · que dicen «" + esc(q) + "»" : "") + "</span>" +
      (active.length || q ? '<button class="btn subtle" data-a="clear">' + icon("dismiss", "ic-16") + "Sacar filtros</button>" : "");
    FB2.iconize(sum);
    var cl = FB2.$("[data-a=clear]", sum); if (cl) cl.onclick = clearAll;
    var ep = FB2.$("[data-a=endpick]", sum); if (ep) ep.onclick = function () { picking = false; picked = {}; drawList(); };
    var ss = FB2.$("[data-a=setsec]", sum); if (ss) ss.onclick = function () { setSector(Object.keys(picked).map(D.product)); };
    if (!ps.length) {
      box.innerHTML = S["case"] === "empty" ? '<div class="empty"><div class="art">' + icon("box") + "</div><h3>Todavía no hay productos</h3><p>Los productos salen de las listas de precios de los proveedores. Cargá una lista en Catálogo → Listas y vuelven acá con su stock «sin contar».</p><button class=\"btn primary\" data-go=\"price-lists\">Ir a Listas</button></div>"
        : '<div class="empty"><div class="art">' + icon("search") + "</div><h3>No hay productos " + (q ? "con «" + esc(q) + "»" : "") + (active.length ? (q ? " y " : "con ") + active.join(" y ") : "") + "</h3><p>Probá con otra palabra o sacá los filtros.</p><button class=\"btn\" data-a=\"clear2\">Sacar los filtros</button></div>";
      FB2.iconize(box); FB2.wireGo(box); var c2 = FB2.$("[data-a=clear2]", box); if (c2) c2.onclick = clearAll; return;
    }
    var cols = (picking ? "28px " : "") + "40px minmax(0,1fr) 170px auto 112px";
    box.innerHTML = '<div class="grid-h" style="grid-template-columns:' + cols + '">' + (picking ? "<span></span>" : "") + '<span></span><span>Producto</span><span>Sector</span><span></span><span class="r">Hay</span></div>' +
      ps.map(function (p) {
        return '<div class="row dp-row' + (sel === p ? " sel" : "") + '" data-row data-p="' + p.id + '" style="grid-template-columns:' + cols + '">' + (picking ? '<input type="checkbox" class="dp-check" data-pick' + (picked[p.id] ? " checked" : "") + ' aria-label="Elegir">' : "") +
          D.thumb(p) + '<span class="dp-d"><b>' + esc(p.desc) + '</b><span class="hint">' + esc(p.brand) + (p.code ? " · " + esc(p.code) : "") + "</span></span>" +
          '<span class="hint">' + (p.sector ? esc(D.sector(p.sector).name) : '<span class="tag">Sin sector</span>') + '</span><span class="dp-tags">' + DEP.stockMarks(p).replace(/<span class="tag">[^]*?Sin contar[^<]*<\/span>/, "") + "</span>" +
          '<span class="dp-n"><b class="num">' + (p.stock == null ? '<span class="tag">' + icon("question-circle") + "sin contar</span>" : qty(p.stock, p.unit)) + "</b>" + (p.stock == null && p.entered ? '<span class="hint">entraron ' + p.entered + " desde el 3/12</span>" : p.min ? '<span class="hint">mínimo ' + qty(p.min, p.unit) + "</span>" : "") + "</span></div>";
      }).join("") + '<p class="hint" style="padding:12px 16px">Se ven de a 50: al bajar, aparecen los siguientes.</p>';
    FB2.iconize(box);
    FB2.$$(".dp-row", box).forEach(function (r) {
      r.onclick = function (e) {
        if (picking) { var c = r.querySelector("[data-pick]"); if (e.target !== c) c.checked = !c.checked; if (c.checked) picked[r.dataset.p] = 1; else delete picked[r.dataset.p]; drawList(); return; }
        sel = D.product(r.dataset.p); FB2.$$(".dp-row.sel", box).forEach(function (x) { x.classList.remove("sel"); }); r.classList.add("sel"); drawSide();
      };
    });
  }
  function clearAll() { q = ""; FB2.$("#q").value = ""; Object.keys(f).forEach(function (k) { f[k] = false; }); sec = ""; drawList(); }
  function refresh() { drawList(); drawSide(); }

  /* ---------- La parte de stock de la ficha (09 · pantalla 2) ---------- */
  function drawSide() {
    var side = FB2.$(".dp-side", F.page);
    if (!sel) { side.innerHTML = '<div class="coach">' + icon("lightbulb") + "<b>Cómo se lee esta lista</b><p>Cada producto con cuánto hay, en su unidad. «Sin contar» no es 0: todavía no se contó nunca. «Stock bajo» mira lo libre (lo que hay menos lo apartado) contra el mínimo.</p></div>"; FB2.iconize(side); return; }
    var p = sel, sector = p.sector ? D.sector(p.sector).name : null;
    side.innerHTML = '<section class="card st-card"><div class="card-h"><h3>Stock</h3><span style="flex:1"></span><button class="dots-btn" data-dots="card" aria-label="Más de la ficha" title="Más (Alt + .)">' + icon("more-horizontal") + "</button></div>" +
      '<div class="dp-card-b"><div class="st-p">' + D.thumb(p) + '<span class="dp-d"><b>' + esc(p.desc) + '</b><span class="hint">' + esc(p.brand) + " · " + esc(p.code) + "</span></span></div>" +
      '<div class="st-big"><span class="hint">' + (p.stock == null ? "Todavía no se contó" : "Hay") + "</span><b>" + (p.stock == null ? "Sin contar" : qty(p.stock, p.unit)) + "</b>" +
      (p.stock == null ? '<span class="hint">' + (p.entered ? "Entraron " + p.entered + " " + p.unit + " desde el 3/12 por compras. El número sale de contarlo o de «Hay N»." : "El número sale de contarlo o de «Hay N».") + "</span>" : p.reserved ? '<span class="hint">' + (p.stock - p.reserved) + " libres · " + p.reserved + " apartado" + (p.reserved > 1 ? "s" : "") + "</span>" : "") + "</div>" +
      '<div class="dp-tags">' + DEP.stockMarks(p).replace(/<span class="tag">[^]*?Sin contar[^<]*<\/span>/, "") + "</div>" +
      (p.reserved ? '<a href="#" class="dp-link" data-go="customer-orders">' + icon("lock-closed") + "Ver el pedido" + (p.reservedFor ? " de " + esc(p.reservedFor) : "") + " que los aparta</a>" : "") +
      (p.discontinued ? '<div class="msgbar warn">' + icon("dismiss-circle") + '<span class="grow">Está dado de baja. Se sigue vendiendo mientras tenga stock; al llegar a 0, deja de aparecer al buscar.</span></div>' : "") +
      (p.id === "plugs" ? '<div class="msgbar bad">' + icon("warning") + '<span class="grow"><b>Se vendieron 2 sin stock</b> (anomalía «no inventariado»). Se cierra sola al contarlo o con un «Hay N».</span></div>' : "") +
      '<dl class="kv"><dt>Sector</dt><dd>' + (sector ? esc(sector) : "Sin sector") + "</dd><dt>Mínimo</dt><dd>" + (p.min ? qty(p.min, p.unit) : "Sin mínimo") + "</dd><dt>Viene de a</dt><dd>" + (p.pack ? p.pack + " " + p.unit : "—") + "</dd><dt>Unidad</dt><dd>" + esc(p.unit) + "</dd></dl>" +
      (adjust ? '<div class="st-acts"><button class="btn" data-key="H" data-a="have" data-net>' + icon("number-symbol") + 'Hay N</button><button class="btn" data-key="N" data-a="take" data-net>' + icon("subtract-circle") + "Sacar N</button></div>" : '<p class="hint">' + icon("lock-closed", "ic-16") + " Corregir el stock pide «Ajustar stock».</p>") +
      '<button class="btn subtle st-hist" data-a="hist">' + icon("history") + "Historia del stock" + icon("chevron-right", "ic-16") + "</button>" +
      '<a href="#" class="dp-link st-full" data-go="products" data-go-params=\'{"p":"' + p.id + '"}\' style="padding:2px 12px" title="Abre el producto en Catálogo → Productos: el precio, los proveedores y todo lo demás">' + icon("box") + "Ver la ficha completa</a></div></section>" +
      '<div class="coach">' + icon("lightbulb") + "<b>¿«Hay N» o «Sacar N»?</b><p><b>Hay N</b>: contaste y hay otra cantidad; el sistema calcula la diferencia.<br><b>Sacar N</b>: se rompió, se regaló, se usó en el local, está fallado o vuelve al proveedor.</p><p>Las dos se deshacen con «Deshacer» durante 5 segundos.</p></div>";
    FB2.iconize(side); FB2.wireGo(side);
    var h = FB2.$("[data-a=have]", side); if (h) h.onclick = function () { FB2.openStockAdjust({ p: p, mode: "have", onDone: refresh }); };
    var t = FB2.$("[data-a=take]", side); if (t) t.onclick = function () { FB2.openStockAdjust({ p: p, mode: "take", onDone: refresh }); };
    FB2.$("[data-a=hist]", side).onclick = function () { FB2.openStockHistory(p); };
    FB2.$("[data-dots=card]", side).onclick = function (e) { cardMenu(e.currentTarget); };
  }
  function cardMenu(a) {
    var p = sel;
    FB2.menu(a, [
      { label: "Cambiar el mínimo", icon: "arrow-trending-down", key: "M", perm: "Cambiar los datos de un producto", net: true, act: minDialog },
      { label: "Cambiar el sector", icon: "location", key: "S", perm: "Contar stock", net: true, act: function () { setSector([p]); } },
      { label: "Historia del stock", icon: "history", key: "T", act: function () { FB2.openStockHistory(p); } },
      { sep: true }, { label: "Ver la ficha completa", icon: "box", key: "F", act: function () { FB2.go("products", { p: p.id }); } }]);
  }
  function minDialog() {
    var p = sel, d = FB2.dialog({ title: "El mínimo de " + p.desc, icon: "arrow-trending-down", body: '<p class="hint" style="margin-bottom:12px">Con lo libre por debajo del mínimo, el producto se marca «stock bajo» y aparece en Para comprar. Vacío: sin mínimo.</p><div class="field"><label for="mn">Mínimo</label><div class="input">' + icon("number-symbol") + '<input id="mn" value="' + (p.min || "") + '" inputmode="numeric"><span class="hint">' + p.unit + '</span></div></div>',
      foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok">Guardar</button>' });
    setTimeout(function () { d.el.querySelector("#mn").focus(); }, 30);
    d.el.querySelector("[data-a=ok]").onclick = function () { var old = p.min, v = d.el.querySelector("#mn").value.trim(); p.min = v ? Number(v) : null; p.low = p.stock != null && !!p.min && p.stock - (p.reserved || 0) < p.min; d.close(); refresh();
      FB2.toast("Mínimo: " + (p.min ? qty(p.min, p.unit) : "sin mínimo") + ".", { undo: function () { p.min = old; refresh(); } }); };
  }
  function setSector(list) {
    var d = FB2.dialog({ title: list.length === 1 ? "El sector de " + list[0].desc : "Poner sector a " + list.length + " productos", icon: "location",
      body: '<p class="hint" style="margin-bottom:10px">El lugar del local donde está. Se ve en la ficha y al vender, y ordena los conteos.</p><div class="st-secs">' + D.SECTORS.map(function (s) { return '<button class="fchip" data-s="' + s.id + '">' + icon("location") + esc(s.name) + "</button>"; }).join("") + '<button class="fchip" data-s="">' + icon("dismiss-circle") + "Sin sector</button></div>",
      foot: '<button class="btn" data-close>Cancelar</button>' });
    FB2.$$("[data-s]", d.el).forEach(function (b) { b.onclick = function () {
      var old = list.map(function (p) { return p.sector; }); list.forEach(function (p) { p.sector = b.dataset.s || null; }); d.close(); picking = false; picked = {}; refresh();
      FB2.toast((list.length === 1 ? esc(list[0].desc) : list.length + " productos") + ": " + (b.dataset.s ? D.sector(b.dataset.s).name : "sin sector") + ".", { undo: function () { list.forEach(function (p, i) { p.sector = old[i]; }); refresh(); } }); }; });
  }
  function onKey(e) {
    var inQ = document.activeElement && document.activeElement.id === "q";
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      var rows = FB2.$$(".dp-row", F.page), m = FB2.marked(), i = rows.indexOf(m), dir = e.key === "ArrowDown" ? 1 : -1; if (!rows.length) return false;
      var n = rows[i < 0 ? (dir > 0 ? 0 : rows.length - 1) : Math.max(0, Math.min(rows.length - 1, i + dir))]; FB2.setMark(n); if (!inQ) FB2.$("#q").focus(); return true;
    }
    if (e.key === "Enter" && inQ) { var mk = FB2.marked(); if (mk && mk.dataset.p) { mk.click(); return true; } }
    if (e.key === " " && picking) { var mk2 = FB2.marked(); if (mk2) { mk2.click(); return true; } }
    return false;
  }
})();
