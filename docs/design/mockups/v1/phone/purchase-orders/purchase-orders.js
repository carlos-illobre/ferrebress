/* Depósito → Pedidos a proveedores en el celular (11 · pantalla 2, R4.10). Del más nuevo al más viejo; arriba, los que
   esperan mercadería y los atrasados, que filtran al tocarlos; los filtros de estado y proveedor como chips; abajo, el
   buscador y «Armar un pedido».
   Estados: ?orders=list|empty. */
(function () {
  "use strict";
  var D = window.DEPOT, PD = window.PD;
  var ORDERS = (D.q.get("orders") || "list") === "empty" ? [] : D.orders;
  var S = { text: "", status: "all", sup: "all", waiting: false, late: false };

  PD.scaffold({
    head: PD.MORE_BTN,
    bar: PD.searchBar("po-q", "Buscá proveedor, producto o N.º", { acts: '<button class="btn btn-dark block" data-act="new">' + '<i class="icon-s" data-icon="plus"></i>Armar un pedido</button>' }),
    main: '<div class="stats po-stats" data-stats></div><div class="dp-chips" data-chips></div><div class="dp-count" data-count></div><div data-list></div>'
  });

  var FB, $, $$, search;
  function waiting(o) { return o.status === "sent" || o.status === "partial"; }
  function visible() {
    return ORDERS.filter(function (o) {
      if (S.waiting && !waiting(o)) return false;
      if (S.late && !o.late) return false;
      if (S.status !== "all" && o.status !== S.status) return false;
      if (S.sup !== "all" && o.sup !== S.sup) return false;
      if (S.text) {
        var t = D.norm(S.text);
        return D.norm(D.sup(o.sup).name).indexOf(t) >= 0 || o.id.indexOf(S.text) >= 0 || o.lines.some(function (l) { var p = D.anyProd(l.pid); return p && D.matches(p, S.text); });
      }
      return true;
    });
  }
  function renderStats() {
    var nWait = ORDERS.filter(waiting).length, nLate = ORDERS.filter(function (o) { return o.late; }).length, nDraft = ORDERS.filter(function (o) { return o.status === "draft"; }).length;
    var el = $("[data-stats]"); el.hidden = !ORDERS.length;
    el.innerHTML =
      '<button class="stat' + (S.waiting ? " is-selected" : "") + '" data-stat="waiting" aria-pressed="' + S.waiting + '"><span class="label">Esperan mercadería</span><span class="value num">' + nWait + "</span></button>" +
      '<button class="stat' + (nLate ? " urgent" : "") + (S.late ? " is-selected" : "") + '" data-stat="late" aria-pressed="' + S.late + '"><span class="label">Atrasados · +7 días</span><span class="value num">' + nLate + "</span></button>" +
      '<div class="stat"><span class="label">En borrador</span><span class="value num">' + nDraft + "</span></div>";
    $$("[data-stat]", el).forEach(function (b) { b.addEventListener("click", function () { S[b.dataset.stat] = !S[b.dataset.stat]; render(); }); });
  }
  function renderChips() {
    var c = $("[data-chips]"); c.hidden = !ORDERS.length;
    var st = S.status === "all" ? "Estado" : D.status[S.status].name, sp = S.sup === "all" ? "Proveedor" : D.sup(S.sup).name;
    c.innerHTML = '<button class="chip' + (S.status !== "all" ? " is-selected" : "") + '" data-c="status">' + st + (S.status !== "all" ? '<span class="x" data-x="status">' + FB.icon("x", "icon-s") + "</span>" : FB.icon("chevron-down", "icon-s")) + "</button>" +
      '<button class="chip' + (S.sup !== "all" ? " is-selected" : "") + '" data-c="sup">' + sp + (S.sup !== "all" ? '<span class="x" data-x="sup">' + FB.icon("x", "icon-s") + "</span>" : FB.icon("chevron-down", "icon-s")) + "</button>";
    $$("[data-c]", c).forEach(function (b) {
      b.addEventListener("click", function (e) {
        var x = e.target.closest("[data-x]"); if (x) { S[x.dataset.x] = "all"; render(); return; }
        if (b.dataset.c === "status") PD.pickFrom({ title: "Estado", icon: "filter", current: S.status, items: [{ value: "all", label: "Todos" }].concat(Object.keys(D.status).map(function (k) { var s = D.status[k]; return { value: k, label: s.name, icon: s.icon, end: '<span class="t-detail num">' + ORDERS.filter(function (o) { return o.status === k; }).length + "</span>" }; })), onPick: function (it) { S.status = it.value; render(); } });
        else PD.pickFrom({ title: "Proveedor", icon: "truck", search: "Buscá el proveedor", current: S.sup, items: [{ value: "all", label: "Todos" }].concat(D.suppliers.map(function (s) { return { value: s.id, label: s.name, icon: "truck", end: '<span class="t-detail num">' + ORDERS.filter(function (o) { return o.sup === s.id; }).length + "</span>" }; })), onPick: function (it) { S.sup = it.value; render(); } });
      });
    });
  }
  function rowHtml(o) {
    var st = D.status[o.status], someGot = o.lines.filter(function (l) { return l.got > 0; }).length;
    var when = o.status === "draft" ? "Armado " + o.made[1] : "Enviado el " + o.date;
    var got = o.status !== "draft" && o.status !== "sent" && o.status !== "cancelled" ? " · llegaron " + someGot : "";
    return '<button class="item po-row" data-po="' + o.id + '"><span class="main"><span class="t-row"><span class="num">N.º ' + o.id + "</span> · " + D.sup(o.sup).name + '</span><span class="t-detail">' + when + " · " + o.lines.length + " renglones" + got + '</span><span class="pills"><span class="pill sm ' + st.pill + '">' + FB.icon(st.icon, "icon-s") + st.name + "</span>" + (o.late ? '<span class="pill sm error">' + FB.icon("clock", "icon-s") + "Atrasado</span>" : "") + "</span></span>" +
      '<span class="end">' + (waiting(o) ? '<span class="po-days num' + (o.late ? " is-late" : "") + '">' + o.days + '</span><small class="t-detail">días</small>' : "") + "</span>" + FB.icon("chevron-right", "icon chev") + "</button>";
  }
  function renderList() {
    var el = $("[data-list]"), cnt = $("[data-count]");
    if (!ORDERS.length) {
      cnt.innerHTML = "";
      el.innerHTML = PD.empty("clipboard-list", "Todavía no hay pedidos", "Armá uno desde «Para comprar», con lo que hace falta, o de cero eligiendo el proveedor.", '<button class="btn" data-go="to-buy">' + FB.icon("shopping-bag", "icon-s") + "Ir a Para comprar</button>");
      FB.decorate(el); return;
    }
    var rows = visible();
    cnt.innerHTML = rows.length ? "<b>" + rows.length + "</b> pedidos · del más nuevo al más viejo" : "";
    if (!rows.length) {
      el.innerHTML = PD.empty("search-x", "Ningún pedido con lo que elegiste", "Probá sacando algún filtro.", '<button class="btn" data-act="clear">' + FB.icon("filter-x", "icon-s") + "Sacar búsqueda y filtros</button>");
      FB.decorate(el); $('[data-act="clear"]', el).addEventListener("click", clearAll); return;
    }
    el.innerHTML = '<div class="list">' + rows.map(rowHtml).join("") + "</div>";
    FB.decorate(el);
    $$("[data-po]", el).forEach(function (b) { b.addEventListener("click", function () { PD.go("purchase-order", "po=" + b.dataset.po); }); });
  }
  function clearAll() { S = { text: "", status: "all", sup: "all", waiting: false, late: false }; search.set(""); render(); }
  function render() { renderStats(); renderChips(); renderList(); }
  function screenMenu() {
    FB.menu({ title: "Pedidos a proveedores", items: [
      { icon: "plus", label: "Armar un pedido", sub: "De cero, eligiendo el proveedor", onClick: function () { PD.go("purchase-order", "po=new"); } },
      { icon: "shopping-bag", label: "Ir a Para comprar", onClick: function () { PD.go("to-buy"); } },
      "sep",
      { icon: "filter-x", label: "Sacar búsqueda y filtros", disabled: !(S.text || S.waiting || S.late || S.status !== "all" || S.sup !== "all"), onClick: clearAll }
    ] });
  }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    search = PD.wireSearch("po-q", function (t) { S.text = t; renderList(); });
    $('[data-act="screen-more"]').addEventListener("click", screenMenu);
    $('[data-act="new"]').addEventListener("click", function () { PD.go("purchase-order", "po=new"); });
    render();
    PD.state("orders", "La lista", "orders", [["list", "Con pedidos"], ["empty", "Sin ningún pedido"]]);
  });
})();
