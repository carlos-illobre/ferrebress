// Lo del teclado que sirve sin el navegador: escribir una tecla como se compara, saber si es una de las
// reservadas y si se arma con las teclas que se pueden elegir. Es la entrada que usa un servidor para
// controlar las teclas que elige cada persona, sin cargar la navegación ni el motor de los atajos.
export { normalizeCombo } from './shortcuts/combo.ts';
export { type ReservedKind, reservedKind } from './shortcuts/reserved.ts';
export { allowedShape } from './shortcuts/shape.ts';
