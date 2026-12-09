/* Versión 2 · Buscar con una foto, en el celular (07 · pantalla 7, R15).
   Es una demostración: abre Productos (la pantalla piloto, sin cambiarla) con un producto elegido y, encima, Buscar con una foto.
   Lo conecta common/modules/catalog-card-hooks.js, que también lo deja en el «…» de la ficha. */
(function () {
  var q = new URLSearchParams(location.search);
  if (!q.get("open")) { q.set("open", "photo"); history.replaceState(null, "", location.pathname + "?" + q.toString()); }
})();
