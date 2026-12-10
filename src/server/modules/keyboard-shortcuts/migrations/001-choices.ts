// La tabla de los atajos que eligió cada persona (diseño de keyboard-shortcuts, § 2): solo lo que se
// apartó del arranque; `combo` nulo es «Sin tecla» (Zócalo 13 · R5.9). Al borrar a la persona se van
// sus filas; sacarle el permiso no las toca (02 · R9.5).
import { type Kysely, sql } from 'kysely';
import type { Migration } from 'kysely/migration';

export const createChoices: Migration = {
  async up(db: Kysely<unknown>) {
    await db.schema
      .withSchema('keyboard_shortcuts')
      .createTable('choices')
      .addColumn('user_id', 'uuid', (col) =>
        col.notNull().references('users.users.id').onDelete('cascade'),
      )
      .addColumn('command', 'text', (col) => col.notNull().check(sql`char_length(command) <= 100`))
      .addColumn('combo', 'text', (col) => col.check(sql`char_length(combo) <= 40`))
      .addColumn('updated_at', 'timestamptz', (col) => col.notNull())
      .addPrimaryKeyConstraint('choices_pkey', ['user_id', 'command'])
      .execute();
  },
};
