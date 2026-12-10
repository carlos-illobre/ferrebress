// «Avisar» (Zócalo 00 · R1.10, 09 · R2.2): está en el menú de la persona de cualquier pantalla y no pide
// permiso. Lo que hace lo pone Mejoras y errores (tickets) cuando llegue, con `provideReport`; hasta
// entonces queda este punto con su valor de reemplazo, que dice que todavía no está (frame.md § 10).
import { notify } from '../../../platform/view/notify.ts';
import { layoutTexts } from './texts.ts';

const soon = () => notify(layoutTexts.reportSoon, 'message-circle');

let reportWith: () => void = soon;

export const report = () => reportWith();

// Lo llama tickets al registrarse; sin nada, vuelve al reemplazo.
export function provideReport(run?: () => void): void {
  reportWith = run ?? soon;
}
