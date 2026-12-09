/* Versión 2 · Catálogo → Ítems libres en la computadora (10 · pantalla 9, R2.9). Los ítems libres que se vendieron y
   faltan revisar, del más nuevo al más viejo; al lado, el elegido con el buscador del catálogo para anotar a qué
   producto corresponde. Letras fijas: P busca el producto del elegido · R lo marca «Revisado». Los ya revisados, en el
   «…» de la pantalla. */
(function () {
  "use strict";
  var D = window.D2, DE = window.DE, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S, C = S["case"];
  var F, done = C === "done", items = C === "empty" ? DE.FREE.filter(function (x) { return x.done; }) : DE.FREE.map(function (x) { return Object.assign({}, x); });
  var sel = null;

  FB2.screen({
    id: "free-items", part: "catalog", tab: "free-items", title: "Ítems libres", icon: "note", perm: "Cargar listas",
    sub: "Lo que se vendió sin estar en el catálogo. Anotá a qué producto corresponde, o marcalo revisado: sirve para saber qué falta en las listas.",
    cases: [["done", "Los ya revisados"], ["empty", "Nada para revisar"]],
    dots: function () { return [{ label: done ? "Ver los que faltan revisar" : "Ver los ya revisados", icon: done ? "clock" : "checkmark-circle", key: "V", act: function () { done = !done; sel = null; drawAll(); } }]; },
    onKey: onKey,
    render: function (f) { F = f; build(); }
  });
  function build() {
    F.page.classList.add("noscroll");
    F.aside.innerHTML = '<span class="hint">' + icon("info", "ic-16") + " Anotar el producto no cambia la venta ni mueve stock</span>";
    F.page.innerHTML = (FB2.offline() ? '<div class="msgbar warn">' + icon("wifi-off") + '<span class="grow"><b>Necesita conexión.</b> Se ve la lista de las 12:38; para anotar, esperá a que vuelva.</span></div>' : "") +
      '<div class="rc-split wide-list net-gray"><section class="card rc-list"><div class="rc-sum"></div><div class="rc-rows scroll-thin"></div></section><section class="card rc-detail scroll-thin"></section></div>';
    FB2.iconize(F.page); drawAll();
  }
  function shown() { return items.filter(function (x) { return done ? x.done : !x.done; }); }
  function drawAll() { var ls = shown(); if (!sel || !ls.some(function (x) { return x.id === sel; })) sel = ls.length ? ls[0].id : null; drawList(); drawDetail(); }
  function drawList() {
    var ls = shown(), rows = FB2.$(".rc-rows"), sum = FB2.$(".rc-sum");
    sum.innerHTML = '<span class="grow">' + (done ? "<b>" + ls.length + "</b> ya revisados, del más nuevo al más viejo" : "<b>" + ls.length + "</b> " + (ls.length === 1 ? "ítem libre" : "ítems libres") + " para revisar, del más nuevo al más viejo") + "</span>" + (done ? '<button class="link" data-a="back">Ver los que faltan</button>' : "");
    var bk = sum.querySelector("[data-a=back]"); if (bk) bk.onclick = function () { done = false; drawAll(); };
    if (!ls.length) { rows.innerHTML = '<div class="empty"><div class="art">' + icon("checkmark-circle") + "</div><h3>" + (done ? "Todavía no se revisó ninguno" : "No hay ítems libres para revisar") + "</h3><p>" + (done ? "" : "Cuando en Vender se cobre algo que no está en el catálogo, aparece acá.") + "</p></div>"; FB2.iconize(rows); return; }
    rows.innerHTML = '<div class="grid-h rc-gh fi-grid"><span>Descripción</span><span class="r">Cantidad</span><span class="r">Precio</span><span>Lo vendió</span></div>' + ls.map(function (x) {
      var p = x.done && x.done.pid ? D.product(x.done.pid) : null;
      return '<div class="row rc-row fi-grid' + (x.id === sel ? " sel" : "") + '" data-row data-i="' + x.id + '"><div class="t"><b>' + esc(x.desc) + "</b>" + (x.done ? '<span class="hint">' + (p ? icon("link", "ic-16") + " " + esc(p.desc) : "Revisado, sin producto") + "</span>" : "") + '</div><span class="r">' + FB2.qty(x.qty, x.unit) + '</span><b class="r money">' + money(x.price) + '</b><span class="t"><span>' + esc(x.by) + '</span><span class="hint">' + x.when + "</span></span></div>";
    }).join("");
    FB2.iconize(rows);
    FB2.$$(".rc-row", rows).forEach(function (r) { r.onclick = function () { choose(r.dataset.i); }; });
  }
  function choose(id) { sel = id; FB2.$$(".rc-row").forEach(function (r) { r.classList.toggle("sel", r.dataset.i === id); }); drawDetail(); }
  function item(id) { return items.filter(function (x) { return x.id === id; })[0]; }
  function drawDetail() {
    var box = FB2.$(".rc-detail"), x = sel ? item(sel) : null;
    if (!x) { box.innerHTML = '<div class="coach">' + icon("lightbulb") + "<b>Para qué sirve</b><ul><li>Si corresponde a un producto del catálogo, anotalo: así se sabe que se vende sin estar en la lista.</li><li>Si es algo que no se va a cargar (un servicio, un repuesto suelto), marcalo <b>Revisado</b>.</li><li>Las dos cosas lo sacan de la lista.</li></ul></div>"; FB2.iconize(box); return; }
    var p = x.done && x.done.pid ? D.product(x.done.pid) : null;
    var html = '<header class="rc-dh"><span class="rc-ic">' + icon("note") + '</span><div class="grow"><h2>' + esc(x.desc) + '</h2><span class="hint">Vendido por ' + esc(x.by) + " · " + x.when + "</span></div></header>" +
      '<div class="fi-kv"><div class="rc-kv"><span>Cantidad</span><b>' + FB2.qty(x.qty, x.unit) + '</b></div><div class="rc-kv"><span>Precio</span><b class="money">' + money(x.price) + ' c/u</b></div><div class="rc-kv"><span>En la venta</span><b><button class="link" data-go="today-sales">' + x.inv + "</button></b></div></div>";
    if (x.done) {
      html += '<div class="msgbar ok">' + icon("checkmark-circle") + '<span class="grow">' + (p ? "Corresponde a <b>" + esc(p.desc) + "</b>" : "Revisado sin producto") + ". Lo anotó " + esc(x.done.by) + " el " + x.done.at + '.</span><button class="btn subtle" data-a="undo" data-net>Volver a revisar</button></div>';
    } else {
      html += '<div class="rc-sec"><h3>¿A qué producto corresponde?</h3><div class="input lg" data-key="P">' + icon("search") + '<input id="fi-q" placeholder="Buscá en el catálogo" autocomplete="off" value="' + esc(guess(x.desc)) + '"><span class="kbd">Alt P</span></div><div class="re-pick fi-pick"></div></div>' +
        '<div class="fi-or"><span>o, si no corresponde a ninguno</span></div><div class="rc-acts"><button class="btn" data-key="R" data-a="rev" data-net>' + icon("checkmark") + "Marcar revisado</button></div>";
    }
    box.innerHTML = html; FB2.iconize(box); FB2.wireGo(box);
    var qi = box.querySelector("#fi-q");
    if (qi) { qi.oninput = function () { pick(x, qi.value); }; pick(x, qi.value); }
    var b;
    if ((b = box.querySelector("[data-a=rev]"))) b.onclick = function () { mark(x, null); };
    if ((b = box.querySelector("[data-a=undo]"))) b.onclick = function () { x.done = null; done = false; sel = x.id; drawAll(); };
  }
  function guess(d) { var w = D.norm(d).split(/\s+/).filter(function (s) { return s.length > 3; }); return w.slice(0, 2).join(" "); }
  function pick(x, v) {
    var box = FB2.$(".fi-pick"); if (!box) return;
    var r = v.trim().length < 2 ? [] : D.search(v).slice(0, 5);
    box.innerHTML = !r.length ? (v.trim().length < 2 ? "" : '<p class="hint" style="padding:8px 4px">No hay productos con «' + esc(v) + "». Si es algo que no se carga, marcalo revisado.</p>") : r.map(function (p) { return '<button data-pid="' + p.id + '">' + D.thumb(p) + '<span class="grow"><b>' + esc(p.desc) + '</b><span class="hint">' + (p.brand ? esc(p.brand) + " · " : "") + (p.stock > 0 ? "hay " + FB2.qty(p.stock, p.unit) : "no hay") + '</span></span><b class="money">' + (p.p ? money(p.p) : "Sin precio") + "</b>" + '<span class="btn subtle sm">Es este</span></button>'; }).join("");
    FB2.$$("[data-pid]", box).forEach(function (b) { b.onclick = function () { if (!FB2.netOk()) { FB2.toast("Necesita conexión.", { kind: "warn" }); return; } mark(x, b.dataset.pid); }; });
  }
  function mark(x, pid) {
    if (!FB2.netOk()) { FB2.toast("Necesita conexión.", { kind: "warn" }); return; }
    var ls = shown(), i = ls.indexOf(x);
    x.done = { pid: pid, by: FB2.PEOPLE[S.who].name, at: "08/12" };
    var nx = ls[i + 1] || ls[i - 1]; sel = nx ? nx.id : null; drawAll();
    FB2.toast(pid ? "Anotado: «" + esc(x.desc) + "» es " + esc(D.product(pid).desc) + "." : "«" + esc(x.desc) + "» quedó revisado.", { undo: function () { x.done = null; sel = x.id; drawAll(); } });
    var f = FB2.$("#fi-q"); if (f) setTimeout(function () { f.focus(); }, 30);
  }
  function onKey(e) {
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !/INPUT/.test(document.activeElement.tagName)) {
      var rows = FB2.$$(".rc-row"); if (!rows.length) return false;
      var i = rows.findIndex(function (r) { return r.dataset.i === sel; });
      i = i < 0 ? 0 : Math.max(0, Math.min(rows.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)));
      choose(rows[i].dataset.i); rows[i].scrollIntoView({ block: "nearest" }); return true;
    }
    return false;
  }
})();
