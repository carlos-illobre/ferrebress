/* Versión 2 · Catálogo → Ítems libres en el celular (10 · pantalla 9). La lista de los que faltan revisar; al tocar uno,
   el buscador del catálogo para anotar a qué producto corresponde y «Revisado» abajo. Los revisados, en el «…». */
(function () {
  "use strict";
  var D = window.D2, DE = window.DE, money = FB2.money, icon = FB2.icon, esc = FB2.esc, S = FB2.S, C = S["case"];
  var F, done = C === "done", items = C === "empty" ? DE.FREE.filter(function (x) { return x.done; }) : DE.FREE.map(function (x) { return Object.assign({}, x); });

  FB2.screen({
    id: "free-items", part: "catalog", tab: "free-items", title: "Ítems libres", icon: "note", perm: "Cargar listas",
    cases: [["open", "Uno abierto"], ["done", "Los revisados"], ["empty", "Nada para revisar"]],
    dots: function () { return [{ label: done ? "Ver los que faltan" : "Ver los revisados", icon: done ? "clock" : "checkmark-circle", act: function () { done = !done; draw(); } }]; },
    render: function (f) { F = f; build(); }
  });
  function build() {
    F.page.innerHTML = (FB2.offline() ? '<div class="msgbar warn">' + icon("wifi-off") + '<span class="grow">Necesita conexión · 12:38</span></div>' : "") + '<div class="fi-list' + (FB2.offline() ? " net-gray" : "") + '"></div>';
    draw();
    if (C === "open") setTimeout(function () { open(items[0]); }, 150);
  }
  function draw() {
    var ls = items.filter(function (x) { return done ? x.done : !x.done; }), box = F.page.querySelector(".fi-list");
    box.innerHTML = !ls.length ? '<div class="empty"><div class="art">' + icon("checkmark-circle") + "</div><h3>" + (done ? "Ninguno revisado" : "No hay ítems libres para revisar") + "</h3></div>"
      : '<p class="t2 fi-at">' + (done ? ls.length + " revisados" : ls.length + " para revisar") + (done ? ' · <button class="link" data-a="back">Ver los que faltan</button>' : "") + '</p><div class="p-list">' + ls.map(function (x) {
        var p = x.done && x.done.pid ? D.product(x.done.pid) : null;
        return '<button class="p-row" data-i="' + x.id + '" style="width:100%;border-left:0;border-right:0;border-top:0;text-align:left"><span class="grow"><span class="t1">' + esc(x.desc) + '</span><span class="t2">' + (x.done ? (p ? "→ " + esc(p.desc) : "Revisado") : FB2.qty(x.qty, x.unit) + " · " + esc(x.by.split(" ")[0]) + " · " + x.when) + '</span></span><b class="money">' + money(x.price) + "</b></button>";
      }).join("") + "</div>";
    FB2.iconize(box);
    var bk = box.querySelector("[data-a=back]"); if (bk) bk.onclick = function () { done = false; draw(); };
    FB2.$$("[data-i]", box).forEach(function (b) { b.onclick = function () { open(items.filter(function (x) { return x.id === b.dataset.i; })[0]); }; });
  }
  function open(x) {
    var l = FB2.sheet({ title: "Ítem libre", full: true, back: true, body: "", foot: x.done ? "" : '<button class="btn primary touch block" data-a="rev" data-net>' + icon("checkmark") + "Revisado, sin producto</button>" });
    l.el.classList.add("rc-sheet");
    l.body.innerHTML = '<div class="rc-hero"><span class="t2">' + esc(x.by) + " · " + x.when + "</span><h2>" + esc(x.desc) + "</h2></div>" +
      '<div class="rc-kv"><span>Cantidad</span><b>' + FB2.qty(x.qty, x.unit) + '</b></div><div class="rc-kv"><span>Precio</span><b class="money">' + money(x.price) + "</b></div>" +
      (x.done ? '<div class="msgbar ok">' + icon("checkmark-circle") + '<span class="grow">Revisado por ' + esc(x.done.by) + "</span></div>"
        : '<h3 class="fi-h">¿Qué producto es?</h3><div class="input touch">' + icon("search") + '<input id="fi-q" placeholder="Buscá en el catálogo" autocomplete="off" value="' + esc(D.norm(x.desc).split(" ").filter(function (w) { return w.length > 3; }).slice(0, 2).join(" ")) + '"></div><div class="re-pick fi-pick"></div>');
    FB2.iconize(l.body); FB2.iconize(l.el);
    var qi = l.body.querySelector("#fi-q");
    function pick() {
      var box = l.body.querySelector(".fi-pick"), r = qi.value.trim().length < 2 ? [] : D.search(qi.value).slice(0, 5);
      box.innerHTML = r.length ? r.map(function (p) { return '<button data-pid="' + p.id + '">' + D.thumb(p) + '<span class="grow"><b>' + esc(p.desc) + '</b></span><b class="money">' + (p.p ? money(p.p) : "") + "</b></button>"; }).join("") : '<p class="hint">Nada con eso</p>';
      FB2.$$("[data-pid]", box).forEach(function (b) { b.onclick = function () { mark(b.dataset.pid); }; });
    }
    function mark(pid) {
      if (!FB2.netOk()) { FB2.toast("Necesita conexión", { kind: "warn" }); return; }
      x.done = { pid: pid, by: FB2.PEOPLE[S.who].name, at: "08/12" }; l.close(true); draw();
      FB2.toast(pid ? "Anotado" : "Revisado", { undo: function () { x.done = null; draw(); } });
    }
    if (qi) { qi.oninput = pick; pick(); }
    var b = l.el.querySelector("[data-a=rev]"); if (b) b.onclick = function () { mark(null); };
  }
})();
