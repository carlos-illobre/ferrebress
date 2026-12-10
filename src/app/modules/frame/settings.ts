// Los tiempos del marco: todos con nombre, en un lugar.
export const frameSettings = {
  // Cuánto se ve el tilde de «listo» antes de cerrar el aviso de espera.
  doneMs: 900,
  // Cuántos segundos se ve «Ya no tenés permiso» antes de volver al inicio (02 · R7.8).
  permissionLostSeconds: 5,
  // La ayuda de «todavía no» se va sola a los 2,6 s.
  tipMs: 2600,
  // Lo que dura plegar o desplegar un panel.
  collapseMs: 240,
  // De cuántas personas guarda el ojo cada dispositivo (frame.md § 2): las demás vuelven a «abierto».
  eyePeople: 20,
};
