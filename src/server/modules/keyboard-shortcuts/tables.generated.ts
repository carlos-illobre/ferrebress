// Las tablas del esquema `keyboard_shortcuts` como las dejan sus migraciones. Lo genera `pnpm db:types`
// (ADR-018) y `pnpm check` controla que esté al día: no se edita a mano.
import type { ColumnType } from "kysely";

export type Timestamp = ColumnType<Date, Date | string, Date | string>;

export interface KeyboardShortcutsChoices {
  combo: string | null;
  command: string;
  updated_at: Timestamp;
  user_id: string;
}

export interface DB {
  "keyboard_shortcuts.choices": KeyboardShortcutsChoices;
}
