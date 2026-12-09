/* Versión 2 · Catálogo → Productos en el celular (07 · pantallas 1, 2 y 8). La lista; al tocar un producto, su ficha
   ocupa la pantalla y «atrás» vuelve a la lista, a donde estaba. Lo de la ficha que no es el margen, en su «…». */
(function () {
  "use strict";
  var D = window.D2, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var costs = FB2.can("Ver costos"), margins = FB2.can("Cambiar márgenes"), edit = FB2.can("Cambiar los datos de un producto");
  var F, q = "", filt = { noPrice: false, gone: false, noPhoto: false };

  FB2.screen({
    id: "products", part: "catalog", tab: "products", title: "Productos", icon: "box",
    cases: [["selected", "Ficha abierta"], ["offer", "Ficha en oferta"], ["empty", "Catálogo vacío"]],
    dots: function () { return [
      { label: "Sin precio", icon: "filter", act: function () { toggle("noPrice"); } },
      { label: "Dados de baja", icon: "dismiss-circle", act: function () { toggle("gone"); } },
      { label: "Sin foto", icon: "image-off", act: function () { toggle("noPhoto"); } },
      { label: "Armar un combo", icon: "box-multiple", perm: "Cambiar los datos de un producto", net: true, act: function () {} }]; },
    render: function (f) { F = f; build(); }
  });
  function build() {
    F.page.innerHTML = '<div class="pp-find"><div class="input touch">' + icon("search") + '<input id="q" placeholder="Buscar" autocomplete="off"></div><button class="btn touch icon" data-a="scan" aria-label="Escanear">' + icon("barcode-scanner", "ic-24") + "</button></div>" +
      '<div class="pp-chips hidden-scroll"></div><div class="pp-sum t2"></div><div class="pp-list"></div>';
    FB2.iconize(F.page);
    var qi = FB2.$("#q"); qi.oninput = function () { clearTimeout(qi._t); qi._t = setTimeout(function () { q = qi.value; draw(); }, 150); };
    FB2.$("[data-a=scan]").onclick = function () { FB2.scanner({ purpose: "Productos", onRead: function (c) { var p = D.BARCODES[c]; if (p) openCard(p.id); else FB2.toast("Ningún producto tiene " + c, { kind: "warn" }); } }); };
    draw();
    if (S["case"] === "selected") openCard("plugs"); if (S["case"] === "offer") openCard("paint");
    var askP = new URLSearchParams(location.search).get("p"); if (askP && D.product(askP)) openCard(askP);   // ?p=<id> abre esa ficha
  }
  function toggle(k) { filt[k] = !filt[k]; if (k === "noPrice" && filt.noPrice) filt.gone = false; if (k === "gone" && filt.gone) filt.noPrice = false; draw(); }
  function draw() {
    var chips = F.page.querySelector(".pp-chips");
    chips.innerHTML = [["noPrice", "Sin precio"], ["gone", "Dados de baja"], ["noPhoto", "Sin foto"]].map(function (c) { return '<button class="pr-chip" data-f="' + c[0] + '" aria-pressed="' + filt[c[0]] + '">' + (filt[c[0]] ? icon("checkmark", "ic-16") : "") + c[1] + "</button>"; }).join("");
    FB2.iconize(chips); FB2.$$("[data-f]", chips).forEach(function (b) { b.onclick = function () { toggle(b.dataset.f); }; });
    var ps = S["case"] === "empty" ? [] : (q ? D.search(q) : D.PRODUCTS.slice().sort(function (a, b) { return a.desc.localeCompare(b.desc); })).filter(function (p) {
      if (filt.noPrice && p.p != null) return false; if (filt.gone ? !p.discontinued : p.discontinued && !(p.stock > 0)) return false; if (filt.noPhoto && p.photo) return false; return true; });
    F.page.querySelector(".pp-sum").textContent = D.PRODUCTS.length + " productos · " + D.PRODUCTS.filter(function (p) { return p.p == null; }).length + " sin precio";
    var list = F.page.querySelector(".pp-list");
    list.innerHTML = !ps.length ? '<div class="empty"><div class="art">' + icon(S["case"] === "empty" ? "box" : "search") + "</div><h3>" + (S["case"] === "empty" ? "Sin productos" : "Sin resultados") + "</h3>" + (S["case"] === "empty" ? '<button class="btn touch" data-go="price-lists">Ir a Listas</button>' : "") + "</div>"
      : '<div class="p-list">' + ps.map(function (p) {
        return '<button class="p-row" data-p="' + p.id + '" style="width:100%;border-left:0;border-right:0;border-top:0;text-align:left">' + D.thumb(p) + '<span class="grow"><span class="t1">' + esc(p.desc) + '</span><span class="t2">' + esc(p.brand) + " · " + (p.kind ? (p.kind === "combo" ? "Combo" : "Servicio") : p.stock == null ? "sin contar" : FB2.qty(p.stock, p.unit)) + (p.low ? " · bajo" : "") + '</span></span><span class="pp-p"><b class="money">' + (p.p != null ? money(p.p) : '<span class="pr-np">' + (p.noCost ? "sin costo" : "sin precio") + "</span>") + "</b>" + (costs && p.m != null ? '<span class="t2">' + p.m + " %</span>" : "") + "</span></button>";
      }).join("") + "</div>";
    FB2.iconize(list); FB2.wireGo(list);
    FB2.$$("[data-p]", list).forEach(function (b) { b.onclick = function () { openCard(b.dataset.p); }; });
  }
  function openCard(id) {
    var p = D.product(id);
    var l = FB2.sheet({ title: "", full: true, back: true, headExtra: '<button class="p-ib" data-a="dots" aria-label="Más">' + icon("more-horizontal") + "</button>", body: "" });
    l.el.classList.add("pp-card");
    function render() {
      var c = costs ? D.calc(p) : null;
      var html = '<div class="pp-photo">' + (p.photo ? '<img src="' + D.photoSrc(p) + '" alt="">' : '<span>' + icon("image-off", "ic-32") + "Sin foto</span>") + "</div>" +
        '<div class="pr-tags" style="margin-top:12px">' + (p.discontinued ? '<span class="tag bad">Dado de baja</span>' : "") + (p.offer ? '<span class="tag warn">' + icon("star") + "Oferta hasta 31/12</span>" : "") + (p.reserved ? '<span class="tag info">' + icon("lock-closed") + p.reserved + " apartados</span>" : "") + "</div>" +
        '<h2 class="pp-t">' + esc(p.desc) + '</h2><p class="t2">' + esc(p.brand) + " · " + esc(p.code) + (p.barcode ? " · " + p.barcode : "") + "</p>" +
        '<div class="pp-price"><span class="t2">Precio</span><b class="money">' + (p.p != null ? money(p.p) : "sin precio") + "</b>" + (costs && p.m != null ? '<span class="t2">' + p.m + " % · costo " + money(p.c) + "</span>" : "") + "</div>";
      if (margins && !p.kind) html += '<div class="pp-quick hidden-scroll">' + D.QUICK.map(function (m) { var pr = p.c != null ? D.calc(p, m).price : null; return '<button class="pr-m" data-m="' + m + '" aria-pressed="' + (p.m === m) + '"><b>' + m + ' %</b><span class="money">' + (pr ? money(pr) : "—") + "</span></button>"; }).join("") + '<button class="pr-m" data-a="other"><b>Otro</b><span class="money">%</span></button></div>';
      if (c) html += '<details class="pp-how"><summary>' + icon("calculator") + "<span>Así se calcula</span>" + icon("chevron-down", "ic-16") + '</summary><div class="pr-calc"><div><span>Costo</span><span></span><b>' + D.cents(c.cost) + "</b></div><div><span>× margen " + c.margin + ' %</span><span></span><b>' + D.cents(c.withM) + "</b></div><div><span>× IVA " + c.vat + ' %</span><span></span><b>' + D.cents(c.withVat) + '</b></div><div><span>+ redondeo</span><span></span><b>' + D.cents(c.rounding) + '</b></div><div class="tot"><span>Precio</span><span></span><b>' + money(c.price) + "</b></div></div></details>";
      if (!p.kind) html += '<div class="pp-grid">' + [["Stock", p.stock == null ? "Sin contar" : FB2.qty(p.stock, p.unit)], ["Sector", p.sector ? D.sector(p.sector).name : "Sin sector"], ["Mínimo", p.min ? FB2.qty(p.min, p.unit) : "—"], ["Viene de a", p.pack ? p.pack + " un." : "—"]].concat(D.abc(p.id) ? [["Letra para contar", D.abc(p.id) + " · " + D.ABC_EVERY[D.abc(p.id)]]] : []).map(function (x) { return '<div><span class="t2">' + x[0] + "</span><b>" + esc(x[1]) + "</b></div>"; }).join("") + "</div>";
      if (costs && (p.s || []).length) html += '<div class="p-section">Proveedores</div><div class="p-list">' + p.s.map(function (s) { var Sx = D.SUPPLIERS[s.sid]; return '<div class="p-row">' + icon(s.inUse ? "checkmark-circle-f" : "circle") + '<span class="grow"><span class="t1">' + esc(Sx.name) + '</span><span class="t2">Lista ' + Sx.list + (s.manual ? " · a mano" : "") + '</span></span><b class="money">' + money(s.cost) + "</b></div>"; }).join("") + "</div>";
      l.body.innerHTML = html; FB2.iconize(l.body);
      FB2.$$("[data-m]", l.body).forEach(function (b) { b.onclick = function () { var old = p.m, oldP = p.p; p.m = +b.dataset.m; p.p = D.calc(p, p.m).price; render(); draw(); FB2.toast("Margen " + p.m + " %", { undo: function () { p.m = old; p.p = oldP; render(); draw(); } }); }; });
    }
    render();
    l.el.querySelector("[data-a=dots]").onclick = function (e) { FB2.menu(e.currentTarget, [
      { label: "Sacar la foto", icon: "camera", perm: "Cambiar los datos de un producto", act: function () {} },
      { label: "Elegir de la galería", icon: "image", perm: "Cambiar los datos de un producto", act: function () {} },
      { label: "Código de barras", icon: "barcode-scanner", perm: "Cambiar los datos de un producto", act: function () { FB2.scanner({ onRead: function (c) { FB2.toast("Código " + c + " cargado", { undo: function () {} }); } }); } },
      { label: "Unidad e IVA", icon: "receipt", perm: "Cambiar los datos de un producto", act: function () {} },
      { label: "Hay N", icon: "add-circle", perm: "Ajustar stock", net: true, act: function () { adjust("have"); } },
      { label: "Sacar N", icon: "subtract-circle", perm: "Ajustar stock", net: true, act: function () { adjust("take"); } },
      { label: "Historia del stock", icon: "history", act: function () { FB2.openStockHistory(p); } },
      { label: "Mínimo y «Viene de a N»", icon: "box-checkmark", perm: "Cambiar los datos de un producto", net: true, act: function () {} },
      { label: "Sector", icon: "location", perm: "Contar stock", net: true, act: function () {} },
      { label: "Sacar el margen", icon: "subtract-circle", perm: "Cambiar márgenes", act: function () {} },
      { label: "Unir con…", icon: "copy", perm: "Unir productos", net: true, act: function () { FB2.openMerge({ a: p.id }); } }].concat((p.s || []).length > 1 ? [
      { label: "Separar…", icon: "arrow-split", perm: "Unir productos", net: true, act: function () { FB2.openUnmerge({ pid: p.id }); } }] : []).concat([
      { label: "Historia", icon: "history", net: true, act: function () { FB2.openHistory({ pid: p.id }); } }])); };
    function adjust(mode) { FB2.openStockAdjust({ p: p, mode: mode, onDone: function () { render(); draw(); } }); }
  }
})();
