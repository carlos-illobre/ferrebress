/* Catálogo → Ítems libres en el celular (10 · pantalla 9, R2.9). Lo vendido que no estaba en el catálogo,
   para anotar a qué producto corresponde o marcarlo «Revisado»; un revisado vuelve con «Volver a revisar». No cambia la venta ni mueve stock.
   Los mismos datos que desktop/free-items. Estados: ?items=list|empty · ?open=pick */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search);
  var MODE = Q.get("items") || "list";
  var FB, $, $$;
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
  var S = { view: "todo" };

  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="segmented fi-view" role="tablist"><button data-v="todo">Por revisar <span class="count" data-c="todo"></span></button><button data-v="done">Revisados</button></div>' +
    '<div data-list></div>';
  document.body.insertBefore(main, document.body.firstChild);

  function list() { return MODE === "empty" ? [] : ITEMS.filter(function (i) { return S.view === "todo" ? !i.done : !!i.done; }); }
  function undoDone(i) { i.done = null; render(); }
  function render() {
    $$("[data-v]").forEach(function (b) { var on = b.dataset.v === S.view; b.classList.toggle("is-selected", on); b.setAttribute("aria-selected", on); });
    var pend = MODE === "empty" ? 0 : ITEMS.filter(function (i) { return !i.done; }).length;
    $('[data-c="todo"]').textContent = pend; $('[data-c="todo"]').hidden = !pend;
    var l = list(), box = $("[data-list]");
    if (!l.length) {
      box.innerHTML = '<div style="margin-top:12px">' + window.SC.empty("list-checks", S.view === "todo" ? "No hay ítems libres para revisar <button class=\"help-q\" data-help=\"Lo que se vende como ítem libre en Vender aparece acá, para anotar a qué producto corresponde.\" aria-label=\"Por qué\">?</button>" : "Todavía no se revisó ninguno <button class=\"help-q\" data-help=\"Los que anotes o marques «Revisado» quedan acá.\" aria-label=\"Por qué\">?</button>", "") + "</div>";
      FB.decorate(box); return;
    }
    box.innerHTML = '<div class="sc-count">' + l.length + (S.view === "todo" ? " por revisar" : " revisados") + ' <button class="help-q" data-help="Anotar el producto no cambia la venta ni mueve stock: sirve para saber qué falta en las listas." data-help-title="Para qué sirve">?</button></div><div class="list">' + l.map(function (i, n) { // n: 00 · R1.12, se destaca solo la acción del primer renglón
      var bottom = S.view === "todo" ?
        '<div class="acts"><button class="btn ' + (n === 0 ? "btn-primary" : "btn-soft") + '" data-a="pick">' + FB.icon("search", "icon-s") + 'Es este producto…</button><button class="btn btn-plain" data-a="done" style="flex:0 0 auto">' + FB.icon("check", "icon-s") + "Revisado</button></div>" :
        (i.done.product ? '<div class="fi-done">' + FB.icon("link", "icon-s") + "<span>" + FB.esc(i.done.product) + "</span></div>" : '<div class="pills"><span class="pill outline">Revisado, sin producto</span></div>') + '<div class="t-detail" style="margin-top:2px">' + (i.done.code ? i.done.code + " · " : "") + i.done.by.split(" ")[0] + " el " + i.done.at + "</div>" +
        '<div class="acts" style="margin-top:8px"><button class="btn btn-plain sm" data-a="back" style="flex:0 0 auto">' + FB.icon("rotate-ccw", "icon-s") + "Volver a revisar</button></div>";
      var todo = S.view === "todo";
      return '<div class="item sc-row fi-row" data-id="' + i.id + '"><div class="main"><div class="t-row">' + FB.esc(i.desc) + '</div><div class="t-detail">' + i.who.split(" ")[0] + " · " + i.when + " · venta N.º " + i.sale + "</div>" + (todo ? "" : bottom) + '</div><div class="end"><b class="num">' + FB.qty(i.qty, i.unit) + '</b><span class="t-detail">' + FB.money(i.price) + "</span></div>" + (todo ? bottom : "") + "</div>";
    }).join("") + "</div>";
    FB.decorate(box);
    $$("[data-id]", box).forEach(function (r) { $$("[data-a]", r).forEach(function (b) { b.addEventListener("click", function () { act(b.dataset.a, find(r.dataset.id)); }); }); });
  }
  function find(id) { return ITEMS.filter(function (i) { return i.id === id; })[0]; }
  function act(a, i) {
    if (FB.offline()) { FB.toast("Los ítems libres necesitan conexión", { icon: "wifi-off" }); return; }
    if (a === "done") { i.done = { by: FB.person().name, at: "08/12" }; render(); FB.toast("«" + i.desc + "» quedó revisado", { ok: true, undo: function () { undoDone(i); } }); }
    if (a === "pick") pick(i);
    // R2.9: un revisado vuelve a «Por revisar»; «Deshacer» lo deja como estaba
    if (a === "back") { var was = i.done; i.done = null; render(); FB.toast("«" + i.desc + "» volvió a «Por revisar»", { undo: function () { i.done = was; render(); } }); }
  }
  function pick(i) {
    var body = FB.h('<div class="sc-stack"><div class="card sc-box" style="gap:4px"><span class="t-label">Se vendió como</span><b>' + FB.esc(i.desc) + '</b><span class="t-detail">' + FB.qty(i.qty, i.unit) + " a " + FB.money(i.price) + " · venta N.º " + i.sale + "</span></div>" +
      '<label class="search" for="fi-q"><i class="icon" data-icon="search"></i><input id="fi-q" placeholder="Nombre o código del producto" autocomplete="off" spellcheck="false" enterkeyhint="search"></label><div class="list fi-cat" data-cat></div></div>');
    var d = FB.sheet({ icon: "search", title: "¿A qué producto corresponde?", subtitle: "Elegilo y se anota; la venta no cambia", size: "full", body: body, footClass: "stack-foot",
      foot: '<button class="btn btn-plain" data-close>Cancelar</button>' });
    var q = $("#fi-q", d.el), box = $("[data-cat]", d.el);
    q.value = i.desc.split(" ").slice(0, 2).join(" ");
    function draw() {
      var w = window.CUSTOMERS.norm(q.value.trim()).split(/\s+/).filter(Boolean);
      var r = CATALOG.filter(function (c) { var hay = window.CUSTOMERS.norm(c[0] + " " + c[1]); return w.every(function (x) { return hay.indexOf(x) >= 0; }); });
      box.innerHTML = r.length ? r.map(function (c) { return '<button class="item" data-code="' + c[1] + '"><div class="main"><div class="t-row">' + FB.esc(c[0]) + '</div><div class="t-detail">' + c[1] + '</div></div><div class="end"><b class="num">' + FB.money(c[2]) + "</b></div></button>"; }).join("") :
        '<div class="empty" style="padding:20px"><div class="t-section" style="display:flex;gap:8px;align-items:center;justify-content:center">No hay un producto así <button class="help-q" data-help="Probá con otra palabra o marcalo «Revisado»." aria-label="Qué hacer">?</button></div></div>';
      $$("[data-code]", box).forEach(function (b) { b.addEventListener("click", function () { choose(b.dataset.code); }); });
    }
    function choose(code) {
      var c = CATALOG.filter(function (x) { return x[1] === code; })[0];
      d.close("ok"); i.done = { product: c[0], code: c[1], by: FB.person().name, at: "08/12" }; render();
      FB.toast("«" + i.desc + "» corresponde a " + c[0], { ok: true, undo: function () { undoDone(i); } });
    }
    q.addEventListener("input", draw); draw();
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    $$("[data-v]").forEach(function (b) { b.addEventListener("click", function () { S.view = b.dataset.v; render(); }); });
    FB.addState({ id: "items", label: "Ítems libres", value: MODE, options: [["list", "Con ítems"], ["empty", "No hay para revisar"]], onChange: function (v) { FB.reloadWith("items", v); } });
    FB.addState({ id: "open", label: "Abrir", value: Q.get("open") || "", options: [["", "La lista"], ["pick", "Es este producto…"]], onChange: function (v) { FB.reloadWith("open", v); } });
    render();
    if (Q.get("open") === "pick") setTimeout(function () { pick(ITEMS[0]); }, 300);
  });
})();
