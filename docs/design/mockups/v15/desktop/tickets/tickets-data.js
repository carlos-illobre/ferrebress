/* Los avisos de la maqueta (12): los usan «Mis avisos», «El aviso», «Todos» y «Errores sin aviso».
   Todo inventado. Hoy es el martes 8 de diciembre de 2026; la versión en uso, la 1.9.2. */
(function () {
  "use strict";
  var P = {
    lucia: "Lucía Ferreyra", tomas: "Tomás Rivas", marcos: "Marcos Paz", martin: "Martín Ledesma", carla: "Carla Gómez"
  };
  var STATES = {
    "new": ["Nuevo", "urgent"], seen: ["Visto", ""], plan: ["En el plan", "pine"], done: ["Resuelto", "success"], wont: ["No se hace", "error"]
  };
  // type: bug = «Algo anda mal», idea = «Quiero una mejora»
  var T = [
    { n: 127, type: "bug", by: "tomas", when: "Hoy 10:52", text: "Al cobrar con Débito en 3 cuotas no me deja poner las cuotas, el campo queda gris aunque el cliente quiere pagar así.", state: "new", blocks: true, screen: "Cobrar", device: "Computadora «Mostrador 1»", version: "1.9.2", shot: true, photos: 0 },
    { n: 126, type: "idea", by: "martin", when: "Hoy 9:15", text: "En el recuento sería bueno ver la foto del producto al lado del código, hay muchos tornillos que se parecen.", state: "new", screen: "Contar", device: "Celular «Moto G54 del depósito»", version: "1.9.2", shot: true, photos: 2 },
    { n: 125, type: "bug", by: "marcos", when: "Ayer 18:40", text: "El remito de la compra a Bulonera Centro salió con el total en cero aunque tenía 14 renglones.", state: "new", screen: "Recibir", device: "Computadora «Oficina»", version: "1.9.2", shot: true, photos: 1, unread: true },
    { n: 124, type: "bug", by: "lucia", when: "Ayer 16:02", text: "Cuando busco por código de barras con el lector y el producto tiene dos códigos, a veces encuentra el viejo y no el nuevo.", state: "plan", blocks: true, screen: "Vender", device: "Computadora «Mostrador 1»", version: "1.9.1", shot: true, photos: 0, news: true, mine: true },
    { n: 123, type: "idea", by: "carla", when: "Ayer 11:30", text: "Que en el presupuesto se pueda poner un comentario por renglón, para aclarar medidas.", state: "seen", screen: "Presupuestos", device: "Celular «Samsung A15»", version: "1.9.1", shot: false, photos: 0 },
    { n: 121, type: "bug", by: "tomas", when: "6/12 17:22", text: "Se me cerró la sesión en medio de una venta y al volver a entrar la venta estaba vacía.", state: "seen", blocks: true, screen: "Vender", device: "Computadora «Mostrador 2»", version: "1.9.1", shot: true, photos: 0, merged: 2 },
    { n: 120, type: "bug", by: "martin", when: "6/12 9:48", text: "Me sacó de la sesión vendiendo y perdí lo cargado.", state: "seen", mergedInto: 121, screen: "Vender", device: "Computadora «Mostrador 2»", version: "1.9.1", shot: true, photos: 0 },
    { n: 119, type: "idea", by: "lucia", when: "5/12 12:10", text: "Poder ordenar la lista de lo que hay que comprar por proveedor y no solo por producto.", state: "done", version: "1.9.0", doneIn: "1.9.2", screen: "Qué comprar", device: "Computadora «Oficina»", shot: true, photos: 0, news: true, mine: true },
    { n: 118, type: "bug", by: "carla", when: "4/12 15:05", text: "La sesión se cortó cobrando y tuve que cargar todo de nuevo.", state: "seen", mergedInto: 121, screen: "Cobrar", device: "Celular «Samsung A15»", version: "1.9.1", shot: true, photos: 0 },
    { n: 116, type: "bug", by: "lucia", when: "2/12 10:40", text: "El ticket impreso corta la última línea del total cuando hay muchos renglones.", state: "seen", mergedInto: 98, screen: "Vender", device: "Computadora «Mostrador 1»", version: "1.9.0", shot: true, photos: 1, mine: true },
    { n: 110, type: "idea", by: "lucia", when: "24/11 9:02", text: "Que el sistema mande un mensaje de WhatsApp al cliente cuando llega su pedido.", state: "wont", reason: "Por ahora la aplicación no le manda nada a nadie por fuera: lo ves en «Pedidos de clientes» y le avisás vos.", screen: "Pedidos de clientes", device: "Computadora «Oficina»", version: "1.8.4", shot: false, photos: 0, mine: true },
    { n: 103, type: "bug", by: "lucia", when: "12/11 17:50", text: "En Negocio, el gráfico de ventas por mes muestra noviembre con un día de más.", state: "done", doneIn: "1.8.5", screen: "Negocio", device: "Computadora «Oficina»", version: "1.8.3", shot: true, photos: 0, mine: true, oldMedia: true },
    { n: 98, type: "bug", by: "marcos", when: "3/11 11:12", text: "El ticket impreso no muestra la última línea del total si la venta es larga.", state: "plan", screen: "Vender", device: "Computadora «Mostrador 1»", version: "1.8.3", shot: true, photos: 0, merged: 1 },
    { n: 95, type: "idea", by: "lucia", when: "28/10 8:31", text: "Agregar el horario de verano del local en los datos del negocio.", state: "seen", screen: "Administración", device: "Computadora «Oficina»", version: "1.8.2", shot: false, photos: 0, mine: true }
  ];
  // Lo de Lucía (la persona de la maqueta) sin mandar: no tiene número todavía (R4.1).
  var UNSENT = [{ id: "u1", type: "bug", when: "Hoy 11:40", text: "Al imprimir el remito para el cliente se corta el último renglón, igual que el ticket.", screen: "Remito", photos: 1 }];
  var UNREPORTED = [
    { code: "E-4F2A", screen: "Cobrar", version: "1.9.2", times: 23, first: "6/12 10:14", last: "Hoy 11:31", entry: false },
    { code: "E-91C0", screen: "Recibir", version: "1.9.2", times: 9, first: "Ayer 16:20", last: "Hoy 9:05", entry: false },
    { code: "E-2B7D", screen: "La entrada", version: "1.9.2", times: 4, first: "5/12 7:58", last: "Ayer 8:02", entry: true },
    { code: "E-4F2A", screen: "Cobrar", version: "1.9.1", times: 3, first: "1/12 12:40", last: "4/12 17:15", entry: false },
    { code: "E-07EE", screen: "Contar", version: "1.9.2", times: 1, first: "Hoy 8:47", last: "Hoy 8:47", entry: false }
  ];
  var THREAD = {
    124: [
      ["sent", "lucia", "Ayer 16:02"],
      ["state", "marcos", "Ayer 17:30", "Visto"],
      ["msg", "marcos", "Ayer 17:34", "¿Te pasa con todos los productos de dos códigos o con alguno en especial? Si te acordás de uno, mejor."],
      ["msg", "lucia", "Ayer 18:05", "Con los mechas Bosch de 6 mm. Tienen el código viejo de la caja y el nuevo del blíster."],
      ["state", "marcos", "Hoy 9:12", "En el plan"],
      ["msg", "marcos", "Hoy 9:13", "Lo vimos: el lector buscaba primero el código más viejo. Va en la próxima versión.", true]
    ],
    121: [["sent", "tomas", "6/12 17:22"], ["state", "lucia", "6/12 18:00", "Visto"], ["merge", "lucia", "6/12 18:02", "Se le unió el 120, de Martín Ledesma"], ["merge", "lucia", "7/12 9:20", "Se le unió el 118, de Carla Gómez"], ["msg", "lucia", "7/12 9:21", "Ya son tres. ¿Alguno se acuerda si había pasado mucho rato sin tocar nada?"], ["msg", "tomas", "7/12 10:02", "Yo estaba atendiendo a un cliente, unos 20 minutos sin tocar."]],
    127: [["sent", "tomas", "Hoy 10:52"]],
    98: [["sent", "marcos", "3/11 11:12"], ["state", "lucia", "4/11 9:00", "Visto"], ["state", "lucia", "20/11 10:15", "En el plan"], ["msg", "lucia", "20/11 10:16", "Pasa con las impresoras de 58 mm cuando la venta tiene más de 30 renglones. Va en la próxima versión."]],
    116: [["sent", "lucia", "2/12 10:40"], ["merge", "marcos", "2/12 12:05", "Lo unió al 98"]],
    119: [["sent", "lucia", "5/12 12:10"], ["state", "marcos", "5/12 15:00", "En el plan"], ["state", "marcos", "Hoy 8:30", "Resuelto en la 1.9.2"], ["msg", "marcos", "Hoy 8:31", "Ya está: en Qué comprar arriba a la derecha elegís «Por proveedor».", true]],
    110: [["sent", "lucia", "24/11 9:02"], ["state", "marcos", "25/11 10:00", "No se hace: Por ahora la aplicación no le manda nada a nadie por fuera: lo ves en «Pedidos de clientes» y le avisás vos."]]
  };
  window.TICKETS = { P: P, STATES: STATES, all: T, unsent: UNSENT, unreported: UNREPORTED, thread: THREAD, VERSION: "1.9.2",
    get: function (n) { return T.filter(function (t) { return t.n === +n; })[0]; },
    typeName: function (t) { return t === "bug" ? "Algo anda mal" : "Quiero una mejora"; },
    typeIcon: function (t) { return t === "bug" ? "bug" : "lightbulb"; },
    // El número de cosas nuevas junto a «Todos» y «Errores sin aviso» (12 · pantalla 1, R7.3). El kit
    // arma las pestañas sin número: se lo suma acá, sin tocar el kit.
    tabCounts: function (FB) {
      var nNew = T.filter(function (t) { return t.state === "new" && !t.mergedInto; }).length + T.filter(function (t) { return t.unread; }).length;
      [["all-tickets", nNew], ["unreported-errors", UNREPORTED.length]].forEach(function (p) {
        var a = document.querySelector('.tabs .tab[data-go="' + p[0] + '"]');
        if (a && p[1] && !a.querySelector(".count")) a.insertAdjacentHTML("beforeend", ' <span class="count">' + p[1] + "</span>");
      });
      // 1.5: sumar los números ensancha las pestañas; la píldora de la elegida se vuelve a poner en su lugar
      function ink() { var t = document.querySelector(".tabs .tab.is-active"), k = document.querySelector(".tabs .tab-ink"); if (t && k) { k.style.width = t.offsetWidth + "px"; k.style.transform = "translateX(" + t.offsetLeft + "px)"; } }
      ink(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(ink);
    }
  };
})();
