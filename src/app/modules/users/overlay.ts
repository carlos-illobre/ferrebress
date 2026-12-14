// Lo que se abre encima de Usuarios y cómo viaja al otro dispositivo (diseño de 03, § 5.1): qué es y,
// si es de una persona, cuál; la persona sale de la lista de cada uno.
import type { PersonRow } from '@ferrebress/shared/contracts/users';
import * as z from 'zod/mini';
import { oneOf } from '../../platform/schema.ts';

// Lo que se abre encima: autorizar, «Se perdió un celular», las dos confirmaciones y, en la 1.5, cambiar el
// nombre, el correo o los roles de una persona desde su tarjeta. Volver a confirmar quién es va aparte,
// encima de lo que haya, así autorizar sigue abierto debajo.
export type Overlay =
  | { kind: 'authorize' }
  | { kind: 'lost' }
  | { kind: 'deactivate'; person: PersonRow }
  | { kind: 'close-all'; person: PersonRow }
  | { kind: 'rename' | 'email' | 'roles'; person: PersonRow }
  | { kind: 'search' };

// Lo abierto encima, como viaja: qué es y, si es de una persona, cuál (la persona sale de la lista).
const kinds = [
  'authorize',
  'lost',
  'deactivate',
  'close-all',
  'rename',
  'email',
  'roles',
  'search',
] as const;
const ofPerson: readonly string[] = ['deactivate', 'close-all', 'rename', 'email', 'roles'];
export const personId = z.string().check(z.maxLength(64));
export const opened = z.object({ kind: oneOf(kinds), id: z.nullable(personId) });
type Opened = z.infer<typeof opened>;
export const filters = ['all', 'active', 'never', 'off'] as const;
export const searchText = z.string().check(z.maxLength(200));

export const openedOf = (overlay: Overlay): Opened =>
  'person' in overlay
    ? { kind: overlay.kind, id: overlay.person.id }
    : { kind: overlay.kind, id: null };

export function overlayOf(
  open: Opened | null,
  people: PersonRow[] | undefined,
): Overlay | undefined {
  if (!open) return undefined;
  if (!ofPerson.includes(open.kind)) return { kind: open.kind } as Overlay;
  const person = people?.find((one) => one.id === open.id);
  return person && ({ kind: open.kind, person } as Overlay);
}
