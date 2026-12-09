/* Versión 2 · Catálogo → Listas en el celular (08 · pantalla 1). Los proveedores, con lo pendiente bien a la vista
   y su contacto a un toque (llamar o WhatsApp). Abajo, «Subir una lista»; lo que se sube queda en una franja arriba
   del menú (módulo upload-price-list). */
(function () {
  "use strict";
  var PL = window.PL, C = PL.C, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var F, filt = S["case"] === "inactive" ? "inactive" : "", q = "", all = PL.suppliers();

  FB2.screen({
    id: "price-lists", part: "catalog", tab: "price-lists", title: "Listas", icon: "text-bullet-list-square", dock: FB2.can("Cargar listas"),
    cases: [["uploading", "Subiendo dos listas"], ["inactive", "Viendo los dados de baja"], ["empty", "Sin proveedores"]],
    dots: function () {
      return [{ label: "Proveedor nuevo", icon: "add", net: true, disabled: !FB2.can("Administrar proveedores"), why: "Con «Administrar proveedores»", act: newSup },
        { label: filt === "inactive" ? "Ver los activos" : "Ver los dados de baja (" + all.inactive.length + ")", icon: "dismiss-circle", act: function () { filt = filt === "inactive" ? "" : "inactive"; draw(); } }];
    },
    render: function (f) {
      F = f;
      if (f.dock) { f.dock.innerHTML = '<button class="btn touch primary" data-net>' + icon("arrow-upload") + "Subir una lista</button>"; FB2.iconize(f.dock); f.dock.firstChild.onclick = function () { FB2.openUpload({}); }; }
      draw();
      if (S["case"] === "uploading") { FB2.uploadDemo("bul"); FB2.uploadDemo("unk"); }
    }
  });
  function n(s) { return all.active.filter(function (x) { return x.pending && x.pending.status === s; }).length; }
  function draw() {
    if (S["case"] === "empty") {
      F.page.innerHTML = '<div class="empty"><div class="art">' + icon("text-bullet-list-square") + "</div><h3>Todavía no hay proveedores</h3><p>" + (FB2.can("Cargar listas") ? "Empezá subiendo la primera lista: si el proveedor no existe, se da de alta en el momento." : "Los da de alta quien tiene «Administrar proveedores».") + "</p></div>";
      FB2.iconize(F.page); return;
    }
    var chips = FB2.can("Ver costos") ? [["", "Todos", all.active.length], ["waiting", "En espera", n("waiting")], ["question", "Pregunta", n("question")], ["unreadable", "No se leyó", n("unreadable")]] : [];
    var nq = C.norm(q), base = filt === "inactive" ? all.inactive : all.active.filter(function (x) { return !filt || (x.pending && x.pending.status === filt); });
    var list = base.filter(function (x) { return !nq || C.norm(x.name + " " + (x.s.seller || "")).indexOf(nq) >= 0; });
    F.page.innerHTML = '<div class="input touch">' + icon("search") + '<input id="pp-q" placeholder="Buscá un proveedor" value="' + esc(q) + '" autocomplete="off"></div>' +
      (filt === "inactive" ? '<div class="msgbar">' + icon("dismiss-circle") + '<span class="grow">Dados de baja</span><button class="link" data-a="act">Ver los activos</button></div>'
        : chips.length ? '<div class="pp-chips hidden-scroll">' + chips.map(function (c) { return '<button class="fchip" data-f="' + c[0] + '" aria-pressed="' + (filt === c[0]) + '"' + (c[2] ? "" : " disabled") + ">" + c[1] + ' <span class="n">' + c[2] + "</span></button>"; }).join("") + "</div>" : "") +
      (list.length ? '<div class="p-list">' + list.map(row).join("") + "</div>" : '<div class="empty"><div class="art">' + icon("search") + "</div><h3>Ningún proveedor así</h3></div>");
    FB2.iconize(F.page);
    var qi = F.page.querySelector("#pp-q"); qi.oninput = function () { q = qi.value; var pos = qi.selectionStart; draw(); var n2 = F.page.querySelector("#pp-q"); n2.focus(); n2.setSelectionRange(pos, pos); };
    FB2.$$("[data-f]", F.page).forEach(function (b) { b.onclick = function () { filt = b.dataset.f; draw(); }; });
    var a = F.page.querySelector("[data-a=act]"); if (a) a.onclick = function () { filt = ""; draw(); };
    FB2.$$(".pp-r", F.page).forEach(function (r) {
      var x = all.active.concat(all.inactive).filter(function (y) { return y.id === r.dataset.sid; })[0];
      r.onclick = function (e) {
        var b = e.target.closest("[data-a]");
        if (!b) return FB2.go(x.own ? "own-list" : "supplier", x.own ? {} : { sup: x.id });
        e.preventDefault();
        if (b.dataset.a === "review") FB2.go("price-list-review", { list: x.pending.id });
        if (b.dataset.a === "chat") FB2.openReaderChat({ listId: x.pending.id, sid: x.id });
        if (b.dataset.a === "call") FB2.toast((x.s.whatsapp ? "Se abre WhatsApp con " : "Se llama a ") + esc(x.s.seller || x.name) + ".", { icon: x.s.whatsapp ? "chat" : "phone" });
        if (b.dataset.a === "react") { x.inactive = false; all.inactive.splice(all.inactive.indexOf(x), 1); all.active.push(x); filt = ""; draw(); FB2.toast(esc(x.name) + " volvió a estar activo.", { undo: function () {} }); }
      };
    });
  }
  function row(x) {
    var p = x.pending, s = x.s, line;
    if (x.own) line = "Productos propios y servicios";
    else if (!FB2.can("Ver costos")) line = [s.seller, s.phone].filter(Boolean).join(" · ") || "Sin datos de contacto";
    else line = x.last ? "Última: " + C.short(x.last.date) + " · hace " + x.days + " días" : "Sin listas todavía";
    var act = x.inactive ? (FB2.can("Administrar proveedores") ? '<button class="btn" data-a="react">Reactivar</button>' : "")
      : p && FB2.can("Ver costos") ? (p.status === "waiting" ? '<button class="btn" data-a="review">Ver</button>' : p.status === "question" ? '<button class="btn" data-a="chat">' + (FB2.can("Chatear con la IA") ? "Contestar" : "Ver") + "</button>" : "")
      : s.phone && !x.own ? '<button class="p-ib" data-a="call" aria-label="' + (s.whatsapp ? "WhatsApp" : "Llamar") + '">' + icon(s.whatsapp ? "chat" : "phone") + "</button>" : "";
    return '<div class="p-row pp-r" data-sid="' + x.id + '">' + PL.badge(x.name, x.own) + '<div class="grow"><div class="t1">' + esc(x.name) + (x.usd && FB2.can("Ver costos") ? ' <span class="tag info">US$</span>' : "") + "</div>" +
      (p && FB2.can("Ver costos") ? '<div class="pp-st">' + PL.statusTag(p.status) + "</div>" : "") + '<div class="t2' + (FB2.can("Ver costos") && x.days > C.OLD_DAYS ? " old" : "") + '">' + esc(line) + "</div></div>" + act + (act ? "" : icon("chevron-right", "ic-16 pp-chev")) + "</div>";
  }
  function newSup() { FB2.newSupplier({ onDone: function () { all = PL.suppliers(); draw(); } }); }
})();
