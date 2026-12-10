/* Los sectores en el celular (16 · pantalla 2, R2) y El sector (pantalla 3), que se abre como página encima.
   El orden se cambia con «Cambiar el orden» («Subir» y «Bajar» en cada uno, sin arrastrar; 16 · R2.2). Abajo, «Crear un sector».
   Estados: ?sectors=list|empty · ?open=san (abre un sector) · ?new=1 (abre crear). */
(function () {
  "use strict";
  // 09 · R11.2, 16 · R10.1: se entra también desde el «…» de Depósito → Stock, sin «Conteos»; entonces vuelve a Stock
  if (new URLSearchParams(location.search).get("from") === "stock") { document.body.dataset.tab = "stock"; document.body.dataset.back = "Stock|stock"; }
  var D = window.DEPOT, PD = window.PD;
  var empty = D.q.get("sectors") === "empty";
  var LIST = empty ? [] : D.sectors.map(function (s) { return Object.assign({}, s); });
  var NOSEC = D.noSector;
  var S = { order: false };

  PD.scaffold({ head: PD.MORE_BTN, bar: '<div data-bar></div>', main: '<p class="t-detail sc-help" data-sch></p><div data-list></div>' });

  var FB, $, $$;
  function can() { return D.can("countStock"); }
  // 16 · R1.3: los conteos (contar, el PDF para contar y los conteos cerrados) son de quien ve Conteos
  function counts() { return FB.ext.installed("counts") && FB.can("countStock,adjustStock"); }
  function renderBar() {
    var bar = $("[data-bar]");
    bar.innerHTML = !can() ? "" : S.order ? '<div class="dp-ab-sel"><span class="grow">«Subir» y «Bajar» lo mueven un lugar</span><button class="btn btn-primary" data-act="done">' + FB.icon("check", "icon-s") + "Listo</button></div>"
      : '<div class="dp-ab-acts"><button class="btn btn-dark" data-act="new">' + FB.icon("plus", "icon-s") + "Crear un sector</button></div>";
    bar.hidden = !can(); FB.decorate(bar);
    var b;
    if ((b = $('[data-act="new"]', bar))) b.addEventListener("click", create);
    if ((b = $('[data-act="done"]', bar))) b.addEventListener("click", function () { S.order = false; render(); });
  }
  function render(markId) {
    renderBar();
    var el = $("[data-list]"), help = $("[data-sch]");
    help.hidden = !LIST.length;
    help.innerHTML = S.order ? "Se guarda en cada movida, con «Deshacer»." : LIST.length + ' sectores <button class="help-q" data-help="Van en el orden en que se recorre el local: así se cuenta y así se agrupa el stock. «Cambiar el orden», en el «…», los mueve." data-help-title="Los sectores">?</button>';
    if (!LIST.length) {
      el.innerHTML = PD.empty("layers", "Todavía no hay sectores", "Un pasillo, una estantería, el depósito del fondo.", can() ? '<button class="btn btn-dark" data-act="new2">' + FB.icon("plus", "icon-s") + "Crear el primer sector</button>" : "");
      FB.decorate(el); var b = $('[data-act="new2"]', el); if (b) b.addEventListener("click", create); return;
    }
    el.innerHTML = '<div class="list">' + LIST.map(function (s, i) {
      var tag = S.order ? "div" : "button";
      return "<" + tag + ' class="item sc-row' + (s.fresh || s.id === markId ? " dp-row is-fresh" : "") + '" data-sec="' + s.id + '"><span class="sc-n num">' + (i + 1) + '</span><span class="main"><span class="t-row">' + FB.esc(s.name) + '</span><span class="t-detail">' + s.count + " productos · " + (s.last ? "cerró " + D.person(s.last.by).short + " el " + s.last.date : "nunca se contó") + "</span>" +
        (s.open && !S.order ? '<span class="pills"><span class="pill sm ' + (s.open.days > 7 ? "error" : "pine") + '">' + FB.icon("play", "icon-s") + "Abierto · " + s.open.done + " de " + s.open.of + "</span></span>" : "") + "</span>" +
        (S.order ? '<span class="sc-ord"><button class="btn btn-soft sm" data-up="' + i + '"' + (i === 0 ? " disabled" : "") + ">" + FB.icon("chevron-up", "icon-s") + 'Subir</button><button class="btn btn-soft sm" data-down="' + i + '"' + (i === LIST.length - 1 ? " disabled" : "") + ">" + FB.icon("chevron-down", "icon-s") + "Bajar</button></span>" : FB.icon("chevron-right", "icon chev")) + "</" + tag + ">";
    }).join("") + "</div>" +
      (S.order ? "" : '<div class="list sc-none-list"><button class="item" data-sec="none"><span class="sc-n">' + FB.icon("ban", "icon-s") + '</span><span class="main"><span class="t-row">Sin sector</span><span class="t-detail">' + NOSEC + " productos · no se cuentan hasta tener sector</span></span>" + FB.icon("chevron-right", "icon chev") + "</button></div>");
    LIST.forEach(function (s) { delete s.fresh; });
    FB.decorate(el);
    $$("button[data-sec]", el).forEach(function (b) { b.addEventListener("click", function () { if (b.dataset.sec === "none") PD.go("stock", "sector=none"); else openSector(b.dataset.sec); }); });
    $$("[data-up]", el).forEach(function (b) { b.addEventListener("click", function () { move(+b.dataset.up, -1); }); });
    $$("[data-down]", el).forEach(function (b) { b.addEventListener("click", function () { move(+b.dataset.down, 1); }); });
  }
  function nameSheet(o) {
    var s = FB.sheet({ icon: o.icon, title: o.title, subtitle: o.subtitle,
      body: '<div class="field"><label for="sc-name">Nombre</label><input id="sc-name" class="input" value="' + FB.esc(o.value || "") + '" placeholder="Ej.: Pasillo 3 · Electricidad" autocomplete="off" enterkeyhint="done"><div class="error-text" hidden></div>' + (o.help ? '<div class="help">' + o.help + "</div>" : "") + "</div>",
      foot: '<button class="btn btn-plain" data-close>Cancelar</button><button class="btn btn-primary lg" data-a="ok" data-net>' + FB.icon("check", "icon") + o.ok + "</button>" });
    FB.decorate(s.el);
    var i = $("#sc-name", s.el), err = $(".error-text", s.el);
    setTimeout(function () { i.focus(); i.select(); }, 320);
    function ok() {
      var v = i.value.trim(), msg = !v ? "Escribí el nombre del sector." : LIST.some(function (x) { return x !== o.self && D.norm(x.name) === D.norm(v); }) ? "Ya hay un sector «" + FB.esc(v) + "». Elegí otro nombre." : null;
      if (msg) { err.innerHTML = FB.icon("circle-alert", "icon-s") + msg; err.hidden = false; i.classList.add("is-invalid"); FB.vibrate([10, 40, 10]); i.focus(); return; }
      s.close("ok"); o.onOk(v);
    }
    i.addEventListener("input", function () { err.hidden = true; i.classList.remove("is-invalid"); });
    i.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ok(); } });
    $('[data-a="ok"]', s.el).addEventListener("click", ok);
  }
  function create() {
    if (FB.offline()) return;
    nameSheet({ icon: "plus", title: "Crear un sector", help: "Va al final de la lista. Después le ponés productos.", ok: "Crear", onOk: function (name) {
      var s = { id: "n" + Date.now(), name: name, count: 0, last: null, fresh: true };
      LIST.push(s); render(); window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
      FB.toast("Creaste «" + FB.esc(name) + "»", { ok: true, undo: function () { LIST.splice(LIST.indexOf(s), 1); render(); } });
    } });
  }
  function move(i, dir) {
    var j = i + dir; if (j < 0 || j >= LIST.length) return;
    var s = LIST[i]; LIST.splice(i, 1); LIST.splice(j, 0, s); FB.vibrate(8); render(s.id);
    FB.toast("«" + FB.esc(s.name) + "» quedó " + (j + 1) + "º", { ok: true, undo: function () { LIST.splice(j, 1); LIST.splice(i, 0, s); render(s.id); } });
  }

  /* ---------------- El sector (pantalla 3) ---------------- */
  function monthsSince(date) { if (!date) return 99; var p = date.split("/"); return (12 - +p[1]) + (8 - +p[0]) / 30; }
  function isDue(abc, last) { return monthsSince(last) > (abc === "A" ? 1 : abc === "B" ? 3 : 6); }
  function productsOf(s) {
    if (s.id === "san") return D.san.map(function (p) { return { id: p.id, desc: p.desc, code: p.code, abc: p.abc, last: p.last, photo: p.photo }; });
    var lastDate = s.last ? s.last.date : null;
    return D.products.filter(function (p) { return p.sector === s.id; }).map(function (p) { return { id: p.id, desc: p.desc, code: p.code, abc: p.abc || "C", last: p.stock == null ? null : lastDate, photo: p.photo }; });
  }
  function openSector(id) {
    var s = LIST.filter(function (x) { return x.id === id; })[0]; if (!s) return;
    var prods = productsOf(s), sel = {}, picking = false;
    var pg = FB.page({ title: FB.esc(s.name), back: "Sectores", right: can() ? '<button class="btn btn-plain btn-icon" data-a="more" aria-label="Más acciones">' + FB.icon("ellipsis", "icon") + "</button>" : "", body: "", foot: "" });
    function paintFoot() {
      var n = Object.keys(sel).filter(function (k) { return sel[k]; }).length, foot = pg.el.querySelector(".page-foot");
      foot.innerHTML = picking ? '<div class="sc-foot"><span class="grow"><b>' + n + "</b> elegidos</span>" + '<button class="btn" data-a="out" data-net' + (n ? "" : " disabled") + ">" + FB.icon("x", "icon-s") + 'Sacarlos</button><button class="btn btn-dark" data-a="move" data-net' + (n ? "" : " disabled") + ">" + FB.icon("move-horizontal", "icon-s") + "Pasarlos</button></div>"
        : '<div class="sc-foot">' + (can() ? '<button class="btn" data-a="pdf">' + FB.icon("file-down", "icon-s") + "PDF</button>" : "") + (can() ? '<button class="btn btn-primary" data-a="count" style="flex:2">' + FB.icon(s.open ? "play" : "list-checks", "icon-s") + (s.open ? "Retomar el conteo" : "Contar") + "</button>" : "") + "</div>";
      FB.decorate(foot);
      var b;
      if ((b = foot.querySelector('[data-a="count"]'))) b.addEventListener("click", function () { PD.go("count", s.id === "san" ? "" : s.open ? "sector=" + s.id : "sector=empty"); });
      if ((b = foot.querySelector('[data-a="pdf"]'))) b.addEventListener("click", function () { FB.toast("Bajaste conteo_" + D.norm(s.name).replace(/[^a-z0-9]+/g, "-") + ".pdf: código, descripción, unidad y un lugar para anotar", { ok: true }); });
      if ((b = foot.querySelector('[data-a="out"]'))) b.addEventListener("click", takeOut);
      if ((b = foot.querySelector('[data-a="move"]'))) b.addEventListener("click", moveTo);
    }
    function paint() {
      var closed = D.closedCounts.filter(function (k) { return k.sector === s.id; });
      pg.body.innerHTML = '<div class="sc-page"><section class="card sc-card"><dl class="facts"><dt>Productos</dt><dd>' + s.count + (s.count > prods.length ? ' <span class="t-detail">(se ven ' + prods.length + ")</span>" : "") + "</dd><dt>Último conteo</dt><dd>" + (s.last ? s.last.date + " · " + D.person(s.last.by).name.split(" ")[0] : "Nunca se contó") + "</dd></dl>" +
        (s.open ? '<div class="notice ' + (s.open.days > 7 ? "error" : "info") + '">' + FB.icon("play", "icon") + '<div class="grow">Conteo abierto: lo empezó ' + D.person(s.open.by).name.split(" ")[0] + (/^hoy/.test(s.open.since) ? " " : " el ") + s.open.since + ", lleva " + s.open.done + " de " + s.open.of + "." + (s.open.days > 7 ? " Lleva " + s.open.days + " días: ya está en las anomalías." : "") + "</div></div>" : "") + "</section>" +
        '<div class="po-lh"><span class="t-section">Sus productos</span>' + (can() && prods.length ? '<button class="btn sm btn-plain" data-a="pick">' + (picking ? "Cancelar" : "Elegir varios") + "</button>" : '<span class="t-detail">Sin cantidades</span>') + "</div>" +
        (prods.length ? '<div class="list">' + prods.map(function (p) {
          var due = isDue(p.abc, p.last), on = !!sel[p.id];
          return '<' + (picking ? "button" : "div") + ' class="item sc-prod' + (on ? " dp-row is-picked" : "") + '" data-pid="' + p.id + '">' + (picking ? '<span class="sc-pick' + (on ? " is-on" : "") + '">' + (on ? FB.icon("check", "icon-s") : "") + "</span>" : "") + '<span class="abc ' + p.abc.toLowerCase() + '">' + p.abc + '</span><span class="main"><span class="t-row clamp-2">' + FB.esc(p.desc) + '</span><span class="t-detail">' + p.code + " · " + (p.last ? "contado " + p.last : "sin contar") + "</span></span>" + (due ? '<span class="pill sm urgent">vencido</span>' : "") + "</" + (picking ? "button" : "div") + ">";
        }).join("") + "</div>" : '<div class="card">' + PD.empty("package", "Sin productos", "Se le ponen desde la ficha, desde la lista de stock o contándolos acá: lo que se cuenta queda en este sector.") + "</div>") +
        (closed.length && counts() ? '<div class="po-lh"><span class="t-section">Sus conteos cerrados</span></div><div class="list">' + closed.map(function (k) { return '<button class="item" data-k="' + k.id + '"><span class="tile muted">' + FB.icon("history", "icon") + '</span><span class="main"><span class="t-row">' + k.closed + '</span><span class="t-detail">' + k.counted + " contados · " + k.diffs + " con diferencia</span></span>" + FB.icon("chevron-right", "icon chev") + "</button>"; }).join("") + "</div>" : "") + "</div>";
      FB.decorate(pg.body);
      var b;
      if ((b = $('[data-a="pick"]', pg.body))) b.addEventListener("click", function () { picking = !picking; sel = {}; paint(); paintFoot(); });
      $$("button[data-pid]", pg.body).forEach(function (x) { x.addEventListener("click", function () { sel[x.dataset.pid] = !sel[x.dataset.pid]; FB.vibrate(6); paint(); paintFoot(); }); });
      $$("[data-k]", pg.body).forEach(function (x) { x.addEventListener("click", function () { PD.go("count-history", "k=" + x.dataset.k); }); });
    }
    function chosen() { return Object.keys(sel).filter(function (k) { return sel[k]; }); }
    function takeOut() {
      var ids = chosen(), gone = prods.filter(function (p) { return ids.indexOf(p.id) >= 0; }), before = prods.slice();
      prods = prods.filter(function (p) { return ids.indexOf(p.id) < 0; }); s.count -= gone.length; NOSEC += gone.length; sel = {}; picking = false; paint(); paintFoot(); render();
      FB.toast(gone.length + (gone.length === 1 ? " quedó" : " quedaron") + " «Sin sector»", { ok: true, undo: function () { prods = before; s.count += gone.length; NOSEC -= gone.length; paint(); render(); } });
    }
    function moveTo() {
      var ids = chosen();
      PD.pickSector({ title: "Pasarlos a otro sector", subtitle: ids.length + " productos de " + s.name, current: s.id, allowNone: false, onPick: function (to) {
        var before = prods.slice(); prods = prods.filter(function (p) { return ids.indexOf(p.id) < 0; }); s.count -= ids.length; sel = {}; picking = false; paint(); paintFoot(); render();
        FB.toast("Pasaste " + ids.length + " a " + to.name, { ok: true, undo: function () { prods = before; s.count += ids.length; paint(); render(); } });
      } });
    }
    var mb = pg.el.querySelector('[data-a="more"]');
    if (mb) mb.addEventListener("click", function () {
      FB.menu({ title: s.name, items: [
        { icon: "pencil", label: "Renombrar", net: true, onClick: function () { nameSheet({ icon: "pencil", title: "Renombrar el sector", value: s.name, self: s, ok: "Guardar", onOk: function (v) { var prev = s.name; s.name = v; pg.el.querySelector(".page-head .ttl").textContent = v; render(s.id); FB.toast("Ahora se llama «" + FB.esc(v) + "»", { ok: true, undo: function () { s.name = prev; pg.el.querySelector(".page-head .ttl").textContent = prev; render(s.id); } }); } }); } },
        { icon: "list-checks", label: "Elegir varios", sub: "Para pasarlos a otro sector o sacarlos", disabled: !prods.length, onClick: function () { picking = true; paint(); paintFoot(); } },
        "sep",
        { icon: "trash-2", label: "Borrar el sector", danger: true, net: true, onClick: function () { del(s, pg); } }
      ] });
    });
    paint(); paintFoot();
  }
  function del(s, pg) {
    if (s.open) { FB.sheet({ icon: "lock", title: "No se puede borrar", body: '<p class="t-body" style="margin:0">' + FB.esc(s.name) + " tiene un conteo abierto (lo empezó " + D.person(s.open.by).name.split(" ")[0] + "). Cerralo o descartalo primero.</p>", foot: '<button class="btn btn-primary block" data-close>Entendido</button>' }); return; }
    var sh = FB.sheet({ icon: "trash-2", tone: "error", title: "Borrar «" + FB.esc(s.name) + "»", body: '<p class="t-body" style="margin:0">' + (s.count ? "Sus <b>" + s.count + " productos</b> quedan «Sin sector»." : "No tiene productos.") + " Sus conteos cerrados siguen en el historial.</p>",
      foot: '<button class="btn btn-plain" data-close>Volver</button><button class="btn btn-danger" data-a="ok">' + FB.icon("trash-2", "icon-s") + "Borrar" + (s.count ? ": " + s.count + " sin sector" : "") + "</button>" });
    FB.decorate(sh.el);
    $('[data-a="ok"]', sh.el).addEventListener("click", function () {
      var i = LIST.indexOf(s); LIST.splice(i, 1); NOSEC += s.count; sh.close("ok"); if (pg) setTimeout(function () { pg.close(); }, 200); render();
      FB.toast("Borraste «" + FB.esc(s.name) + "»", { ok: true, undo: function () { LIST.splice(i, 0, s); NOSEC -= s.count; render(s.id); } });
    });
  }
  function screenMenu() {
    FB.menu({ title: "Los sectores", items: [
      { icon: "plus", label: "Crear un sector", disabled: !can(), why: can() ? null : "Pide «Contar stock»", net: true, onClick: create },
      { icon: "arrow-up-down", label: S.order ? "Terminar de ordenar" : "Cambiar el orden", sub: "El orden en que se recorre el local", disabled: !can() || LIST.length < 2, why: can() ? null : "Pide «Contar stock»", net: true, onClick: function () { S.order = !S.order; render(); } },
      counts() ? "sep" : null,
      counts() ? { icon: "history", label: "Historial de conteos", onClick: function () { PD.go("count-history"); } } : null
    ] });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    $('[data-act="screen-more"]').addEventListener("click", screenMenu);
    render();
    if (D.q.get("open")) openSector(D.q.get("open"));
    else if (D.q.get("new") && can()) create();
    PD.state("sectors", "La lista", "sectors", [["list", "Con sectores"], ["empty", "Sin sectores"]]);
    D.permState([["countStock", "Sin «Contar stock»: solo mira"]]);
  });
})();
