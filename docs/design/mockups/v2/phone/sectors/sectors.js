/* Versión 2 · Los sectores, en el celular (16 · pantallas 2 y 3). La lista en el orden del local; un toque abre el
   sector a pantalla completa con sus productos, «Contar» y el PDF. Crear abajo; renombrar, mover y borrar en el «…». */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, C = S["case"] || "";
  var can = FB2.can("Contar stock"), stats = DEP.SECTOR_STATS, F;
  var list = C === "empty" ? [] : D.SECTORS.map(function (s) { return { id: s.id, name: s.name }; });
  FB2.screen({
    id: "sectors", part: "deposit", tab: "counts", icon: "location", title: "Sectores", back: "counts", noTabs: true, dock: can,
    cases: [["empty", "Sin sectores"], ["sector", "Un sector abierto"]],
    render: function (fr) { F = fr; draw(); if (C === "sector") setTimeout(function () { openSector("her"); }, 200); }
  });
  function draw() {
    F.page.innerHTML = list.length ? '<div class="p-list">' + list.map(function (s, i) { var st = stats[s.id] || { n: 0 }; return '<button class="p-row dp-prow" data-i="' + i + '"><span class="hint num" style="width:18px">' + (i + 1) + '</span><span class="grow"><span class="t1">' + esc(s.name) + '</span><span class="t2">' + st.n + " productos · " + (st.last ? "contado " + st.last : "nunca") + "</span></span>" + (st.open ? '<span class="tag info">Abierto</span>' : "") + icon("chevron-right", "dp-chev") + "</button>"; }).join("") +
      '<button class="p-row dp-prow" data-go="stock" data-go-params=\'{"sec":"none"}\'><span class="grow"><span class="t1">Sin sector</span><span class="t2">' + DEP.NO_SECTOR.n + " productos</span></span>" + icon("chevron-right", "dp-chev") + "</button></div>"
      : '<div class="empty"><div class="art">' + icon("location") + "</div><h3>Sin sectores</h3><p>Un sector es un lugar del local que se cuenta de una vez.</p></div>";
    FB2.iconize(F.page); FB2.wireGo(F.page);
    FB2.$$("[data-i]", F.page).forEach(function (b) { b.onclick = function () { openSector(list[+b.dataset.i].id); }; });
    if (F.dock) { F.dock.innerHTML = '<button class="btn touch primary" data-net>' + icon("add", "ic-24") + "Crear un sector</button>"; FB2.iconize(F.dock); F.dock.firstChild.onclick = create; }
  }
  function create() {
    var L = FB2.sheet({ title: "Nuevo sector", body: '<div class="input touch"><input id="n" placeholder="Nombre"></div><span class="hint" id="e"></span>', foot: '<button class="btn touch primary" data-a="ok">Crear</button>' });
    L.el.querySelector("[data-a=ok]").onclick = function () { var v = L.el.querySelector("#n").value.trim(), e = L.el.querySelector("#e");
      if (!v || list.some(function (s) { return D.norm(s.name) === D.norm(v); })) { L.el.querySelector(".input").classList.add("invalid"); e.textContent = v ? "Ya existe." : "Escribí el nombre."; e.style.color = "var(--bad)"; return; }
      L.close(true); list.push({ id: "n", name: v }); draw(); FB2.toast("Creado", { undo: function () { list.pop(); draw(); } }); };
  }
  function openSector(id) {
    var s = list.filter(function (x) { return x.id === id; })[0], i = list.indexOf(s), st = stats[id] || { n: 0 };
    var prods = D.PRODUCTS.filter(function (p) { return p.sector === id; }).sort(function (a, b) { return a.desc.localeCompare(b.desc); });
    var L = FB2.sheet({ title: s.name, full: true, back: true, headExtra: can ? '<button class="btn subtle icon" data-a="dots" aria-label="Más">' + icon("more-horizontal") + "</button>" : "",
      body: '<div class="dp-pband"><span class="t2">' + st.n + " productos</span><b>" + (st.open ? "Abierto: " + st.open.done + " de " + st.open.of : st.last ? "Contado el " + st.last : "Nunca se contó") + "</b></div>" +
        '<div class="p-list">' + prods.map(function (p, k) { var abc = D.abc(p.id) || "C"; return '<div class="p-row"><span class="grow"><span class="t1">' + esc(p.desc) + '</span><span class="t2">' + esc(p.code || "") + " · " + (st.last || "nunca") + '</span></span><span class="tag ' + (abc === "A" ? "bad" : abc === "B" ? "warn" : "") + '">' + abc + "</span></div>"; }).join("") + "</div>",
      foot: can ? '<button class="btn touch primary" data-a="count" style="width:100%">' + icon("number-symbol", "ic-24") + (st.open ? "Retomar" : "Contar") + "</button>" : "" });
    var c = L.el.querySelector("[data-a=count]"); if (c) c.onclick = function () { FB2.go("count"); };
    var d = L.el.querySelector("[data-a=dots]"); if (d) d.onclick = function () {
      FB2.menu(d, [{ label: "PDF para contar", icon: "document-pdf", act: function () { FB2.toast("PDF bajado", { kind: "ok" }); } }, { label: "Sacar o pasar productos", icon: "arrow-swap", act: function () { FB2.toast("Tildá los productos", { kind: "info" }); } }, { sep: true },
        { label: "Subirlo", icon: "arrow-up", disabled: !i, act: function () { list.splice(i - 1, 0, list.splice(i, 1)[0]); draw(); FB2.toast("Subido", { undo: function () { list.splice(i, 0, list.splice(i - 1, 1)[0]); draw(); } }); } },
        { label: "Renombrar", icon: "edit", net: true, act: function () { FB2.toast("Escribí el nombre nuevo", { kind: "info" }); } },
        { label: "Borrar", icon: "delete", danger: true, net: true, disabled: !!st.open, why: "Tiene un conteo abierto", act: function () { L.close(true); list.splice(i, 1); draw(); FB2.toast(st.n + " quedan «Sin sector»", { undo: function () { list.splice(i, 0, s); draw(); } }); } }]); };
  }
})();
