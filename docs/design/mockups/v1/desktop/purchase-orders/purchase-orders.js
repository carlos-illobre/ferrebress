/* Depósito → Pedidos a proveedores (11 · pantalla 2, R4.10). Todos los pedidos, del más nuevo al más
   viejo; arriba, cuántos esperan mercadería y cuántos están atrasados, que filtran al tocarlos.
   Estados: ?orders=list|empty. */
(function () {
  "use strict";
  var D = window.DEPOT;
  var scenario = D.q.get("orders") || "list";
  var ORDERS = scenario === "empty" ? [] : D.orders;
  var S = { text: "", status: "all", sup: "all", waiting: false, late: false };

  var tpl = document.createElement("template"); tpl.id = "header-actions";
  tpl.innerHTML = '<a class="btn sm" href="#" data-go="to-buy"><i class="icon-s" data-icon="shopping-bag"></i>Para comprar</a>' +
    '<button class="btn sm btn-dark" data-act="new" data-key="A"><i class="icon-s" data-icon="plus"></i>Armar un pedido</button>';
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML =
    '<div class="dp-list">' +
    '  <div class="stats po-stats" data-stats></div>' +
    '  <div class="dp-bar">' +
    '    <label class="search" for="po-q"><i class="icon" data-icon="search"></i><input id="po-q" data-key="B" placeholder="Buscá por proveedor o producto" autocomplete="off" spellcheck="false"><span class="hint">↑ ↓</span></label>' +
    '    <span class="dp-select"><label class="t-label" for="po-st">Estado</label><select id="po-st" class="select" data-key="E"></select></span>' +
    '    <span class="dp-select"><label class="t-label" for="po-sup">Proveedor</label><select id="po-sup" class="select" data-key="R"></select></span>' +
    '    <span class="spacer"></span><span class="t-detail" data-count></span>' +
    "  </div>" +
    '  <div class="table-wrap" data-wrap><table class="table"><thead><tr><th>Pedido</th><th>Proveedor</th><th>Estado</th><th>Fecha</th><th class="r">Lleva</th><th class="r">Renglones</th><th class="go"></th></tr></thead><tbody data-body></tbody></table></div>' +
    "</div>";
  document.body.insertBefore(main, document.body.firstChild);
  document.body.insertBefore(tpl, document.body.firstChild);

  var FB, $, $$, listCtx;
  function waiting(o) { return o.status === "sent" || o.status === "partial"; }
  function visible() {
    return ORDERS.filter(function (o) {
      if (S.waiting && !waiting(o)) return false;
      if (S.late && !o.late) return false;
      if (S.status !== "all" && o.status !== S.status) return false;
      if (S.sup !== "all" && o.sup !== S.sup) return false;
      if (S.text) {
        var t = D.norm(S.text);
        var hit = D.norm(D.sup(o.sup).name).indexOf(t) >= 0 || o.id.indexOf(S.text) >= 0 || o.lines.some(function (l) { var p = D.anyProd(l.pid); return p && D.matches(p, S.text); });
        if (!hit) return false;
      }
      return true;
    });
  }
  function render() {
    var nWait = ORDERS.filter(waiting).length, nLate = ORDERS.filter(function (o) { return o.late; }).length;
    $("[data-stats]").innerHTML =
      '<button class="stat' + (S.waiting ? " is-selected" : "") + '" data-stat="waiting" data-key="1"><span class="ico">' + FB.icon("truck", "icon") + '</span><span><span class="label" style="display:block">Esperan mercadería</span><span class="value">' + nWait + "</span></span></button>" +
      '<button class="stat' + (nLate ? " urgent" : "") + (S.late ? " is-selected" : "") + '" data-stat="late" data-key="2"><span class="ico">' + FB.icon("clock", "icon") + '</span><span><span class="label" style="display:block">Atrasados · más de 7 días</span><span class="value">' + nLate + "</span></span></button>" +
      '<div class="stat"><span class="ico">' + FB.icon("pencil", "icon") + '</span><span><span class="label" style="display:block">En borrador</span><span class="value">' + ORDERS.filter(function (o) { return o.status === "draft"; }).length + "</span></span></div>";
    FB.decorate($("[data-stats]"));
    $$("[data-stat]").forEach(function (b) { b.addEventListener("click", function () { S[b.dataset.stat] = !S[b.dataset.stat]; render(); }); });
    var rows = visible(), body = $("[data-body]");
    $("[data-count]").innerHTML = rows.length ? "<b>" + rows.length + "</b> pedidos · del más nuevo al más viejo" : "";
    if (!ORDERS.length) {
      body.innerHTML = '<tr><td colspan="7" style="border:0"><div class="empty"><div class="badge">' + FB.icon("clipboard-list", "icon-xl") + '</div><div class="t-section">Todavía no hay pedidos a proveedores</div><p>Armá uno desde «Para comprar», con lo que hace falta, o de cero eligiendo el proveedor.</p><div style="display:flex;gap:8px"><button class="btn" data-go="to-buy">' + FB.icon("shopping-bag", "icon-s") + 'Ir a Para comprar</button><button class="btn btn-dark" data-act="new2">' + FB.icon("plus", "icon-s") + "Armar un pedido</button></div></div></td></tr>";
      $('[data-act="new2"]').addEventListener("click", newOrder); return;
    }
    if (!rows.length) {
      body.innerHTML = '<tr><td colspan="7" style="border:0"><div class="empty"><div class="badge">' + FB.icon("search", "icon-xl") + '</div><div class="t-section">Ningún pedido con lo que elegiste</div><p>Probá sacando algún filtro.</p><button class="btn" data-act="clear">Sacar la búsqueda y los filtros</button></div></td></tr>';
      $('[data-act="clear"]').addEventListener("click", function () { S = { text: "", status: "all", sup: "all", waiting: false, late: false }; $("#po-q").value = ""; $("#po-st").value = "all"; $("#po-sup").value = "all"; render(); });
      return;
    }
    body.innerHTML = rows.map(function (o) {
      var st = D.status[o.status], got = o.lines.filter(function (l) { return l.got >= l.qty; }).length, someGot = o.lines.filter(function (l) { return l.got > 0; }).length;
      return '<tr data-row data-po="' + o.id + '"><td><span class="t-row num">N.º ' + o.id + "</span></td><td>" + D.sup(o.sup).name + "</td>" +
        '<td><div class="dp-marks"><span class="pill ' + st.pill + '">' + FB.icon(st.icon, "icon-s") + st.name + "</span>" + (o.late ? '<span class="pill error">' + FB.icon("clock", "icon-s") + "Atrasado</span>" : "") + "</div></td>" +
        "<td>" + (o.status === "draft" ? '<span class="t-detail">Armado ' + o.made[1] + "</span>" : '<span class="num">' + o.date + "</span>") + "</td>" +
        '<td class="r">' + (waiting(o) ? '<span class="num' + (o.late ? '" style="color:var(--error-text);font-weight:800' : "") + '">' + o.days + " días</span>" : '<span class="t-muted">—</span>') + "</td>" +
        '<td class="r"><span class="num">' + o.lines.length + "</span>" + (o.status !== "draft" && o.status !== "sent" && o.status !== "cancelled" ? '<small class="t-detail" style="display:block">llegaron ' + someGot + "</small>" : "") + "</td>" +
        '<td class="go">' + FB.icon("chevron-right", "icon-s") + "</td></tr>";
    }).join("");
    $$("tr[data-po]").forEach(function (tr) { tr.addEventListener("click", function () { open(tr); }); });
  }
  function open(tr) { D.goWith("purchase-order", "po=" + tr.dataset.po); }
  function newOrder() { D.goWith("purchase-order", "po=new"); }

  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    var st = $("#po-st"), sp = $("#po-sup"), input = $("#po-q");
    st.innerHTML = '<option value="all">Todos</option>' + Object.keys(D.status).map(function (k) { return '<option value="' + k + '">' + D.status[k].name + "</option>"; }).join("");
    sp.innerHTML = '<option value="all">Todos</option>' + D.suppliers.map(function (s) { return '<option value="' + s.id + '">' + s.name + "</option>"; }).join("");
    st.addEventListener("change", function () { S.status = st.value; render(); });
    sp.addEventListener("change", function () { S.sup = sp.value; render(); });
    input.addEventListener("input", function () { S.text = input.value; render(); var f = $("tr[data-po]"); if (f && S.text) FB.mark(f, listCtx); });
    listCtx = FB.list($("[data-body]"), { rows: "tr[data-po]", input: input, onEnter: open });
    $('[data-act="new"]').addEventListener("click", newOrder);
    render();
    D.urlState("orders", "La lista", "orders", [["list", "Con pedidos"], ["empty", "Sin ningún pedido"]]);
    input.focus();
  });
})();
