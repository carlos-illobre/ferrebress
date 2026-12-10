// La única puerta del teclado (Zócalo 13 · R1.1 a R1.5; 00 · R12.2; 02 · R9.5; ADR-041): las dos capas
// (los atajos y la navegación) andan solo con la persona entrada, con «Atajos de teclado» y en la
// computadora. Sin eso el teclado hace solo lo del navegador y las capas ni se bajan. Se vuelve a mirar
// cada vez que cambia la persona: al entrar, al salir y cuando la huella `p` trae permisos nuevos, sin
// recargar (R7.2, R7.3).
import { can } from '@ferrebress/shared/contracts/can';
import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { isPhone } from '../../platform/device/device.ts';
import type { Gate } from '../../platform/layers/gated.ts';
import { person } from '../sign-in/index.ts';

export const keyboardOn = (who: Person | undefined, phone: boolean): boolean =>
  !phone && can(who, 'keyboard-shortcuts.use');

export const keyboardGate: Gate = {
  open: () => keyboardOn(person.get(), isPhone()),
  subscribe: (listener) => person.subscribe(listener),
};
