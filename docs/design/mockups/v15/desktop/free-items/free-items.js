/* Catálogo → Ítems libres (10 · pantalla 9, R2.9). Lo vendido que no estaba en el catálogo, para anotar a
   qué producto corresponde o marcarlo «Revisado»; un revisado vuelve a la lista con «Volver a revisar». No cambia la venta ni mueve stock. */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search);
  var MODE = Q.get("items") || "list"; // list | empty
  var FB;
  var ITEMS = [
    { id: "i1", desc: "Tarugo nylon 12 con tope", qty: 40, unit: "un.", price: 90, who: "Tomás Rivas", when: "Hoy 11:05", sale: "0412" },
    { id: "i2", desc: "Manguera cristal 3/8 por metro", qty: 6, unit: "m", price: 1200, who: "Lucía Ferreyra", when: "Hoy 09:48", sale: "0407" },
    { id: "i3", desc: "codo epoxi 1/2 gris", qty: 2, unit: "un.", price: 2300, who: "Tomás Rivas", when: "Ayer 17:20", sale: "0398" },
    { id: "i4", desc: "Repuesto mochila inodoro (sapito)", qty: 1, unit: "un.", price: 4500, who: "Tomás Rivas", when: "Ayer 10:12", sale: "0391" },
    { id: "i5", desc: "Afilado de cadena motosierra", qty: 1, unit: "un.", price: 6000, who: "Lucía Ferreyra", when: "05/12 16:40", sale: "0370" },
    { id: "i6", desc: "Burlete autoadhesivo marrón", qty: 5, unit: "m", price: 800, who: "Tomás Rivas", when: "04/12 12:02", sale: "0362" },
    { id: "r1", desc: "Disco flap 115 grano 60", qty: 3, unit: "un.", price: 2900, who: "Tomás Rivas", when: "02/12 10:30", sale: "0349", done: { product: "Disco flap 115 mm G60", code: "DF-115-60", by: "Lucía Ferreyra", at: "03/12" } },
    { id: "r2", desc: "pila AA alcalina suelta", qty: 4, unit: "un.", price: 900, who: "Lucía Ferreyra", when: "30/11 18:15", sale: "0331", done: { by: "Lucía Ferreyra", at: "01/12" } },
    { id: "r3", desc: "Silicona acética transparente", qty: 1, unit: "un.", price: 5200, who: "Tomás Rivas", when: "28/11 11:44", sale: "0322", done: { product: "Sellador silicona acética transp. 280 ml", code: "SS-280T", by: "Lucía Ferreyra", at: "29/11" } }
  ];
  var CATALOG = [["Tarugo nylon 12 mm con tope", "TN-12T", 95], ["Tarugo nylon 10 mm con tope", "TN-10T", 70], ["Manguera cristal 3/8\" (m)", "MC-38", 1250], ["Manguera cristal 1/2\" (m)", "MC-12", 1500], ["Codo epoxi 1/2\" gris", "CE-12G", 2400], ["Flotante para mochila de inodoro", "FM-01", 4300], ["Burlete autoadhesivo marrón 9 mm (m)", "BA-9M", 850], ["Disco flap 115 mm G60", "DF-115-60", 2900], ["Sellador silicona acética transp. 280 ml", "SS-280T", 5200]];
  var S = { view: "todo", open: null };

  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="page"><div class="toolbar"><div class="segmented" data-view><button data-v="todo" data-key="1">Por revisar <span class="count" data-c="todo"></span></button><button data-v="done" data-key="2">Revisados</button></div>' +
    '<button class="help-q" data-help="Anotar el producto no cambia la venta ni mueve stock: sirve para saber qué falta en las listas." data-help-title="Para qué sirve" aria-label="Para qué sirve">?</button></div>' +
    '<div class="table-wrap"><table class="table" id="fi-table"><thead></thead><tbody></tbody></table></div><div class="list-foot"></div></div>';
  document.body.insertBefore(main, document.body.firstChild);

  function list() { return MODE === "empty" ? [] : ITEMS.filter(function (i) { return S.view === "todo" ? !i.done : !!i.done; }); }
  function render() {
    FB.$$("[data-v]").forEach(function (b) { b.classList.toggle("is-selected", b.dataset.v === S.view); });
    var pend = MODE === "empty" ? 0 : ITEMS.filter(function (i) { return !i.done; }).length;
    FB.$('[data-c="todo"]').textContent = pend; FB.$('[data-c="todo"]').hidden = !pend;
    var l = list(), tb = FB.$("#fi-table tbody");
    FB.$("#fi-table thead").innerHTML = "<tr><th>Descripción</th><th class=\"num\">Cant.</th><th class=\"num\">Precio</th><th>Quién lo vendió</th><th>Cuándo</th><th>" + (S.view === "todo" ? "" : "Corresponde a") + "</th>" + (S.view === "todo" ? "" : "<th></th>") + "</tr>";
    if (!l.length) {
      tb.innerHTML = '<tr><td colspan="7" style="padding:0"><div class="empty"><span class="badge">' + FB.icon("list-checks", "icon-l") + '</span><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">' + (S.view === "todo" ? "No hay ítems libres para revisar" : "Todavía no se revisó ninguno") + (S.view === "todo" ? ' <button class="help-q" data-help="Lo que se vende como ítem libre en Vender aparece acá, para anotar a qué producto corresponde." aria-label="Por qué">?</button>' : ' <button class="help-q" data-help="Los que anotes o marques «Revisado» quedan acá." aria-label="Por qué">?</button>') + "</div></div></td></tr>";
      FB.$(".list-foot").textContent = ""; return;
    }
    tb.innerHTML = l.map(function (i) {
      var last = S.view === "todo" ?
        '<td class="nowrap" style="text-align:right"><span class="row-acts"><button class="btn sm btn-primary" data-a="pick" data-key="P">' + FB.icon("search", "icon-s") + 'Es este producto…</button><button class="btn sm btn-plain" data-a="done" data-key="R">' + FB.icon("check", "icon-s") + "Revisado</button></span></td>" :
        '<td style="max-width:300px">' + (i.done.product ? "<b>" + FB.esc(i.done.product) + '</b><span class="t-detail">' + i.done.code + " · " + i.done.by.split(" ")[0] + " el " + i.done.at + "</span>" : '<span class="pill outline">Revisado, sin producto</span><span class="t-detail">' + i.done.by.split(" ")[0] + " el " + i.done.at + "</span>") + "</td>" +
        '<td class="nowrap" style="text-align:right"><span class="row-acts"><button class="btn sm btn-plain" data-a="back" data-key="V">' + FB.icon("rotate-ccw", "icon-s") + "Volver a revisar</button></span></td>";
      return '<tr data-row data-id="' + i.id + '"' + (S.open === i.id ? ' class="is-open"' : "") + '><td style="max-width:330px"><b>' + FB.esc(i.desc) + '</b><span class="t-detail">Venta N.º ' + i.sale + '</span></td><td class="num nowrap">' + FB.qty(i.qty, i.unit) + '</td><td class="num nowrap">' + FB.money(i.price) + '</td><td class="nowrap">' + i.who + '</td><td class="nowrap">' + i.when + "</td>" + last + "</tr>";
    }).join("");
    FB.$(".list-foot").innerHTML = "<span>" + l.length + (S.view === "todo" ? " por revisar" : " revisados") + "</span>";
    FB.$$("tr[data-row]", tb).forEach(function (tr) {
      tr.addEventListener("click", function () { mark(tr.dataset.id); });
      FB.$$("[data-a]", tr).forEach(function (b) { b.addEventListener("click", function (e) { e.stopPropagation(); act(b.dataset.a, find(tr.dataset.id)); }); });
    });
    if (!S.open || !l.some(function (i) { return i.id === S.open; })) mark(l[0].id); else mark(S.open);
  }
  function find(id) { return ITEMS.filter(function (i) { return i.id === id; })[0]; }
  // solo la fila elegida muestra sus acciones (y sus atajos), así Alt P y Alt R son de una sola fila
  function mark(id) {
    S.open = id;
    FB.$$("#fi-table tr[data-row]").forEach(function (tr) {
      var on = tr.dataset.id === id; tr.classList.toggle("is-open", on);
      FB.$$("[data-a]", tr).forEach(function (b) { if (on) b.setAttribute("data-key", { pick: "P", done: "R", back: "V" }[b.dataset.a]); else b.removeAttribute("data-key"); b.style.visibility = on ? "" : "hidden"; });
    });
    FB.decorate(FB.$("#fi-table"));
  }
  function act(a, i) {
    if (FB.offline()) { FB.toast("Los ítems libres necesitan conexión", { icon: "wifi-off" }); return; }
    if (a === "done") { i.done = { by: FB.person().name, at: "08/12" }; S.open = null; render(); FB.toast("«" + i.desc + "» quedó revisado", { ok: true, undo: function () { delete i.done; S.open = i.id; render(); } }); }
    if (a === "pick") pick(i);
    // R2.9: un revisado vuelve a «Por revisar», con lo anotado borrado; «Deshacer» lo deja como estaba
    if (a === "back") { var was = i.done; delete i.done; S.open = null; render(); FB.toast("«" + i.desc + "» volvió a «Por revisar»", { undo: function () { i.done = was; S.open = i.id; render(); } }); }
  }
  function pick(i) {
    var body = FB.h('<div style="display:grid;gap:12px"><dl class="facts"><dt>Se vendió como</dt><dd>' + FB.esc(i.desc) + "</dd><dt>Cantidad y precio</dt><dd>" + FB.qty(i.qty, i.unit) + " a " + FB.money(i.price) + " · venta N.º " + i.sale + '</dd></dl><label class="search" for="fi-q"><i class="icon" data-icon="search"></i><input id="fi-q" placeholder="Nombre o código del producto" autocomplete="off" spellcheck="false"><span class="hint">↑ ↓</span></label><div class="table-wrap" style="max-height:300px"><table class="table tight" id="fi-cat"><tbody></tbody></table></div></div>');
    var d = FB.dialog({ size: "lg", icon: "search", title: "¿A qué producto corresponde?", subtitle: "Elegilo y se anota; la venta no cambia", body: body, focus: "#fi-q",
      foot: '<span class="spacer"></span><button class="btn btn-plain" data-close>Cancelar <span class="hint">Esc</span></button>' });
    var q = FB.$("#fi-q", d.el), tb = FB.$("#fi-cat tbody", d.el);
    q.value = i.desc.split(" ").slice(0, 2).join(" ");
    function draw() {
      var w = window.CUSTOMERS.norm(q.value.trim()).split(/\s+/).filter(Boolean);
      var r = CATALOG.filter(function (c) { var hay = window.CUSTOMERS.norm(c[0] + " " + c[1]); return w.every(function (x) { return hay.indexOf(x) >= 0; }); });
      tb.innerHTML = r.length ? r.map(function (c) { return '<tr data-row data-code="' + c[1] + '"><td><b>' + FB.esc(c[0]) + '</b><span class="t-detail">' + c[1] + '</span></td><td class="num nowrap">' + FB.money(c[2]) + '</td><td class="nowrap" style="text-align:right"><span class="t-detail" style="display:inline">Enter</span></td></tr>'; }).join("") :
        '<tr><td><div class="empty" style="padding:20px"><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">No hay un producto así <button class="help-q" data-help="Probá con otra palabra o marcalo «Revisado»." aria-label="Qué hacer">?</button></div></div></td></tr>';
      FB.$$("tr[data-row]", tb).forEach(function (tr) { tr.addEventListener("click", function () { choose(tr.dataset.code); }); });
    }
    function choose(code) {
      var c = CATALOG.filter(function (x) { return x[1] === code; })[0];
      d.close("ok"); i.done = { product: c[0], code: c[1], by: FB.person().name, at: "08/12" }; S.open = null; render();
      FB.toast("«" + i.desc + "» corresponde a " + c[0], { ok: true, undo: function () { delete i.done; S.open = i.id; render(); } });
    }
    q.addEventListener("input", draw); draw();
    q.addEventListener("keydown", function (e) { var m = FB.marked(); if (e.key === "Enter" && !(m && m.closest("#fi-cat"))) { var f = FB.$("tr[data-row]", tb); if (f) { e.preventDefault(); e.stopPropagation(); choose(f.dataset.code); } } });
    FB.list(FB.$("#fi-cat", d.el), { rows: "tr[data-row]", input: q, onEnter: function (tr) { choose(tr.dataset.code); } });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB;
    if (!FB.$("#fi-table")) return; // sin permiso: el marco muestra «Sin permiso» en lugar de la pantalla
    FB.$$("[data-v]").forEach(function (b) { b.addEventListener("click", function () { S.view = b.dataset.v; S.open = null; render(); }); });
    FB.list(FB.$("#fi-table"), { rows: "tr[data-row]", onEnter: function (tr) { mark(tr.dataset.id); } });
    var prev = FB.onMark; // la fila marcada con ↑ ↓ es la elegida: sus acciones aparecen ahí
    FB.onMark = function (el, ctx) { if (prev) prev(el, ctx); if (el && el.matches && el.matches("#fi-table tr[data-row]") && el.dataset.id !== S.open) mark(el.dataset.id); };
    FB.addState({ id: "items", label: "Ítems libres", value: MODE, options: [["list", "Con ítems"], ["empty", "No hay para revisar"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("items", v); location.href = u.toString(); } });
    render();
    if (Q.get("open") === "pick") setTimeout(function () { pick(ITEMS[0]); }, 300);
  });
})();
