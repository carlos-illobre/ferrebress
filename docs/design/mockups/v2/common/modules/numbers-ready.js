/* Versión 2 · Bloque F (14 · la caja y los números). Mientras sus pantallas no estén anotadas en
   desktop/ready.js y phone/ready.js, este archivo las suma para que se pueda ir de una a otra. Se carga después
   de ../ready.js. Cuando estén anotadas allá, se puede borrar (repetir un id no hace nada). */
(function () {
  "use strict";
  var ids = ["cash-register", "close-register", "register-closings", "overview", "business-sales", "business-purchases", "inventory", "expenses", "accountant"];
  window.FB2_READY = window.FB2_READY || [];
  ids.forEach(function (id) { if (window.FB2_READY.indexOf(id) < 0) window.FB2_READY.push(id); });
})();
