// La huella `k` de lo elegido que trajo la última respuesta (diseño de keyboard-shortcuts, § 3). Se
// escucha desde el arranque, antes del primer pedido, porque la cabecera avisa solo cuando el campo
// cambia: la capa de los atajos se baja después y, si no, se perdería la huella del primer pedido.
import { shortcutsField } from '@ferrebress/shared/contracts/keyboard-shortcuts';
import { onField } from '../../../platform/server/fields.ts';
import { createStore } from '../../../platform/store.ts';

export const heardHash = createStore<string | undefined>(undefined);

export const hearHash = () => onField(shortcutsField, (value) => heardHash.set(value));
