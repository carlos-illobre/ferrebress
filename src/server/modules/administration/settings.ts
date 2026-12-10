// Los topes de Administración (diseño de 06, § 8), con nombre y en un solo lugar.
const second = 1000;
const minute = 60 * second;

export const administrationSettings = {
  // Los cambios de una sesión: una pantalla que se toca poco.
  changes: { max: 30, windowMs: minute },
  // El panel del redondeo: cuenta en la base todos los precios (diseño de 07, § 9).
  rounding: { max: 10, windowMs: minute },
  // Un rechazo repetido se anota una vez por ventana.
  throttledAudit: { max: 1, windowMs: minute },
  // El logo de los datos del negocio (06 · R16.2): un PNG o un JPG de hasta 1 MB, que el sistema achica
  // para la factura. Lo achica el mismo proceso que las fotos (ADR-023), con sus topes: de 600 px de
  // lado más largo, sin agrandarlo, y de 100 KB como mucho. Se sube poco: 10 por minuto por persona.
  logo: {
    maxMb: 1,
    maxPixels: 25_000_000,
    output: {
      side: 600,
      fit: 'inside' as const,
      quality: 90,
      minQuality: 60,
      maxBytes: 100 * 1024,
    },
    receive: { idleMs: 30 * second, totalMs: 60 * second },
    uploads: { max: 10, windowMs: minute },
  },
};
