// Lo del teclado que sirve sin el navegador: escribir una tecla como se compara y saber si es una de las
// reservadas. Es la entrada que usa un servidor para controlar las teclas que elige cada persona, sin
// cargar la navegación ni el motor de los atajos.
export { normalizeCombo } from './shortcuts/combo.ts';
export { type ReservedKind, reservedKind } from './shortcuts/reserved.ts';
