/* Versión 2 · La historia de un producto, en la computadora (07 · pantalla 6, R14).
   Es una demostración: abre Productos (la pantalla piloto, sin cambiarla) con un producto elegido y, encima, Historia.
   Lo conecta common/modules/catalog-card-hooks.js, que también lo deja en el «…» de la ficha. */
(function () {
  var q = new URLSearchParams(location.search);
  if (!q.get("open")) { q.set("open", "history"); if (!q.get("case")) q.set("case", "selected");  history.replaceState(null, "", location.pathname + "?" + q.toString()); }
})();
