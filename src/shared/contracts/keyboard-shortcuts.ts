// La forma de los atajos que eligió cada persona (Zócalo 13 · R5; diseño de keyboard-shortcuts, § 3):
// lo que se apartó del arranque, con «Sin tecla» como nulo (R5.9). La usan el servidor para validar y
// la aplicación para armar el pedido y leer la respuesta.
import * as z from 'zod/mini';
import { headerLetters } from './header/header-fields.ts';

// El campo de la cabecera con la huella de lo elegido: cuando cambia, la aplicación lo vuelve a pedir.
export const shortcutsField = headerLetters.shortcuts;

// Los topes: cuántas acciones por persona y el largo de cada una y de su tecla.
export const shortcutsLimits = { choices: 500, command: 100, combo: 40 } as const;

const choice = z.strictObject({
  command: z.string().check(z.maxLength(shortcutsLimits.command)),
  combo: z.nullable(z.string().check(z.minLength(1), z.maxLength(shortcutsLimits.combo))),
});

// La lista entera, sin otros campos: un identificador de persona no entra (E51).
export const shortcutsBody = z.strictObject({
  choices: z.array(choice).check(z.maxLength(shortcutsLimits.choices)),
});

export type ShortcutChoice = z.infer<typeof choice>;
export type ShortcutsBody = z.infer<typeof shortcutsBody>;

// Lo que contestan `GET` y `PUT /api/me/shortcuts`: la huella (la misma del campo) y lo elegido.
export type MyShortcuts = { hash: string; choices: ShortcutChoice[] };
