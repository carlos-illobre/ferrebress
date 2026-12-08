/* Mientras phone/ready.js no los tenga (no lo toca este bloque), suma los ids de «admin-users» para que
   data-go y FB.go naveguen entre estas pantallas. Cuando el líder los registre, se borra este archivo
   y su <script> en cada index.html del bloque. */
(function () {
  var MINE = ["users", "roles", "device-settings", "audit-log", "audit-tape", "administration", "anomalies", "list-files", "ai-settings", "readers"];
  window.FB_READY = window.FB_READY || [];
  MINE.forEach(function (id) { if (window.FB_READY.indexOf(id) < 0) window.FB_READY.push(id); });
})();
