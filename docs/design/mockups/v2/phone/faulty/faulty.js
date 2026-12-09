/* Versión 2 · Depósito → Fallados en el celular (09 · pantalla 5). Por proveedor, con su teléfono a un toque; al tocar
   un fallado, una hoja con su origen y las tres formas de cerrarlo. Los cerrados, en la otra pastilla. */
(function () {
  "use strict";
  var D = window.D2, DEP = window.DEP, icon = FB2.icon, esc = FB2.esc, S = FB2.S, qty = FB2.qty;
  var adjust = FB2.can("Ajustar stock");
  var F, q = "", closed = S["case"] === "closed", list = S["case"] === "empty" ? [] : DEP.FAULTY.slice();
  var HOW = [["changed", "Lo cambió", "arrow-swap", "Entra al stock"], ["paid", "Lo pagó", "receipt-money", "Nota de crédito"], ["discarded", "Se descartó", "delete", "Sin stock"]];

  FB2.screen({
    id: "faulty", part: "deposit", tab: "faulty", title: "Fallados", icon: "wrench",
    cases: [["closed", "Los cerrados"], ["open", "Un fallado abierto"], ["empty", "Nada fallado"]],
    render: function (fr) { F = fr; build(); }
  });
  function build() {
    F.page.innerHTML = '<div class="input touch">' + icon("search") + '<input id="q" placeholder="Producto o proveedor" autocomplete="off"></div>' +
      '<div class="dp-seg" role="tablist" style="align-self:flex-start"><button role="tab" data-v="open">Abiertos <span class="count">' + list.length + '</span></button><button role="tab" data-v="closed">Cerrados</button></div><div class="fl-plist"></div>';
    FB2.iconize(F.page);
    FB2.$("#q").oninput = function () { q = this.value; draw(); };
    FB2.$$("[data-v]", F.page).forEach(function (b) { b.onclick = function () { closed = b.dataset.v === "closed"; draw(); }; });
    draw();
    if (S["case"] === "open") open(list[1]);
  }
  function match(x) { if (!q) return true; var p = D.product(x.pid); return D.norm(p.desc + " " + DEP.sup(x.sid).name).indexOf(D.norm(q)) >= 0; }
  function draw() {
    FB2.$$("[data-v]", F.page).forEach(function (b) { b.setAttribute("aria-selected", (b.dataset.v === "closed") === closed); });
    var box = F.page.querySelector(".fl-plist");
    if (closed) {
      box.innerHTML = '<div class="p-list">' + DEP.FAULTY_CLOSED.filter(match).map(function (x) { var p = D.product(x.pid);
        return '<div class="p-row">' + D.thumb(p) + '<span class="grow"><span class="t1">' + esc(p.desc) + '</span><span class="t2">' + x.how + " · " + x.at + '</span></span><b class="num">' + x.qty + "</b></div>"; }).join("") + "</div>";
      FB2.iconize(box); return;
    }
    var xs = list.filter(match);
    if (!xs.length) { box.innerHTML = '<div class="empty"><div class="art">' + icon(list.length ? "search" : "checkmark-circle") + "</div><h3>" + (list.length ? "Sin resultados" : "Nada fallado") + "</h3></div>"; FB2.iconize(box); return; }
    var by = {}; xs.forEach(function (x) { (by[x.sid] = by[x.sid] || []).push(x); });
    box.innerHTML = Object.keys(by).map(function (sid) { var s = DEP.sup(sid), g = by[sid];
      return '<div class="dp-pgh"><span class="grow"><b>' + esc(s.name) + '</b> <span class="count quiet">' + g.length + "</span></span>" + (s.phone ? '<a class="btn subtle" href="#" data-call="' + sid + '">' + icon("phone") + "Llamar</a>" : "") + "</div>" +
        '<div class="p-list" style="margin:6px 0 14px">' + g.sort(function (a, b) { return b.days - a.days; }).map(function (x) { var p = D.product(x.pid);
          return '<button class="p-row dp-prow" data-f="' + x.id + '">' + D.thumb(p) + '<span class="grow"><span class="t1">' + esc(p.desc) + '</span><span class="t2">' + (x.from.kind === "sale" ? icon("cart") + "Venta" : x.from.kind === "purchase" ? icon("vehicle-truck") + "Compra" : icon("subtract-circle") + "Sacar N") + " · " + x.days + " días" + (x.reopened ? " · reabierto" : "") + '</span></span><span class="dp-pq"><b class="num">' + qty(x.qty, p.unit) + "</b></span></button>"; }).join("") + "</div>";
    }).join("");
    FB2.iconize(box);
    FB2.$$("[data-call]", box).forEach(function (a) { a.onclick = function (e) { e.preventDefault(); FB2.toast("Llamando…", { kind: "info", icon: "phone" }); }; });
    FB2.$$("[data-f]", box).forEach(function (b) { b.onclick = function () { open(list.filter(function (y) { return y.id === b.dataset.f; })[0]); }; });
  }
  function open(x) {
    var p = D.product(x.pid), how = "changed", n = x.qty;
    var L = FB2.sheet({ title: "Fallado", body: "", foot: adjust ? '<button class="btn primary" data-a="ok" data-net>Cerrar</button>' : "" });
    L.el.classList.add("sa");
    function render() {
      L.body.innerHTML = '<div class="sa-p">' + D.thumb(p) + '<span class="grow"><b>' + esc(p.desc) + '</b><span class="t2">' + esc(DEP.sup(x.sid).name) + '</span></span><span class="sa-now"><span class="t2">Abiertos</span><b>' + qty(x.qty, p.unit) + "</b></span></div>" +
        '<dl class="dp-kv"><dt>De dónde</dt><dd>' + (x.from.go ? '<a href="#" data-go="' + x.from.go + '">' + esc(x.from.label.split(" · ")[0]) + "</a>" : esc(x.from.label)) + "</dd><dt>Anotó</dt><dd>" + esc(x.by.split(" ")[0]) + " · " + x.at + "</dd>" + (x.note ? "<dt>Nota</dt><dd>" + esc(x.note) + "</dd>" : "") + (x.closed ? "<dt>Ya cerrados</dt><dd>" + x.closed + "</dd>" : "") + "</dl>" +
        (adjust ? '<div class="fl-phow" role="radiogroup">' + HOW.map(function (h) { return '<button role="radio" data-h="' + h[0] + '" aria-checked="' + (h[0] === how) + '">' + icon(h[2], "ic-24") + "<b>" + h[1] + '</b><span class="t2">' + h[3] + "</span></button>"; }).join("") + "</div>" +
          '<div style="display:flex;gap:12px;align-items:center;justify-content:space-between"><span class="label">Cuántos</span><div class="dp-stepper"><button data-s="-1" aria-label="Uno menos">' + icon("subtract") + '</button><input id="fq" value="' + n + '" inputmode="numeric"><button data-s="1" aria-label="Uno más">' + icon("add") + "</button></div></div>" +
          '<div class="input touch">' + icon("note") + '<input id="fn" placeholder="Nota (opcional)"></div>' +
          ((p.s || []).length > 1 ? '<button class="btn subtle" data-a="sup">' + icon("building-retail") + "Cambiar el proveedor</button>" : "") : "");
      FB2.iconize(L.body); FB2.wireGo(L.body);
      FB2.$$("[data-h]", L.body).forEach(function (b) { b.onclick = function () { how = b.dataset.h; render(); }; });
      FB2.$$("[data-s]", L.body).forEach(function (b) { b.onclick = function () { n = Math.max(1, Math.min(x.qty, n + Number(b.dataset.s))); render(); }; });
      var sb = L.body.querySelector("[data-a=sup]"); if (sb) sb.onclick = function () { FB2.menu(null, p.s.map(function (s) { return { label: DEP.sup(s.sid).name, icon: s.sid === x.sid ? "checkmark" : "building-retail", act: function () { x.sid = s.sid; render(); draw(); FB2.toast("Proveedor cambiado", { undo: function () {} }); } }; })); };
      var ok = L.el.querySelector("[data-a=ok]"); if (ok) ok.textContent = how === "paid" ? "Cerrar y cargar la nota" : "Cerrar " + n;
    }
    render();
    var ok = L.el.querySelector("[data-a=ok]");
    if (ok) ok.onclick = function () { var before = x.qty; x.qty -= n; var idx = list.indexOf(x), gone = x.qty <= 0; if (gone) list.splice(idx, 1); L.close(true); draw();
      if (how === "paid") { FB2.go("supplier-account", { "case": "credit" }); return; }
      FB2.toast(n + " cerrado" + (n > 1 ? "s" : ""), { undo: function () { x.qty = before; if (gone) list.splice(idx, 0, x); draw(); } }); };
  }
})();
