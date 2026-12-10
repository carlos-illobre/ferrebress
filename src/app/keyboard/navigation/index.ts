// La capa de la navegación con el teclado (Zócalo 13 · R2; ADR-019, ADR-020, ADR-041): anda solo con la
// puerta del teclado abierta y, con la puerta cerrada, ni se baja. La encuentra main.ts sola; borrar
// esta carpeta la saca sin romper nada.
import { keyboardGate } from '../../modules/keyboard-shortcuts/index.ts';
import { whileOpen } from '../../platform/layers/gated.ts';

export const start = () =>
  whileOpen(keyboardGate, () => import('./layer.ts').then((layer) => layer.start));
