/* Bloque F · inventory · Negocio → Inventario (14 · pantalla 10).
   La plata parada en los estantes: el estante del depósito con una etiqueta de precio gigante colgada, lo que
   vale todo lo que hay a costo de reponer. El reparto por proveedor y por marca es un cartel de dos caras que se
   da vuelta. Lo que no rota son las cajas con polvo y telarañas: nadie las tocó en 90 días.
   El período no cambia esta pestaña: en vez de la perilla está la hoja del almanaque de hoy. */
(function () {
  "use strict";
  var V3 = window.V3, F = window.F3, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, money = V3.money, esc = V3.esc, PH = V3.device === "phone";
  var C = F.C, INK = F.INK;
  var PROFIT = V3.can("Ver la ganancia") && C !== "noprofit";
  var BY_SUP = [["Pinturas Ribera", 4120000], ["Aceros Litoral", 3980000], ["Bulonera Centro", 3410000], ["Importadora Delta", 2760000], ["Eléctrica Moreno", 1840000], ["Herrajes Oeste", 1300000], ["Distribuidora Norte", 830000]];
  var BY_BRAND = [["Alba", 3600000], ["Bahco", 1950000], ["Fixser", 1720000], ["Dowen Pagio", 1640000], ["Fischer", 1380000], ["Macroled", 1290000], ["Tyrolit", 1120000], ["Stanley", 860000], ["Otras 38 marcas", 4680000]];
  var STILL = [["Taladro percutor 13 mm 750 W", 3, "un.", "1/9", 98, 184000, null], ["Llave combinada 13 mm", 14, "un.", "4/9", 95, 110600, "combination-wrench"], ["Bisagra munición 3\" bronce platil", 36, "un.", "9/8", 121, 82800, null],
    ["Cerradura de embutir 503 para puerta placa", 4, "un.", "12/7", 149, 63200, null], ["Sierra copa bimetálica 32 mm", 2, "un.", "11/5", 211, 31000, null]];
  var main;

  function shelfArt() {
    var boxes = "", cols = ["#d4ad7b", "#c99a5b", "#dcb98a", "#b98d55"];
    [0, 1, 2].forEach(function (r) { for (var i = 0; i < 6; i++) { var w = 22 + (i * 7 + r * 5) % 12, x = 14 + i * 34; boxes += '<rect x="' + x + '" y="' + (22 + r * 46 - (w - 22)) + '" width="' + w + '" height="' + (18 + (w - 22)) + '" fill="' + cols[(i + r) % 4] + '" stroke="' + INK + '" stroke-width="1"/>'; } });
    return F.svg("0 0 230 160", '<rect x="6" y="4" width="8" height="152" fill="#8b949b"/><rect x="216" y="4" width="8" height="152" fill="#8b949b"/>' +
      [42, 88, 134].map(function (y) { return '<rect x="6" y="' + y + '" width="218" height="7" fill="#a9b0b6" stroke="#6d757c"/>'; }).join("") + boxes, "shelf-art");
  }
  function dustBox(i) {
    return F.svg("0 0 64 54", '<rect x="6" y="16" width="52" height="34" fill="#c9a57a" stroke="' + INK + '" stroke-width="1.5"/><path d="M6 16l8-10h52l-8 10z" fill="#d9b98f" stroke="' + INK + '" stroke-width="1.5"/>' +
      '<path d="M6 16h52" stroke="#8a6a46" stroke-width="3" stroke-dasharray="2 4" opacity=".6"/>' + [0, 1, 2, 3, 4, 5].map(function (k) { return '<circle cx="' + (12 + (k * 9 + i * 5) % 44) + '" cy="' + (24 + (k * 7) % 22) + '" r="1.2" fill="#9b8d7a"/>'; }).join("") +
      '<path class="web" d="M58 16 L40 16 M58 16 L58 34 M58 16 L44 28 M52 16 Q54 20 58 22 M46 16 Q50 24 58 28 M42 16 Q48 30 58 33" stroke="#e9e4da" stroke-width="1" fill="none"/>', "dust-box");
  }

  V3.screen({ id: "inventory", title: "Cómo va el negocio", perm: ["Ver cómo va el negocio", "Ver la ganancia"], needsNet: true,
    cases: [["noprofit", "Sin «Ver la ganancia»: solo lo que no rota"], ["empty", "Sin stock contado"]],
    render: function (m) {
      main = m; m.classList.add("inv-screen", "f-office");
      F.head(m, { left: '<div class="almanac"><span class="al-sheet"><small>dic</small><b>8</b><small>martes</small></span><span class="al-txt"><b>Números de hoy</b><small>El período no cambia el inventario: es lo que hay ahora, a lo que cuesta reponerlo.</small></span></div>',
        onRefresh: draw, cajon: [{ title: "Los números", items: [F.refreshItem()] }, { title: "Bajar planilla", items: (PROFIT ? [
          { label: "Invertido por proveedor", icon: "download", letter: "P", onClick: function () { F.down("invertido-por-proveedor.xlsx"); } },
          { label: "Invertido por marca", icon: "download", letter: "M", onClick: function () { F.down("invertido-por-marca.xlsx"); } }] : []).concat([
          { label: "Lo que no rota", icon: "download", letter: "R", onClick: function () { F.down("lo-que-no-rota.xlsx"); } }]) }] });
      m.appendChild(h('<div class="inv-body' + (PROFIT ? "" : " single") + '">' + (PROFIT ? '<section class="inv-money" data-money></section>' : "") + '<section class="inv-still" data-still></section></div>'));
      draw();
    } });

  function draw() {
    var mo = $("[data-money]", main);
    if (mo) {
      if (C === "empty") mo.innerHTML = '<div class="inv-shelf empty">' + shelfArt() + '<div class="empty-hint"><span class="hand">Todavía no hay nada contado</span><span>El dinero invertido aparece cuando se cuentan los productos.</span><button class="btn sm" data-go="counts">' + icon("list") + "Ir a Conteos</button></div></div>";
      else {
        mo.innerHTML = '<div class="inv-shelf"><span class="shelf-wrap">' + shelfArt() + '</span><button class="big-tag" data-total><span class="bt-hole"></span><small>Invertido en mercadería</small><b class="hand">' + money(18240000) + "</b><span>a costo de reponer, sin IVA</span></button></div>" +
          '<button class="uncounted" data-go="stock"><span class="uq">?</span><span><b>4 productos sin contar</b> quedan afuera de esta cuenta</span><span class="link">Verlos en Stock</span></button>' +
          '<div class="flip inv-split" data-split><div class="flip-inner"><div class="face front split-face">' + splitList("Por proveedor", BY_SUP, "brand") + '</div><div class="face back split-face">' + splitList("Por marca", BY_BRAND, "sup") + "</div></div></div>";
        $("[data-total]", mo).onclick = function () { F.explain("Invertido en mercadería", [["Productos contados con stock", "412"], ["Cada uno: su cantidad por el costo de la lista vigente, sin IVA", ""], ["Productos sin contar (no se suman)", "4"], { 0: "Total", 1: money(18240000), total: true }], "Los fallados no son stock y no se suman."); };
        $$("[data-turn]", mo).forEach(function (b) { b.onclick = function () { $("[data-split]", mo).classList.toggle("is-flipped"); }; });
      }
    }
    var L = C === "empty" ? [] : STILL;
    var front = '<div class="still-paper"><div class="still-h"><b class="hand">Lo que no rota</b><span>Con stock y sin ninguna venta en 90 días' + (PROFIT ? ", ordenado por lo que vale lo parado" : "") + "</span></div>" +
      (L.length ? '<div class="still-rows" data-rows>' + L.map(function (r, i) {
        return '<button class="still-row" data-go="products" style="--d:' + i * 60 + 'ms"><span class="sr-box">' + dustBox(i) + '</span><span class="sr-name"><b>' + esc(r[0]) + "</b><small>Última venta: " + r[3] + " · hace " + r[4] + ' días</small></span><span class="sr-q">' + V3.qty(r[1], r[2]) + "</span>" + (PROFIT ? '<span class="sr-v">' + money(r[5]) + "</span>" : "") + "</button>"; }).join("") + "</div>" +
        (PROFIT ? '<div class="bp-tot"><span>Parado en total</span><b>' + money(471600) + "</b></div>" : "") :
        '<div class="empty-hint"><span class="hand">' + (C === "empty" ? "Sin stock contado" : "Todo rota") + "</span><span>" + (C === "empty" ? "Cuando se cuenten los productos, acá aparece lo que no se vende." : "Todo lo que tiene stock se vendió en los últimos 90 días.") + "</span></div>") + "</div>";
    var card = F.flipCard({ cls: "still-card", front: front, backTitle: "Lo que no rota", file: "lo-que-no-rota.xlsx" });
    var sb = $("[data-still]", main); sb.innerHTML = ""; sb.appendChild(card);
    var rows = $("[data-rows]", main); if (rows) V3.markList(rows, ".still-row");
  }
  function splitList(title, list, other) {
    var mx = list[0][1];
    return '<div class="sp-h"><b class="hand">' + title + '</b><button class="btn ghost sm" data-turn>' + icon("flip") + (other === "brand" ? (PH ? "Por marca" : "Dar vuelta: por marca") : (PH ? "Por proveedor" : "Dar vuelta: por proveedor")) + "</button></div>" +
      list.map(function (r) { return '<div class="sp-row"><span>' + esc(r[0]) + "</span><b>" + money(r[1]) + "</b>" + F.bar(r[1] / mx, "#6d757c") + "</div>"; }).join("");
  }
})();
