// Cómo se describe un tipo de acción en el catálogo de Quién hizo qué (diseño de 05, § 4): su grupo,
// su color, su ícono, su nombre, los datos que se pueden mostrar y su texto, en trozos. Lo comparten
// el servidor (el color al anotar, qué sale) y la aplicación (lo demás).
import type { AuditView, Change, TargetView, ToneName } from '../contracts/audit-log.ts';
import type { Need } from '../contracts/can.ts';
import { type Hidden, hidden, isHidden, type ShownWith } from '../visibility/hide.ts';

export const groups = {
  'sign-in': 'Entrar',
  users: 'Usuarios',
  roles: 'Roles',
  offline: 'Sin conexión',
  'device-link': 'Celular y computadora',
  'device-settings': 'Configuración',
  administration: 'Administración',
  // Los de la ferretería, uno por cada parte suya, con el identificador de su grupo de permisos
  // (05 · R2.1). Las listas y los proveedores van en «Catálogo».
  catalog: 'Catálogo',
  sales: 'Vender',
  stock: 'Depósito',
  purchases: 'Compras',
  customers: 'Clientes',
  cash: 'Caja',
  business: 'Negocio',
  refused: 'Rechazos',
  other: 'Otros',
} as const;
export type Group = keyof typeof groups;

// Lo que el servidor sabe de una acción al anotarla, para calcular su color.
export type ToneInput = {
  actor: { kind: string; userId?: string };
  targets?: readonly { kind: string; id: string }[];
  changes?: Record<string, Change>;
  data?: Record<string, unknown>;
};

// Un trozo del texto: palabras, una persona (que se toca para filtrar), una cosa por su nombre o un
// importe tapado, que la vista dibuja «$ •••» (05 · R3.1; diseño de 05, § 14.5).
export type Piece = { text: string } | { person: TargetView } | { thing: string } | Hidden;

export type Entry = {
  group: Group;
  tone: ToneName | ((event: ToneInput) => ToneName);
  icon: string;
  name: string;
  shows: readonly string[];
  says: (event: AuditView) => Piece[];
  // El permiso que muestra cada campo con un importe («data.total», «changes.cost.after») en la
  // pantalla de donde viene la acción: sin él, sale tapado (05 · R3.1, R3.2; diseño de 05, § 14.3).
  shownWith?: ShownWith<AuditView, Extract<Need, string>>;
  // Los campos de `changes` que son datos personales de alguien de afuera (13 · R12.3): se anotan
  // sin el antes ni el después (05 · R2.5).
  privateFields?: readonly string[];
};

export const text = (value: string): Piece => ({ text: value });
export const thing = (value: string): Piece => ({ thing: value });
// El valor de antes y el de después de un cambio, o la marca si alguno llegó tapado.
export const changeOf = (
  change: { before?: unknown; after?: unknown } | undefined,
  shown: (raw: unknown) => string,
): Piece =>
  isHidden(change?.before) || isHidden(change?.after)
    ? hidden
    : thing(`${shown(change?.before)} → ${shown(change?.after)}`);

// La primera persona a quien se le hizo la acción; si no se sabe, «alguien».
export function whom(event: AuditView): Piece {
  const person = event.targets.find((target) => target.kind === 'person');
  return person ? { person } : text('alguien');
}

// El nombre de la primera cosa de ese tipo (un rol), o lo que se diga si no está.
export const named = (event: AuditView, kind: string, otherwise: string): Piece =>
  thing(event.targets.find((target) => target.kind === kind)?.name ?? otherwise);

// Una lista en castellano: «A», «A y B», «A, B y C».
export const listOf = (items: readonly string[]): string =>
  items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} y ${items.at(-1)}`;

// Lo que se agregó y lo que se sacó entre dos listas.
export function difference(before: unknown, after: unknown) {
  const [was, is] = [asList(before), asList(after)];
  return {
    added: is.filter((one) => !was.includes(one)),
    removed: was.filter((one) => !is.includes(one)),
  };
}
const asList = (value: unknown): string[] => (Array.isArray(value) ? value.map(String) : []);

// Rojo si a otra persona (cerrar sesiones de otro: 05 · R4.4).
export const redIfOther = ({ actor, targets }: ToneInput): ToneName =>
  targets?.some((target) => target.kind === 'person' && target.id !== actor.userId)
    ? 'red'
    : 'plain';
