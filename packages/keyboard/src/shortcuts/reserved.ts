// La lista única de teclas que ninguna persona puede elegir para un atajo: las que toma el navegador
// o el sistema, las de editar texto y las de moverse. La usan el servidor, al validar lo elegido, y la
// aplicación, al capturar la tecla (Zócalo 13 · R3.4, R5.2, R5.5). Vive acá, en un solo lugar, para
// que los dos digan siempre lo mismo.
import { normalizeCombo } from './combo.ts';

export type ReservedKind = 'browser' | 'navigation';

// Las que una página no puede cambiar (R5.5) y las de editar texto (R3.4); en Mac, con Meta en vez de Ctrl.
// Además de las que nombra R5.5, las que Chrome se guarda y nunca le pasa a la página: cerrar la ventana,
// la pestaña anterior y la siguiente, y salir.
const browserBase = [
  'Ctrl+W',
  'Ctrl+T',
  'Ctrl+N',
  'Ctrl+L',
  'Ctrl+R',
  'Ctrl+Tab',
  'Ctrl+Shift+T',
  'Ctrl+Shift+N',
  'Ctrl+Shift+W',
  'Ctrl+Shift+Tab',
  'Ctrl+PageUp',
  'Ctrl+PageDown',
  'Ctrl+Shift+Q',
  'Ctrl+C',
  'Ctrl+V',
  'Ctrl+X',
  'Ctrl+Z',
  'Ctrl+A',
];
const browser = new Set(
  [
    ...browserBase,
    ...browserBase.map((combo) => combo.replace('Ctrl', 'Meta')),
    'Alt+F4',
    'F5',
    'F11',
    'F12',
  ].map(normalizeCombo),
);

// Las de la navegación, que no se cambian (R5.2).
const navigation = new Set(
  ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Escape', 'Tab', 'Shift+Tab'].map(
    normalizeCombo,
  ),
);

// Por qué no se puede elegir esa tecla, o nulo si está libre.
export function reservedKind(combo: string): ReservedKind | null {
  const normal = normalizeCombo(combo);
  if (browser.has(normal)) return 'browser';
  return navigation.has(normal) ? 'navigation' : null;
}
