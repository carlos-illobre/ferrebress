/* Versión 2 · Depósito → Stock en el celular (09 · pantallas 1 a 4). El buscador y Escanear arriba, los filtros en
   pastillas que se corren, la lista. Al tocar un producto, su stock en una hoja: la cantidad, las marcas, el sector, el
   mínimo, «Hay N», «Sacar N» y la historia. «Elegir varios» (para el sector) en el «…». */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, qty = FB2.qty;
  var adjust = FB2.can("Ajustar stock");
  var F, q = "", f = { low: S["case"] === "low", unc: false, res: false, gone: false }, sec = new URLSearchParams(location.search).get("sec") || "", picking = S["case"] === "pick", picked = {};
  var all = D.PRODUCTS.filter(function (p) { return !p.kind; }).sort(function (a, b) { return a.desc.localeCompare(b.desc); });
  var FILTERS = [["low", "Stock bajo", function (p) { return p.low; }], ["unc", "Sin contar", function (p) { return p.stock == null; }],
    ["res", "Apartados", function (p) { return p.reserved > 0; }], ["gone", "De baja con stock", function (p) { return p.discontinued && p.stock > 0; }]];

  FB2.screen({
    id: "stock", part: "deposit", tab: "stock", title: "Stock", icon: "box-checkmark", dock: picking,
    cases: [["low", "Stock bajo"], ["open", "Un producto abierto"], ["uncounted", "Sin contar"], ["pick", "Elegir varios"], ["empty", "Sin productos"]],
    dots: function () { return [{ label: picking ? "Dejar de elegir" : "Elegir varios", icon: "checkmark-circle", perm: "Contar stock", act: function () { picking = !picking; picked = {}; location.search = picking ? "?case=pick" : ""; } }]; },
    render: function (fr) { F = fr; build(); }
  });

  function build() {
    F.page.innerHTML = (FB2.offline() ? '<div class="msgbar warn">' + icon("cloud-off") + '<span class="grow"><b>Sin conexión.</b> Stock de las 11:58.</span></div>' : "") +
      '<div class="dp-pfind"><div class="input touch">' + icon("search") + '<input id="q" placeholder="Buscar" autocomplete="off"></div><button class="btn touch icon" data-a="scan" aria-label="Escanear">' + icon("barcode-scanner", "ic-24") + "</button></div>" +
      '<div class="dp-pchips hidden-scroll"></div><div class="t2 st-psum"></div><div class="st-plist"></div>';
    FB2.iconize(F.page);
    var qi = FB2.$("#q"); qi.oninput = function () { q = qi.value; draw(); };
    FB2.$("[data-a=scan]").onclick = function () { FB2.scanner({ purpose: "Stock", onRead: function (c) { var p = D.BARCODES[c]; if (p) open(p); else FB2.toast("Ningún producto tiene " + c, { kind: "warn" }); } }); };
    draw();
    if (picking) drawDock();
    if (S["case"] === "open") open(D.product("plugs")); if (S["case"] === "uncounted") open(D.product("tape"));
  }
  function draw() {
    var ch = F.page.querySelector(".dp-pchips");
    ch.innerHTML = FILTERS.map(function (x) { return '<button class="dp-chip" data-f="' + x[0] + '" aria-pressed="' + f[x[0]] + '">' + (f[x[0]] ? icon("checkmark") : "") + x[1] + '<span class="n">' + all.filter(x[2]).length + "</span></button>"; }).join("") +
      '<button class="dp-chip" data-a="sec" aria-pressed="' + !!sec + '">' + icon("location") + (sec ? (sec === "none" ? "Sin sector" : esc(D.sector(sec).name)) : "Sector") + icon("chevron-down") + "</button>";
    FB2.iconize(ch);
    FB2.$$("[data-f]", ch).forEach(function (b) { b.onclick = function () { f[b.dataset.f] = !f[b.dataset.f]; draw(); }; });
    ch.querySelector("[data-a=sec]").onclick = function () {
      FB2.menu(null, [{ label: "Todos", icon: "location", act: function () { sec = ""; draw(); } }].concat(D.SECTORS.map(function (s) { return { label: s.name, icon: sec === s.id ? "checkmark" : "location", act: function () { sec = s.id; draw(); } }; }), [{ label: "Sin sector", icon: "dismiss-circle", act: function () { sec = "none"; draw(); } }]));
    };
    var ps = S["case"] === "empty" ? [] : (q ? D.search(q, all) : all).filter(function (p) {
      if (!q && p.discontinued && !(p.stock > 0) && !f.gone) return false;
      for (var i = 0; i < FILTERS.length; i++) if (f[FILTERS[i][0]] && !FILTERS[i][2](p)) return false;
      if (sec === "none" && p.sector) return false; if (sec && sec !== "none" && p.sector !== sec) return false; return true; });
    F.page.querySelector(".st-psum").textContent = picking ? Object.keys(picked).length + " elegidos" : ps.length + " productos";
    var box = F.page.querySelector(".st-plist");
    box.innerHTML = !ps.length ? '<div class="empty"><div class="art">' + icon(S["case"] === "empty" ? "box" : "search") + "</div><h3>" + (S["case"] === "empty" ? "Sin productos" : "Sin resultados") + "</h3>" + (S["case"] === "empty" ? "<p>Salen de las listas.</p>" : '<button class="btn touch" data-a="clear">Sacar filtros</button>') + "</div>"
      : '<div class="p-list">' + ps.map(function (p) {
        return '<button class="p-row dp-prow" data-p="' + p.id + '">' + (picking ? '<input type="checkbox" class="dp-check" tabindex="-1"' + (picked[p.id] ? " checked" : "") + ">" : "") + D.thumb(p) +
          '<span class="grow"><span class="t1">' + esc(p.desc) + '</span><span class="t2">' + (p.sector ? esc(D.sector(p.sector).name) : "Sin sector") + (p.reserved ? " · " + icon("lock-closed") + p.reserved : "") + "</span></span>" +
          '<span class="dp-pq"><b class="num">' + (p.stock == null ? '<span class="tag">sin contar</span>' : qty(p.stock, p.unit)) + "</b>" + (p.low ? '<span class="tag warn">bajo</span>' : p.discontinued ? '<span class="tag bad">de baja</span>' : "") + "</span></button>";
      }).join("") + "</div>";
    FB2.iconize(box);
    var cl = box.querySelector("[data-a=clear]"); if (cl) cl.onclick = function () { q = ""; FB2.$("#q").value = ""; sec = ""; Object.keys(f).forEach(function (k) { f[k] = false; }); draw(); };
    FB2.$$("[data-p]", box).forEach(function (b) { b.onclick = function () {
      if (picking) { if (picked[b.dataset.p]) delete picked[b.dataset.p]; else picked[b.dataset.p] = 1; draw(); drawDock(); return; }
      open(D.product(b.dataset.p)); }; });
  }
  function drawDock() {
    if (!F.dock) return; var n = Object.keys(picked).length;
    F.dock.innerHTML = '<div class="dp-pdock"><button class="btn touch" data-a="cancel">Cancelar</button><button class="btn touch primary" data-a="set" data-net' + (n ? "" : " disabled") + ">" + icon("location") + "Poner sector" + (n ? " (" + n + ")" : "") + "</button></div>";
    FB2.iconize(F.dock);
    F.dock.querySelector("[data-a=cancel]").onclick = function () { location.search = ""; };
    F.dock.querySelector("[data-a=set]").onclick = function () { setSector(Object.keys(picked).map(D.product)); };
  }
  function setSector(list) {
    FB2.menu(null, [{ head: list.length === 1 ? "Sector" : "Sector de " + list.length }].concat(D.SECTORS.map(function (s) { return { label: s.name, icon: "location", act: function () { apply(s.id); } }; }), [{ label: "Sin sector", icon: "dismiss-circle", act: function () { apply(null); } }]));
    function apply(id) { var old = list.map(function (p) { return p.sector; }); list.forEach(function (p) { p.sector = id; }); picked = {}; draw(); drawDock();
      FB2.toast(list.length + (list.length === 1 ? " producto" : " productos") + ": " + (id ? D.sector(id).name : "sin sector"), { undo: function () { list.forEach(function (p, i) { p.sector = old[i]; }); draw(); } }); }
  }
  /* El stock del producto (09 · pantalla 2) */
  function open(p) {
    var L = FB2.sheet({ title: "Stock", body: "" });
    function render() {
      L.body.innerHTML = '<div class="st-p" style="margin-bottom:12px">' + D.thumb(p) + '<span class="dp-d"><b>' + esc(p.desc) + '</b><span class="t2">' + esc(p.brand) + "</span></span></div>" +
        '<div class="st-big"><span class="t2">' + (p.stock == null ? "Sin contar" : "Hay") + "</span><b>" + (p.stock == null ? (p.entered ? "Entraron " + p.entered : "—") : qty(p.stock, p.unit)) + "</b>" + (p.reserved && p.stock != null ? '<span class="t2">' + (p.stock - p.reserved) + " libres · " + p.reserved + " apartados</span>" : "") + "</div>" +
        '<div class="dp-tags" style="margin:10px 0">' + DEP.stockMarks(p).replace(/<span class="tag">[^]*?Sin contar[^<]*<\/span>/, "") + "</div>" +
        (p.id === "plugs" ? '<div class="msgbar bad" style="margin-bottom:10px">' + icon("warning") + '<span class="grow">2 vendidos sin stock.</span></div>' : "") +
        (p.discontinued ? '<div class="msgbar warn" style="margin-bottom:10px">' + icon("dismiss-circle") + '<span class="grow">Dado de baja: se vende hasta 0.</span></div>' : "") +
        '<div class="p-list" style="box-shadow:none;border:1px solid var(--stroke-3)">' +
        '<button class="p-row dp-prow" data-a="sec"' + (FB2.can("Contar stock") ? "" : " disabled") + ">" + icon("location") + '<span class="grow"><span class="t2">Sector</span><span class="t1">' + (p.sector ? esc(D.sector(p.sector).name) : "Sin sector") + "</span></span>" + (FB2.can("Contar stock") ? icon("chevron-right", "dp-chev") : "") + "</button>" +
        '<button class="p-row dp-prow" data-a="min"' + (FB2.can("Cambiar los datos de un producto") ? "" : " disabled") + ">" + icon("arrow-trending-down") + '<span class="grow"><span class="t2">Mínimo</span><span class="t1">' + (p.min ? qty(p.min, p.unit) : "Sin mínimo") + "</span></span>" + (FB2.can("Cambiar los datos de un producto") ? icon("chevron-right", "dp-chev") : "") + "</button>" +
        '<button class="p-row dp-prow" data-a="hist">' + icon("history") + '<span class="grow t1">Historia</span>' + icon("chevron-right", "dp-chev") + "</button></div>" +
        (p.reserved ? '<button class="btn touch" style="width:100%;margin-top:10px" data-go="customer-orders">' + icon("lock-closed") + "Ver el pedido</button>" : "");
      FB2.iconize(L.body); FB2.wireGo(L.body);
      L.body.querySelector("[data-a=hist]").onclick = function () { FB2.openStockHistory(p); };
      L.body.querySelector("[data-a=sec]").onclick = function () { if (FB2.offline()) { FB2.toast("Necesita conexión", { kind: "warn" }); return; } setSector([p]); };
      L.body.querySelector("[data-a=min]").onclick = function () { if (FB2.offline()) { FB2.toast("Necesita conexión", { kind: "warn" }); return; }
        var d = FB2.dialog({ title: "Mínimo", body: '<div class="input touch"><input id="mn" inputmode="numeric" value="' + (p.min || "") + '" placeholder="Sin mínimo"><span class="t2">' + p.unit + "</span></div>", foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-a="ok">Guardar</button>' });
        d.el.querySelector("[data-a=ok]").onclick = function () { var old = p.min, v = d.el.querySelector("#mn").value.trim(); p.min = v ? Number(v) : null; d.close(); render(); draw(); FB2.toast("Mínimo guardado", { undo: function () { p.min = old; render(); draw(); } }); }; };
    }
    if (adjust) {
      var ft = FB2.h('<footer class="sheet-f"><button class="btn" data-a="take" data-net>' + icon("subtract-circle") + 'Sacar N</button><button class="btn primary" data-a="have" data-net>' + icon("number-symbol") + "Hay N</button></footer>");
      L.el.appendChild(ft);
      ft.querySelector("[data-a=have]").onclick = function () { FB2.openStockAdjust({ p: p, mode: "have", onDone: function () { render(); draw(); } }); };
      ft.querySelector("[data-a=take]").onclick = function () { FB2.openStockAdjust({ p: p, mode: "take", onDone: function () { render(); draw(); } }); };
    }
    render();
  }
})();
