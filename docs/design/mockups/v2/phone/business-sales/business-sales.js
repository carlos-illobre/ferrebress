/* Versión 2 · Negocio → Ventas en el celular (14 · pantalla 8). Los números (al tocar uno, contra el año pasado),
   la ganancia con «Ver la ganancia», el reparto en una lista que cambia con las pastillas y «Lo que más se
   vende», con su orden y su filtro en una hoja. */
(function () {
  "use strict";
  var money = FB2.money, icon = FB2.icon, esc = FB2.esc, bz = FB2.bz, D = window.D2;
  var sort = "units", sup = "", brand = "", split = "pay", more = false;
  var SPLITS = [["pay", "Medio de pago"], ["people", "Persona"], ["wd", "Día"], ["hours", "Hora"]];
  var cnt = function (n) { return n.toLocaleString("es-AR"); };

  var T = FB2.bizTab({
    id: "business-sales", title: "Ventas", icon: "data-bar-vertical", kitPerm: "Ver cómo va el negocio", permWhat: "ver cómo va el negocio",
    cases: [["noprofit", "Sin «Ver la ganancia»"], ["empty", "Sin ventas en el período"]],
    render: render, after: after
  });
  function pOk() { return bz.can("Ver la ganancia"); }

  function render(F, X, p) {
    var R = X.R, vs = "vs. " + R.prevName.toLowerCase().replace("noviembre", "1–8 nov.");
    if (FB2.S["case"] === "empty") return '<div class="empty"><div class="art">' + icon("data-bar-vertical") + "</div><h3>No hubo ventas " + (p === "today" ? "hoy" : "en este período") + "</h3><p>Elegí otro período.</p></div>";
    var h = '<div class="bz-ks">' +
      bz.kpi({ wide: true, title: "Total vendido", value: money(R.total), dPrev: R.d.total, dYear: R.d.yTotal, vsShort: vs }) +
      bz.kpi({ title: "Ventas", value: cnt(R.count), dPrev: R.d.count, dYear: R.d.yCount }) +
      bz.kpi({ title: "Promedio", value: money(R.avg), dPrev: R.d.avg, dYear: R.d.yAvg }) +
      bz.kpi({ title: "Devuelto", value: money(X.returns.amt), foot: cnt(X.returns.n) + " devoluciones, ya descontadas" }) +
      (pOk() ? bz.kpi({ title: "Ganancia bruta", value: money(X.gross), foot: bz.pct1(X.grossPct) + " % de lo vendido sin IVA" }) : "") + "</div>" +
      (pOk() ? '<div class="bz-note">' + icon("info", "ic-16") + "Sin costo (ítems libres y servicios): " + money(X.noCost) + ", sin ganancia.</div>" : "");
    var rows = { pay: X.byPay, people: X.people, wd: X.weekdays, hours: X.hours }[split];
    h += '<div class="bz-sec">Cómo se vendió</div><div class="bz-chips hidden-scroll" role="radiogroup">' + SPLITS.map(function (s) { return '<button role="radio" data-split="' + s[0] + '" aria-checked="' + (s[0] === split) + '">' + s[1] + "</button>"; }).join("") + "</div>" +
      '<div class="bz-list">' + rows.map(function (r) { return '<div class="bz-li">' + (r.icon ? icon(r.icon) : "") + '<span class="grow"><span class="t1">' + esc(r.name) + '</span><span class="t2">' + (r.n ? cnt(r.n) + " ventas" : "Cerrado") + '</span></span><span class="r"><b class="num">' + (r.amt ? money(r.amt) : "—") + "</b><span>" + bz.pct1(r.share * 100) + " %</span></span></div>"; }).join("") + "</div>";
    var list = X.ranking.filter(function (r) { return (!sup || r.sup === sup) && (!brand || r.brand === brand); })
      .sort(function (a, b) { return sort === "profit" ? (b.profit || -1) - (a.profit || -1) : b[sort] - a[sort]; });
    var shown = more ? list : list.slice(0, 6), fil = (sup ? 1 : 0) + (brand ? 1 : 0);
    h += '<div class="bz-sec">Lo que más se vende<span class="grow"></span><button class="btn subtle" data-a="order">' + icon("filter", "ic-16") + "Orden" + (fil ? " · " + fil : "") + "</button></div>" +
      '<div class="bz-list">' + (shown.length ? shown.map(function (r, i) {
        var v = sort === "units" ? cnt(r.units) + " " + r.unit : sort === "amt" ? money(r.amt) : (r.profit == null ? "sin costo" : money(r.profit));
        var sub = sort === "units" ? money(r.amt) : sort === "amt" ? cnt(r.units) + " " + r.unit : "ganancia";
        return '<button class="bz-li" data-open="' + r.id + '"><span class="faint num" style="width:16px">' + (i + 1) + "</span>" + D.thumb(r.p) + '<span class="grow"><span class="t1">' + esc(r.desc) + '</span><span class="t2">' + esc(r.brand) + '</span></span><span class="r"><b class="num">' + v + "</b><span>" + sub + "</span></span></button>";
      }).join("") : '<div class="bz-li"><span class="grow t2">Nada con ese filtro.</span></div>') + "</div>" +
      (!more && list.length > 6 ? '<button class="btn" data-a="more" style="width:100%">Ver los ' + list.length + "</button>" : "");
    return h;
  }
  function after(F) {
    FB2.$$("[data-split]", F.page).forEach(function (b) { b.onclick = function () { split = b.dataset.split; T.redraw(); }; });
    FB2.$$("[data-open]", F.page).forEach(function (b) { b.onclick = function () { FB2.go("products", { "case": "selected", p: b.dataset.open }); }; });
    var m = F.page.querySelector("[data-a=more]"); if (m) m.onclick = function () { more = true; T.redraw(); };
    F.page.querySelector("[data-a=order]") && (F.page.querySelector("[data-a=order]").onclick = orderSheet);
  }
  function orderSheet() {
    var X = FB2.bizData(T.period());
    var brands = X.ranking.map(function (r) { return r.brand; }).filter(function (b, i, a) { return a.indexOf(b) === i; }).sort();
    var sorts = [["units", "Unidades"], ["amt", "Pesos"]].concat(pOk() ? [["profit", "Ganancia"]] : []);
    var sh = FB2.sheet({ title: "Lo que más se vende", body: '<div class="cx-form" style="display:grid;gap:16px">' +
      '<div class="field"><label>Ordenar por</label>' + FB2.cash.pills("sort", sorts, sort) + "</div>" +
      '<div class="field"><label>Proveedor</label><div class="input touch"><select data-f="sup"><option value="">Todos</option>' + bz.SUP.map(function (s) { return '<option value="' + s[0] + '"' + (s[0] === sup ? " selected" : "") + ">" + esc(s[1]) + "</option>"; }).join("") + '<option value="own">Lista propia</option></select></div></div>' +
      '<div class="field"><label>Marca</label><div class="input touch"><select data-f="brand"><option value="">Todas</option>' + brands.map(function (b) { return "<option" + (b === brand ? " selected" : "") + ">" + esc(b) + "</option>"; }).join("") + "</select></div></div></div>",
      foot: '<button class="btn" data-a="clear">Sacar filtros</button><button class="btn primary" data-a="ok">Ver</button>' });
    var ns = sort;
    FB2.cash.wirePills(sh.el, "sort", function (v) { ns = v; });
    sh.el.querySelector("[data-a=ok]").onclick = function () { sort = ns; sup = sh.el.querySelector("[data-f=sup]").value; brand = sh.el.querySelector("[data-f=brand]").value; sh.close(); T.redraw(); };
    sh.el.querySelector("[data-a=clear]").onclick = function () { sup = ""; brand = ""; sh.close(); T.redraw(); };
  }
})();
