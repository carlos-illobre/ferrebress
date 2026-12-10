/* Depósito → Stock en el celular (09 · pantalla 1). La lista con cuánto hay de cada producto; los filtros en una
   fila que se corre, el del sector aparte; abajo, buscar y escanear. Tocar un producto abre su ficha en la parte
   de stock (pantalla 2), con «Hay N», «Sacar N» (3) y la historia (4). Con «Contar stock», «Elegir varios» en el «…»
   de la pantalla para ponerles un sector.
   Estados: ?stock=list|loading|empty · ?open=<id> · ?sin=… (permisos) · ?adjust=ok|race|fail. */
(function () {
  "use strict";
  var D = window.DEPOT, PD = window.PD;
  var scenario = D.q.get("stock") || "list";
  var TOTAL = 2318;
  var FILTERS = [
    { id: "low", name: "Stock bajo", total: 12, test: function (p) { return D.isLow(p); } },
    { id: "uncounted", name: "Sin contar", total: 187, test: function (p) { return p.stock == null; } },
    { id: "reserved", name: "Con apartados", total: 6, test: function (p) { return p.reserved > 0; } },
    { id: "gone", name: "Dados de baja con stock", total: 9, test: function (p) { return p.gone && (p.stock > 0 || p.entered > 0); } }
  ];
  var S = { filters: {}, sector: D.q.get("sector") || "all", text: "", picking: false, picked: {} };
  if (D.q.get("filter")) S.filters[D.q.get("filter")] = true;

  PD.scaffold({
    head: PD.MORE_BTN,
    bar: '<div data-bar>' + PD.searchBar("st-q", "Buscá un producto", { scan: true }) + "</div>",
    main: '<div class="dp-chips" data-chips></div><div class="dp-count" data-count></div><div data-list></div>'
  });

  var FB, $, $$, search;
  function canSector() { return D.can("countStock"); }
  function anyFilter() { return S.sector !== "all" || Object.keys(S.filters).some(function (k) { return S.filters[k]; }); }
  function visible() {
    var on = Object.keys(S.filters).filter(function (k) { return S.filters[k]; });
    return D.products.filter(function (p) {
      if (!D.matches(p, S.text)) return false;
      if (S.sector === "none" && p.sector) return false;
      if (S.sector !== "all" && S.sector !== "none" && p.sector !== S.sector) return false;
      return on.every(function (id) { return FILTERS.filter(function (f) { return f.id === id; })[0].test(p); });
    });
  }
  function renderChips() {
    var c = $("[data-chips]"), sec = S.sector === "all" ? null : S.sector === "none" ? "Sin sector" : D.sector(S.sector).name;
    c.innerHTML = '<button class="chip' + (sec ? " is-selected" : "") + '" data-f="sector">' + FB.icon("layout-grid", "icon-s") + (sec ? FB.esc(sec) + FB.icon("x", "icon-s x") : "Sector" + FB.icon("chevron-down", "icon-s")) + "</button>" +
      FILTERS.map(function (f) { return '<button class="chip' + (S.filters[f.id] ? " is-selected" : "") + '" data-f="' + f.id + '">' + f.name + ' <span class="n">' + f.total + "</span></button>"; }).join("");
    FB.decorate(c);
    $$("[data-f]", c).forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.dataset.f;
        if (k === "sector") { if (S.sector !== "all") { S.sector = "all"; render(); } else pickSectorFilter(); return; }
        S.filters[k] = !S.filters[k]; render();
      });
    });
  }
  function pickSectorFilter() {
    var items = D.sectors.map(function (s) { return { value: s.id, label: s.name, icon: "layout-grid" }; }).concat([{ value: "none", label: "Sin sector", sub: D.noSector + " productos", icon: "ban" }]);
    PD.pickFrom({ title: "Filtrar por sector", icon: "layout-grid", search: "Buscá el sector", items: items, onPick: function (it) { S.sector = it.value; render(); } });
  }
  function renderCount() {
    var c = $("[data-count]");
    if (scenario !== "list") { c.innerHTML = ""; return; }
    var n = visible().length;
    c.innerHTML = S.picking ? "Tocá los que van al mismo sector" : anyFilter() || S.text ? "<b>" + n + "</b> en lo que bajó" : FB.thousands(TOTAL) + ' productos <button class="help-q" data-help="#help-stock" data-help-title="Stock">?</button>';
    FB.decorate(c);
  }
  function renderList() {
    var el = $("[data-list]");
    if (scenario === "loading") {
      el.innerHTML = '<div class="list">' + Array.apply(null, Array(7)).map(function () { return '<div class="item has-thumb"><span class="skeleton" style="width:48px;height:48px;border-radius:12px"></span><div class="main"><span class="skeleton" style="height:14px;width:80%"></span><span class="skeleton" style="height:11px;width:50%;margin-top:4px"></span></div><span class="skeleton" style="width:44px;height:18px"></span></div>'; }).join("") + '</div><div class="dp-more"><span class="spinner" style="width:14px;height:14px;border-width:2px"></span>Trayendo el stock…</div>';
      return;
    }
    if (scenario === "empty") {
      el.innerHTML = PD.empty("package", "Todavía no hay productos", "Aparecen al subir una lista de precios.", '<button class="btn btn-dark" data-go="price-lists">' + FB.icon("file-text", "icon-s") + "Ir a Listas</button>");
      FB.decorate(el); return;
    }
    var rows = visible();
    if (!rows.length) {
      var what = [];
      if (S.text) what.push("«" + FB.esc(S.text) + "»");
      Object.keys(S.filters).forEach(function (k) { if (S.filters[k]) what.push("«" + FILTERS.filter(function (f) { return f.id === k; })[0].name + "»"); });
      if (S.sector !== "all") what.push(S.sector === "none" ? "«Sin sector»" : "«" + D.sector(S.sector).name + "»");
      el.innerHTML = PD.empty("search-x", "Nada con " + what.join(" y "), "Probá con otra palabra o escanealo.",
        '<div class="row-flex" style="justify-content:center;flex-wrap:wrap">' + (S.text ? '<button class="btn" data-act="clear-text">Sacar la búsqueda</button>' : "") + (anyFilter() ? '<button class="btn" data-act="clear-filters">' + FB.icon("filter-x", "icon-s") + "Sacar los filtros</button>" : "") + "</div>");
      FB.decorate(el);
      var b;
      if ((b = $('[data-act="clear-text"]', el))) b.addEventListener("click", function () { search.set(""); });
      if ((b = $('[data-act="clear-filters"]', el))) b.addEventListener("click", function () { S.filters = {}; S.sector = "all"; render(); });
      return;
    }
    var order = D.sectors.map(function (s) { return s.id; }).concat([null]);
    var html = "";
    order.forEach(function (sid) {
      var g = rows.filter(function (p) { return (p.sector || null) === sid; });
      if (!g.length) return;
      if (S.sector === "all") html += '<div class="dp-grp">' + (sid ? FB.esc(D.sector(sid).name) : "Sin sector") + "</div>";
      html += '<div class="list">' + g.map(function (p) {
        return PD.row(p, { sector: S.sector === "all" ? false : undefined, pick: S.picking, cls: (S.picked[p.id] ? "is-picked" : "") + (p.fresh ? " is-fresh" : "") });
      }).join("") + "</div>";
    });
    el.innerHTML = html + (anyFilter() || S.text ? "" : '<div class="dp-more" data-more>' + FB.icon("arrow-up-down", "icon-s") + "Se ven " + rows.length + " de " + FB.thousands(TOTAL) + " · al bajar, siguen</div>");
    rows.forEach(function (p) { delete p.fresh; });
    FB.decorate(el);
    $$("[data-pid]", el).forEach(function (b) { b.addEventListener("click", function () { if (S.picking) toggle(b); else PD.openStock(b.dataset.pid, { back: "Stock", onChange: function () { renderList(); } }); }); });
  }
  function toggle(b) {
    var id = b.dataset.pid; if (S.picked[id]) delete S.picked[id]; else S.picked[id] = true;
    b.classList.toggle("is-picked", !!S.picked[id]); FB.vibrate(8); renderBar();
  }
  /* La barra de abajo: buscar y escanear o, eligiendo varios, cuántos y «Ponerles un sector» */
  function renderBar() {
    var bar = $("[data-bar]"); if (!bar) return;
    var sel = $("[data-sel]", bar);
    if (!S.picking) { if (sel) sel.remove(); $(".dp-ab", bar).hidden = false; return; }
    $(".dp-ab", bar).hidden = true;
    var n = Object.keys(S.picked).length;
    if (!sel) { sel = FB.h('<div class="dp-ab" data-sel><div class="dp-ab-sel"><span class="grow" data-n></span><button class="btn btn-plain" data-act="unpick">Cancelar</button></div><button class="btn btn-primary lg block" data-act="put" data-net>' + FB.icon("layout-grid", "icon") + "Ponerles un sector</button></div>"); bar.appendChild(sel); FB.decorate(sel);
      $('[data-act="unpick"]', sel).addEventListener("click", function () { S.picking = false; S.picked = {}; render(); });
      $('[data-act="put"]', sel).addEventListener("click", putSector); }
    $("[data-n]", sel).textContent = n ? n + (n === 1 ? " elegido" : " elegidos") : "Ninguno elegido";
    $('[data-act="put"]', sel).disabled = !n;
  }
  function putSector() {
    var ids = Object.keys(S.picked); if (!ids.length || FB.offline()) return;
    PD.pickSector({ title: "Ponerles un sector", subtitle: ids.length + (ids.length === 1 ? " elegido" : " elegidos"), intro: "Pasan todos al que elijas; el que tenía otro, cambia.", onPick: function (sec) {
      var prev = {}; ids.forEach(function (id) { var p = D.prod(id); prev[id] = p.sector; p.sector = sec ? sec.id : null; p.fresh = true; });
      S.picking = false; S.picked = {}; render();
      FB.toast(ids.length + (ids.length === 1 ? " producto" : " productos") + (sec ? " en " + sec.name : " «Sin sector»"), { ok: true, undo: function () { ids.forEach(function (id) { D.prod(id).sector = prev[id]; }); render(); } });
    } });
  }
  function screenMenu() {
    FB.menu({ title: "Stock", items: [
      { icon: "layout-grid", label: "Filtrar por sector", onClick: pickSectorFilter },
      // 09 · R11.2, 16 · R10.1: los sectores, para cualquiera, sin «Conteos»
      { icon: "layers", label: "Los sectores", sub: "En el orden en que se recorre el local", onClick: function () { FB.go("sectors", null, "from=stock"); } },
      canSector() ? { icon: "list-checks", label: "Elegir varios", sub: "Para ponerles un sector", onClick: function () { S.picking = true; S.picked = {}; render(); } } : null,
      anyFilter() ? { icon: "filter-x", label: "Sacar los filtros", onClick: function () { S.filters = {}; S.sector = "all"; render(); } } : null
    ] });
  }
  function scan() {
    FB.scanner({ title: "Escanear", onCode: function (code) {
      var p = code === "7790001000017" ? D.prod("hammer") : code === "7790001000031" ? D.prod("plugs") : code === "7790001000116" ? D.prod("lamp") : code === "7790001000093" ? D.prod("bits") : null;
      if (!p) return { name: "Ningún producto tiene el código " + code, tone: "error", sub: "Probá de nuevo o buscalo por palabras" };
      setTimeout(function () { PD.openStock(p.id, { back: "Stock", onChange: function () { renderList(); } }); }, 700);
      return { name: p.desc, sub: p.stock == null ? "sin contar" : "Hay " + FB.qty(p.stock, p.unit) };
    } });
  }
  function render() { renderChips(); renderCount(); renderList(); renderBar(); }

  document.addEventListener("fb:ready", function () {
  document.body.insertAdjacentHTML("afterbegin", '<template id="help-stock"><p>Busca por descripción, marca o código.</p><p>Los filtros se suman; tocar uno de nuevo lo saca.</p><p>Van agrupados por sector, en el orden en que se recorre el local; los «Sin sector», al final.</p>' + (window.DEPOT.can("countStock") ? "<p>Con «Contar stock»: «Elegir varios», en el «…», para ponerles un sector.</p>" : "") + "</template>");
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    search = PD.wireSearch("st-q", function (t) { S.text = t; renderCount(); renderList(); });
    $('[data-act="scan"]').addEventListener("click", scan);
    $('[data-act="screen-more"]').addEventListener("click", screenMenu);
    render();
    var sc = FB.$(".ph-scroll");
    if (sc) sc.addEventListener("scroll", function () {
      var more = $("[data-more]");
      if (more && !more.dataset.busy && sc.scrollTop + sc.clientHeight > sc.scrollHeight - 40) {
        more.dataset.busy = "1"; more.innerHTML = '<span class="spinner" style="width:14px;height:14px;border-width:2px"></span>Trayendo los que siguen…';
        setTimeout(function () { more.innerHTML = FB.icon("circle-check", "icon-s") + "En la maqueta no hay más"; FB.decorate(more); }, 900);
      }
    }, { passive: true });
    var openId = D.q.has("open") ? D.q.get("open") : scenario === "list" ? "hammer" : "";
    if (openId && openId !== "none") setTimeout(function () { PD.openStock(openId, { back: "Stock", onChange: renderList }); }, 250);
    PD.state("stock", "La lista", "stock", [["list", "Con productos"], ["loading", "Cargando"], ["empty", "Sin ningún producto"]]);
    D.permState([["adjustStock", "Sin «Ajustar stock» (no ve Hay N ni Sacar N)"], ["countStock,adjustStock,editProducts", "Solo mirar (sin permisos de Depósito)"]]);
    PD.state("adjust", "Al guardar un ajuste", "adjust", [["ok", "Se guarda"], ["race", "Otra persona lo cambió recién"], ["fail", "Falla y se reintenta"]]);
  });
})();
