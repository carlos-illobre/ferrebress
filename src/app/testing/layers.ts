// Lo que preparan las pruebas de las capas de la 1.5: la aplicación (`#app`), que lo de encima deja inerte, el
// ancho del celular y las dos capas del teclado, para tocar Esc como la persona.
import { fireEvent } from '@testing-library/preact';
import { afterEach, beforeEach, vi } from 'vitest';
import { startKeyboard } from './keyboard/start.ts';
import { narrowOnly, stubMedia } from './media.ts';

export function appForEachTest(): { app: () => HTMLElement } {
  let app: HTMLElement;
  beforeEach(() => {
    app = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'app' }));
    // La pantalla de abajo es una capa: lo que se abre encima es la de más arriba.
    app.dataset.layer = '';
  });
  afterEach(() => {
    app.remove();
    vi.unstubAllGlobals();
  });
  return { app: () => app };
}

export const asPhone = () => stubMedia(narrowOnly);
export const asDesk = () => stubMedia(() => false);

// Esc con las capas del teclado prendidas, como en la computadora.
export function pressEscape(): void {
  const stop = startKeyboard();
  fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' });
  stop();
}
