// Los atajos que elige cada persona, en el servidor (Zócalo 13 · R5; diseño de keyboard-shortcuts):
// la tabla, las dos rutas y la huella en el campo `k` de la cabecera, solo para quien tiene «Atajos de
// teclado». La huella de cada persona vive en memoria: se calcula al arrancar y con cada cambio, y la
// cabecera la lee sin consultar la base. No publica eventos ni conoce a otros módulos.
import {
  type ShortcutChoice,
  shortcutsField,
} from '@ferrebress/shared/contracts/keyboard-shortcuts';
import type { Kysely } from 'kysely';
import type { ServerModule } from '../../platform/modules.ts';
import { permissionsOf } from '../../platform/permissions.ts';
import { sessionOf } from '../../platform/session.ts';
import { choicesData, type KeyboardShortcutsTables } from './data.ts';
import { createChoices } from './migrations/001-choices.ts';
import { type ChoicesHashes, registerRoutes } from './routes.ts';
import { choicesHash } from './rules.ts';

// La huella de cada persona; quien no eligió nada tiene la de la lista vacía.
function createHashes(): ChoicesHashes & { load(all: Map<string, ShortcutChoice[]>): void } {
  const empty = choicesHash([]);
  const hashes = new Map<string, string>();
  const set = (userId: string, choices: readonly ShortcutChoice[]) => {
    const hash = choicesHash(choices);
    hashes.set(userId, hash);
    return hash;
  };
  return {
    of: (userId) => hashes.get(userId) ?? empty,
    set,
    load: (all) => {
      for (const [userId, choices] of all) set(userId, choices);
    },
  };
}

export function createKeyboardShortcutsModule(): ServerModule {
  return {
    name: 'keyboard-shortcuts',
    schema: { schema: 'keyboard_shortcuts', migrations: { '001-choices': createChoices } },
    async register(platform) {
      const data = choicesData(platform.db as Kysely<KeyboardShortcutsTables>);
      const hashes = createHashes();
      hashes.load(await data.all());
      platform.header.contribute(shortcutsField, (c) =>
        permissionsOf(c).includes('keyboard-shortcuts.use')
          ? hashes.of(sessionOf(c).userId)
          : undefined,
      );
      registerRoutes(platform, data, hashes);
    },
  };
}
