// La tecla nueva de un atajo (Zócalo 13 · R5.1): mientras la lista de Configuración espera una, la capa
// escucha el teclado antes que nadie y le pasa la combinación apretada (ADR-019: en modules/ no se
// escuchan teclas). La tecla es para el atajo: no sigue a la pantalla ni a la navegación. Las que se
// aprietan solas mientras se arma una combinación no cuentan: se sigue esperando.
import { comboOf } from '@ferrebress/keyboard';
import { capturing } from '../../modules/keyboard-shortcuts/index.ts';

const holding = new Set(['Alt', 'Control', 'Shift', 'Meta', 'AltGraph', 'CapsLock']);

export function captureKeys(): () => void {
  let stopListening = () => {};
  const follow = () => {
    stopListening();
    const take = capturing.get();
    if (!take) return;
    const pressed = (event: KeyboardEvent) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!holding.has(event.key)) take(comboOf(event));
    };
    addEventListener('keydown', pressed, true);
    stopListening = () => removeEventListener('keydown', pressed, true);
  };
  follow();
  const stopFollowing = capturing.subscribe(follow);
  return () => {
    stopFollowing();
    stopListening();
  };
}
