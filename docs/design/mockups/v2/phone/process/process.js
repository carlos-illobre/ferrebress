/* Versión 2 · El proceso en el celular (17 · pantalla 2). La vigente, para leerla: el dibujo se recorre para los
   cuatro lados y se agranda o achica (R4.6). Abajo, «Bajar» y, con «Dibujar procesos», «Dibujar». Al tocar una
   caja, quién la hace y qué sigue. */
(function () {
  "use strict";
  var FL = FB2.flow, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var p = FL.current(S["case"] === "draft" ? "close-cash" : "sell"), F, api;

  FB2.screen({
    id: "process", part: "more", tab: "processes", title: p.name, phoneTitle: p.name, icon: "flowchart", back: function () { FB2.go("processes"); }, noTabs: true, dock: true,
    cases: [["draft", "Con un borrador con cambios (Cerrar la caja)"]],
    dots: function () {
      return FL.drawer() ? [{ label: "Nombre y para qué es", icon: "edit", net: true, act: function () { FL.act.rename(p, function () { F.head.querySelector("h1").textContent = p.name; meta(); }); } }, { sep: true },
        { label: "Borrar el proceso", icon: "delete", danger: true, net: true, act: function () { FL.act.remove(p, function () { setTimeout(function () { FB2.go("processes"); }, 900); }); } }] : [];
    },
    render: function (f) { F = f; build(); }
  });

  function meta() {
    F.page.querySelector("[data-meta]").innerHTML = (p.purpose ? '<p class="ppv-pur">' + esc(p.purpose) + "</p>" : "") + '<div class="ppv-m"><span class="hint">' + FL.act.pubText(p) + "</span>" + (FL.drawer() && p.draft ? '<button class="tag warn" data-a="draft">' + icon("edit") + "Tiene un borrador</button>" : "") + "</div>" + FL.act.rolesHtml(p.live);
    FB2.iconize(F.page); var d = F.page.querySelector("[data-a=draft]"); if (d) d.onclick = function () { FB2.go("process-editor", { p: p.id }); };
  }
  function build() {
    if (!FL.drawer()) { var db = F.actions.querySelector("[data-dots]"); if (db) db.remove(); }
    F.page.classList.add("noscroll", "ppv-page");
    F.page.innerHTML = '<div class="ppv' + (FB2.offline() ? " net-gray" : "") + '"><div class="ppv-top" data-meta></div><div class="ppv-canvas">' + FL.act.zoomHtml() + '<div class="ppv-box"></div></div></div>';
    meta();
    var zl = FL.act.wireZoom(F.page, function () { return api; });
    api = FL.draw(F.page.querySelector(".ppv-box"), p.live, { onZoom: zl, onTap: tap, clearOnBg: true });
    api.fit(0.62);
    F.dock.innerHTML = '<div class="ppv-dock"><button class="btn touch" data-a="dl">' + icon("arrow-download") + "Bajar</button>" + (FL.drawer() ? '<button class="btn touch primary" data-a="draw"' + (FB2.netOk(false) ? "" : " disabled") + ">" + icon("edit") + "Dibujar</button>" : "") + "</div>";
    FB2.iconize(F.dock);
    F.dock.querySelector("[data-a=dl]").onclick = function (e) { FL.act.download(p, e.currentTarget); };
    var dr = F.dock.querySelector("[data-a=draw]"); if (dr) dr.onclick = function () { FB2.go("process-editor", { p: p.id }); };
  }
  function tap(id) {
    var g = p.live, N = FL.byId(g), n = N[id], outs = FL.outs(n);
    var l = FB2.sheet({ title: n.kind === "dec" ? "Pregunta" : "Paso", body: '<div class="ppv-d"><b class="ppv-t">' + esc(n.text) + "</b>" + (n.kind === "step" && n.who ? '<span class="ppv-who" style="--rc:' + FL.roleColor(g, n.who) + '"><i></i>' + esc(n.who) + "</span>" : "") +
      '<div class="p-section">' + (outs.length ? (n.kind === "dec" ? "Según la respuesta" : "Sigue") : "Acá termina") + "</div>" +
      outs.map(function (o) { return '<button class="ppv-go" data-to="' + o.to + '">' + (o.label ? '<span class="pf-lab">' + esc(o.label) + "</span>" : "") + '<span class="grow">' + esc(N[o.to] ? N[o.to].text : "") + "</span>" + icon("arrow-down", "ic-16") + "</button>"; }).join("") + "</div>" });
    FB2.iconize(l.el);
    FB2.$$("[data-to]", l.el).forEach(function (b) { b.onclick = function () { l.close(true); api.sel(b.dataset.to); }; });
  }
})();
