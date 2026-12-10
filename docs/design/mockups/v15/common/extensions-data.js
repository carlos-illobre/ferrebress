/* La tienda de extensiones (18): el catálogo de Ferrebress de esta versión y lo que la maqueta hace con él.
   Lo usan desktop/extension-store/ y phone/extension-store/. Lo instalado vive en el marco (FB.ext, en
   sessionStorage «fb-v15-ext»), así el menú y las demás pantallas lo ven al pasar a otra.
   Para quién (R11): «me» es «Para vos»; «all», «Para toda la ferretería». Datos inventados. */
(function () {
  "use strict";
  function X(id, name, icon, who, size, short, long, adds, o) {
    return Object.assign({ id: id, name: name, icon: icon, who: who, size: size, short: short, long: long,
      screens: adds[0] || [], perms: adds[1] || [], settings: adds[2] || [], needs: [], internet: false, server: false, data: null, busy: null,
      shots: [] }, o || {});
  }
  var LIST = [
    X("users-full", "Usuarios completo", "users", "all", "0,4 MB", "Roles a medida y las sesiones de cada persona",
      "Además de los tres roles fijos, armás roles con los permisos justos. En la tarjeta de cada persona, sus sesiones y sus celulares con huella, para cortarlos.",
      [["Más → Usuarios → Roles", "Las sesiones y las huellas de cada persona"], ["Cortar sesiones y huellas"], []],
      { data: "4 roles armados", busy: "Marcos Paz tiene el rol «Encargado», que no es fijo: dale un rol fijo antes.", shots: ["Los roles", "La tarjeta de una persona"] }),
    X("settings-full", "Configuración completa", "settings", "me", "0,2 MB", "Colores, animaciones, hora y nombre del dispositivo",
      "Elegís la paleta, apagás las animaciones, ponés la hora con a. m. y p. m. y le das un nombre a cada dispositivo. Solo para vos.",
      [["En Configuración: Colores, Animaciones, Formato de la hora y el nombre"], [], []],
      { data: "Lo que elegiste en 3 dispositivos", shots: ["Configuración, con los colores"] }),
    X("admin-full", "Administración completa", "sliders-horizontal", "all", "0,6 MB", "Todos los ajustes, las anomalías viejas y los archivos",
      "Muestra los ajustes que en el núcleo valen con su valor de arranque, las anomalías revisadas y cerradas, con sus filtros, y Archivos de listas.",
      [["Administración → Archivos de listas", "Las anomalías revisadas y cerradas"], [], ["Unos 60 ajustes, en sus grupos"]],
      { data: "18 ajustes cambiados", shots: ["Los ajustes por grupo", "Archivos de listas"] }),
    X("business-full", "Cómo va el negocio completo", "chart-column", "all", "1,8 MB", "Ventas, Compras, Inventario y más, con gráfico",
      "Las pestañas Ventas, Compras, Inventario, Para el contador y Lo que no se vendió; el rango de fechas, el año pasado, el gráfico, el resumen en palabras y bajar planillas.",
      [["Negocio → Ventas, Compras, Inventario, Para el contador y Lo que no se vendió"], ["Ver lo que no se vendió"], []],
      { data: "12 gastos de todos los meses", shots: ["Ventas por día", "Para el contador"] }),
    X("mirror", "Espejo", "monitor-smartphone", "me", "0,9 MB", "El celular y la computadora con la misma pantalla",
      "Vinculás tu celular con la computadora: lo que escaneás con el celular llega a la computadora y la pantalla se sigue en los dos.",
      [["El vínculo, abajo en el menú"], [], ["Días del vínculo"]],
      { data: "1 celular vinculado", shots: ["El vínculo"] }),
    X("duplicates-history", "Duplicados e historia", "git-merge", "all", "1,1 MB", "Unir productos repetidos y la historia de cada uno",
      "Encuentra productos repetidos para unirlos, muestra el proveedor en uso y la historia de cada producto. Con «IA», también buscar con una foto.",
      [["Catálogo → Duplicados", "La historia, en la ficha del producto"], ["Unir productos"], []],
      { data: "3 productos unidos", shots: ["Duplicados", "La historia de un producto"] }),
    X("ai-readers", "Lectores generados por IA", "scan-text", "all", "2,4 MB", "Que la IA escriba el lector de una planilla",
      "Si la planilla de un proveedor no tiene lector, la IA lo escribe. Lo mirás y lo corregís en el chat con la IA antes de usarlo.",
      [["El lector que escribe la IA, en Listas", "El chat con la IA"], [], []],
      { needs: ["ai"], internet: true, server: true, shots: ["El chat con la IA", "El lector, listo"] }),
    X("formats-offers", "Otros formatos y ofertas", "file-text", "all", "3,1 MB", "Listas en PDF y ofertas de los proveedores",
      "Lee las listas que llegan en PDF y guarda las ofertas de cada proveedor, con hasta cuándo valen.",
      [["Ofertas, en cada proveedor"], [], []],
      { server: true, data: "2 ofertas", busy: "La oferta de Herrajes Oeste vale hasta el 15/12: esperá a que venza.", shots: ["Una lista en PDF", "Las ofertas"] }),
    X("own-products", "Productos propios y combos", "package-plus", "all", "0,5 MB", "Tu lista propia, servicios y combos",
      "Una lista propia para lo que no viene de un proveedor: productos propios, servicios, como cortar a medida, y combos.",
      [["Catálogo → Listas → Lista propia"], [], []],
      { data: "24 productos propios", shots: ["La lista propia"] }),
    X("dollar-products", "Productos en dólares", "dollar-sign", "all", "0,3 MB", "Listas y ventas en dólares, con la cotización",
      "Para los proveedores que pasan su lista en dólares: el costo se pasa a pesos con la cotización del día.",
      [["La cotización, en Administración"], [], ["Cotización del dólar", "Días sin cambiar la cotización"]],
      { data: "1 lista en dólares", busy: "Sanitarios del Parque tiene su lista en dólares: pasala a pesos antes.", shots: ["Una lista en dólares"] }),
    X("ai", "IA", "bot", "all", "1,4 MB", "La clave, el tope y los usos de la IA",
      "Conecta Ferrebress con una IA, con tu clave y un tope por mes, para lo instalado que la use: los lectores, buscar con una foto, el chat.",
      [["Administración → IA"], ["Chatear con la IA", "Cambiar la clave de la IA"], ["Tope por mes"]],
      { internet: true, server: true, data: "Los usos de 8 meses", shots: ["La IA, en Administración"] }),
    X("offline", "Sin conexión", "wifi-off", "all", "2,2 MB", "Entrar y trabajar sin conexión",
      "Si se corta internet, se sigue vendiendo y cobrando con una copia del catálogo; lo hecho sale solo al volver.",
      [["«Trabajar sin conexión», en Configuración"], ["Trabajar sin conexión"], ["Horas sin conexión", "Copia vieja", "Luz en rojo"]],
      { data: "La copia de 3 dispositivos", shots: ["Vender sin conexión"] }),
    X("tickets", "Mejoras y errores", "bug", "all", "0,7 MB", "Avisar un error o pedir una mejora",
      "Cualquiera avisa un error o pide una mejora desde cualquier pantalla, con la captura tapada, y sigue cómo va.",
      [["Más → Mejoras y errores", "«Avisar», en el menú de la persona"], ["Atender mejoras y errores"], ["Fotos por aviso", "Días para borrar capturas"]],
      { data: "23 avisos con sus mensajes", shots: ["Mis avisos", "Un aviso"] }),
    X("counts", "Conteos", "clipboard-list", "all", "0,8 MB", "Sectores y conteos del depósito",
      "Dividís el depósito en sectores y contás de a partes, con el celular, lo que más se mueve más seguido.",
      [["Depósito → Conteos"], ["Contar stock"], ["Los conteos: 7 ajustes"]],
      { data: "14 conteos y 6 sectores", busy: "Hay un conteo abierto, «Pasillo 2 · Herramientas»: cerralo antes.", shots: ["Los conteos", "Contar escaneando"] }),
    X("processes", "Procesos", "workflow", "all", "0,9 MB", "Los procesos del negocio, dibujados",
      "Dibujás cómo se hace cada cosa en la ferretería, paso a paso y quién la hace, para que todos lo vean igual.",
      [["Más → Procesos"], ["Ver procesos", "Dibujar procesos"], ["Cuántos procesos puede haber", "Pasos por dibujo"]],
      { data: "9 procesos con sus dibujos", shots: ["Los procesos", "Un proceso dibujado"] }),
    X("connect-ai", "Conectar una IA", "plug", "all", "0,6 MB", "Que tu IA use Ferrebress por MCP",
      "Cada uno conecta su propia IA, por ejemplo Claude, para que busque productos y mire las ventas y lo que se debe. Por ahora, solo para leer.",
      [["Configuración → Mis IA conectadas", "Administración → IA conectadas"], ["Conectar una IA"], ["4 ajustes en Administración"]],
      { internet: true, server: true, data: "3 conexiones", shots: ["Mis IA conectadas"] }),
    X("shortcuts", "Atajos de teclado", "keyboard", "me", "0,2 MB", "Las letras con Alt y las flechas, en la computadora",
      "Con el teclado: las flechas recorren el menú y las listas, Alt más una letra hace lo de cada botón y cada pantalla trae sus teclas. Cambiás la tecla de cada acción a tu gusto. Solo en la computadora: en el celular no aparece.",
      [["Configuración → Atajos de teclado", "Las letras con Alt y las teclas en los botones"], [], []],
      { data: "Tus 3 atajos cambiados", shots: ["Los atajos de teclado", "Las letras con Alt"] })
  ];
  var BY = {}; LIST.forEach(function (e) { BY[e.id] = e; });
  // Los pedidos sin contestar (R12.2): uno por extensión, con quiénes la pidieron
  var REQUESTS = [
    { ext: "ai-readers", people: [["Tomás Rivas", "ayer 17:40", "La planilla nueva de Sanitarios del Parque no se lee"], ["Marcos Paz", "hoy 9:05", ""]] }
  ];
  window.FB_EXT_STORE = { LIST: LIST, BY: BY, REQUESTS: REQUESTS,
    // Lo que falta instalar para instalar esta (R3.2)
    missing: function (e, installed) { return e.needs.filter(function (n) { return !installed(n); }).map(function (n) { return BY[n]; }); },
    // Qué instalada la necesita (R4.2)
    neededBy: function (e, installed) { return LIST.filter(function (o) { return installed(o.id) && o.needs.indexOf(e.id) >= 0; }); },
    whoLabel: function (e) { return e.who === "me" ? "Para vos" : "Para toda la ferretería"; }
  };
})();
