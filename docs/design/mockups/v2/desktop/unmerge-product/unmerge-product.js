/* Versión 2 · Separar, en la computadora (07 · pantalla 5, R13).
   Es una demostración: abre Productos (la pantalla piloto, sin cambiarla) con un producto elegido y, encima, Separar.
   Lo conecta common/modules/catalog-card-hooks.js, que también lo deja en el «…» de la ficha. */
(function () {
  var q = new URLSearchParams(location.search);
  if (!q.get("open")) { q.set("open", "unmerge"); if (!q.get("case")) q.set("case", "selected");  history.replaceState(null, "", location.pathname + "?" + q.toString()); }
})();
