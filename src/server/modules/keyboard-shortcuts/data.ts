// Las consultas de los atajos elegidos (diseño de keyboard-shortcuts, §§ 2 y 3): leer los de una
// persona, los de todas al arrancar (para la huella en memoria) y reemplazarlos enteros en una sola
// sentencia, atómica sin abrir una transacción: borra los que ya no están y pone al día los demás.
import type { ShortcutChoice } from '@ferrebress/shared/contracts/keyboard-shortcuts';
import { type Kysely, sql } from 'kysely';
import type { DB } from './tables.generated.ts';

export type KeyboardShortcutsTables = DB;
type Db = Kysely<KeyboardShortcutsTables>;

const table = 'keyboard_shortcuts.choices';

export function choicesData(db: Db) {
  return {
    // Los de una persona, por acción: una consulta.
    of: (userId: string): Promise<ShortcutChoice[]> =>
      db
        .selectFrom(table)
        .select(['command', 'combo'])
        .where('user_id', '=', userId)
        .orderBy('command')
        .execute(),

    // Los de todas las personas, por persona.
    async all(): Promise<Map<string, ShortcutChoice[]>> {
      const rows = await db
        .selectFrom(table)
        .select(['user_id as userId', 'command', 'combo'])
        .execute();
      const byPerson = new Map<string, ShortcutChoice[]>();
      for (const { userId, command, combo } of rows)
        byPerson.set(userId, [...(byPerson.get(userId) ?? []), { command, combo }]);
      return byPerson;
    },

    // Reemplaza los de una persona por la lista; una fila que no cambió conserva su hora.
    async replace(userId: string, choices: readonly ShortcutChoice[], at: Date): Promise<void> {
      const commands = choices.map((choice) => choice.command);
      const combos = choices.map((choice) => choice.combo);
      await sql`
        with gone as (
          delete from keyboard_shortcuts.choices
          where user_id = ${userId} and not (command = any(${commands}::text[]))
        )
        insert into keyboard_shortcuts.choices (user_id, command, combo, updated_at)
        select ${userId}::uuid, given.command, given.combo, ${at}::timestamptz
        from unnest(${commands}::text[], ${combos}::text[]) as given(command, combo)
        on conflict (user_id, command) do update
          set combo = excluded.combo, updated_at = excluded.updated_at
          where choices.combo is distinct from excluded.combo`.execute(db);
    },
  };
}

export type ChoicesData = ReturnType<typeof choicesData>;
