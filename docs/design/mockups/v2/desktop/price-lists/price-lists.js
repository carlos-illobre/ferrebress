/* Versión 2 · Catálogo → Listas en la computadora (08 · pantalla 1, con lo que suman las etapas b y c).
   Arriba, cuatro números que filtran (proveedores, en espera, no se pudo leer, con una pregunta). A la izquierda la
   tabla de proveedores, con la lista propia primera; a la derecha, dónde soltar una lista y cómo funciona.
   Lo que se sube queda en la bandeja de abajo a la derecha (módulo upload-price-list).
   Teclado: Alt + S «Subir una lista», Alt + B el buscador; ↑ ↓ recorren sin dejar el buscador, Enter abre el proveedor.
   En el «…» de cada proveedor, «Subir lista» y, en los dados de baja, «Reactivar»; en el de la pantalla, «Proveedor
   nuevo» y los filtros. */
(function () {
  "use strict";
  var PL = window.PL, C = PL.C, icon = FB2.icon, esc = FB2.esc, S = FB2.S;
  var F, filt = S["case"] === "filtered" ? "waiting" : "", q = "", sel = null, all = PL.suppliers();

  FB2.screen({
    id: "price-lists", part: "catalog", tab: "price-lists", title: "Listas", icon: "text-bullet-list-square",
    sub: "Los proveedores y sus listas de precios. Subí la lista como llega: se lee sola y, antes de cambiar un costo, ves qué cambia.",
    cases: [["filtered", "Filtrando «En espera»"], ["uploading", "Subiendo dos listas"], ["inactive", "Viendo los dados de baja"], ["drag", "Soltando un archivo"], ["empty", "Sin proveedores"]],
    dots: function () {
      return [{ label: "Subir una lista", icon: "arrow-upload", key: "S", net: true, perm: "Cargar listas", act: upload },
        { label: "Proveedor nuevo", icon: "add", key: "N", net: true, disabled: !FB2.can("Administrar proveedores"), why: "Lo da de alta quien tiene «Administrar proveedores»", act: newSup },
        { sep: true }, { head: "Ver" }].concat([["", "Todos", "people"], ["waiting", "En espera", "clock"], ["unreadable", "No se pudo leer", "error-circle"], ["question", "Con una pregunta", "chat"], ["inactive", "Dados de baja", "dismiss-circle"]]
        .filter(function (x) { return FB2.can("Ver costos") || x[0] === "" || x[0] === "inactive"; })
        .map(function (x) { return { label: x[1], icon: filt === x[0] ? "checkmark" : x[2], act: function () { setFilter(x[0]); } }; }));
    },
    onKey: onKey,
    render: function (f) { F = f; build(); }
  });

  function build() {
    if (FB2.can("Cargar listas")) { var sb = FB2.h('<button class="btn primary" data-key="S" data-net>' + icon("arrow-upload") + "Subir una lista</button>"); F.actions.insertBefore(sb, F.actions.firstChild); sb.onclick = upload; }
    if (S["case"] === "inactive") filt = "inactive";
    F.page.classList.add("noscroll");
    if (S["case"] === "empty") return drawEmpty();
    F.page.innerHTML = '<div class="lp">' + (FB2.can("Ver costos") ? '<div class="kpis lp-k"></div>' : "") + '<div class="lp-b"><section class="card lp-t"><div class="lp-bar"><div class="input lp-q" data-key="B">' + icon("search") + '<input id="lp-q" placeholder="Buscá un proveedor" autocomplete="off"><span class="kbd">Alt</span><span class="kbd">B</span></div><div class="lp-f"></div></div>' +
      '<div class="grid-h lp-g"><span></span><span>Proveedor</span><span>Contacto</span>' + (FB2.can("Ver costos") ? "<span>Última lista</span><span>Pendiente</span>" : "") + "<span></span></div><div class=\"lp-rows scroll-thin\"></div></section>" +
      '<aside class="lp-side">' + (FB2.can("Cargar listas") ? '<button class="lp-drop" data-a="drop">' + icon("arrow-upload", "ic-32") + "<b>Soltá una lista en cualquier parte</b><span>o hacé clic para elegirla</span><span class=\"hint\">Excel, CSV o PDF con texto · hasta 30 MB</span></button>" : "") +
      '<div class="coach">' + icon("lightbulb") + "<b>Cómo funciona</b><ul>" + (FB2.can("Cargar listas") ? "<li>Subís la lista <b>como te la manda</b> el proveedor. No hace falta decir de quién es.</li><li>Se lee sola. Mientras tanto seguís trabajando.</li><li>Nada cambia hasta que la mirás en <b>Ver qué cambia</b> y la aplicás.</li>" : "<li>Acá están los datos de contacto de cada proveedor.</li><li>Las listas las sube quien tiene «Cargar listas».</li>") + "</ul></div>" +
      (FB2.can("Ver costos") ? '<div class="card lp-leg"><h3>Qué quiere decir cada estado</h3>' + ["waiting", "question", "unreadable"].map(function (k) { return '<div class="lp-li">' + PL.statusTag(k) + "<span>" + { waiting: "Se leyó y espera que alguien mire qué cambia.", question: "La IA no entendió algo de la planilla y pregunta.", unreadable: "No se pudo leer: dice por qué." }[k] + "</span></div>"; }).join("") + "</div>" : "") + "</aside></div></div>";
    FB2.iconize(F.page);
    var qi = F.page.querySelector("#lp-q"); qi.oninput = function () { q = qi.value; drawRows(); };
    var d = F.page.querySelector("[data-a=drop]"); if (d) d.onclick = upload;
    drawKpis(); drawFilter(); drawRows(); wireDrop();
    if (S["case"] === "uploading" && FB2.uploadDemo) { FB2.uploadDemo("bul"); setTimeout(function () { FB2.uploadDemo("unk"); }, 300); }
    if (S["case"] === "drag") document.body.classList.add("lp-dragging");
  }
  function counts() { var a = all.active; return { all: a.length, waiting: n("waiting"), unreadable: n("unreadable"), question: n("question"), inactive: all.inactive.length }; function n(s) { return a.filter(function (x) { return x.pending && x.pending.status === s; }).length; } }
  function drawKpis() {
    var k = F.page.querySelector(".lp-k"); if (!k) return; var c = counts();
    k.innerHTML = kpi("", "people", "Proveedores", c.all, "Con la lista propia", "") + kpi("waiting", "clock", "En espera", c.waiting, "Para ver qué cambia", "info") + kpi("question", "chat", "Con una pregunta", c.question, "La IA pregunta", "warn") + kpi("unreadable", "error-circle", "No se pudo leer", c.unreadable, "Dice por qué", "bad");
    FB2.iconize(k);
    FB2.$$("[data-f]", k).forEach(function (b) { b.onclick = function () { setFilter(filt === b.dataset.f ? "" : b.dataset.f); }; });
  }
  function kpi(f, ic, l, n, s, tone) { return (f ? '<button class="kpi ' + tone + '" data-f="' + f + '" aria-pressed="' + (filt === f) + '"' + (n ? "" : " disabled") + ">" : '<div class="kpi">') + '<span class="kpi-l">' + icon(ic) + l + '</span><span class="kpi-v">' + n + '</span><span class="kpi-s">' + s + "</span>" + (f ? "</button>" : "</div>"); }
  function drawFilter() {
    var b = F.page.querySelector(".lp-f"), c = counts();
    b.innerHTML = (filt && filt !== "inactive" ? '<button class="fchip" aria-pressed="true" data-x>' + icon("filter") + { waiting: "En espera", unreadable: "No se pudo leer", question: "Con una pregunta" }[filt] + icon("dismiss", "ic-16") + "</button>" : "") +
      '<button class="fchip" data-in aria-pressed="' + (filt === "inactive") + '">' + icon("dismiss-circle") + 'Dados de baja<span class="n">' + c.inactive + "</span></button>";
    FB2.iconize(b);
    var x = b.querySelector("[data-x]"); if (x) x.onclick = function () { setFilter(""); };
    b.querySelector("[data-in]").onclick = function () { setFilter(filt === "inactive" ? "" : "inactive"); };
  }
  function setFilter(f) { filt = f; drawKpis(); drawFilter(); drawRows(); }
  function shown() {
    var base = filt === "inactive" ? all.inactive : all.active.filter(function (x) { return !filt || (x.pending && x.pending.status === filt); });
    var nq = C.norm(q); return base.filter(function (x) { return !nq || C.norm(x.name + " " + (x.s.seller || "")).indexOf(nq) >= 0; });
  }
  function contact(s) {
    if (s.own) return '<span class="hint">Tus productos propios y los servicios</span>';
    var a = [];
    if (s.seller) a.push('<span class="lp-c">' + icon("person", "ic-16") + esc(s.seller) + "</span>");
    if (s.phone) a.push('<span class="lp-c">' + icon(s.whatsapp ? "chat" : "phone", "ic-16") + esc(s.phone) + (s.whatsapp ? ' <span class="hint">WhatsApp</span>' : "") + "</span>");
    if (s.email) a.push('<span class="lp-c">' + icon("mail", "ic-16") + esc(s.email) + "</span>");
    return '<div class="lp-cs">' + (a.join("") || '<span class="hint">Sin datos de contacto</span>') + (s.note ? '<span class="lp-note">' + esc(s.note) + "</span>" : "") + "</div>";
  }
  function pendHtml(x) {
    var p = x.pending; if (!p) return '<span class="hint">Nada pendiente</span>';
    var link = { waiting: ['<button class="link" data-a="review">Ver qué cambia</button>'], question: [FB2.can("Chatear con la IA") ? '<button class="link" data-a="chat">Contestar</button>' : '<button class="link" data-a="chat">Ver la pregunta</button>'], unreadable: [""] }[p.status] || [""];
    return '<div class="lp-p">' + PL.statusTag(p.status) + '<span class="hint">' + (p.status === "unreadable" ? esc(p.reason) : "Del " + C.short(p.date) + (p.rows ? " · " + PL.thousands(p.rows) + " filas" : "")) + "</span>" + link[0] + "</div>";
  }
  function drawRows() {
    var box = F.page.querySelector(".lp-rows"), list = shown();
    if (!list.length) { box.innerHTML = '<div class="empty"><div class="art">' + icon(q ? "search" : "filter") + "</div><h3>" + (q ? "Ningún proveedor con «" + esc(q) + "»" : filt === "inactive" ? "No hay proveedores dados de baja" : "Ningún proveedor así") + "</h3>" + (FB2.can("Administrar proveedores") && q ? '<button class="btn" data-a="new">' + icon("add") + "Dar de alta «" + esc(q) + "»</button>" : "") + "</div>"; FB2.iconize(box); var nb = box.querySelector("[data-a=new]"); if (nb) nb.onclick = newSup; return; }
    box.innerHTML = list.map(function (x) {
      var s = x.s, last = x.last;
      return '<div class="row lp-g lp-r' + (x.inactive ? " off" : "") + '" data-row data-sid="' + x.id + '" tabindex="-1">' + PL.badge(x.name, x.own) +
        '<span class="lp-n"><b>' + esc(x.name) + "</b>" + (x.usd && FB2.can("Ver costos") ? ' <span class="tag info">US$ · en dólares</span>' : "") + (x.inactive ? ' <span class="tag">Dado de baja el ' + C.short(s.inactiveSince) + "</span>" : "") +
        (FB2.can("Ver costos") && !x.inactive ? '<span class="hint">' + (x.products ? PL.thousands(x.products) + " productos" : "Sin productos todavía") + "</span>" : "") + "</span>" + contact(s) +
        (FB2.can("Ver costos") ? '<span class="lp-l">' + (last ? "<b>" + C.short(last.date) + '</b><span class="hint ' + (x.days > C.OLD_DAYS ? "old" : "") + '">hace ' + x.days + " días" + (x.days > C.OLD_DAYS ? " · vieja" : "") + "</span>" : '<span class="hint">Sin listas todavía</span>') + "</span>" + pendHtml(x) : "") +
        '<span class="lp-a">' + (x.inactive ? (FB2.can("Administrar proveedores") ? '<button class="btn" data-a="react">' + icon("arrow-counterclockwise") + "Reactivar</button>" : "") : FB2.can("Cargar listas") ? '<button class="btn" data-a="up" data-net>' + icon("arrow-upload") + "Subir lista</button>" : "") +
        '<button class="dots-btn" data-dots="row" aria-label="Más de ' + esc(x.name) + '">' + icon("more-horizontal") + "</button></span></div>";
    }).join("");
    FB2.iconize(box);
    FB2.$$(".lp-r", box).forEach(function (r) {
      var sid = r.dataset.sid, x = all.active.concat(all.inactive).filter(function (y) { return y.id === sid; })[0];
      r.onclick = function (e) { if (e.target.closest("button")) return; openSup(x); };
      function on(a, fn) { var b = r.querySelector("[data-a=" + a + "]"); if (b) b.onclick = function (e) { e.stopPropagation(); fn(); }; }
      on("up", function () { FB2.openUpload({ sid: sid }); }); on("react", function () { react(x); });
      on("review", function () { FB2.go("price-list-review", { list: x.pending.id }); });
      on("chat", function () { FB2.openReaderChat({ listId: x.pending.id, sid: sid }); });
      r.querySelector("[data-dots]").onclick = function (e) {
        e.stopPropagation();
        FB2.menu(this, [{ label: "Abrir el proveedor", icon: "building-retail", key: "A", act: function () { openSup(x); } }]
          .concat(x.inactive ? [{ label: "Reactivar", icon: "arrow-counterclockwise", key: "R", disabled: !FB2.can("Administrar proveedores"), why: "Con «Administrar proveedores»", act: function () { react(x); } }]
            : [{ label: "Subir lista de " + x.name, icon: "arrow-upload", key: "S", net: true, disabled: !FB2.can("Cargar listas"), why: "Con «Cargar listas»", act: function () { FB2.openUpload({ sid: sid }); } }]
              .concat(x.pending && x.pending.status === "waiting" && FB2.can("Ver costos") ? [{ label: "Ver qué cambia", icon: "eye", key: "V", act: function () { FB2.go("price-list-review", { list: x.pending.id }); } }] : [])));
      };
    });
  }
  function openSup(x) { FB2.go(x.own ? "own-list" : "supplier", x.own ? {} : { sup: x.id }); }
  function react(x) {
    all.inactive.splice(all.inactive.indexOf(x), 1); x.inactive = false; all.active.push(x); all.active.sort(function (a, b) { return a.own ? -1 : b.own ? 1 : a.name.localeCompare(b.name); });
    FB2.toast(esc(x.name) + " volvió a estar activo, con sus datos, cómo cobra y sus lectores. Sus productos siguen dados de baja hasta su próxima lista.", { undo: function () { all.active.splice(all.active.indexOf(x), 1); x.inactive = true; all.inactive.push(x); drawFilter(); drawRows(); } });
    drawFilter(); drawRows(); drawKpis();
  }
  function upload() { if (!FB2.can("Cargar listas")) return; FB2.openUpload({}); }
  function newSup() { FB2.newSupplier({ onDone: function (id) { all = PL.suppliers(); all.active.forEach(function (x) { if (x.id === id) x.products = 0; }); var s = C.SUP[id]; all.active.push({ id: id, s: s, name: s.name, last: null, pending: null, products: 0 }); drawRows(); drawKpis(); } }); }
  function drawEmpty() {
    F.page.innerHTML = '<div class="empty lp-empty"><div class="art">' + icon("text-bullet-list-square") + "</div><h3>Todavía no hay proveedores</h3><p>" + (FB2.can("Cargar listas") ? "El primer paso es subir la primera lista: soltala acá o elegila. Si el proveedor no existe, se da de alta en el momento, con solo su nombre." : FB2.can("Administrar proveedores") ? "El primer paso es dar de alta un proveedor." : "Los proveedores los da de alta quien tiene «Administrar proveedores».") + "</p>" +
      '<div class="lp-eb">' + (FB2.can("Cargar listas") ? '<button class="btn primary lg" data-a="up">' + icon("arrow-upload") + "Subir la primera lista</button>" : "") + (FB2.can("Administrar proveedores") ? '<button class="btn lg" data-a="new">' + icon("add") + "Proveedor nuevo</button>" : "") + "</div>" +
      '<p class="hint">La lista propia ya está: es para tus productos propios y los servicios.</p></div>';
    FB2.iconize(F.page);
    var u = F.page.querySelector("[data-a=up]"); if (u) u.onclick = upload; var n = F.page.querySelector("[data-a=new]"); if (n) n.onclick = newSup;
    wireDrop();
  }
  function wireDrop() {
    if (!FB2.can("Cargar listas")) return;
    var ov = document.querySelector(".lp-over") || document.body.appendChild(FB2.h('<div class="lp-over" aria-hidden="true"><div>' + icon("arrow-upload", "ic-48") + "<b>Soltala para subirla</b><span>Se lee sola y queda en la bandeja de abajo a la derecha</span></div></div>")), depth = 0;
    FB2.iconize(ov);
    document.addEventListener("dragenter", function (e) { e.preventDefault(); depth++; document.body.classList.add("lp-dragging"); });
    document.addEventListener("dragleave", function () { if (--depth <= 0) { depth = 0; document.body.classList.remove("lp-dragging"); } });
    document.addEventListener("dragover", function (e) { e.preventDefault(); });
    document.addEventListener("drop", function (e) { e.preventDefault(); depth = 0; document.body.classList.remove("lp-dragging"); var f = e.dataTransfer.files[0]; FB2.uploadDropped(f ? f.name : "lista.xlsx"); });
    ov.onclick = function () { document.body.classList.remove("lp-dragging"); FB2.uploadDropped("Bulonera Centro - Lista 09-12-2026.xlsx"); };
  }
  function onKey(e) {
    var qi = document.getElementById("lp-q");
    if (qi && document.activeElement === qi && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      var rows = FB2.$$(".lp-r", F.page), m = FB2.marked(), i = rows.indexOf(m);
      FB2.setMark(rows[i < 0 ? 0 : Math.max(0, Math.min(rows.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))]); qi.focus(); return true;
    }
    if (qi && document.activeElement === qi && e.key === "Enter") { var mm = FB2.marked() || FB2.$$(".lp-r", F.page)[0]; if (mm) mm.click(); return true; }
    return false;
  }
})();
