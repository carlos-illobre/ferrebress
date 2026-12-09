/* Versión 2 · Negocio → Lo que no se vendió en el celular (10 · pantalla 8). Hoy, Semana y Mes a la vista; el rango,
   el motivo y «Actualizar», en el «…» de la pantalla (R19.4). Al tocar uno, cada vez que se pidió y «Pasar a Para comprar». */
(function () {
  "use strict";
  var D = window.D2, DE = window.DE, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S, C = S["case"];
  var F, per = "month", why = "", at = "12:40";
  var groups = C === "empty" ? [] : DE.NOT_SOLD.map(function (g) { return Object.assign({}, g, { times: g.times.slice() }); });
  var PER = { today: ["Hoy", 0], week: ["Semana", 1], month: ["Mes", 7], range: ["08/11 al 08/12", 30] };

  FB2.screen({
    id: "not-sold", part: "business", tab: "not-sold", title: "Lo que no se vendió", phoneTitle: "No se vendió", icon: "arrow-trending-down", perm: "Ver lo que no se vendió",
    cases: [["open", "Uno abierto"], ["empty", "Nada en el período"]],
    dots: function () {
      return [{ label: "Rango de fechas…", icon: "calendar", act: function () { per = "range"; draw(); FB2.toast("Del 08/11 al 08/12", { kind: "info" }); } },
        { head: "Motivo" }].concat([["", "Todos"]].concat(Object.keys(DE.REASONS).map(function (k) { return [k, DE.REASONS[k]]; })).map(function (x) { return { label: x[1], icon: why === x[0] ? "checkmark" : "filter", act: function () { why = x[0]; draw(); } }; }),
        [{ sep: true }, { label: "Actualizar", icon: "arrow-sync", net: true, act: function () { at = "12:44"; draw(); FB2.toast("Actualizado", {}); } }]);
    },
    render: function (f) { F = f; build(); }
  });
  function build() {
    F.page.innerHTML = (FB2.offline() ? '<div class="msgbar warn">' + icon("wifi-off") + '<span class="grow">Necesita conexión · ' + at + "</span></div>" : "") + '<div class="fchips inset hidden-scroll ns-per"></div><div class="ns-list' + (FB2.offline() ? " net-gray" : "") + '"></div>';
    draw();
    if (C === "open") setTimeout(function () { open(groups[0]); }, 150);
  }
  function times(g) { return g.times.filter(function (t) { return t.day <= PER[per][1] && (!why || t.why === why); }); }
  function units(t) { return t.reduce(function (a, x) { return a + x.q; }, 0); }
  function draw() {
    var ch = F.page.querySelector(".ns-per");
    ch.innerHTML = ["today", "week", "month"].concat(per === "range" ? ["range"] : []).map(function (k) { return '<button class="fchip" data-p="' + k + '" aria-pressed="' + (per === k) + '">' + PER[k][0] + "</button>"; }).join("") + (why ? '<button class="fchip" aria-pressed="true" data-w>' + DE.REASONS[why] + icon("dismiss", "ic-16") + "</button>" : "");
    FB2.iconize(ch);
    FB2.$$("[data-p]", ch).forEach(function (b) { b.onclick = function () { per = b.dataset.p; draw(); }; });
    var wb = ch.querySelector("[data-w]"); if (wb) wb.onclick = function () { why = ""; draw(); };
    var ls = groups.map(function (g) { return { g: g, t: times(g) }; }).filter(function (x) { return x.t.length; }).sort(function (a, b) { return b.t.length - a.t.length; });
    var box = F.page.querySelector(".ns-list");
    box.innerHTML = !ls.length ? '<div class="empty"><div class="art">' + icon("arrow-trending-down") + "</div><h3>En este período no se anotó nada</h3><p>Se anota en Vender, con «No llevó».</p></div>"
      : '<p class="t2 ns-at">Lo más pedido primero · ' + at + '</p><div class="p-list">' + ls.map(function (x) {
        var g = x.g;
        return '<button class="p-row" data-g="' + g.id + '" style="width:100%;border-left:0;border-right:0;border-top:0;text-align:left"><span class="ns-c"><b>' + x.t.length + '</b><span class="t2">veces</span></span><span class="grow"><span class="t1">' + esc(g.name) + '</span><span class="t2">' + FB2.qty(units(x.t), g.unit) + " · " + DE.REASONS[x.t[0].why] + '</span>' + (g.toBuy || !g.inCat ? '<span class="tags">' + (g.toBuy ? '<span class="tag info">En para comprar</span>' : "") + (g.inCat ? "" : '<span class="tag">No está en el catálogo</span>') + "</span>" : "") + "</span>" + icon("chevron-right") + "</button>";
      }).join("") + "</div>";
    FB2.iconize(box);
    FB2.$$("[data-g]", box).forEach(function (b) { b.onclick = function () { open(groups.filter(function (g) { return g.id === b.dataset.g; })[0]); }; });
  }
  function open(g) {
    var t = times(g), can = FB2.can("Encargar compras");
    var l = FB2.sheet({ title: "Lo que no se vendió", full: true, back: true, headExtra: g.inCat ? "" : '<button class="p-ib" data-a="dots" aria-label="Más">' + icon("more-horizontal") + "</button>", body: "",
      foot: can ? '<button class="btn primary touch block" data-a="buy" data-net' + (!g.inCat || g.toBuy ? " disabled" : "") + ">" + icon("cart") + (g.toBuy ? "Ya está en Para comprar" : g.inCat ? "Pasar a Para comprar" : "No está en el catálogo") + "</button>" : "" });
    l.el.classList.add("rc-sheet");
    var last = (t.filter(function (x) { return x.price; })[0] || {}).price;
    l.body.innerHTML = '<div class="rc-hero"><h2>' + esc(g.name) + '</h2><div class="tags">' + (g.toBuy ? '<span class="tag info">' + icon("cart") + "En para comprar</span>" : "") + (g.inCat ? "" : '<span class="tag">' + icon("note") + "No está en el catálogo</span>") + "</div></div>" +
      '<div class="kpis" style="--n:3"><div class="kpi"><span class="kpi-l">Veces</span><span class="kpi-v">' + t.length + '</span></div><div class="kpi"><span class="kpi-l">Unidades</span><span class="kpi-v">' + units(t) + '</span></div><div class="kpi"><span class="kpi-l">Último</span><span class="v money" style="font-size:16px">' + (last ? money(last) : "—") + "</span></div></div>" +
      '<div class="rc-lines">' + t.map(function (x) { return '<div><span class="d"><b>' + x.when + '</b><span class="hint">' + esc(x.who) + " · " + (x.why === "none" ? "Sin motivo" : DE.REASONS[x.why]) + '</span></span><b class="money">' + FB2.qty(x.q, g.unit) + (x.price ? '<span class="hint" style="display:block;font-weight:400">' + money(x.price) + "</span>" : "") + "</b></div>"; }).join("") + "</div>";
    FB2.iconize(l.body); FB2.iconize(l.el);
    var b;
    if ((b = l.el.querySelector("[data-a=buy]"))) b.onclick = function () { g.toBuy = true; l.close(true); draw(); FB2.toast("Pasó a Para comprar", { undo: function () { g.toBuy = false; draw(); } }); };
    if ((b = l.el.querySelector("[data-a=dots]"))) b.onclick = function (e) {
      var others = groups.filter(function (x) { return x !== g && !x.inCat; });
      FB2.menu(e.currentTarget, others.length ? [{ head: "Juntar con…" }].concat(others.map(function (o) { return { label: o.name, icon: "link", net: true, act: function () { g.times = g.times.concat(o.times).sort(function (a, c) { return a.day - c.day; }); groups.splice(groups.indexOf(o), 1); l.close(true); draw(); FB2.toast("Se juntaron", { action: ["Separar", function () { g.times = g.times.filter(function (x) { return o.times.indexOf(x) < 0; }); groups.push(o); draw(); }] }); } }; })) : [{ label: "No hay otra descripción para juntar", icon: "info", disabled: true }]);
    };
  }
})();
