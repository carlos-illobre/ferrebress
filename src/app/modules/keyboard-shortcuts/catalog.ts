// Las acciones que tienen atajo, con su tecla de arranque y su nombre (diseño de keyboard-shortcuts,
// § 7.3 y § 7.5): las junta la capa de los atajos, que es la única que conoce las pantallas, al
// prenderse, y las lee la lista de Configuración. Con la capa apagada no hay nada.
import { createStore } from '../../platform/store.ts';

export type ShortcutCatalog = {
  defaults: Readonly<Record<string, string>>;
  names: Readonly<Record<string, string>>;
};

export const shortcutCatalog = createStore<ShortcutCatalog | undefined>(undefined);

// Mientras la lista espera la tecla nueva de una acción (Zócalo 13 · R5.1), quién la recibe: los atajos
// no andan y la capa de los atajos, que es la que escucha el teclado (ADR-019), le pasa la combinación
// apretada. Sin nadie esperando, no hay nada.
export const capturing = createStore<((combo: string) => void) | undefined>(undefined);
