// Lo que es igual en todos los ambientes (diseño de 01, § 11).
export const platformSettings = {
  bodyLimitBytes: 64 * 1024,
  // La versión del contrato más vieja que el servidor todavía entiende (00 · R5.5).
  minContractVersion: 2,
  // Los pedidos rechazados se anotan una vez por ventana y por clave (revisión de seguridad, 19).
  rejectedAuditWindow: { max: 1, windowMs: 60_000 },
  // El limitador barre las claves vencidas con más de 10.000, como mucho una vez por minuto.
  limiterSweep: { above: 10_000, everyMs: 60_000 },
  // Los trabajos periódicos corren una vez a este tiempo de arrancar, además de cada tanto.
  firstJobAfterMs: 60_000,
  // Cada cuánto se mira si empezó otro día del negocio (ADR-033): el aviso llega, a más tardar, un
  // minuto después de la medianoche, con una cuenta en memoria y sin consultas.
  businessDayCheckMs: 60_000,
  // Lo que pide volver a identificarse (dar acceso en Usuarios, un ajuste o una ruta con el paso
  // `reauth`): haber pasado por Google o la huella hace menos de esto (02 · R3.8).
  confirmWithinMs: 5 * 60_000,
  // Un secreto más corto no muestra sus últimos cuatro (ADR-030): serían todo o buena parte de él.
  secretShownFromLength: 12,
};
