// Un importe tal como lo da el modelo de una pantalla a la vista (diseño del marco, § 7.4 y § 7.9): la
// pieza que lo dibuja sabe, sin preguntar por permisos, si el ojo lo tapa y si la captura lo esconde.
// Cada dueño marca los suyos; la lista de lo sensible es la de 00 · R1.13.
export type Amount = {
  // En centavos, `bigint` como la plata de la aplicación y como lo reciben los formatos de
  // `money/format.ts`. Un costo, que se guarda en millonésimos, llega ya llevado al centavo con
  // `centsOf`: se muestra al centavo igual que con `formatCost` (08 · R3.4).
  cents: bigint;
  // Lo tapa el ojo con «$ ••••»: costos, márgenes, ganancia, caja, deudas (00 · R1.13). Los precios
  // de venta y el total de la venta en curso, nunca.
  sensitive: boolean;
  // Lo tapa la captura de «Algo salió mal» y de «Avisar»: todo lo que pide un permiso para verse
  // (00 · R9.4). Sin marcar, no es privado.
  private?: boolean;
};
