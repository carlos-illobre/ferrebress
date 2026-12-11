// El catálogo de permisos con que trabaja todo el código (ADR-027): lo arma la ferretería
// (`assembly/permissions.ts`) y llega desde el `main.ts` de cada lado al arrancar, así lo genérico no
// importa el armado (T152; assembly.md § 6).
import { provided } from '../../../provided/provided.ts';
import type { PermissionCatalog } from './create-permission-catalog.ts';

// El armado le suma `id` con `declare module`, y queda el tipo de cada identificador; sin armado (otro
// proyecto, o un control que no lo carga), cualquier texto.
// biome-ignore lint/suspicious/noEmptyInterface: la completa el armado con `declare module`
export interface ProvidedPermissions {}
export type PermissionId = ProvidedPermissions extends { id: string }
  ? ProvidedPermissions['id']
  : string;

const held = provided<PermissionCatalog<PermissionId>>('el catálogo de permisos');

export const catalog = held.value;
export const provideCatalog = held.provide;
