/* 06 · R1.10: las pantallas de Administración tienen un acceso directo de una a otra, además del menú.
   Lo cargan Anomalías, Archivos de listas, IA y Lectores (la lista de grupos tiene sus accesos arriba):
   una fila chica debajo del título, que se corre de costado, cada acceso solo para quien puede abrir esa
   pantalla (00 · R1.8), con el número de las anomalías abiertas en el de Anomalías (R9.5). */
(function () {
  document.addEventListener("fb:ready", function () {
    var FB = window.FB, here = document.body.dataset.screen, head = document.querySelector(".ph-head");
    if (!head) return;
    var doors = [
      ["administration", "sliders-horizontal", "Ajustes", true],
      ["anomalies", "triangle-alert", "Anomalías", FB.can("anomalies")],
      ["ai-settings", "bot", "IA", FB.ext.installed("ai")],                                   // 06 · R13.20, R23.7: con el permiso «IA»
      ["ai-connections", "plug", "IA conectadas", FB.ext.installed("connect-ai") && FB.can("connectAi,settings")],   // 19 · R3.6: con «Conectar una IA» o «Cambiar los ajustes»
      ["list-files", "hard-drive", "Archivos", FB.can("viewCosts") && FB.ext.installed("admin-full")], // 06 · R23.4
      ["readers", "scan-text", "Lectores", true]
    ].filter(function (d) { return d[3] && d[0] !== here; });
    var n = FB.count("administration");
    var nav = FB.h('<nav class="admin-jump" aria-label="Administración">' + doors.map(function (d) {
      return '<button class="chip" data-go="' + d[0] + '" data-how="fade">' + FB.icon(d[1], "icon-s") + d[2] +
        (d[0] === "anomalies" && n ? ' <span class="n">' + n + "</span>" : "") + "</button>";
    }).join("") + "</nav>");
    head.parentNode.insertBefore(nav, head.nextSibling);
    var st = document.createElement("style");
    st.textContent = ".admin-jump{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:2px 16px 10px;margin:0}.admin-jump::-webkit-scrollbar{display:none}.admin-jump .chip{height:32px;font-size:13.5px;font-weight:600;color:var(--text-2);border-color:var(--border);flex:none}.admin-jump .chip .n{color:var(--urgent-text);font-weight:750}";
    document.head.appendChild(st);
  });
})();
