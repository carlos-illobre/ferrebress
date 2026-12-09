/* Versión 2 · Administración → Lectores en el celular (08 · pantalla 5, R5.8). Buscar por proveedor y, por cada
   uno, sus lectores con el interruptor de activo. Al tocar un lector: de dónde salió, desde cuándo, la última lista,
   lo conversado con la IA y, si no tiene proveedor, elegirlo. */
(function () {
  "use strict";
  var A = FB2.adm, R = A.readerAct, icon = FB2.icon, esc = FB2.esc;
  var F, q = "";
  var edit = function () { return FB2.can("Cambiar los ajustes") && FB2.netOk(false); };

  FB2.screen({
    id: "readers", part: "more", tab: "readers", tabs: A.tabs(), title: "Lectores", icon: "table",
    render: function (f) { F = f; build(); }
  });

  function build() {
    F.page.innerHTML = '<div class="prd' + (FB2.offline() ? " net-gray" : "") + '">' + A.permNote("Cambiar los ajustes", true) + '<div class="input touch">' + icon("search") + '<input id="q" placeholder="Proveedor" autocomplete="off" value="' + esc(q) + '"></div><div data-list class="prd-list"></div></div>';
    FB2.iconize(F.page);
    var inp = F.page.querySelector("#q"); inp.oninput = function () { q = inp.value; draw(); };
    draw();
  }
  function draw() {
    var box = F.page.querySelector("[data-list]"), qq = q.trim().toLowerCase(), dis = edit() ? "" : " disabled";
    var gs = A.READERS.filter(function (g) { return !qq || (g.sup || "sin proveedor").toLowerCase().indexOf(qq) >= 0; });
    if (!gs.length) { box.innerHTML = '<div class="empty"><div class="art">' + icon("search") + "</div><h3>Ningún proveedor con eso</h3></div>"; FB2.iconize(box); return; }
    box.innerHTML = gs.map(function (g) {
      return '<div class="p-section">' + (g.sup ? esc(g.sup) : '<span class="prd-ns">Sin proveedor</span>') + (g.gone ? '<span class="tag">Borrado</span>' : "") + "</div>" + (g.note ? '<p class="prd-note">' + icon("warning", "ic-16") + "Su PDF de diciembre no lo lee ninguno</p>" : "") +
        '<div class="p-list">' + g.items.map(function (r) {
          var o = A.ORIGIN[r.origin];
          return '<div class="p-row prd-r' + (r.on ? "" : " off") + '"><button class="grow prd-b" data-r="' + r.id + '"><span class="t1">' + esc(r.name) + '</span><span class="prd-m"><span class="bb-origin ' + r.origin + '">' + icon(o[2]) + o[1] + '</span><span class="t2">' + esc(r.last.replace("Lista del ", "")) + "</span></span></button>" +
            (r.trial ? '<span class="tag warn">A prueba</span>' : '<label class="switch"><input type="checkbox" data-sw="' + r.id + '"' + (r.on ? " checked" : "") + dis + ' aria-label="' + esc(r.name) + ' activo"></label>') + "</div>";
        }).join("") + "</div>";
    }).join("");
    FB2.iconize(box);
    FB2.$$("[data-sw]", box).forEach(function (s) { s.onchange = function () { R.toggle(R.find(s.dataset.sw).r, draw); }; });
    FB2.$$("[data-r]", box).forEach(function (b) { b.onclick = function () { detail(b.dataset.r); }; });
  }
  function detail(id) {
    var x = R.find(id), r = x.r, o = A.ORIGIN[r.origin], st = R.status(r);
    var l = FB2.sheet({ title: r.name, body: '<div class="prd-d"><div class="prd-kv"><span>Salió de</span><span class="bb-origin ' + r.origin + '">' + icon(o[2]) + o[0] + "</span><span>Existe desde</span><b>" + esc(r.since) + "</b><span>Última lista</span><b>" + esc(r.last) + '</b><span>Estado</span><span class="tag ' + st[1] + '">' + st[0] + "</span></div>" +
      (r.trial ? '<p class="hint">Se activa si se aplica su primera lista.</p>' : !r.on ? '<p class="hint">Lo desactivó ' + esc(r.offBy) + (r.offWhy ? ": «" + esc(r.offWhy) + "»" : "") + "</p>" : "") + "</div>",
      foot: (r.origin === "ai" && FB2.can("Ver costos") ? '<button class="btn touch" data-a="chat">' + icon("chat") + "Lo conversado</button>" : "") +
        (!x.g.sup && edit() ? '<button class="btn touch primary" data-a="sup">' + icon("vehicle-truck") + "Elegir el proveedor</button>" : "") +
        (!r.trial && edit() ? '<button class="btn touch' + (x.g.sup ? " primary" : "") + '" data-a="tog">' + (r.on ? "Desactivar" : "Activar") + "</button>" : "") });
    FB2.iconize(l.el);
    var b = function (a) { return l.el.querySelector('[data-a="' + a + '"]'); };
    if (b("chat")) b("chat").onclick = function () { R.chat(r); };
    if (b("tog")) b("tog").onclick = function () { l.close(true); R.toggle(r, draw); };
    if (b("sup")) b("sup").onclick = function () { R.pickSup(r, b("sup"), function () { l.close(true); draw(); }); };
  }
})();
