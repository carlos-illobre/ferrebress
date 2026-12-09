/* Versión 2 · Negocio → Lo que no se vendió en la computadora (10 · pantalla 8, R19.4 y R19.5). Arriba, el período y el
   motivo; a la izquierda, los grupos, primero lo que más veces se pidió; al lado, cada vez que se pidió. Letras fijas:
   B busca · C pasa el elegido a «Para comprar». El período, el motivo y «Actualizar» también están en el «…» de la
   pantalla; «Juntar con…» y «Separar», en el del grupo. */
(function () {
  "use strict";
  var D = window.D2, DE = window.DE, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S, C = S["case"];
  var F, q = "", per = "month", why = "", at = "12:40";
  var groups = C === "empty" ? [] : DE.NOT_SOLD.map(function (g) { return Object.assign({}, g, { times: g.times.slice() }); });
  if (C === "merged") merge(find("g3"), find("g9"), "tarugo nylon 12 con tope");
  var sel = C === "empty" ? null : C === "merged" || C === "free" ? "g3" : "g1";
  if (C === "free") per = "range";
  var PER = { today: ["Hoy", 0], week: ["Esta semana", 1], month: ["Este mes", 7], range: ["Del 08/11 al 08/12", 30] };

  FB2.screen({
    id: "not-sold", part: "business", tab: "not-sold", title: "Lo que no se vendió", icon: "arrow-trending-down", perm: "Ver lo que no se vendió",
    sub: "Lo que se pidió en el mostrador y no se llevó, anotado con «No llevó» desde Vender. Sirve para saber qué conviene tener.",
    cases: [["merged", "Dos descripciones juntadas"], ["free", "Uno que no está en el catálogo"], ["empty", "Nada en el período"]],
    dots: function () {
      return [{ head: "Período" }].concat(Object.keys(PER).map(function (k) { return { label: PER[k][0], icon: per === k ? "checkmark" : "calendar", act: function () { per = k; drawAll(); } }; }),
        [{ head: "Motivo" }], [["", "Todos los motivos"]].concat(Object.keys(DE.REASONS).map(function (k) { return [k, DE.REASONS[k]]; })).map(function (x) { return { label: x[1], icon: why === x[0] ? "checkmark" : "filter", act: function () { why = x[0]; drawAll(); } }; }),
        [{ sep: true }, { head: "Los números" }, { label: "Actualizar", icon: "arrow-sync", key: "U", net: true, act: refresh }]);
    },
    onKey: onKey,
    render: function (f) { F = f; build(); }
  });
  function find(id) { return groups.filter(function (g) { return g.id === id; })[0]; }
  function merge(a, b, name) { a.parts = [{ id: a.id, name: a.name, times: a.times.slice() }, { id: b.id, name: b.name, times: b.times.slice() }].concat(b.parts || []); a.times = a.times.concat(b.times).sort(function (x, y) { return x.day - y.day; }); a.name = name; groups.splice(groups.indexOf(b), 1); }
  function refresh() { FB2.toast("Actualizado: números de las 12:44.", {}); at = "12:44"; drawAside(); }
  function drawAside() { var u = FB2.$(".ns-upd"); if (!u) return; u.innerHTML = icon("clock", "ic-16") + "Números de las " + at + ' · <button class="link" data-a="upd" data-net>Actualizar</button>'; FB2.iconize(u); u.querySelector("[data-a=upd]").onclick = refresh; }

  function build() {
    F.page.classList.add("noscroll");
    F.page.innerHTML = (FB2.offline() ? '<div class="msgbar warn">' + icon("wifi-off") + '<span class="grow"><b>Necesita conexión.</b> Se ve lo último que se calculó, de las 12:40.</span></div>' : "") +
      '<div class="ns-bar"><div class="ns-seg" role="group" aria-label="Período"></div><div class="ns-why"></div></div>' +
      '<div class="rc-split net-gray"><section class="card rc-list"><div class="rc-top"><div class="input lg" data-key="B">' + icon("search") + '<input id="q" placeholder="Buscá un producto o una descripción" autocomplete="off"><span class="kbd">↑ ↓</span></div></div>' +
      '<div class="rc-sum"></div><div class="rc-rows scroll-thin"></div></section><section class="card rc-detail scroll-thin"></section></div>';
    FB2.iconize(F.page); drawAside();
    var qi = FB2.$("#q"); qi.oninput = function () { clearTimeout(qi._t); qi._t = setTimeout(function () { q = qi.value; drawList(); }, 120); };
    drawAll(); setTimeout(function () { qi.focus(); }, 40);
  }
  function drawAll() { drawBar(); drawList(); drawDetail(); }
  function drawBar() {
    var seg = FB2.$(".ns-seg"), w = FB2.$(".ns-why");
    seg.innerHTML = Object.keys(PER).map(function (k) { return '<button class="rc-chip" data-p="' + k + '" aria-pressed="' + (per === k) + '">' + (k === "range" ? icon("calendar", "ic-16") : "") + PER[k][0] + "</button>"; }).join("");
    w.innerHTML = '<span class="hint">Motivo</span>' + [["", "Todos"]].concat(Object.keys(DE.REASONS).map(function (k) { return [k, DE.REASONS[k]]; })).map(function (x) { return '<button class="rc-chip" data-w="' + x[0] + '" aria-pressed="' + (why === x[0]) + '">' + x[1] + "</button>"; }).join("");
    FB2.iconize(seg);
    FB2.$$("[data-p]", seg).forEach(function (b) { b.onclick = function () { if (b.dataset.p === "range" && per !== "range") FB2.toast("Rango: del 08/11 al 08/12. En la aplicación se eligen las dos fechas.", { kind: "info" }); per = b.dataset.p; drawAll(); }; });
    FB2.$$("[data-w]", w).forEach(function (b) { b.onclick = function () { why = b.dataset.w; drawAll(); }; });
  }
  function times(g) { return g.times.filter(function (t) { return t.day <= PER[per][1] && (!why || t.why === why); }); }
  function listed() {
    var v = D.norm(q.trim());
    return groups.map(function (g) { return { g: g, t: times(g) }; }).filter(function (x) { return x.t.length && (!v || D.norm(x.g.name).indexOf(v) >= 0); })
      .sort(function (a, b) { return b.t.length - a.t.length || units(b.t) - units(a.t); });
  }
  function units(t) { return t.reduce(function (a, x) { return a + x.q; }, 0); }
  function reasons(t) { var c = {}; t.forEach(function (x) { c[x.why] = (c[x.why] || 0) + 1; }); return Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }).map(function (k) { return { k: k, n: c[k] }; }); }
  function last(t) { for (var i = 0; i < t.length; i++) if (t[i].price) return t[i].price; return null; }
  function drawList() {
    var ls = listed(), rows = FB2.$(".rc-rows"), sum = FB2.$(".rc-sum");
    if (sel && !ls.some(function (x) { return x.g.id === sel; })) sel = ls.length ? ls[0].g.id : null;
    sum.innerHTML = '<span class="grow"><b>' + ls.length + "</b> " + (ls.length === 1 ? "cosa" : "cosas") + " pedidas " + PER[per][0].toLowerCase() + (why ? " por «" + DE.REASONS[why] + "»" : "") + ", lo más pedido primero</span><span class=\"ns-upd\"></span>"; drawAside();
    if (!ls.length) {
      rows.innerHTML = '<div class="empty"><div class="art">' + icon("arrow-trending-down") + "</div><h3>" + (groups.length && (q || why) ? "Nada con eso" : "En este período no se anotó nada") + "</h3><p>" + (groups.length && (q || why) ? "Probá con otro motivo o borrá la búsqueda." : "Se anota desde Vender: con la venta armada, «…» → <b>No llevó</b>. Cada renglón queda acá con su cantidad, su precio y el motivo.") + "</p>" +
        (groups.length && per !== "range" ? '<button class="btn" data-a="wider">' + icon("calendar") + "Ver el último mes</button>" : "") + "</div>";
      FB2.iconize(rows); var wb = rows.querySelector("[data-a=wider]"); if (wb) wb.onclick = function () { per = "range"; drawAll(); };
      drawDetail(); return;
    }
    rows.innerHTML = '<div class="grid-h rc-gh ns-grid"><span>Qué se pidió</span><span class="r">Veces</span><span class="r">Unidades</span><span>Motivos</span><span class="r">Último precio</span></div>' + ls.map(function (x) {
      var g = x.g, t = x.t, rs = reasons(t);
      return '<div class="row rc-row ns-grid' + (g.id === sel ? " sel" : "") + '" data-row data-g="' + g.id + '"><div class="t"><b>' + esc(g.name) + '</b><span class="ns-tags">' + (g.inCat ? "" : '<span class="tag">' + icon("note") + "No está en el catálogo</span>") + (g.toBuy ? '<span class="tag info">' + icon("cart") + "En para comprar</span>" : "") + (g.parts ? '<span class="tag">' + icon("link") + "Juntados " + g.parts.length + "</span>" : "") + "</span></div>" +
        '<b class="r ns-n">' + t.length + '</b><span class="r">' + FB2.qty(units(t), g.unit) + '</span><span class="ns-rs">' + rs.slice(0, 2).map(function (r) { return '<span class="hint">' + DE.REASONS[r.k] + (rs.length > 1 ? " " + r.n : "") + "</span>"; }).join("") + (rs.length > 2 ? '<span class="hint">y ' + (rs.length - 2) + " más</span>" : "") + '</span><b class="r money">' + (last(t) ? money(last(t)) : '<span class="hint">—</span>') + "</b></div>";
    }).join("");
    FB2.iconize(rows);
    FB2.$$(".rc-row", rows).forEach(function (r) { r.onclick = function () { choose(r.dataset.g); }; });
  }
  function choose(id) { sel = id; FB2.$$(".rc-row").forEach(function (r) { r.classList.toggle("sel", r.dataset.g === id); }); drawDetail(); }

  function drawDetail() {
    var box = FB2.$(".rc-detail"), g = sel ? find(sel) : null, t = g ? times(g) : [];
    if (!g || !t.length) {
      box.innerHTML = '<div class="empty"><div class="art">' + icon("arrow-trending-down") + '</div><h3>Elegí una fila</h3><p>Se ve cada vez que se pidió: cuándo, quién atendía, cuánto, a qué precio y por qué no se llevó.</p></div>' +
        '<div class="coach">' + icon("lightbulb") + "<b>Para qué sirve</b><ul><li>Lo que se pide seguido y <b>No había</b>: conviene comprarlo. Pasalo a <b>Para comprar</b> (Alt + C).</li><li>Lo que se va por <b>Precio</b>: mirá la lista del proveedor.</li><li>Lo que <b>No lo trabajamos</b> y se repite: quizás convenga traerlo.</li></ul></div>";
      FB2.iconize(box); return;
    }
    var canBuy = FB2.can("Encargar compras"), rs = reasons(t), p = g.pid ? D.product(g.pid) : null;
    var html = '<header class="rc-dh"><span class="rc-ic">' + (p ? D.thumb(p) : icon("note")) + '</span><div class="grow"><h2>' + esc(g.name) + '</h2><span class="hint">' + (p ? "En el catálogo · " + (p.stock > 0 ? "hay " + FB2.qty(p.stock, p.unit) : "no hay") : "No está en el catálogo: se anotó con su descripción") + '</span><div class="tags">' + (g.toBuy ? '<span class="tag info">' + icon("cart") + "En para comprar</span>" : "") + (g.parts ? '<span class="tag">' + icon("link") + "Juntado de " + g.parts.length + " descripciones</span>" : "") + "</div></div>" +
      '<button class="dots-btn boxed" data-dots="card" aria-label="Más acciones del grupo" title="Más (Alt + .)">' + icon("more-horizontal") + "</button></header>";
    html += '<div class="ns-stats"><div><span class="hint">Veces</span><b>' + t.length + '</b></div><div><span class="hint">Unidades</span><b>' + FB2.qty(units(t), g.unit) + '</b></div><div><span class="hint">Último precio</span><b class="money">' + (last(t) ? money(last(t)) : "—") + '</b></div><div><span class="hint">Motivos</span><b class="ns-m">' + rs.map(function (r) { return DE.REASONS[r.k] + " " + r.n; }).join(" · ") + "</b></div></div>";
    if (canBuy) {
      html += '<div class="rc-acts"><button class="btn primary" data-key="C" data-a="buy" data-net' + (!g.inCat || g.toBuy ? " disabled" : "") + ">" + icon("cart") + (g.toBuy ? "Ya está en Para comprar" : "Pasar a Para comprar") + "</button></div>";
      if (!g.inCat) html += '<p class="hint">' + icon("info", "ic-16") + " No está en el catálogo: para pasarlo a Para comprar, primero tiene que venir en una lista de precios.</p>";
      if (g.toBuy) html += '<p class="hint">' + icon("info", "ic-16") + " Sale de Para comprar cuando entra en un pedido enviado al proveedor; después se puede volver a pasar.</p>";
    }
    html += '<div class="rc-sec"><h3>Cada vez que se pidió</h3><div class="ns-times"><div class="ns-th"><span>Cuándo · quién atendía</span><span class="r">Cantidad</span><span class="r">Precio</span><span>Motivo</span></div>' + t.map(function (x) {
      return '<div><span class="ns-w"><b>' + x.when + '</b><span class="hint">' + esc(x.who) + '</span></span><span class="r">' + FB2.qty(x.q, g.unit) + '</span><span class="r money">' + (x.price ? money(x.price) : '<span class="hint">Sin precio</span>') + "</span><span>" + (x.why === "none" ? '<span class="hint">Sin motivo</span>' : DE.REASONS[x.why]) + "</span></div>";
    }).join("") + "</div></div>";
    if (g.parts) html += '<div class="rc-sec"><h3>Se juntaron</h3>' + g.parts.map(function (x) { return '<div class="rc-kv"><span>«' + esc(x.name) + "»</span><b>" + x.times.length + " veces</b></div>"; }).join("") + "</div>";
    box.innerHTML = html; FB2.iconize(box);
    var b;
    if ((b = box.querySelector("[data-a=buy]"))) b.onclick = function () { g.toBuy = true; drawList(); drawDetail(); FB2.toast("Pasó a Para comprar: " + esc(g.name) + ".", { undo: function () { g.toBuy = false; drawList(); drawDetail(); }, action: ["Ir a Para comprar", function () { FB2.go("to-buy"); }] }); };
    box.querySelector("[data-dots=card]").onclick = function (e) {
      FB2.menu(e.currentTarget, [
        { label: "Juntar con…", icon: "link", key: "J", net: true, disabled: g.inCat, why: g.inCat ? "Se juntan solo las descripciones libres" : null, act: function () { joinWith(g); } },
        { label: "Separar", icon: "link-dismiss", key: "S", net: true, disabled: !g.parts, why: g.parts ? null : "No está juntado", act: function () { split(g); } },
        { sep: true },
        { label: "Ver el producto", icon: "box", key: "V", disabled: !g.pid, why: g.pid ? null : "No está en el catálogo", act: function () { FB2.go("products"); } }
      ]);
    };
  }
  function joinWith(g) {
    var others = groups.filter(function (x) { return x !== g && !x.inCat; }), pick = others[0] || null, keep = g.name;
    if (!others.length) { FB2.toast("No hay otra descripción libre para juntar.", { kind: "info" }); return; }
    var d = FB2.dialog({ title: "Juntar «" + esc(g.name) + "» con…", icon: "link", body: "", foot: '<button class="btn" data-close>Cancelar</button><button class="btn primary" data-ok>Juntar</button>' });
    function render() {
      d.body.innerHTML = '<p class="muted" style="margin-bottom:10px">Cuando dos descripciones son lo mismo. Se suman sus veces y queda el nombre que elijas; se puede separar después.</p><div class="re-opts">' +
        others.map(function (x) { return '<button class="re-opt" data-o="' + x.id + '" aria-pressed="' + (pick === x) + '">' + icon(pick === x ? "checkmark-circle-f" : "circle") + '<span class="grow"><b>' + esc(x.name) + '</b><span class="hint">' + x.times.length + " veces</span></span></button>"; }).join("") + "</div>" +
        (pick ? '<div class="field" style="margin-top:12px"><label>Queda el nombre</label><div class="re-opts">' + [g.name, pick.name].map(function (n, i) { return '<button class="re-opt" data-n="' + i + '" aria-pressed="' + (keep === n) + '">' + icon(keep === n ? "checkmark-circle-f" : "circle") + "<span class=\"grow\">«" + esc(n) + "»</span></button>"; }).join("") + "</div></div>" : "");
      FB2.iconize(d.body);
      FB2.$$("[data-o]", d.body).forEach(function (b) { b.onclick = function () { pick = find(b.dataset.o); render(); }; });
      FB2.$$("[data-n]", d.body).forEach(function (b) { b.onclick = function () { keep = [g.name, pick.name][+b.dataset.n]; render(); }; });
    }
    render();
    d.el.querySelector("[data-ok]").onclick = function () { d.close(); merge(g, pick, keep); sel = g.id; drawAll(); FB2.toast("Se juntaron: quedó «" + esc(keep) + "».", { action: ["Separar", function () { split(g); }] }); };
  }
  function split(g) {
    var parts = g.parts; delete g.parts;
    g.name = parts[0].name; g.times = parts[0].times;
    parts.slice(1).forEach(function (x) { groups.push({ id: x.id, name: x.name, pid: null, unit: g.unit, inCat: false, times: x.times }); });
    drawAll(); FB2.toast("Se separaron otra vez.", {});
  }
  function onKey(e) {
    var qi = FB2.$("#q");
    if (e.key === "Escape" && document.activeElement === qi && qi.value) { qi.value = q = ""; drawList(); return true; }
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && (document.activeElement === qi || !/INPUT/.test(document.activeElement.tagName))) {
      var rows = FB2.$$(".rc-row"); if (!rows.length) return false;
      var i = rows.findIndex(function (r) { return r.dataset.g === sel; });
      i = i < 0 ? 0 : Math.max(0, Math.min(rows.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)));
      choose(rows[i].dataset.g); rows[i].scrollIntoView({ block: "nearest" }); return true;
    }
    return false;
  }
})();
