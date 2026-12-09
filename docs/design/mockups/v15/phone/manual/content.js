/* El manual · la estructura de muestra (00 · 6). Sin contenido: los títulos son marcadores neutros
   («¿Pregunta de la tarea 1?») y el texto, líneas grises. Lo que sí es de verdad es la forma: los
   capítulos en el orden de R6.4 (Entrar primero, después el menú y al final lo que no está en él),
   cuáles están escritos, las tareas de cada dispositivo (R6.3), sus pasos, el paso que se hace en el
   otro dispositivo, la marca, el clip y los consejos. «words» es lo que encuentra el buscador de la
   maqueta (no se muestra). La misma copia en ../../desktop/manual/content.js. */
window.MANUAL = {
  chapters: [
    { id: "sign-in", name: "Entrar", icon: "log-in", written: true },
    { id: "sales", name: "Vender", icon: "shopping-cart", written: true },
    { id: "cash", name: "Caja", icon: "banknote" },
    { id: "catalog", name: "Catálogo", icon: "tags" },
    { id: "stock", name: "Depósito", icon: "package" },
    { id: "business", name: "Negocio", icon: "chart-column" },
    { id: "processes", name: "Procesos", icon: "workflow" },
    { id: "tickets", name: "Mejoras y errores", icon: "message-circle" },
    { id: "users", name: "Usuarios", icon: "users" },
    { id: "settings", name: "Configuración", icon: "settings" },
    { id: "administration", name: "Administración", icon: "shield-check" },
    { id: "devices", name: "Celular y computadora", icon: "monitor-smartphone" },
    // R6.4: «Trabajar sin conexión» lleva a la tarea de «Entrar» de cada dispositivo
    { id: "offline", name: "Trabajar sin conexión", icon: "wifi-off", to: { computer: "c3", phone: "p3" } }
  ],
  // steps: [x, y] del aro en la captura (en %), other = el paso se hace en el otro dispositivo,
  // lines = el largo de cada línea de texto (en %). tips: cuántos consejos tiene la tarea.
  tasks: [
    { id: "c1", device: "computer", ch: "sign-in", n: 1, icon: "qr-code", mark: true, clip: true, tips: 2, words: "qr codigo celular huella escanear",
      steps: [{ spot: [72, 46], lines: [94, 62] }, { spot: [50, 64], other: true, lines: [88, 70, 40] }, { spot: [30, 22], lines: [80] }] },
    { id: "c2", device: "computer", ch: "sign-in", n: 2, icon: "log-in", tips: 1, words: "google cuenta correo autorizada",
      steps: [{ spot: [78, 58], lines: [90, 54] }, { spot: [60, 40], lines: [76, 66] }] },
    { id: "c3", device: "computer", ch: "sign-in", n: 3, icon: "wifi-off", tips: 1, words: "internet conexion sin",
      steps: [{ spot: [74, 30], lines: [86, 48] }, { spot: [40, 70], lines: [92, 58] }] },
    { id: "c4", device: "computer", ch: "sign-in", n: 4, icon: "log-out", tips: 1, words: "salir tiempo sesion",
      steps: [{ spot: [12, 88], lines: [84, 60] }, { spot: [20, 76], lines: [70] }] },
    { id: "c5", device: "computer", ch: "sales", n: 5, icon: "shopping-cart", clip: true, tips: 2, words: "vender producto buscar cobrar",
      steps: [{ spot: [40, 18], lines: [92, 64] }, { spot: [62, 44], lines: [80, 72] }, { spot: [84, 84], lines: [88, 50] }, { spot: [70, 60], lines: [66] }] },
    { id: "c6", device: "computer", ch: "sales", n: 6, icon: "receipt", tips: 1, words: "factura ticket comprobante",
      steps: [{ spot: [56, 36], lines: [90, 58] }, { spot: [80, 70], lines: [74, 62] }, { spot: [30, 50], lines: [84] }] },

    { id: "p1", device: "phone", ch: "sign-in", n: 1, icon: "fingerprint", mark: true, tips: 1, words: "huella google primera vez",
      steps: [{ spot: [50, 70], lines: [92, 58] }, { spot: [50, 82], lines: [86, 64] }, { spot: [50, 46], lines: [70] }] },
    { id: "p2", device: "phone", ch: "sign-in", n: 2, icon: "qr-code", tips: 1, words: "qr escanear computadora codigo",
      steps: [{ spot: [50, 78], lines: [88, 52] }, { spot: [70, 40], other: true, lines: [90, 66, 34] }] },
    { id: "p3", device: "phone", ch: "sign-in", n: 3, icon: "wifi-off", tips: 2, words: "internet conexion sin huella",
      steps: [{ spot: [50, 64], lines: [84, 60] }, { spot: [50, 88], lines: [78] }] },
    { id: "p4", device: "phone", ch: "sales", n: 4, icon: "shopping-cart", clip: true, tips: 1, words: "vender producto escanear cobrar",
      steps: [{ spot: [50, 14], lines: [92, 60] }, { spot: [80, 40], lines: [84, 70] }, { spot: [50, 90], lines: [66] }] },
    { id: "p5", device: "phone", ch: "sales", n: 5, icon: "receipt", tips: 1, words: "factura ticket comprobante",
      steps: [{ spot: [50, 50], lines: [88, 54] }, { spot: [50, 84], lines: [76] }] }
  ]
};
