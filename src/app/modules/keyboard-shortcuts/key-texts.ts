// Las teclas de la persona para las ayudas y el manual (Zócalo 13 · R6.2; ADR-041): la capa de los
// atajos deja en `keyResolver` cómo decir la tecla de cada acción, con lo que eligió la persona, y lo
// saca al apagarse; sin la capa (sin el permiso, en el celular) no hay teclas. `resolverOf` arma lo
// mismo con cualquier mapa, como el de arranque para el manual sin haber entrado.
import { createStore } from '../../platform/store.ts';
import type { KeyResolve } from '../../platform/view/keys-in-text.ts';
import { keyWords } from './key-words.ts';
import { listTexts } from './texts.ts';

export const keyResolver = createStore<KeyResolve | undefined>(undefined);

export const resolverOf =
  (keymap: Readonly<Record<string, string | null>>): KeyResolve =>
  (command) => {
    if (!(command in keymap)) return undefined;
    const combo = keymap[command];
    return combo === null ? listTexts.noKey : keyWords(combo as string);
  };

// Las de arranque, que se bajan recién cuando se piden: no suman al arranque de la aplicación.
export const loadDefaultKeys = () => import('./defaults.ts').then((file) => file.defaultKeys);
