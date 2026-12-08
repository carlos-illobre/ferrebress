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
  tpl.innerHTML = '<button class="btn sm btn-dark" data-act="scan" data-key="E"><i class="icon-s" data-icon="scan-barcode"></i>Escanear con el celular</button>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML =
    '<div class="dp-list">' +
    '  <div class="dp-bar">' +
    '    <label class="search" for="st-q"><i class="icon" data-icon="search"></i><input id="st-q" data-key="B" placeholder="Buscá por descripción, marca o código" autocomplete="off" spellcheck="false"><span class="hint">↑ ↓</span></label>' +
    '    <span class="dp-select"><label class="t-label" for="st-sector">Sector</label><select id="st-sector" class="select" data-key="R"></select></span>' +
    '    <span class="spacer"></span><span class="t-detail" data-total></span>' +
    "  </div>" +
    '  <div class="dp-bar"><div class="chips" data-chips></div><span class="spacer"></span><span class="t-detail" data-help></span></div>' +
    '  <div class="table-wrap" data-wrap><table class="table dense"><thead><tr data-head></tr></thead><tbody data-body></tbody></table><div data-foot></div></div>' +
    '  <div data-selbar></div>' +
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
      '<th>Producto</th><th class="r">Hay</th><th>Marcas</th><th>Sector</th><th class="go"></th>';
    var all = $("[data-all]");
    if (all) all.addEventListener("change", function () { visible().forEach(function (p) { if (all.checked) S.selected[p.id] = true; else delete S.selected[p.id]; }); renderRows(); renderSel(); });
  }
  function renderRows() {
    var rows = visible(), body = $("[data-body]"), foot = $("[data-foot]");
    var anyFilter = S.text || S.sector !== "all" || Object.keys(S.filters).some(function (k) { return S.filters[k]; });
    var cols = canSector() ? 6 : 5;
    if (scenario === "loading") {
      body.innerHTML = Array.apply(null, Array(9)).map(function () {
        return "<tr>" + (canSector() ? '<td class="chk"></td>' : "") + '<td><div style="display:flex;gap:12px;align-items:center"><span class="skeleton" style="width:40px;height:40px;border-radius:10px"></span><span style="display:grid;gap:6px"><span class="skeleton" style="width:260px;height:12px"></span><span class="skeleton" style="width:150px;height:10px"></span></span></div></td><td class="r"><span class="skeleton" style="width:56px;height:14px;display:inline-block"></span></td><td><span class="skeleton" style="width:90px;height:20px;display:inline-block;border-radius:99px"></span></td><td><span class="skeleton" style="width:120px;height:12px;display:inline-block"></span></td><td></td></tr>';
      }).join("");
      foot.innerHTML = '<div class="load-more"><span class="spinner" style="width:14px;height:14px;border-width:2px"></span>Trayendo el stock…</div>';
      return;
    }
    if (scenario === "empty") {
      body.innerHTML = '<tr><td colspan="' + cols + '" style="border:0"><div class="empty"><div class="badge">' + FB.icon("package", "icon-xl") + '</div><div class="t-section">Todavía no hay productos</div><p>Los productos salen de las listas de precios de los proveedores: cuando subas la primera, aparecen acá, todos «sin contar».</p><button class="btn btn-dark" data-go="price-lists">' + FB.icon("file-text", "icon-s") + "Ir a Catálogo → Listas</button></div></td></tr>";
      foot.innerHTML = ""; return;
    }
    if (!rows.length) {
      var what = [];
      if (S.text) what.push("«" + FB.esc(S.text) + "»");
      Object.keys(S.filters).forEach(function (k) { if (S.filters[k]) what.push("«" + FILTERS.filter(function (f) { return f.id === k; })[0].name + "»"); });
      if (S.sector !== "all") what.push(S.sector === "none" ? "«Sin sector»" : "el sector «" + D.sector(S.sector).name + "»");
      body.innerHTML = '<tr><td colspan="' + cols + '" style="border:0"><div class="empty"><div class="badge">' + FB.icon("search", "icon-xl") + '</div><div class="t-section">Ningún producto con ' + what.join(" y ") + '</div><p>Probá con otra palabra, con el código o escaneando.</p><div style="display:flex;gap:8px">' +
        (S.text ? '<button class="btn" data-act="clear-text">Sacar la búsqueda</button>' : "") + (anyFilter && (S.sector !== "all" || Object.keys(S.filters).some(function (k) { return S.filters[k]; })) ? '<button class="btn" data-act="clear-filters">Sacar los filtros</button>' : "") + "</div></div></td></tr>";
      foot.innerHTML = "";
      var ct = $('[data-act="clear-text"]'); if (ct) ct.addEventListener("click", function () { S.text = ""; $("#st-q").value = ""; renderAll(); $("#st-q").focus(); });
      var cf = $('[data-act="clear-filters"]'); if (cf) cf.addEventListener("click", function () { S.filters = {}; S.sector = "all"; $("#st-sector").value = "all"; renderAll(); });
      return;
    }
    var marked = FB.marked(), markedId = marked && marked.dataset ? marked.dataset.pid : null;
    body.innerHTML = rows.map(function (p) {
      var sec = D.sector(p.sector);
      return '<tr data-row data-pid="' + p.id + '" class="' + (S.selected[p.id] ? "is-selected" : "") + (p.id === markedId ? " is-marked" : "") + (p.fresh ? " fade-in" : "") + '">' +
        (canSector() ? '<td class="chk"><label class="check" data-stop><input type="checkbox" data-sel' + (S.selected[p.id] ? " checked" : "") + ' aria-label="Elegir"></label></td>' : "") +
        "<td>" + D.prodCell(p) + '</td><td class="r">' + D.qtyHtml(p) + '</td><td><div class="dp-marks">' + D.marksHtml(p) + "</div></td>" +
        "<td>" + (sec ? '<span class="t-body">' + sec.name + "</span>" : '<span class="t-muted">Sin sector</span>') + '</td><td class="go">' + FB.icon("chevron-right", "icon-s") + "</td></tr>";
    }).join("");
    rows.forEach(function (p) { delete p.fresh; });
    var shown = rows.length, of = anyFilter ? null : TOTAL;
    foot.innerHTML = anyFilter && !Object.keys(S.filters).some(function (k) { return S.filters[k] && k === "low"; }) && !S.text ? '<div class="load-more">' + FB.icon("arrow-up-down", "icon-s") + "Al llegar al final se bajan los que siguen</div>"
      : of ? '<div class="load-more" data-more>' + FB.icon("arrow-up-down", "icon-s") + "Se ven " + shown + " de " + FB.thousands(of) + " · al llegar al final se bajan los que siguen</div>" : "";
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
    bar.innerHTML = '<div class="dp-selbar">' + FB.icon("list-checks", "icon") + '<span class="grow" data-n>' + n + (n === 1 ? " producto elegido" : " productos elegidos") + '</span><button class="btn sm" data-act="unsel" data-key="Q">Sacar la elección</button><button class="btn sm btn-primary" data-act="put-sector" data-key="S">' + FB.icon("layout-grid", "icon-s") + "Ponerles un sector</button></div>";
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
    D.openStock(tr.dataset.pid, { onChange: function () { renderRows(); } });
  }
  function renderAll() {
    renderChips(); renderRows(); renderSel();
    var anyFilter = S.text || S.sector !== "all" || Object.keys(S.filters).some(function (k) { return S.filters[k]; });
    $("[data-total]").innerHTML = scenario === "empty" ? "" : anyFilter ? "<b>" + visible().length + "</b> en lo que bajó" : "<b>" + FB.thousands(TOTAL) + "</b> productos · en orden alfabético";
    $("[data-help]").innerHTML = canSector() ? '<span class="hint">Espacio</span> tilda · <span class="hint">Enter</span> abre' : '<span class="hint">Enter</span> abre';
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
        more.dataset.busy = "1"; more.innerHTML = '<span class="spinner" style="width:14px;height:14px;border-width:2px"></span>Bajando los que siguen…';
        setTimeout(function () { more.innerHTML = FB.icon("circle-check", "icon-s") + "En la maqueta no hay más: en la aplicación siguen los otros " + FB.thousands(TOTAL - D.products.length); }, 900);
      }
    });
    if (D.q.get("open")) setTimeout(function () { var tr = $('tr[data-pid="' + D.q.get("open") + '"]'); if (tr) open(tr); }, 200);
    D.urlState("stock", "La lista", "stock", [["list", "Con productos"], ["loading", "Cargando"], ["empty", "Sin ningún producto"]]);
    D.permState([["adjustStock", "Sin «Ajustar stock» (no ve Hay N ni Sacar N)"], ["countStock,adjustStock,editProducts", "Solo mirar (sin permisos de Depósito)"]]);
    D.urlState("adjust", "Al guardar un ajuste", "adjust", [["ok", "Se guarda"], ["race", "Otra persona lo cambió recién"], ["fail", "Falla y se reintenta"]]);
    input.focus();
  });
})();
