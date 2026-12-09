/* Versión 2 · Negocio → Ventas en la computadora (14 · pantalla 8). Los cuatro números con sus dos comparaciones
   (R11.1 a R11.3, R10.2), la ganancia con «Ver la ganancia» (R12.5, R12.6), el reparto por medio, persona, día y
   hora (R11.1, R11.5) y «Lo que más se vende» (R11.4), que se ordena y se filtra.
   Teclado: Alt + P el período; ↑ ↓ recorren números y renglones; Enter abre el producto; O cambia el orden del
   ranking; «Bajar planilla», en el «…» de cada tabla. */
(function () {
  "use strict";
  var money = FB2.money, icon = FB2.icon, esc = FB2.esc, bz = FB2.bz, D = window.D2;
  var sort = "units", sup = "", brand = "";
  var SORTS = [["units", "Unidades"], ["amt", "Pesos"], ["profit", "Ganancia"]];
  var cnt = function (n) { return n.toLocaleString("es-AR"); };

  var T = FB2.bizTab({
    id: "business-sales", title: "Ventas", icon: "data-bar-vertical",
    sub: "Qué se vendió, cómo se cobró, quién lo vendió, cuándo y qué productos salen más.",
    kitPerm: "Ver cómo va el negocio", permWhat: "ver cómo va el negocio",
    cases: [["noprofit", "Sin «Ver la ganancia»"], ["empty", "Sin ventas en el período"]],
    dots: function () { return [{ sep: true }, { label: "Cambiar el orden de «Lo que más se vende»", icon: "arrow-swap", key: "O", act: nextSort }]; },
    render: render, after: after
  });
  function profitOk() { return bz.can("Ver la ganancia"); }
  function nextSort() { var ks = SORTS.map(function (s) { return s[0]; }).filter(function (k) { return k !== "profit" || profitOk(); }); sort = ks[(ks.indexOf(sort) + 1) % ks.length]; T.redraw(); }

  function render(F, X, p) {
    var R = X.R, vs = R.vs, pOk = profitOk();
    if (FB2.S["case"] === "empty") return '<div class="card"><div class="empty"><div class="art">' + icon("data-bar-vertical") + "</div><h3>No hubo ventas " + (p === "today" ? "hoy" : "en este período") + "</h3><p>El negocio estuvo cerrado o todavía no se vendió nada. Elegí otro período arriba para ver sus números.</p></div></div>";
    var h = '<div class="bz-row4">' +
      bz.kpi({ title: "Total vendido", value: money(R.total), dPrev: R.d.total, vs: vs, dYear: R.d.yTotal, pv: "antes " + money(R.prev.total) + " · año pasado " + money(R.year.total), info: "Lo cobrado en ventas, con IVA, sin lo devuelto ni lo anulado." }) +
      bz.kpi({ title: "Cantidad de ventas", value: cnt(R.count), dPrev: R.d.count, vs: vs, dYear: R.d.yCount, pv: "antes " + cnt(R.prev.count) + " · año pasado " + cnt(R.year.count) }) +
      bz.kpi({ title: "Promedio por venta", value: money(R.avg), dPrev: R.d.avg, vs: vs, dYear: R.d.yAvg, pv: "antes " + money(R.prev.avg) + " · año pasado " + money(R.year.avg) }) +
      bz.kpi({ title: "Devuelto", value: money(X.returns.amt), foot: icon("arrow-undo", "ic-16") + cnt(X.returns.n) + " devoluciones · ya descontadas del total", info: "Va aparte: no es una venta más, y el total ya lo descuenta." }) + "</div>";
    if (pOk) h += '<div class="bz-row3">' +
      bz.kpi({ title: "Ganancia bruta", value: money(X.gross), foot: "Lo vendido sin IVA menos lo que costó, con el costo del día en que se vendió.", info: "Lo devuelto y lo anulado descuentan su venta y su costo." }) +
      bz.kpi({ title: "Ganancia sobre lo vendido", value: bz.pct1(X.grossPct) + " %", foot: "Sobre lo vendido sin IVA." }) +
      bz.kpi({ title: "Vendido sin costo", value: money(X.noCost), foot: "Ítems libres y servicios: cuentan en las ventas y no tienen ganancia inventada.", info: "Se dice cuánto se vendió así; no se le calcula ganancia." }) + "</div>";
    h += '<div class="sl-grid">' + split("Por medio de pago", "pay", X.byPay, R, true) + split("Por persona", "people", X.people, R) + split("Por día de la semana", "wd", X.weekdays, R) + split("Por hora", "hours", X.hours, R) + "</div>";
    h += ranking(X);
    if (!pOk) h += '<div class="coach">' + icon("lock-closed") + "<b>Sin la ganancia</b><p>Para ver la ganancia bruta, lo vendido sin costo y la ganancia de cada producto hace falta «Ver la ganancia». Pedíselo a quien maneja los usuarios.</p></div>";
    return h;
  }
  function split(title, id, rows, R, icons) {
    var tot = rows.reduce(function (a, r) { return a + r.amt; }, 0);
    var body = '<div class="bz-t"><div class="bz-tr h sl-c"><span>' + (id === "pay" ? "Medio" : id === "people" ? "Persona" : id === "wd" ? "Día" : "Horario") + '</span><span class="r">Ventas</span><span class="r">Vendido</span><span class="r">Del total</span></div>' +
      rows.map(function (r) { return '<div class="bz-tr sl-c" data-row><span class="nm">' + (icons ? icon(r.icon, "ic-16") : "") + esc(r.name) + '</span><span class="r num">' + (r.n ? cnt(r.n) : "—") + '</span><span class="r num">' + (r.amt ? money(r.amt) : "—") + '</span><span class="r">' + bz.share(r.share) + "</span></div>"; }).join("") +
      '<div class="bz-tr tot sl-c"><span>Total</span><span class="r num">' + cnt(R.count) + '</span><span class="r num">' + money(tot) + '</span><span class="r">100 %</span></div></div>' +
      (id === "pay" ? '<div class="bz-foot">' + icon("info", "ic-16") + "Una venta pagada con dos medios cuenta en los dos, con la parte de cada uno.</div>" : "") +
      (id === "wd" ? '<div class="bz-foot">' + icon("info", "ic-16") + "Los domingos el negocio está cerrado.</div>" : "");
    return bz.card({ title: title, id: id, body: body, csv: "Ventas " + title.toLowerCase() });
  }
  function ranking(X) {
    var pOk = profitOk(); if (sort === "profit" && !pOk) sort = "units";
    var list = X.ranking.filter(function (r) { return (!sup || r.sup === sup) && (!brand || r.brand === brand); })
      .sort(function (a, b) { return sort === "profit" ? (b.profit == null ? -1 : a.profit == null ? 1 : b.profit - a.profit) : b[sort] - a[sort]; });
    var brands = X.ranking.map(function (r) { return r.brand; }).filter(function (b, i, a) { return a.indexOf(b) === i; }).sort();
    var sups = bz.SUP.filter(function (s) { return X.ranking.some(function (r) { return r.sup === s[0]; }); }).concat([["own", "Lista propia"]]);
    var tools = '<label class="bz-sel" title="Proveedor">' + icon("building-retail", "ic-16") + '<select data-f="sup"><option value="">Todos los proveedores</option>' + sups.map(function (s) { return '<option value="' + s[0] + '"' + (s[0] === sup ? " selected" : "") + ">" + esc(s[1]) + "</option>"; }).join("") + "</select></label>" +
      '<label class="bz-sel" title="Marca">' + icon("tag", "ic-16") + '<select data-f="brand"><option value="">Todas las marcas</option>' + brands.map(function (b) { return '<option' + (b === brand ? " selected" : "") + ">" + esc(b) + "</option>"; }).join("") + "</select></label>" +
      '<span class="bz-seg" role="radiogroup" aria-label="Ordenar por" title="Ordenar (O)">' + SORTS.filter(function (s) { return s[0] !== "profit" || pOk; }).map(function (s) { return '<button role="radio" data-sort="' + s[0] + '" aria-checked="' + (s[0] === sort) + '">' + s[1] + "</button>"; }).join("") + "</span>";
    var cols = pOk ? "sl-r" : "sl-r np";
    var body = '<div class="bz-t"><div class="bz-tr h ' + cols + '"><span>#</span><span>Producto</span><span class="r">Unidades</span><span class="r">Vendido</span>' + (pOk ? '<span class="r">Ganancia</span>' : "") + "<span></span></div>" +
      (list.length ? list.map(function (r, i) {
        return '<div class="bz-tr ' + cols + '" data-row data-open="' + r.id + '" tabindex="-1"><span class="faint num">' + (i + 1) + '</span><span class="bz-prod">' + D.thumb(r.p) + "<span><b>" + esc(r.desc) + '</b><span class="faint">' + esc(r.brand) + (r.sup === "own" ? "" : " · " + esc(supName(r.sup))) + "</span></span></span>" +
          '<span class="r num">' + cnt(r.units) + " " + esc(r.unit) + '</span><span class="r num">' + money(r.amt) + "</span>" +
          (pOk ? '<span class="r num">' + (r.profit == null ? '<span class="tag" title="Sin costo cargado: no se le inventa una ganancia">sin costo</span>' : money(r.profit)) + "</span>" : "") + '<span class="faint">' + icon("chevron-right", "ic-16") + "</span></div>";
      }).join("") : '<div class="empty" style="padding:24px"><p>Ningún producto vendido con ese proveedor y esa marca en el período.</p><button class="btn" data-a="clear">Sacar los filtros</button></div>') + "</div>" +
      '<div class="bz-foot">' + icon("info", "ic-16") + "Tocá un producto para abrir su ficha. Los primeros " + list.length + " de " + cnt(312) + " productos vendidos; la lista completa, en «Bajar planilla».</div>";
    return bz.card({ title: "Lo que más se vende", id: "rank", sub: "por " + SORTS.filter(function (s) { return s[0] === sort; })[0][1].toLowerCase(), tools: tools, body: body, csv: "Lo que más se vende" });
  }
  function supName(id) { var s = bz.SUP.filter(function (x) { return x[0] === id; })[0]; return s ? s[1] : "Lista propia"; }
  function after(F) {
    FB2.$$("[data-sort]", F.page).forEach(function (b) { b.onclick = function () { sort = b.dataset.sort; T.redraw(); }; });
    FB2.$$("[data-f]", F.page).forEach(function (s) { s.onchange = function () { if (s.dataset.f === "sup") sup = s.value; else brand = s.value; T.redraw(); }; });
    var c = F.page.querySelector("[data-a=clear]"); if (c) c.onclick = function () { sup = ""; brand = ""; T.redraw(); };
    FB2.$$("[data-open]", F.page).forEach(function (r) { r.onclick = function () { open(r.dataset.open); }; r.onkeydown = function (e) { if (e.key === "Enter") open(r.dataset.open); }; });
  }
  function open(id) { FB2.go("products", { "case": "selected", p: id }); }
})();
