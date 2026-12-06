// Los números del catálogo que son iguales en todos los ambientes (diseño de 07, § 3, § 5 y § 9, y de
// 07b2a, § 3, § 4 y § 8).
const second = 1000;
const minute = 60 * second;

export const catalogSettings = {
  // Como mucho los productos que no están dados de baja (07 · R3.5).
  maxActive: 200_000,
  // De a cuántos se lista.
  page: 50,
  // Lo que queda de la última búsqueda de cada sesión, para las páginas siguientes.
  searchKeepMs: minute,
  // Entre todas las búsquedas guardadas, como mucho tantos encontrados (unos 16 MB).
  searchesKept: 2_000_000,
  // Los otros productos con el mismo código que se nombran en la ficha (R7.4); los demás, cuántos.
  sameShown: 3,
  // Cuánto espera un cambio a que termine una lista que se aplica antes de rechazarse.
  waitListMs: 5 * second,
  limits: {
    // Por persona: abrir otra sesión no da más.
    search: { max: 120, windowMs: minute },
    reads: { max: 120, windowMs: minute },
    changes: { max: 60, windowMs: minute },
    // La foto (diseño de 07b2a, § 3 y § 8): subirla, de a una por persona, y verlas.
    photoUploads: { max: 20, windowMs: minute },
    photoReads: { max: 1000, windowMs: minute },
  },
  photos: {
    // El proceso que las achica (ADR-023): de a una, con 2 esperando como mucho, y sus topes; una
    // imagen de más píxeles que esto no se abre.
    images: { memoryMb: 400, heapMb: 128, timeMs: 30 * second, waiting: 2 },
    maxPixels: 50_000_000,
    // Recibir el archivo: se corta sin datos por 30 s o pasados 180 s en total.
    receive: { idleMs: 30 * second, totalMs: 180 * second },
    // La de la ficha y la miniatura (R8.5, 06 · R12): las fija el sistema. La de la ficha, de 800 px
    // de lado más largo, baja la calidad hasta pesar 60 KB o menos; la miniatura, un cuadrado de 192.
    large: { side: 800, fit: 'inside' as const, quality: 80, minQuality: 40, maxBytes: 60 * 1024 },
    thumb: { side: 192, fit: 'cover' as const, quality: 70 },
    // Con menos de 2 GB libres en el disco no se aceptan más fotos (el mismo disco que la base).
    minFreeBytes: 2 * 2 ** 30,
    // Quien hace caer el proceso 3 veces en 10 minutos espera 10 minutos para subir otra.
    crashes: { max: 3, windowMs: 10 * minute, waitMs: 10 * minute },
    // Una foto que ningún producto usa se borra pasado esto: «Deshacer» la tiene que encontrar.
    unusedMs: 60 * minute,
    cleanupEveryMs: 60 * minute,
  },
};
