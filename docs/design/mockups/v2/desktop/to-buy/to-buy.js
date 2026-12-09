/* Versión 2 · Depósito → Para comprar en la computadora (11 · pantalla 1). Lo que hay que pedir, por proveedor: cada
   renglón con cuánto hay, el mínimo, por qué está, lo ya pedido, la cantidad sugerida (en cajas si «viene de a N») y,
   con «Ver costos», el costo. Se tildan renglones de un proveedor y «Armar pedido» lleva al borrador.
   Letras fijas: Alt + B busca · Alt + A arma el pedido del proveedor marcado. ↑ ↓ recorren, la barra tilda, Enter va
   a la cantidad. En el «…» del renglón: otro proveedor, quitarlo (si vino de «No llevó») y la ficha. */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, qty = FB2.qty, money = FB2.money;
  var costs = FB2.can("Ver costos");
  var F, q = "", why = "", rows = S["case"] === "empty" ? [] : DEP.TO_BUY.map(function (r) { var p = D.product(r.pid); return { r: r, p: p, sid: r.sid, n: p.pack ? DEP.boxes(p, r.suggested) * p.pack : r.suggested, on: r.suggested > 0 }; });
  var WHYS = [["low", "Stock bajo", "arrow-trending-down"], ["cust", "Pedidos de clientes", "person"], ["nosale", "No llevó", "emoji-sad"]];

  FB2.screen({
    id: "to-buy", part: "deposit", tab: "to-buy", title: "Para comprar", icon: "shopping-bag", perm: "Encargar compras", permWhat: "ver lo que hay que comprar",
    sub: "Lo que conviene pedir, por proveedor. Revisá las cantidades, tildá lo que va y armá el pedido de cada proveedor.",
    cases: [["empty", "No hay nada para comprar"], ["refresh", "Actualizando"]],
    dots: function () { return [{ label: "Actualizar", icon: "arrow-sync", key: "U", net: true, act: refresh }, { sep: true }, { head: "Por qué está" }].concat(WHYS.map(function (w) { return { label: (why === w[0] ? "Sacar «" + w[1] + "»" : w[1]), icon: w[2], act: function () { why = why === w[0] ? "" : w[0]; draw(); } }; })); },
    onKey: onKey,
    render: function (fr) { F = fr; build(); }
  });

  function build() {
    F.page.classList.add("noscroll");
    F.aside.innerHTML = '<span class="hint">Calculado hoy a las 11:40</span><button class="btn subtle" data-a="refresh" data-net>' + icon("arrow-sync") + "Actualizar</button>";
    F.aside.querySelector("[data-a=refresh]").onclick = refresh;
    F.page.innerHTML = '<div class="dp-kpis tb-kpis" style="--n:4"></div><section class="card dp-list"><div class="dp-top"><div class="input lg dp-q" data-key="B">' + icon("search") + '<input id="q" placeholder="Buscá por producto o proveedor" autocomplete="off"></div>' +
      '<div class="dp-chips" style="padding:0"></div></div><div class="dp-rows scroll-thin" data-list></div></section>';
    FB2.iconize(F.page);
    FB2.$("#q").oninput = function () { q = this.value; draw(); };
    draw();
    if (S["case"] === "refresh") setTimeout(refresh, 200);
  }
  function refresh() { var b = F.aside.querySelector("[data-a=refresh]"); FB2.busy(b, { label: "Calculando lo que hay que comprar…", ms: 1400 }).then(function () { F.aside.querySelector(".hint").textContent = "Calculado recién"; FB2.toast("Listo: está al día.", { kind: "ok" }); }); }
  function kpis() {
    var sups = {}; rows.forEach(function (x) { sups[x.sid || "-"] = 1; });
    var est = rows.filter(function (x) { return x.on; }).reduce(function (a, x) { return a + (cost(x) || 0) * x.n; }, 0);
    FB2.$(".tb-kpis", F.page).innerHTML = '<div class="card dp-kpi"><span class="lbl">' + icon("shopping-bag") + "Para comprar</span><b>" + rows.length + ' productos</b><span class="hint">de ' + Object.keys(sups).length + " proveedores</span></div>" +
      '<div class="card dp-kpi warn"><span class="lbl">' + icon("arrow-trending-down") + "Con stock bajo</span><b>" + rows.filter(function (x) { return has(x, "low"); }).length + '</b><span class="hint">lo libre está debajo del mínimo</span></div>' +
      '<div class="card dp-kpi"><span class="lbl">' + icon("person") + "Para clientes</span><b>" + rows.filter(function (x) { return has(x, "cust"); }).length + '</b><span class="hint">se apartan solos al recibirlos</span></div>' +
      (costs ? '<div class="card dp-kpi"><span class="lbl">' + icon("calculator") + "Costo estimado</span><b>" + money(est) + '</b><span class="hint">de lo tildado, con la lista de cada uno</span></div>' : '<div class="coach">' + icon("lightbulb") + "<p>La sugerida ya descuenta lo pedido y sin recibir.</p></div>");
    FB2.iconize(FB2.$(".tb-kpis", F.page));
  }
  function has(x, k) { return x.r.why.some(function (w) { return w.k === k; }); }
  function cost(x) { if (!x.sid) return null; var s = (x.p.s || []).filter(function (e) { return e.sid === x.sid; })[0]; return s ? s.cost : x.p.c; }
  function draw() {
    kpis();
    var ch = FB2.$(".dp-chips", F.page);
    ch.innerHTML = WHYS.map(function (w) { return '<button class="dp-chip" data-w="' + w[0] + '" aria-pressed="' + (why === w[0]) + '">' + icon(why === w[0] ? "checkmark" : w[2]) + w[1] + '<span class="n">' + rows.filter(function (x) { return has(x, w[0]); }).length + "</span></button>"; }).join("");
    FB2.iconize(ch); FB2.$$("[data-w]", ch).forEach(function (b) { b.onclick = function () { why = why === b.dataset.w ? "" : b.dataset.w; draw(); }; });
    var box = FB2.$("[data-list]", F.page);
    var xs = rows.filter(function (x) { return (!why || has(x, why)) && (!q || D.norm(x.p.desc + " " + x.p.brand + " " + DEP.sup(x.sid).name).indexOf(D.norm(q)) >= 0); });
    if (!xs.length) { box.innerHTML = !rows.length ? '<div class="empty"><div class="art">' + icon("checkmark-circle") + "</div><h3>No hay nada para comprar</h3><p>Un producto aparece acá cuando baja de su mínimo, cuando lo pide un cliente o cuando se lo pasa desde «No llevó», en Vender.</p><button class=\"btn\" data-go=\"purchase-orders\">Ver los pedidos a proveedores</button></div>" : '<div class="empty"><h3>Nada con eso</h3><p>Probá con otra palabra o sacá el filtro.</p></div>'; FB2.iconize(box); FB2.wireGo(box); return; }
    var by = {}, order = []; xs.forEach(function (x) { var k = x.sid || "none"; if (!by[k]) { by[k] = []; order.push(k); } by[k].push(x); });
    order.sort(function (a, b) { return a === "none" ? 1 : b === "none" ? -1 : 0; });
    var cols = "28px 40px minmax(0,1fr) 120px minmax(150px,200px) 78px 180px" + (costs ? " 100px" : "") + " 32px";
    box.innerHTML = '<div class="grid-h" style="grid-template-columns:' + cols + ';position:sticky;top:0;background:#fff;z-index:3"><span></span><span></span><span>Producto</span><span class="r">Hay · mínimo</span><span>Por qué</span><span class="r">Ya pedido</span><span>Cantidad</span>' + (costs ? '<span class="r">Costo</span>' : "") + "<span></span></div>" +
      order.map(function (k) {
        var g = by[k], s = DEP.sup(k === "none" ? null : k), on = g.filter(function (x) { return x.on; }), tot = on.reduce(function (a, x) { return a + (cost(x) || 0) * x.n; }, 0);
        return '<div class="dp-gh" data-g="' + k + '"><span class="grow"><h3>' + (k === "none" ? "Sin proveedor" : esc(s.name)) + '</h3><span class="count quiet">' + g.length + "</span>" + (k !== "none" ? '<span class="t2">' + on.length + " tildados" + (costs ? " · " + money(tot) : "") + "</span>" : '<span class="t2">Ningún proveedor lo vende: pasalo a uno con el «…»</span>') + "</span>" +
          (k !== "none" ? '<button class="btn ' + (on.length ? "primary" : "") + '" data-make="' + k + '" data-net' + (on.length ? "" : " disabled") + ">" + icon("clipboard-text-ltr") + "Armar pedido" + (on.length ? " (" + on.length + ")" : "") + "</button>" : "") + "</div>" +
          g.map(function (x) { var p = x.p, i = rows.indexOf(x), bx = p.pack ? x.n / p.pack : null;
            return '<div class="row dp-row" data-row data-i="' + i + '" style="grid-template-columns:' + cols + '"><input type="checkbox" class="dp-check" data-on' + (x.on ? " checked" : "") + (k === "none" ? " disabled" : "") + ' aria-label="Tildar">' + D.thumb(p) +
              '<span class="dp-d"><b>' + esc(p.desc) + '</b><span class="hint">' + esc(p.brand) + " · " + esc(p.code) + (x.r.note ? " · " + esc(x.r.note) : "") + "</span></span>" +
              '<span class="dp-n"><b class="num">' + (p.stock == null ? '<span class="tag">sin contar</span>' : qty(p.stock, p.unit)) + '</b><span class="hint">' + (p.reserved ? p.reserved + " apartados · " : "") + (p.min ? "mín. " + p.min : "sin mínimo") + "</span></span>" +
              '<span class="dp-tags">' + x.r.why.map(DEP.why).join("") + "</span>" +
              '<span class="r hint num">' + (x.r.ordered ? qty(x.r.ordered, p.unit) : "—") + "</span>" +
              '<span class="dp-qty" style="justify-items:start"><span class="dp-stepper"><button data-st="-1" aria-label="Menos">' + icon("subtract") + '</button><input data-q value="' + (bx != null ? bx : x.n) + '" inputmode="numeric" aria-label="Cantidad"><button data-st="1" aria-label="Más">' + icon("add") + "</button></span>" +
              '<span class="hint">' + (bx != null ? (bx === 1 ? "caja" : "cajas") + " de " + p.pack + " = " + x.n + " un." : (x.r.suggested === 0 ? "sugerida 0: ya está pedido" : "sugerida " + x.r.suggested)) + "</span></span>" +
              (costs ? '<span class="dp-n"><b class="num">' + (cost(x) != null ? money(cost(x) * x.n) : "—") + '</b><span class="hint">' + (cost(x) != null ? money(cost(x)) + " c/u" : "") + "</span></span>" : "") +
              '<button class="dots-btn" data-dots="row" aria-label="Más del renglón">' + icon("more-horizontal") + "</button></div>"; }).join("");
      }).join("");
    FB2.iconize(box);
    FB2.$$(".dp-row", box).forEach(function (r) {
      var x = rows[r.dataset.i], qi = r.querySelector("[data-q]"), p = x.p;
      r.querySelector("[data-on]").onchange = function () { if (this.checked && !x.n) { this.checked = false; FB2.toast("Escribile una cantidad para que entre en el pedido.", { kind: "warn" }); qi.focus(); return; } x.on = this.checked; draw(); };
      function set(v) { if (!(v >= 0) || v % 1) { r.querySelector(".dp-stepper").classList.add("bad"); FB2.toast("La cantidad va en " + (p.pack ? "cajas enteras" : "unidades enteras") + ", de 0 para arriba.", { kind: "warn" }); return; } x.n = p.pack ? v * p.pack : v; x.on = x.n > 0; draw(); }
      FB2.$$("[data-st]", r).forEach(function (b) { b.onclick = function () { set(Math.max(0, Number(qi.value) + Number(b.dataset.st))); }; });
      qi.onchange = function () { set(Number(qi.value.replace(",", "."))); };
      qi.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); qi.blur(); qi.onchange(); } };
      r.querySelector("[data-dots]").onclick = function (e) { e.stopPropagation(); FB2.setMark(r); rowMenu(e.currentTarget, x); };
      r.onclick = function (e) { if (e.target.closest("input,button")) return; FB2.setMark(r); };
    });
    FB2.$$("[data-make]", box).forEach(function (b) { b.onclick = function () { make(b.dataset.make); }; });
    var first = FB2.$("[data-make]:not([disabled])", box); if (first) first.dataset.key = "A";
  }
  function make(k) {
    var on = rows.filter(function (x) { return x.sid === k && x.on; }); if (!on.length) return;
    FB2.toast("Armando el pedido a " + esc(DEP.sup(k).name) + " con " + on.length + " renglones…", { kind: "info", icon: "clipboard-text-ltr", ms: 1200 });
    setTimeout(function () { FB2.go("purchase-order", { "case": "draft" }); }, 500);
  }
  function rowMenu(a, x) {
    var p = x.p;
    FB2.menu(a, [
      { label: "Pasarlo a otro proveedor", icon: "arrow-swap", key: "P", disabled: (p.s || []).length < 2 && x.sid, why: (p.s || []).length < 2 && x.sid ? "Lo vende un solo proveedor" : null, act: function () { otherSup(x); } },
      { label: "Quitarlo de la lista", icon: "delete", key: "Q", danger: true, disabled: !has(x, "nosale"), why: has(x, "nosale") ? null : "Sale solo cuando entra en un pedido enviado", act: function () { var i = rows.indexOf(x); rows.splice(i, 1); draw(); FB2.toast("Se quitó «" + esc(p.desc) + "».", { undo: function () { rows.splice(i, 0, x); draw(); } }); } },
      { sep: true }, { label: "Abrir la ficha del producto", icon: "box", key: "F", act: function () { FB2.go("products"); } }]);
  }
  function otherSup(x) {
    var p = x.p, opts = (p.s || []).length ? p.s : [];
    var d = FB2.dialog({ title: "¿A qué proveedor se lo pedís?", icon: "arrow-swap", body: '<p class="hint" style="margin-bottom:10px">' + esc(p.desc) + ". Los que lo venden" + (costs ? ", con el costo de su última lista" : "") + ":</p>" +
      (opts.length ? '<div class="fl-how">' + opts.map(function (s) { return '<button data-s="' + s.sid + '" aria-checked="' + (s.sid === x.sid) + '">' + icon("building-retail") + "<span><b>" + esc(DEP.sup(s.sid).name) + (s.inUse ? " · en uso" : "") + '</b><span class="hint">Código ' + esc(s.code) + (costs ? " · " + money(s.cost) + (s.old ? " (lista vieja)" : "") : "") + "</span></span></button>"; }).join("") + "</div>"
        : '<div class="msgbar warn">' + icon("warning") + '<span class="grow">Ningún proveedor lo tiene en su lista. Cargá la lista del proveedor que lo venda y vuelve a aparecer acá.</span></div>'),
      foot: '<button class="btn" data-close>Cancelar</button>' });
    FB2.$$("[data-s]", d.el).forEach(function (b) { b.onclick = function () { var old = x.sid; x.sid = b.dataset.s; d.close(); draw(); FB2.toast("Pasó a " + esc(DEP.sup(x.sid).name) + ".", { undo: function () { x.sid = old; draw(); } }); }; });
  }
  function onKey(e) {
    var rs = FB2.$$(".dp-row", F.page), m = FB2.marked();
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { if (document.activeElement && document.activeElement.matches("[data-q]")) document.activeElement.blur(); var i = rs.indexOf(m), dir = e.key === "ArrowDown" ? 1 : -1; if (!rs.length) return false; FB2.setMark(rs[i < 0 ? 0 : Math.max(0, Math.min(rs.length - 1, i + dir))]); return true; }
    if (m && m.dataset.i != null && document.activeElement.tagName !== "INPUT") {
      if (e.key === " ") { m.querySelector("[data-on]").click(); return true; }
      if (e.key === "Enter") { var qi = m.querySelector("[data-q]"); qi.focus(); qi.select(); return true; }
    }
    return false;
  }
})();
