// Si se mueve o no lo que se muestra (04 · R2.2), y lo que entra a la vista con su animación (las
// capas de la 1.5: `is-in`). Parte del contrato de las vistas (ADR-019): las vistas no usan
// temporizadores sueltos.
export { still, systemStill } from '../motion.ts';

// La primera vez se dibuja como está antes de entrar y, dos cuadros después, como queda, así el
// navegador anima el cambio con la transición que dice la hoja. Al desmontarse no queda nada pendiente.
import { useEffect, useState } from 'preact/hooks';

export function useEntered(): boolean {
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setEntered(true));
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return entered;
}
