// Lo que eligió quien está adentro, como lo usa ahora esta computadora (Zócalo 13 · R5.7): lo pone al
// día followChoices con la copia y con lo que baja, y la lista de Configuración al cambiar una tecla,
// en el momento. `sending` cuenta los cambios que todavía no contestó el servidor: mientras haya
// alguno, la huella `k` de su respuesta no hace bajar la lista otra vez.
import type { MyShortcuts } from '@ferrebress/shared/contracts/keyboard-shortcuts';
import { createStore } from '../../../platform/store.ts';

export const myChoices = createStore<MyShortcuts | undefined>(undefined);

export const sending = createStore(0);
