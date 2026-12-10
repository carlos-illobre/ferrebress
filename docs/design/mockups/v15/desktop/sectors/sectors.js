/* Los sectores (16 · pantalla 2, R2) y El sector (pantalla 3), que se abre en una hoja sobre la lista.
   Estados: ?sectors=list|empty · ?open=san (abre la hoja de un sector). */
(function () {
  "use strict";
  // 09 · R11.2, 16 · R10.1: se entra también desde el «…» de Depósito → Stock, sin «Conteos»; entonces vuelve a Stock
  if (new URLSearchParams(location.search).get("from") === "stock") { document.body.dataset.tab = "stock"; document.body.dataset.crumb = "Stock|stock"; }
  var D = window.DEPOT;
  var empty = D.q.get("sectors") === "empty";
  var LIST = empty ? [] : D.sectors.map(function (s) { return Object.assign({}, s); });
  var NOSEC = D.noSector;

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<span data-head style="display:contents"></span>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="dp-list sc"><div data-new></div><div class="quiet sc-help" data-sch>En el orden en que se recorre el local <button class="help-q" data-help="Para cambiar el orden, arrastralo o usá sus botones «Subir» y «Bajar». Se guarda al hacerlo, con «Deshacer»." data-help-title="El orden">?</button></div><div class="table-wrap"><table class="table"><thead><tr><th style="width:40px"></th><th>Sector</th><th class="r">Productos</th><th>Último conteo</th><th>Conteo</th><th></th></tr></thead><tbody data-body></tbody></table></div></div>';
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  var FB, $, $$, listCtx, creating = false;
  function can() { return D.can("countStock"); }
  // 16 · R1.3: los conteos (contar, el PDF para contar y los conteos cerrados) son de quien ve Conteos
  function counts() { return FB.ext.installed("counts") && FB.can("countStock,adjustStock"); }
  function render(markId) {
    var h = $("[data-head]");
    h.innerHTML = can() ? '<button class="btn sm btn-dark" data-act="new" data-key="N"><i class="icon-s" data-icon="plus"></i>Crear un sector</button>' : "";
    FB.decorate(h);
    var nb = $('[data-act="new"]', h); if (nb) nb.addEventListener("click", function () { creating = true; render(); $("#sc-new").focus(); });
    var nw = $("[data-new]");
    nw.innerHTML = creating ? '<div class="card"><div class="card-body sc-new"><div class="field" style="flex:1"><label for="sc-new">Nombre del sector nuevo</label><input id="sc-new" class="input" placeholder="Por ejemplo: Pasillo 3 · Electricidad" autocomplete="off"><div class="error-text" data-err hidden></div></div><button class="btn btn-plain" data-act="cancel">Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-act="create">Crear</button></div></div>' : "";
    if (creating) wireNew();
    var body = $("[data-body]");
    $("[data-sch]").hidden = !LIST.length;
    if (!LIST.length) {
      body.innerHTML = '<tr><td colspan="6" style="border:0"><div class="empty"><div class="badge">' + FB.icon("layers", "icon-xl") + '</div><div class="t-section">Todavía no hay sectores <button class="help-q" data-help="Un lugar del local, para contar de a partes." aria-label="Por qué está vacía">?</button></div>' + (can() ? '<button class="btn btn-primary" data-act="new2">' + FB.icon("plus", "icon-s") + "Crear el primer sector</button>" : "") + "</div></td></tr>";
      var b = $('[data-act="new2"]'); if (b) b.addEventListener("click", function () { creating = true; render(); $("#sc-new").focus(); });
      return;
    }
    body.innerHTML = LIST.map(function (s, i) {
      return '<tr data-row data-sec="' + s.id + '"' + (s.fresh ? ' class="enter-row"' : "") + '><td><span class="sc-n num">' + (i + 1) + '</span></td><td><span class="t-row" data-name>' + FB.esc(s.name) + "</span></td>" +
        '<td class="r num">' + s.count + "</td><td>" + (s.last ? '<span class="num">' + s.last.date + '</span> <span class="quieter">· ' + D.person(s.last.by).short + "</span>" : '<span class="pill outline">Nunca se contó</span>') + "</td>" +
        "<td>" + (s.open ? '<span class="pill ' + (s.open.days > 7 ? "error" : "pine") + '">' + FB.icon("play", "icon-s") + "Abierto · " + s.open.done + " de " + s.open.of + "</span>" : '<span class="t-muted">—</span>') + "</td>" +
        '<td class="r sc-acts">' + (can() ? '<button class="btn btn-plain btn-icon sm" data-up="' + i + '" aria-label="Subir"' + (i === 0 ? " disabled" : "") + ">" + FB.icon("chevron-up", "icon-s") + '</button><button class="btn btn-plain btn-icon sm" data-down="' + i + '" aria-label="Bajar"' + (i === LIST.length - 1 ? " disabled" : "") + ">" + FB.icon("chevron-down", "icon-s") + "</button>" : "") + FB.icon("chevron-right", "icon-s") + "</td></tr>";
    }).join("") + '<tr data-row data-sec="none" class="sc-none"><td></td><td><span class="t-row">Sin sector</span></td><td class="r num">' + NOSEC + '</td><td colspan="2"><span class="quieter">No se cuentan hasta tener sector</span></td><td class="r">' + FB.icon("chevron-right", "icon-s") + "</td></tr>";
    LIST.forEach(function (s) { delete s.fresh; });
    FB.decorate(body);
    $$("tr[data-sec]", body).forEach(function (tr) { tr.addEventListener("click", function (e) { if (e.target.closest("button")) return; open(tr); }); });
    $$("[data-up]", body).forEach(function (b) { b.addEventListener("click", function () { move(+b.dataset.up, -1); }); });
    $$("[data-down]", body).forEach(function (b) { b.addEventListener("click", function () { move(+b.dataset.down, 1); }); });
    if (markId) { var tr = $('tr[data-sec="' + markId + '"]'); if (tr) FB.mark(tr, listCtx); }
  }
  function wireNew() {
    var i = $("#sc-new"), err = $("[data-err]");
    function create() {
      var name = i.value.trim(), msg = null;
      if (!name) msg = "Escribí el nombre del sector.";
      else if (LIST.some(function (s) { return D.norm(s.name) === D.norm(name); })) msg = "Ya hay un sector «" + FB.esc(name) + "». Elegí otro nombre.";
      if (msg) { err.innerHTML = FB.icon("circle-alert", "icon-s") + msg; err.hidden = false; i.classList.add("is-invalid"); return; }
      var s = { id: "n" + Date.now(), name: name, count: 0, last: null, fresh: true };
      LIST.push(s); creating = false; render(s.id);
      FB.toast("Creaste el sector «" + name + "»: va al final de la lista", { ok: true, undo: function () { LIST.splice(LIST.indexOf(s), 1); render(); } });
    }
    i.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); create(); } if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); creating = false; render(); } });
    i.addEventListener("input", function () { err.hidden = true; i.classList.remove("is-invalid"); });
    $('[data-act="create"]').addEventListener("click", create);
    $('[data-act="cancel"]').addEventListener("click", function () { creating = false; render(); });
  }
  function move(i, dir) {
    var j = i + dir; if (j < 0 || j >= LIST.length) return;
    var s = LIST[i]; LIST.splice(i, 1); LIST.splice(j, 0, s); render(s.id);
    FB.toast("«" + s.name + "» quedó " + (j + 1) + "º", { ok: true, undo: function () { LIST.splice(j, 1); LIST.splice(i, 0, s); render(s.id); } });
  }
  function open(tr) { if (tr.dataset.sec === "none") { D.goWith("stock", "sector=none"); return; } openSector(tr.dataset.sec); }

  /* ---------------- El sector (pantalla 3) ---------------- */
  function monthsSince(date) { if (!date) return 99; var p = date.split("/"); return (12 - +p[1]) + (8 - +p[0]) / 30; }
  function isDue(abc, last) { return monthsSince(last) > (abc === "A" ? 1 : abc === "B" ? 3 : 6); }
  function productsOf(s) {
    if (s.id === "san") return D.san.map(function (p) { return { id: p.id, desc: p.desc, code: p.code, abc: p.abc, last: p.last, photo: p.photo }; });
    var lastDate = s.last ? s.last.date : null;
    return D.products.filter(function (p) { return p.sector === s.id; }).map(function (p) { return { id: p.id, desc: p.desc, code: p.code, abc: p.abc, last: p.stock == null ? null : lastDate, photo: p.photo }; });
  }
  function openSector(id) {
    var s = LIST.filter(function (x) { return x.id === id; })[0]; if (!s) return;
    var prods = productsOf(s), sel = {};
    var d = FB.drawer({ title: FB.esc(s.name), subtitle: "El sector", size: "lg",
      foot: (can() ? '<button class="btn btn-plain" data-act="pdf" data-key="F">' + FB.icon("file-down", "icon-s") + 'PDF para contar en papel</button>' : "") + '<span class="spacer"></span>' + (can() ? '<button class="btn btn-primary" data-act="count" data-key="C">' + FB.icon(s.open ? "play" : "list-checks", "icon-s") + (s.open ? "Retomar el conteo" : "Contar") + "</button>" : "") });
    function paint() {
      var n = Object.keys(sel).filter(function (k) { return sel[k]; }).length;
      var closed = D.closedCounts.filter(function (k) { return k.sector === s.id; });
      d.body.innerHTML = '<div class="sc-sheet"><dl class="facts"><dt>Productos</dt><dd>' + s.count + (s.count > prods.length ? ' <span class="t-detail">(la maqueta muestra ' + prods.length + ")</span>" : "") + "</dd><dt>Último conteo</dt><dd>" + (s.last ? s.last.date + " · cerró " + D.person(s.last.by).name : "Nunca se contó") + "</dd></dl>" +
        (s.open ? '<div class="notice ' + (s.open.days > 7 ? "error" : "info") + '">' + FB.icon("play", "icon") + '<div class="grow">Abierto · ' + s.open.done + " de " + s.open.of + ' <span class="quieter">· ' + D.person(s.open.by).short + " · " + s.open.since + "</span>" + (s.open.days > 7 ? " · " + s.open.days + " días" : "") + "</div>" + (s.open.days > 7 ? '<button class="help-q" data-help="Lleva más días que el tope: ya está en las anomalías.">?</button>' : "") + "</div>" : "") +
        (can() ? '<div class="sc-sheet-acts"><button class="btn sm btn-soft" data-act="rename" data-key="R">' + FB.icon("pencil", "icon-s") + 'Renombrar</button><button class="btn sm btn-soft" data-act="del" data-key="X">' + FB.icon("trash-2", "icon-s") + "Borrar</button></div>" : "") +
        '<div class="dp-group-head"><span class="t-section">Sus productos</span><span class="quieter">sin cantidades</span></div>' +
        (prods.length ? '<div class="table-wrap"><table class="table dense"><tbody data-plist>' + prods.map(function (p) {
          var due = isDue(p.abc, p.last);
          return '<tr data-pid="' + p.id + '"' + (sel[p.id] ? ' class="is-selected"' : "") + ">" + (can() ? '<td class="chk"><label class="check"><input type="checkbox" data-sel="' + p.id + '"' + (sel[p.id] ? " checked" : "") + "></label></td>" : "") +
            '<td><div class="t-row" style="white-space:normal">' + FB.esc(p.desc) + '</div><div class="quieter">' + p.code + '</div></td><td><span class="abc ' + p.abc.toLowerCase() + '">' + p.abc + "</span></td><td>" + (p.last ? '<span class="num">' + p.last + "</span>" : '<span class="t-muted">sin contar</span>') + (due ? ' <span class="pill urgent">vencido</span>' : "") + "</td></tr>";
        }).join("") + "</tbody></table></div>"
          : '<div class="empty" style="padding:24px"><div class="badge">' + FB.icon("package", "icon-xl") + '</div><div class="t-section">Sin productos <button class="help-q" data-help="Se le ponen desde la ficha, desde Stock o contándolos acá." aria-label="Por qué está vacía">?</button></div></div>') +
        (n ? '<div class="dp-selbar sc-selbar"><span><b>' + n + "</b> elegidos</span><span class=\"spacer\"></span><button class=\"btn sm\" data-act=\"move\" data-key=\"P\">" + FB.icon("move-horizontal", "icon-s") + 'Pasarlos a otro</button><button class="btn sm" data-act="out" data-key="S">' + FB.icon("x", "icon-s") + "Sacarlos</button></div>" : "") +
        (closed.length && counts() ? '<div class="dp-group-head"><span class="t-section">Sus conteos cerrados</span></div>' + closed.map(function (k) { return '<a class="sc-closed" href="../count-history/index.html?k=' + k.id + '">' + FB.icon("history", "icon-s") + '<span style="flex:1">' + k.closed + " · " + k.counted + " contados · " + k.diffs + " con diferencia</span>" + FB.icon("chevron-right", "icon-s") + "</a>"; }).join("") : "") + "</div>";
      FB.decorate(d.body);
      $$("[data-sel]", d.body).forEach(function (c) { c.addEventListener("change", function () { sel[c.dataset.sel] = c.checked; paint(); }); });
      var b;
      if ((b = $('[data-act="rename"]', d.body))) b.addEventListener("click", function () { rename(s, function () { $("h2", d.el).textContent = s.name; paint(); }); });
      if ((b = $('[data-act="del"]', d.body))) b.addEventListener("click", function () { del(s, d); });
      if ((b = $('[data-act="out"]', d.body))) b.addEventListener("click", function () {
        var ids = Object.keys(sel).filter(function (k) { return sel[k]; }), gone = prods.filter(function (p) { return ids.indexOf(p.id) >= 0; }), before = prods.slice();
        prods = prods.filter(function (p) { return ids.indexOf(p.id) < 0; }); s.count -= gone.length; NOSEC += gone.length; sel = {}; paint(); render(s.id);
        FB.toast(gone.length + (gone.length === 1 ? " producto quedó" : " productos quedaron") + " «Sin sector»", { ok: true, undo: function () { prods = before; s.count += gone.length; NOSEC -= gone.length; paint(); render(s.id); } });
      });
      if ((b = $('[data-act="move"]', d.body))) b.addEventListener("click", function () {
        var ids = Object.keys(sel).filter(function (k) { return sel[k]; });
        D.pickSector({ title: "Pasarlos a otro sector", subtitle: ids.length + " productos de " + s.name, current: s.id, allowNone: false, onPick: function (to) {
          var before = prods.slice(); prods = prods.filter(function (p) { return ids.indexOf(p.id) < 0; }); s.count -= ids.length; sel = {}; paint(); render(s.id);
          FB.toast("Pasaste " + ids.length + " productos a " + to.name, { ok: true, undo: function () { prods = before; s.count += ids.length; paint(); render(s.id); } });
        } });
      });
    }
    paint();
    var cb = $('[data-act="count"]', d.el); if (cb) cb.addEventListener("click", function () { D.goWith("count", "sector=" + s.id); });
    if ($('[data-act="pdf"]', d.el)) $('[data-act="pdf"]', d.el).addEventListener("click", function () { FB.toast("Bajaste conteo_" + D.norm(s.name).replace(/[^a-z0-9]+/g, "-") + ".pdf: código, descripción, unidad y un lugar para anotar", { ok: true }); });
  }
  function rename(s, after) {
    var body = FB.h('<div class="field"><label for="rn-i">Nombre</label><input id="rn-i" class="input" value="' + FB.esc(s.name) + '"><div class="error-text" data-err hidden></div></div>');
    var d = FB.dialog({ size: "sm", icon: "pencil", title: "Renombrar el sector", body: body, focus: "#rn-i", foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button><button class="btn btn-primary" data-act="ok">Guardar</button>' });
    function ok() {
      var v = $("#rn-i", d.el).value.trim(), e = $("[data-err]", d.el), msg = !v ? "Escribí el nombre." : LIST.some(function (x) { return x !== s && D.norm(x.name) === D.norm(v); }) ? "Ya hay un sector «" + FB.esc(v) + "»." : null;
      if (msg) { e.innerHTML = FB.icon("circle-alert", "icon-s") + msg; e.hidden = false; return; }
      var prev = s.name; s.name = v; d.close("ok"); render(s.id); if (after) after();
      FB.toast("Ahora se llama «" + v + "»", { ok: true, undo: function () { s.name = prev; render(s.id); if (after) after(); } });
    }
    $('[data-act="ok"]', d.el).addEventListener("click", ok);
    $("#rn-i", d.el).addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ok(); } });
  }
  function del(s, drawer) {
    if (s.open) { FB.dialog({ size: "sm", icon: "lock", title: "No se puede borrar", body: '<p class="t-body" style="margin:0">' + FB.esc(s.name) + " tiene un conteo abierto (lo empezó " + D.person(s.open.by).name + "). Cerralo o descartalo primero.</p>", foot: '<span class="spacer"></span><button class="btn btn-primary" data-close>Entendido</button>' }); return; }
    var d = FB.dialog({ size: "sm", icon: "trash-2", tone: "error", title: "Borrar «" + FB.esc(s.name) + "»", body: '<p class="t-body" style="margin:0">' + (s.count ? "Sus <b>" + s.count + " productos</b> quedan «Sin sector»." : "No tiene productos.") + " Sus conteos cerrados siguen en el historial.</p>",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Volver <span class="hint">Esc</span></button><button class="btn btn-danger" data-act="ok" data-key="B">' + FB.icon("trash-2", "icon-s") + "Borrar" + (s.count ? ": " + s.count + " quedan sin sector" : "") + "</button>" });
    $('[data-act="ok"]', d.el).addEventListener("click", function () {
      var i = LIST.indexOf(s); LIST.splice(i, 1); NOSEC += s.count; d.close("ok"); if (drawer) drawer.close(); render();
      FB.toast("Borraste «" + s.name + "»", { ok: true, undo: function () { LIST.splice(i, 0, s); NOSEC -= s.count; render(s.id); } });
    });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    listCtx = FB.list($("[data-body]"), { rows: "tr[data-sec]", onEnter: open });
    render();
    if (D.q.get("open")) openSector(D.q.get("open"));
    D.urlState("sectors", "La lista", "sectors", [["list", "Con sectores"], ["empty", "Sin sectores"]]);
  });
})();
