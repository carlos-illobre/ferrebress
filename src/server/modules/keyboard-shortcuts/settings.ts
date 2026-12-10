// Los topes de los atajos elegidos, con nombre y en un solo lugar.
const minute = 60_000;

export const keyboardShortcutsSettings = {
  // Cambiarlos, por sesión: cada cambio en Configuración → Atajos de teclado es un pedido.
  changes: { max: 60, windowMs: minute },
  // Un pedido frenado se anota una vez por ventana.
  throttledAudit: { max: 1, windowMs: minute },
};
