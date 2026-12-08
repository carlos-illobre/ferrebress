/* Más → Administración → Archivos de listas (06 · pantalla 3, R10): cuánto ocupan contra el tope de
   R8.6, cada archivo del más viejo al más nuevo, bajarlo y, con «Cambiar los ajustes», borrarlo con
   «Deshacer». El de una lista que se lee o se aplica no se borra. */
(function () {
  "use strict";
  var FB, $, $$;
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
  function used() { return FILES.reduce(function (s, f) { return s + f.mb; }, 0); }
  function mb(n) { return String(Math.round(n * 10) / 10).replace(".", ","); }

  function render() {
    var u = used(), pct = Math.min(100, u / CAP * 100);
    $(".lf-usage").innerHTML = '<div class="usage-line"><b class="t-number num">' + mb(u) + ' MB</b><span class="t-detail">de ' + CAP + ' MB · el tope lo fija «Cuánto ocupan entre todos», en <a class="link" href="#" data-go="administration">Administración</a></span><span style="margin-left:auto" class="t-detail">' + FILES.length + (FILES.length === 1 ? " archivo" : " archivos") + "</span></div>" +
      '<div class="meter' + (pct >= 90 ? " full" : pct >= 75 ? " warn" : "") + '"><b style="width:' + pct + '%"></b></div>' +
      '<div class="t-detail">Al pasar el tope se borran solos los más viejos; el más nuevo queda siempre. También se borran solos el de una lista aplicada cuando se aplica otra más nueva del mismo proveedor, y el de una que nunca se aplicó a los 30 días.</div>';
    var wrap = $(".lf-wrap");
    if (!FILES.length) { wrap.innerHTML = '<div class="empty" style="height:100%"><div class="badge">' + FB.icon("folder-open", "icon-l") + '</div><div class="t-section">No hay archivos guardados</div><p>Cada lista que se sube guarda su archivo acá, tal como se subió, hasta que se borra solo.</p></div>'; return; }
    var canDel = FB.can("changeSettings");
    wrap.innerHTML = '<table class="table"><thead><tr><th>Proveedor y lista</th><th class="min">Estado</th><th class="min">Se subió</th><th class="min r">Ocupa</th><th class="min"></th></tr></thead><tbody>' + FILES.map(function (f) {
      return '<tr data-row data-id="' + f.id + '"><td><span class="t-row">' + FB.esc(f.supplier) + '</span><span class="t-detail">' + FB.esc(f.list) + " · " + FB.icon(/\.pdf$/.test(f.file) ? "file-text" : "file-spreadsheet", "icon-s") + " " + FB.esc(f.file) + "</span></td>" +
        '<td class="min"><span class="pill ' + f.state[1] + '">' + f.state[0] + "</span></td>" +
        '<td class="min t-detail">' + f.up + '</td><td class="min r num" style="font-weight:700">' + mb(f.mb) + " MB</td>" +
        '<td class="min"><div style="display:flex;gap:6px;justify-content:flex-end"><button class="btn sm btn-soft" data-act="down" data-id="' + f.id + '">' + FB.icon("download", "icon-s") + "Bajar</button>" +
        (canDel ? (f.busy ? '<button class="btn sm btn-plain" disabled title="' + f.busy + ': no se puede borrar">' + FB.icon("lock", "icon-s") + f.busy + "</button>" : '<button class="btn sm btn-plain" data-act="del" data-id="' + f.id + '">' + FB.icon("trash-2", "icon-s") + "Borrar</button>") : "") +
        "</div></td></tr>";
    }).join("") + "</tbody></table>";
  }
  function del(id) {
    var i = FILES.findIndex(function (f) { return f.id === id; }); if (i < 0) return;
    var f = FILES[i];
    if (f.busy) { FB.toast("No se puede borrar: " + f.busy.toLowerCase() + " esa lista", { icon: "lock" }); return; }
    var row = $('tr[data-id="' + id + '"]'); if (row) row.classList.add("leave-row");
    setTimeout(function () {
      FILES.splice(i, 1); render();
      FB.toast("Borraste " + FB.esc(f.file) + " (" + mb(f.mb) + " MB). La lista se sigue viendo, con «Ya no se guarda el archivo»", { undo: function () { FILES.splice(i, 0, f); render(); var r = $('tr[data-id="' + id + '"]'); if (r) r.classList.add("enter-row"); } });
    }, 180);
  }
  document.addEventListener("fb:ready", function () {
    FB = window.FB; $ = FB.$; $$ = FB.$$;
    $(".list-files").innerHTML = '<div class="panel lf-top"><div class="usage lf-usage" style="padding:16px 20px"></div></div><div class="table-wrap lf-wrap"></div>' +
      '<div class="t-detail lf-keys"><span class="hint">↑ ↓</span> recorren · <b>Alt B</b> baja el marcado · <b>Alt X</b> lo borra</div>' +
      '<button hidden data-key="B" data-act="k-down"></button><button hidden data-key="X" data-act="k-del"></button>';
    render();
    var ctx = FB.list($(".lf-wrap"), { rows: "tr[data-row]" });
    $(".lf-wrap").addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]"); if (!b) return;
      if (b.dataset.act === "del") del(b.dataset.id);
      if (b.dataset.act === "down") FB.toast("Bajaste " + FB.esc(FILES.filter(function (f) { return f.id === b.dataset.id; })[0].file), { icon: "download" });
    });
    function marked() { var m = FB.marked(); return m && m.dataset && m.dataset.id; }
    document.addEventListener("keydown", function (e) {
      if (!e.altKey || FB.top()) return;
      if (e.code === "KeyX" && marked()) { e.preventDefault(); del(marked()); }
      if (e.code === "KeyB" && marked()) { e.preventDefault(); var b = $('tr[data-id="' + marked() + '"] [data-act="down"]'); if (b) b.click(); }
    });
    FB.addState({ id: "files", label: "Archivos", value: q0.get("files") || "some", options: [["some", "Siete archivos, 80 MB"], ["empty", "Ninguno guardado"]], onChange: function (v) { var u = new URL(location.href); u.searchParams.set("files", v); location.href = u.toString(); } });
  });
})();
