// La ruedita que gira (maqueta, v15.css «.spinner»): la espera de un botón o de lo que carga. Sigue
// girando con las animaciones apagadas (la maqueta la deja así): dice que sigue trabajando. `small` es la
// de una nota de espera, con la medida que le pone la maqueta en línea.
const smallSize = { width: '14px', height: '14px', borderWidth: '2px' };

export function Spinner({ small }: { small?: boolean }) {
  return <span class="spinner" style={small ? smallSize : undefined} aria-hidden="true" />;
}
