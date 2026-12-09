/* Versión 2 · Más → Administración en el celular (06 · pantalla 1, R1.9): como los Ajustes del teléfono. Primero la
   lista de los grupos, con lo que vale arriba de cada uno; al tocar uno, su página, con «atrás» para volver. Los
   ajustes y cómo se guardan son los mismos que en la computadora: se guarda al cambiar, con «Deshacer». */
(function () {
  "use strict";
  var A = FB2.adm, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var F, never = S["case"] === "never" && FB2.offline();

  FB2.screen({
    id: "administration", part: "more", tab: "administration", tabs: A.tabs(), title: "Administración", icon: "toolbox",
    cases: [["group", "Un grupo abierto"], ["conflict", "Otra persona lo cambió recién"], ["super", "Entró el Superadministrador"], ["never", "Sin conexión, sin haberla abierto (con «Sin conexión»)"]],
    render: function (f) { F = f; build(); }
  });

  function build() {
    if (never) {
      F.page.innerHTML = '<div class="empty" style="margin-top:40px"><div class="art">' + icon("cloud-off") + "</div><h3>Hace falta conexión</h3><p>Los ajustes están en el servidor.</p></div>";
      FB2.iconize(F.page); return;
    }
    F.page.innerHTML = '<div class="pa-top' + (FB2.offline() ? " net-gray" : "") + '">' + '<p class="pa-all">' + icon("people", "ic-16") + "Vale para todos</p>" + A.permNote("Cambiar los ajustes", true) + "</div>" +
      '<div class="p-list pa-groups' + (FB2.offline() ? " net-gray" : "") + '">' + A.GROUPS.map(function (g) {
        return '<button class="p-row pa-g" data-g="' + g.id + '"><span class="pa-tile">' + icon(g.icon) + '</span><span class="grow"><span class="t1">' + esc(g.name) + '</span><span class="t2">' + esc(summary(g)) + "</span></span>" + icon("chevron-right", "ic-16") + "</button>";
      }).join("") + "</div>";
    FB2.iconize(F.page);
    FB2.$$("[data-g]", F.page).forEach(function (b) { b.onclick = function () { openGroup(b.dataset.g); }; });
    if (S["case"] === "group") openGroup("sell");
    if (S["case"] === "conflict") setTimeout(function () { var l = openGroup("access"); var r = l.el.querySelector('[data-id="linkDays"] input'); r.value = "60"; r.dispatchEvent(new Event("change")); }, 300);
  }
  function summary(g) {
    if (g.id === "ai") return (A.AI.on ? "Prendida" : "Apagada") + " · " + A.usd(A.AI.spent()) + " de US$ " + A.AI.cap;
    var vals = g.items.filter(function (it) { return it.type === "number" || it.type === "choice"; }).slice(0, 2).map(function (it) { return A.fmtVal(it); });
    return vals.join(" · ") || g.sum;
  }
  function rowHtml(it) {
    if (it.head) return '</div><div class="p-section">' + esc(it.head) + '</div><div class="p-list">';
    var stacked = ["quick", "pay", "plans", "cats", "arca", "text"].indexOf(it.type) >= 0;
    var meta = it.type === "number" ? A.rangeText(it).replace("Entre ", "De ").replace(" y ", " a ") : "";
    return '<div class="pa-row' + (stacked ? " stacked" : "") + '" data-id="' + it.id + '"><div class="pa-t"><span class="t1">' + esc(it.name) + "</span>" + (meta ? '<span class="t2">' + esc(meta) + "</span>" : "") + '</div><div class="st-ctl">' + A.control(it) + "</div></div>";
  }
  function openGroup(id) {
    var g = A.GROUPS.filter(function (x) { return x.id === id; })[0];
    var l = FB2.sheet({ title: g.name, full: true, back: true, body: "" });
    l.el.classList.add("pa-sheet");
    function draw() {
      var st = l.body.scrollTop;
      l.body.innerHTML = (FB2.can("Cambiar los ajustes") ? "" : A.permNote("Cambiar los ajustes", true)) + '<div class="p-list">' + g.items.map(rowHtml).join("") + "</div>";
      FB2.iconize(l.body); l.body.scrollTop = st;
      FB2.$$(".pa-row", l.body).forEach(function (r) { A.wire(r, A.setting(r.dataset.id), { redraw: draw, findRow: function (i) { return l.body.querySelector('[data-id="' + i + '"]'); }, group: function (x) { l.close(true); openGroup(x); }, onSaved: function () { build(); } }); });
      FB2.$$(".p-list:empty", l.body).forEach(function (x) { x.remove(); });
    }
    draw();
    return l;
  }
})();
