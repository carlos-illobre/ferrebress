// Las dos capas del teclado prendidas a la vez, como en la aplicación con la puerta abierta (en la
// computadora; en el celular no se prenden), para las pruebas que usan las dos; devuelve cómo apagarlas.
// El permiso de la puerta se prueba aparte (keyboard/gate.test.ts).
import { afterEach, beforeEach } from 'vitest';
import { start as startNavigation } from '../../keyboard/navigation/layer.ts';
import { start as startShortcuts } from '../../keyboard/shortcuts/layer.ts';
import { isPhone } from '../../platform/device/device.ts';

export function startKeyboard(): () => void {
  if (isPhone()) return () => {};
  const stops = [startNavigation(), startShortcuts()];
  return () => {
    for (const stop of stops) stop();
  };
}

// Las dos capas prendidas en cada prueba del bloque: para las pantallas cuyas teclas (Enter y Esc en
// las cajas, los grupos) son de la navegación del teclado (ADR-019).
export function keyboardForEachTest(): void {
  let stop: () => void;
  beforeEach(() => {
    stop = startKeyboard();
  });
  afterEach(() => stop());
}
