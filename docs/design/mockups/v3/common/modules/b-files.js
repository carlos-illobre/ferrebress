/* list-files · Más → Administración → Archivos de listas (06 · pantalla 3, R10).
   El archivero de metal: el cajón abierto, con una carpeta colgante por archivo, del más nuevo (adelante) al más
   viejo (al fondo), cada una con la solapa de plástico del proveedor. Al costado, el frente del archivero con la
   regla de cuánto está lleno el cajón contra su tope («56,4 MB de 100 MB»). Del otro lado de cada carpeta (la
   esquina doblada), «Bajar» y «Borrar»; la que se borra se arruga y se va, con «Deshacer». */
(function () {
  "use strict";
  var V3 = window.V3, VB = window.VB, icon = V3.icon, h = V3.h, $ = V3.$, $$ = V3.$$, esc = V3.esc, S = V3.S, PH = V3.device === "phone";
  var ORDER = ["f10", "f9", "f8", "f7", "f6", "f5", "f4", "f1", "f3", "f2"];
  var TABC = ["#f3d36b", "#9ed1c2", "#f2a98f", "#c9b6e4", "#b9d98f", "#a9cbe8", "#f6c3d6", "#f0b96a"];
  var main, files = VB.FILES.slice().sort(function (a, b) { return ORDER.indexOf(a.id) - ORDER.indexOf(b.id); });
  var MAX = VB.setting("store").value;

  V3.screen({
    id: "list-files", drawer: "administration", room: "more", title: "Archivos de listas", perm: "Ver costos", needsNet: true,
    cases: [["near", "Casi lleno"], ["empty", "No hay archivos guardados"]],
    render: function (m) {
      main = m; m.classList.add("b-admin", "b-files");
      m.appendChild(VB.shelf("list-files"));
      var body = h('<div class="b-cab-wrap"><section class="b-drawer-open"><div class="b-drawer-rail"></div><div class="b-folders" id="folders"></div></section><aside class="b-cab-front" id="front"></aside></div>');
      m.appendChild(body);
      if (PH) body.insertBefore($("#front", body), body.firstChild);
      draw();
    }
  });

  function used() { return Math.round(files.reduce(function (a, f) { return a + f.mb; }, 0) * 10) / 10; }
  function mb(n) { return String(n).replace(".", ",") + " MB"; }
  function supColor(s) { var x = 0; for (var i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) % 97; return TABC[x % TABC.length]; }

  function drawFront() {
    var u = used(), pct = Math.min(100, Math.round(u / MAX * 100)), near = pct >= 80;
    var f = $("#front", main);
    f.innerHTML = '<div class="b-cab-plate"><span class="b-cab-label">Listas de proveedores</span></div>' +
      '<div class="b-meter' + (near ? " near" : "") + '" role="meter" aria-valuemin="0" aria-valuemax="' + MAX + '" aria-valuenow="' + u + '" aria-label="Cuánto ocupan">' +
        '<div class="b-meter-ruler">' + [100, 75, 50, 25, 0].map(function (t) { return "<span>" + Math.round(MAX * t / 100) + "</span>"; }).join("") + "</div>" +
        '<div class="b-meter-tube"><span class="b-meter-fill" style="--p:' + pct / 100 + '"></span><span class="b-meter-line"></span></div>' +
      '</div><div class="b-meter-read"><b class="hand">' + mb(u) + "</b><span>de " + MAX + " MB</span></div>" +
      '<p class="b-meter-note">' + (near ? icon("warning") + "Está casi lleno. " : "") + "Al pasar el tope se borran solos los más viejos; el más nuevo queda siempre.</p>" +
      (V3.can("Cambiar los ajustes") ? '<button class="b-hangtag" data-tope><span class="hole"></span><b>Cambiar el tope</b>' + icon("next") + "</button>" : "");
    var t = $("[data-tope]", f); if (t) t.onclick = function () { location.href = "../administration/index.html" + (V3.carry() ? V3.carry() + "&" : "?") + "case=lists"; };
  }

  function draw() {
    drawFront();
    var box = $("#folders", main), list = h('<div class="b-folder-list"></div>');
    box.innerHTML = "";
    if (!files.length) {
      box.innerHTML = '<div class="empty-hint"><span class="hand">No hay archivos guardados</span><span>Cuando alguien sube una lista en Catálogo → Listas, su archivo se guarda acá.</span></div>';
      return;
    }
    box.appendChild(h('<div class="b-folders-head"><span>' + icon("clock") + "Del más nuevo al más viejo</span><span>" + files.length + " archivos</span></div>"));
    box.appendChild(list);
    files.forEach(function (f, i) {
      var stt = VB.STATUS[f.status], busy = f.status === "reading" || f.status === "applying";
      var front = '<span class="b-ftab" style="--tc:' + supColor(f.sup) + '">' + esc(f.sup) + "</span>" +
        '<span class="b-fbody"><span class="b-fname">' + icon(/\.pdf$/.test(f.file) ? "book" : "list") + "<b>" + esc(f.file) + "</b></span>" +
        '<span class="b-fmeta"><span>' + esc(f.list) + '</span><span class="b-fstat s-' + stt[1] + '">' + esc(stt[0]) + "</span>" + "<span>Subido " + esc(f.at) + "</span></span></span>" +
        '<span class="b-fmb hand">' + mb(f.mb) + "</span>";
      var acts = [{ label: "Bajar", icon: "download", onClick: function (el) { down(f, el); } }];
      if (!busy) acts.push({ label: "Borrar", icon: "trash", tone: "red", perm: "Cambiar los ajustes", needsNet: true, onClick: function (el) { del(f, el); } });
      var row = V3.flipRow(front, acts, { id: f.id, cls: "b-folder", backTitle: f.file });
      if (busy && V3.can("Cambiar los ajustes")) $(".face.back", row).insertAdjacentHTML("beforeend", '<span class="b-nodel">' + icon("lock") + (f.status === "reading" ? "Se está leyendo: no se puede borrar." : "Se está aplicando: no se puede borrar.") + "</span>");
      row.style.setProperty("--i", i);
      list.appendChild(row);
    });
    V3.markList(list, ".b-folder", { onEnter: function (el) { var d = $("[data-flip]", el); if (d) d.click(); } });
  }
  function down(f, el) {
    el.classList.add("anim-lift"); setTimeout(function () { el.classList.remove("anim-lift"); }, 600);
    V3.note("Se bajó «" + esc(f.file) + "» (" + mb(f.mb) + ").");
  }
  function del(f, el) {
    var idx = files.indexOf(f);
    el.classList.add("anim-crumple");
    setTimeout(function () {
      files.splice(idx, 1); draw();
      V3.done("Se borró «" + esc(f.file) + "»: se liberaron " + mb(f.mb) + ".", function () { files.splice(idx, 0, f); draw(); });
    }, 450);
  }
})();
