/* Más → Administración → Archivos de listas en el celular (06 · pantalla 3, R10): cuánto ocupan
   contra el tope de R8.6, cada archivo del más viejo al más nuevo con su «…» (Bajar y, con «Cambiar
   los ajustes», Borrar con «Deshacer»). El de una lista que se lee o se aplica no se borra.
   Los mismos archivos que la computadora. Estado: ?files=some|empty. */
(function () {
  "use strict";
  var FB, $;
  var q0 = new URLSearchParams(location.search);
  var CAP = 100;
  var FILES = q0.get("files") === "empty" ? [] : [
    { id: "f1", supplier: "Pinturería Sur", list: "Lista noviembre", file: "PS_lista_nov.xlsx", state: ["Aplicada", "success"], up: "3/11 9:40", mb: 12.4 },
    { id: "f2", supplier: "Eléctrica Norte", list: "Lista 2025-11", file: "ELN precios 11-2025.xlsx", state: ["Aplicada", "success"], up: "10/11 16:05", mb: 6.8 },
    { id: "f3", supplier: "Sanitarios Oeste", list: "Lista de precios", file: "lista precios.xls", state: ["No se pudo leer", "error"], up: "18/11 11:22", mb: 2.1 },
    { id: "f4", supplier: "Herramientas Delta", list: "Lista diciembre", file: "Delta_Dic.pdf", state: ["Descartada", ""], up: "25/11 10:10", mb: 4.9 },
    { id: "f5", supplier: "Bulonera Centro", list: "Lista del 5 de diciembre", file: "BC-0512.xlsx", state: ["Aplicada", "success"], up: "5/12 8:12", mb: 28.6 },
    { id: "f6", supplier: "Ferretera Mayorista", list: "Lista del 7 de diciembre", file: "FM_precios_0712.csv", state: ["Por aplicar", "urgent"], up: "7/12 17:48", mb: 18.2, busy: "Se está aplicando" },
    { id: "f7", supplier: "Pinturería Sur", list: "Lista diciembre", file: "PS_lista_dic.xlsx", state: ["Leyéndose", "pine"], up: "Hoy 11:30", mb: 7.0, busy: "Se está leyendo" }
  ];
  var main = document.createElement("main"); main.id = "screen";
  main.innerHTML = '<div class="card card-body stack lf-usage"></div><div class="section-title"></div><div data-list></div>';
  document.body.insertBefore(main, document.body.firstChild);

  function used() { return FILES.reduce(function (s, f) { return s + f.mb; }, 0); }
  function mb(n) { return String(Math.round(n * 10) / 10).replace(".", ","); }
  function esc(s) { return FB.esc(s); }

  function render() {
    var u = used(), pct = Math.min(100, u / CAP * 100);
    $(".lf-usage").innerHTML = '<div class="row-flex" style="gap:8px;align-items:baseline"><b class="t-number num" style="font-size:28px">' + mb(u) + ' MB</b><span class="t-detail">de ' + CAP + " MB</span></div>" +
      '<div class="meter"><b style="transform:scaleX(' + (pct / 100) + ")" + (pct >= 90 ? ";background:var(--error)" : pct >= 75 ? ";background:var(--urgent)" : "") + '"></b></div>' +
      '<p class="t-detail" style="margin:0">Al pasar el tope se borran solos los más viejos; el más nuevo queda siempre. El tope es «Cuánto ocupan entre todos», en <button class="link" data-go="administration?g=lists">Administración</button>.</p>';
    $(".section-title").innerHTML = FILES.length ? FILES.length + (FILES.length === 1 ? " archivo" : " archivos") + '<span class="spacer"></span><span class="t-detail">Del más viejo al más nuevo</span>' : "";
    var box = $("[data-list]");
    if (!FILES.length) { box.innerHTML = '<div class="empty fade-in"><div class="badge">' + FB.icon("folder-open", "icon-xl") + '</div><div class="t-section">No hay archivos guardados</div><p>Cada lista que se sube guarda su archivo acá, tal como se subió, hasta que se borra solo.</p></div>'; FB.decorate(main); return; }
    box.innerHTML = '<div class="list">' + FILES.map(function (f) {
      return '<button class="item top" data-id="' + f.id + '"><span class="tile muted">' + FB.icon(/\.pdf$/.test(f.file) ? "file-text" : "file-spreadsheet", "icon-s") + '</span><span class="main"><span class="t-row">' + esc(f.supplier) + '</span><span class="t-detail">' + esc(f.list) + '</span><span class="meta"><span class="pill ' + f.state[1] + '">' + f.state[0] + "</span>" + f.up + "</span></span>" +
        '<span class="end"><b class="num">' + mb(f.mb) + ' MB</b><span class="t-muted">' + FB.icon("ellipsis", "icon-s") + "</span></span></button>";
    }).join("") + "</div>";
    FB.decorate(main);
  }
  function del(f) {
    var i = FILES.indexOf(f), row = $('[data-id="' + f.id + '"]');
    if (row) row.classList.add("leave-row");
    setTimeout(function () {
      FILES.splice(i, 1); render();
      FB.toast("Borraste " + esc(f.file) + " (" + mb(f.mb) + " MB). La lista se sigue viendo", { undo: function () { FILES.splice(i, 0, f); render(); var r = $('[data-id="' + f.id + '"]'); if (r) r.classList.add("enter-row"); } });
    }, 180);
  }
  function menuFor(f) {
    var canDel = FB.can("settings");
    FB.menu({ title: esc(f.supplier) + " · " + esc(f.list), subtitle: esc(f.file) + " · " + mb(f.mb) + " MB · se subió " + f.up, items: [
      { icon: "download", label: "Bajar", sub: "Tal como se subió", net: true, onClick: function () { FB.toast("Bajaste " + esc(f.file), { icon: "download" }); } },
      canDel ? (f.busy ? { icon: "lock", label: "Borrar", disabled: true, why: f.busy + " esa lista: se borra cuando termine" } : { icon: "trash-2", label: "Borrar", danger: true, sub: "Con «Deshacer» unos segundos", net: true, onClick: function () { del(f); } }) : null
    ] });
  }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; main = $(".screen") || main;
    render();
    main.addEventListener("click", function (e) {
      var r = e.target.closest("[data-id]"); if (!r) return;
      var f = FILES.filter(function (x) { return x.id === r.dataset.id; })[0]; if (f) menuFor(f);
    });
    FB.addState({ id: "files", label: "Archivos", value: q0.get("files") || "some", options: [["some", "Siete archivos, 80 MB"], ["empty", "Ninguno guardado"]], onChange: function (v) { FB.reloadWith("files", v); } });
  });
})();
