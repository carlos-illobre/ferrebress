/* Versión 2 · Administración → Anomalías en el celular (06 · pantalla 2; 15 · pantalla 10). Arriba, el estado en
   pastillas y el tipo (primero el capítulo); la lista, de la más nueva a la más vieja; al tocar una, su detalle
   ocupa la pantalla, con lo que se puede hacer abajo, al alcance del pulgar. */
(function () {
  "use strict";
  var A = FB2.adm, AN = FB2.anomaly, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var F, state = "open", chap = null, type = null;
  if (S["case"] === "reviewed") state = "reviewed";

  FB2.screen({
    id: "anomalies", part: "more", tab: "anomalies", tabs: A.tabs(), title: "Anomalías", icon: "alert",
    cases: [["open1", "Una abierta"], ["ship", "«Hecho sin conexión» abierta"], ["many", "Un día con muchas"], ["reviewed", "Viendo las revisadas"], ["own", "Un envío hecho por vos"], ["empty", "No hay nada para revisar"]],
    dots: function () { return [{ label: "Tipo…", icon: "filter", act: typeMenu }, { label: "Todos los tipos", icon: "dismiss-circle", disabled: !type && !chap, act: function () { chap = type = null; draw(); } }]; },
    render: function (f) {
      F = f;
      if (!A.can("Revisar las anomalías")) { FB2.noPermission(f.page, { perm: "Revisar las anomalías", what: "ver las anomalías" }); return; }
      build();
    }
  });
  function build() {
    F.page.innerHTML = '<div class="pn-f' + (FB2.offline() ? " net-gray" : "") + '"><div class="bb-seg pn-seg" role="radiogroup"></div><button class="pr-chip pn-type">' + icon("filter", "ic-16") + '<span class="pn-tl">Tipo</span></button></div><div class="pn-list' + (FB2.offline() ? " net-gray" : "") + '"></div>';
    FB2.iconize(F.page);
    F.page.querySelector(".pn-type").onclick = typeMenu;
    draw();
    if (S["case"] === "open1") open("a3"); if (S["case"] === "ship" || S["case"] === "own") open("a1");
  }
  function list() { return A.ANOMALIES.filter(function (a) { return a.state === state && (!type || a.type === type) && (!chap || A.chapterOf(a.type)[0] === chap); }).sort(function (x, y) { return y.sort - x.sort; }); }
  function draw() {
    var seg = F.page.querySelector(".pn-seg"), n = function (s) { return A.ANOMALIES.filter(function (a) { return a.state === s; }).length; };
    seg.innerHTML = [["open", "Abiertas"], ["reviewed", "Revisadas"], ["closed", "Cerradas"]].map(function (s) { return '<button role="radio" data-s="' + s[0] + '" aria-checked="' + (state === s[0]) + '">' + s[1] + (s[0] === "open" && n("open") ? " " + n("open") : "") + "</button>"; }).join("");
    FB2.$$("[data-s]", seg).forEach(function (b) { b.onclick = function () { state = b.dataset.s; draw(); }; });
    var tb = F.page.querySelector(".pn-type"); tb.querySelector(".pn-tl").textContent = type || chap || "Tipo"; tb.setAttribute("aria-pressed", !!(type || chap));
    var ls = list(), box = F.page.querySelector(".pn-list");
    box.innerHTML = !ls.length ? '<div class="empty"><div class="art">' + icon(state === "open" && !type && !chap ? "checkmark-circle" : "filter") + "</div><h3>" + (state === "open" && !type && !chap ? "No hay nada para revisar" : "Nada con ese filtro") + "</h3></div>"
      : '<div class="p-list">' + ls.map(function (a) {
        var ch = A.chapterOf(a.type);
        return '<button class="p-row pn-row" data-a="' + a.id + '"><span class="pn-ic">' + icon(ch[1]) + '</span><span class="grow"><span class="t1">' + esc(a.type) + '</span><span class="t2">' + esc(a.what) + '</span><span class="t2 pn-when">' + esc(a.when) + (a.shipment && AN.left(a) ? ' · <b class="pn-left">' + AN.left(a) + " por decidir</b>" : "") + "</span></span>" + icon("chevron-right", "ic-16") + "</button>";
      }).join("") + "</div>";
    FB2.iconize(box);
    FB2.$$("[data-a]", box).forEach(function (b) { b.onclick = function () { open(b.dataset.a); }; });
  }
  function open(id) {
    var a = A.ANOMALIES.filter(function (x) { return x.id === id; })[0];
    var l = FB2.sheet({ title: a.type, full: true, back: true, body: "", foot: " " });
    l.el.classList.add("pn-sheet");
    var foot = l.el.querySelector(".sheet-f");
    function render() {
      l.body.innerHTML = '<div class="pn-d">' + AN.html(a, null) + "</div>"; FB2.iconize(l.body);
      l.body.querySelector(".an-dh h2").remove();
      var o = { redraw: function () { render(); draw(); } };
      AN.wire(l.body, a, o);
      foot.innerHTML = AN.actions(a); FB2.iconize(foot); foot.hidden = !foot.innerHTML;
      AN.wireActions(foot, a, o);
    }
    render();
  }
  function typeMenu() {
    FB2.menu(null, [{ label: "Todos los tipos", icon: !chap && !type ? "checkmark" : "circle", act: function () { chap = type = null; draw(); } }].concat(A.CHAPTERS.map(function (c) {
      return { label: c[0], icon: chap === c[0] ? "checkmark" : c[1], act: function () {
        FB2.menu(null, [{ label: "Todos los de " + c[0], icon: "text-bullet-list-square", act: function () { chap = c[0]; type = null; draw(); } }].concat(c[2].map(function (t) { return { label: t, icon: type === t ? "checkmark" : "circle", act: function () { chap = null; type = t; draw(); } }; })));
      } };
    })));
  }
})();
