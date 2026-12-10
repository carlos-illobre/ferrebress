/* Depósito → Stock (09 · pantalla 1). La lista de los productos con cuánto hay; abre la parte de stock de
   la ficha (pantalla 2) con «Hay N», «Sacar N» (3) y la historia (4), que están en depot.js.
   Estados: ?stock=list|empty|loading, ?sin=… (permisos), ?adjust=race|fail (al guardar un ajuste). */
(function () {
  "use strict";
  var D = window.DEPOT;
  var scenario = D.q.get("stock") || "list";
  var TOTAL = 2318;
  var FILTERS = [
    { id: "low", name: "Stock bajo", key: "1", total: 12, test: function (p) { return D.isLow(p); } },
    { id: "uncounted", name: "Sin contar", key: "2", total: 187, test: function (p) { return p.stock == null; } },
    { id: "reserved", name: "Con apartados", key: "3", total: 6, test: function (p) { return p.reserved > 0; } },
    { id: "gone", name: "Dados de baja con stock", key: "4", total: 9, test: function (p) { return p.gone && (p.stock > 0 || p.entered > 0); } }
  ];
  var S = { filters: {}, sector: D.q.get("sector") || "all", text: "", selected: {} };
  if (D.q.get("filter")) S.filters[D.q.get("filter")] = true;

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  // 09 · R11.2, 16 · R10.1: «Los sectores» en «Otras cosas» de Stock, para cualquiera, sin «Conteos»
  tpl.innerHTML = '<button hidden data-dots-item data-dots-label="Los sectores" class="btn sm btn-plain" data-act="sectors"><i class="icon-s" data-icon="layers"></i>Los sectores</button>';
  var main = document.createElement("main"); main.id = "screen";
  // 09 · pantalla 2: la pantalla dividida, la lista a la izquierda y la ficha del producto al costado
  main.innerHTML =
    '<div class="st-split">' +
    '<div class="dp-list">' +
    '  <div class="dp-top">' +
    '    <label class="search lg" for="st-q"><i class="icon" data-icon="search"></i><input id="st-q" data-key="B" placeholder="Buscá un producto" autocomplete="off" spellcheck="false"><span class="hint">↑ ↓</span></label>' +
    '    <button class="btn btn-dark scan-btn" data-act="scan" data-key="E"><i class="icon" data-icon="scan-barcode"></i>Escanear</button>' +
    "  </div>" +
    '  <div class="dp-bar"><span class="dp-chipsel"><i class="icon-s" data-icon="layout-grid"></i><select id="st-sector" class="select" data-key="R" aria-label="Sector"></select></span><div class="chips" data-chips></div>' +
    '    <button class="help-q" data-help="#help-stock" data-help-title="Stock" aria-label="Cómo se usa">?</button><span class="spacer"></span><span class="quiet" data-total></span></div>' +
    '  <template id="help-stock"><p>Busca por descripción, marca o código, y filtra mientras escribís. <span class="key-only"><b>↑ ↓</b> recorren y <b>Enter</b> abre el stock del producto.</span><span class="mouse-only">Tocá uno para ver su stock.</span></p><p>Los filtros se suman; tocar uno de nuevo lo saca.</p><p>Van agrupados por sector, en el orden en que se recorre el local; los «Sin sector», al final.</p><p data-help-sel>Con «Contar stock»: <span class="key-only"><b>Espacio</b> tilda</span><span class="mouse-only">tildá</span> varios para ponerles un sector.</p></template>' +
    '  <div class="table-wrap" data-wrap><table class="table dense"><thead><tr data-head></tr></thead><tbody data-body></tbody></table><div data-foot></div></div>' +
    '  <div data-selbar></div>' +
    "</div>" +
    '<aside class="card st-pane" data-pane data-dots-card aria-label="El stock del producto"></aside>' +
    "</div>";
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  var FB, $, $$;
  function canSector() { return D.can("countStock"); }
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
    $("[data-chips]").innerHTML = FILTERS.map(function (f) {
      return '<button class="chip' + (S.filters[f.id] ? " is-selected" : "") + '" data-f="' + f.id + '" data-key="' + f.key + '">' + (S.filters[f.id] ? FB.icon("check", "icon-s") : "") + f.name + ' <span class="n">' + f.total + "</span></button>";
    }).join("");
    FB.decorate($("[data-chips]"));
    $$("[data-f]").forEach(function (b) { b.addEventListener("click", function () { S.filters[b.dataset.f] = !S.filters[b.dataset.f]; renderAll(); }); });
  }
  function renderHead() {
    $("[data-head]").innerHTML = (canSector() ? '<th class="chk"><label class="check"><input type="checkbox" data-all aria-label="Elegir todos los que se ven"></label></th>' : "") +
      '<th>Producto</th><th></th><th class="r">Hay</th><th class="go"></th>';
    var all = $("[data-all]");
    if (all) all.addEventListener("change", function () { visible().forEach(function (p) { if (all.checked) S.selected[p.id] = true; else delete S.selected[p.id]; }); renderRows(); renderSel(); });
  }
  function renderRows() {
    var rows = visible(), body = $("[data-body]"), foot = $("[data-foot]");
    var anyFilter = S.text || S.sector !== "all" || Object.keys(S.filters).some(function (k) { return S.filters[k]; });
    var cols = canSector() ? 5 : 4;
    if (scenario === "loading") {
      body.innerHTML = Array.apply(null, Array(9)).map(function () {
        return "<tr>" + (canSector() ? '<td class="chk"></td>' : "") + '<td><div style="display:flex;gap:12px;align-items:center"><span class="skeleton" style="width:40px;height:40px;border-radius:10px"></span><span style="display:grid;gap:6px"><span class="skeleton" style="width:260px;height:12px"></span><span class="skeleton" style="width:150px;height:10px"></span></span></div></td><td><span class="skeleton" style="width:90px;height:20px;display:inline-block;border-radius:99px"></span></td><td class="r"><span class="skeleton" style="width:56px;height:14px;display:inline-block"></span></td><td></td></tr>';
      }).join("");
      foot.innerHTML = '<div class="load-more"><span class="spinner" style="width:14px;height:14px;border-width:2px"></span></div>';
      return;
    }
    if (scenario === "empty") {
      body.innerHTML = '<tr><td colspan="' + cols + '" style="border:0"><div class="empty"><div class="badge">' + FB.icon("package", "icon-xl") + '</div><div class="t-section">Todavía no hay productos <button class="help-q" data-help="Salen de las listas de precios de los proveedores." aria-label="Por qué está vacía">?</button></div><button class="btn btn-dark" data-go="price-lists">' + FB.icon("file-text", "icon-s") + "Ir a Listas</button></div></td></tr>";
      foot.innerHTML = ""; return;
    }
    if (!rows.length) {
      var what = [];
      if (S.text) what.push("«" + FB.esc(S.text) + "»");
      Object.keys(S.filters).forEach(function (k) { if (S.filters[k]) what.push("«" + FILTERS.filter(function (f) { return f.id === k; })[0].name + "»"); });
      if (S.sector !== "all") what.push(S.sector === "none" ? "«Sin sector»" : "el sector «" + D.sector(S.sector).name + "»");
      body.innerHTML = '<tr><td colspan="' + cols + '" style="border:0"><div class="empty"><div class="badge">' + FB.icon("search", "icon-xl") + '</div><div class="t-section">Ningún producto con ' + what.join(" y ") + '</div><div style="display:flex;gap:8px">' +
        (S.text ? '<button class="btn" data-act="clear-text">Sacar la búsqueda</button>' : "") + (anyFilter && (S.sector !== "all" || Object.keys(S.filters).some(function (k) { return S.filters[k]; })) ? '<button class="btn" data-act="clear-filters">Sacar los filtros</button>' : "") + "</div></div></td></tr>";
      foot.innerHTML = "";
      var ct = $('[data-act="clear-text"]'); if (ct) ct.addEventListener("click", function () { S.text = ""; $("#st-q").value = ""; renderAll(); $("#st-q").focus(); });
      var cf = $('[data-act="clear-filters"]'); if (cf) cf.addEventListener("click", function () { S.filters = {}; S.sector = "all"; $("#st-sector").value = "all"; renderAll(); });
      return;
    }
    var marked = FB.marked(), markedId = marked && marked.dataset ? marked.dataset.pid : null;
    // 1.5: agrupados por sector, en el orden en que se recorre el local; los «Sin sector», al final (09 · R3.6)
    var order = {}; D.sectors.forEach(function (s, i) { order[s.id] = i; });
    rows = rows.slice().sort(function (a, b) { var x = a.sector ? order[a.sector] : 99, y = b.sector ? order[b.sector] : 99; return x - y || a.desc.localeCompare(b.desc, "es"); });
    var lastSec = "-";
    body.innerHTML = rows.map(function (p) {
      var sec = D.sector(p.sector), head = "";
      if ((p.sector || "") !== lastSec) { lastSec = p.sector || ""; head = '<tr class="group-row"><td colspan="' + cols + '">' + (sec ? sec.name : "Sin sector") + "</td></tr>"; }
      return head + '<tr data-row data-pid="' + p.id + '" class="' + (S.selected[p.id] ? "is-selected" : "") + (p.id === markedId ? " is-marked" : "") + (p.id === S.open ? " is-open" : "") + (p.fresh ? " fade-in" : "") + '">' +
        (canSector() ? '<td class="chk"><label class="check" data-stop><input type="checkbox" data-sel' + (S.selected[p.id] ? " checked" : "") + ' aria-label="Elegir"></label></td>' : "") +
        '<td class="prod">' + D.prodCell(p) + '</td><td><div class="dp-marks" style="justify-content:flex-end">' + D.marksHtml(p) + '</div></td><td class="r">' + D.qtyHtml(p) + '</td><td class="go">' + FB.icon("chevron-right", "icon-s") + "</td></tr>";
    }).join("");
    rows.forEach(function (p) { delete p.fresh; });
    var shown = rows.length, of = anyFilter ? null : TOTAL;
    foot.innerHTML = of ? '<div class="load-more" data-more>' + shown + " de " + FB.thousands(of) + "</div>" : "";
    $$("tr[data-pid]").forEach(function (tr) {
      tr.addEventListener("click", function (e) { if (e.target.closest("[data-stop]")) return; open(tr); });
      var cb = $("[data-sel]", tr);
      if (cb) cb.addEventListener("change", function () { toggle(tr.dataset.pid, cb.checked); });
    });
  }
  function toggle(pid, on) {
    if (on == null) on = !S.selected[pid];
    if (on) S.selected[pid] = true; else delete S.selected[pid];
    var tr = $('tr[data-pid="' + pid + '"]');
    if (tr) { tr.classList.toggle("is-selected", on); var cb = $("[data-sel]", tr); if (cb) cb.checked = on; }
    renderSel();
  }
  function renderSel() {
    var n = Object.keys(S.selected).length, bar = $("[data-selbar]");
    if (!n || !canSector()) { bar.innerHTML = ""; return; }
    if ($(".dp-selbar", bar)) { $("[data-n]", bar).textContent = n + (n === 1 ? " producto elegido" : " productos elegidos"); return; }
    bar.innerHTML = '<div class="dp-selbar">' + FB.icon("list-checks", "icon") + '<span class="grow" data-n>' + n + (n === 1 ? " producto elegido" : " productos elegidos") + '</span><button class="btn sm" data-act="unsel" data-key="Q">Sacar la elección</button><button class="btn sm btn-primary" data-act="put-sector" data-key="P">' + FB.icon("layout-grid", "icon-s") + "Ponerles un sector</button></div>";
    FB.decorate(bar);
    $('[data-act="unsel"]', bar).addEventListener("click", function () { S.selected = {}; renderRows(); renderSel(); $("#st-q").focus(); });
    $('[data-act="put-sector"]', bar).addEventListener("click", putSector);
  }
  function putSector() {
    var ids = Object.keys(S.selected);
    if (FB.offline()) return;
    D.pickSector({ title: "Ponerles un sector", subtitle: ids.length + (ids.length === 1 ? " producto elegido" : " productos elegidos"), intro: "Los " + ids.length + " pasan al sector que elijas, o quedan «Sin sector». El que ya tenía otro, cambia.", onPick: function (sec) {
      var prev = {}; ids.forEach(function (id) { var p = D.prod(id); prev[id] = p.sector; p.sector = sec ? sec.id : null; p.fresh = true; });
      S.selected = {}; renderAll();
      FB.toast(ids.length + (ids.length === 1 ? " producto" : " productos") + (sec ? " ahora en " + sec.name : " quedaron «Sin sector»"), { ok: true, undo: function () { ids.forEach(function (id) { D.prod(id).sector = prev[id]; }); renderAll(); } });
    } });
  }
  function open(tr) {
    FB.mark(tr, listCtx);
    S.open = tr.dataset.pid;
    document.querySelectorAll("tr.is-open").forEach(function (x) { x.classList.remove("is-open"); });
    tr.classList.add("is-open");
    D.openStock(tr.dataset.pid, { host: document.querySelector("[data-pane]"), onChange: function () { renderRows(); } });
  }
  function emptyPane() {
    var pane = document.querySelector("[data-pane]"); if (!pane) return;
    pane.innerHTML = '<div class="empty st-empty"><div class="badge">' + FB.icon("package", "icon-xl") + '</div><div class="t-section">Elegí un producto</div><p>Su stock, el sector y el mínimo aparecen acá.</p></div>';
  }
  function renderAll() {
    renderChips(); renderRows(); renderSel();
    var anyFilter = S.text || S.sector !== "all" || Object.keys(S.filters).some(function (k) { return S.filters[k]; });
    $("[data-total]").innerHTML = scenario === "empty" ? "" : anyFilter ? "<b>" + visible().length + "</b> productos" : "<b>" + FB.thousands(TOTAL) + "</b> productos";
    var hs = document.querySelector("#help-stock"); if (hs && !canSector()) { var hp = hs.content.querySelector("[data-help-sel]"); if (hp) hp.remove(); }
  }
  var listCtx;
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    var sel = $("#st-sector");
    sel.innerHTML = '<option value="all">Todos los sectores</option>' + D.sectors.map(function (s) { return '<option value="' + s.id + '">' + s.name + "</option>"; }).join("") + '<option value="none">Sin sector (' + D.noSector + ")</option>";
    sel.value = S.sector;
    sel.addEventListener("change", function () { S.sector = sel.value; renderAll(); });
    var input = $("#st-q");
    input.addEventListener("input", function () { S.text = input.value; renderAll(); var first = $("tr[data-pid]"); if (first && S.text) FB.mark(first, listCtx); });
    listCtx = FB.list($("[data-body]"), { rows: "tr[data-row]", input: input, onEnter: open });
    renderHead(); renderAll();
    var sb = $('[data-act="sectors"]'); if (sb) sb.addEventListener("click", function () { D.goWith("sectors", "from=stock"); });
    $('[data-act="scan"]').addEventListener("click", function () {
      FB.scanner({ onCode: function (code) {
        var p = D.products.filter(function (x) { return x.code.toLowerCase() === code.toLowerCase(); })[0] || (code === "7790001000017" ? D.prod("hammer") : null);
        if (!p) { FB.toast("El código " + FB.esc(code) + " no es de ningún producto", { icon: "circle-alert" }); return null; }
        S.text = p.code; input.value = p.code; renderAll();
        setTimeout(function () { var tr = $('tr[data-pid="' + p.id + '"]'); if (tr) open(tr); }, 200);
        return p.desc;
      } });
    });
    FB.onKey = function (e) {
      if (e.key !== " " || !canSector() || FB.top()) return false;
      var m = FB.marked(); if (!m || !m.dataset || !m.dataset.pid) return false;
      if (document.activeElement === input && input.value) return false;
      toggle(m.dataset.pid); return true;
    };
    var wrap = $("[data-wrap]");
    wrap.addEventListener("scroll", function () {
      var more = $("[data-more]");
      if (more && wrap.scrollTop + wrap.clientHeight > wrap.scrollHeight - 30 && !more.dataset.busy) {
        more.dataset.busy = "1"; more.innerHTML = '<span class="spinner" style="width:14px;height:14px;border-width:2px"></span>';
        setTimeout(function () { more.innerHTML = "En la maqueta no hay más"; }, 900);
      }
    });
    emptyPane();
    var openId = D.q.has("open") ? D.q.get("open") : (D.q.get("stock") || "list") === "list" ? "hammer" : "";
    if (openId && openId !== "none") setTimeout(function () { var tr = $('tr[data-pid="' + openId + '"]'); if (tr) open(tr); }, 200);
    D.urlState("stock", "La lista", "stock", [["list", "Con productos"], ["loading", "Cargando"], ["empty", "Sin ningún producto"]]);
    D.permState([["adjustStock", "Sin «Ajustar stock» (no ve Hay N ni Sacar N)"], ["countStock,adjustStock,editProducts", "Solo mirar (sin permisos de Depósito)"]]);
    D.urlState("adjust", "Al guardar un ajuste", "adjust", [["ok", "Se guarda"], ["race", "Otra persona lo cambió recién"], ["fail", "Falla y se reintenta"]]);
    input.focus();
  });
})();
