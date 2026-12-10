// Las letras de la cabecera X-Ferrebress que suma la ferretería (diseño del marco, § 5; ADR-033): las
// genéricas están en `contracts/header/header-fields.ts`, y el control del armado (`check.ts`) junta las
// dos listas y falla con una repetida o reservada. Qué cuenta cada una lo fija el diseño de su dueño.
import type { Need } from '../contracts/can.ts';

// `need: 'session'`: alcanza con haber entrado.
export type HeaderFieldDef = {
  readonly letter: string;
  readonly owner: string;
  readonly need: Need<string> | 'session';
};

export const headerFields = [
  // Las sugerencias de duplicados pendientes (catalog-c.md, § 6).
  { letter: 'd', owner: 'catalog', need: 'catalog.merge' },
  // Los productos con stock bajo (stock.md, § 5).
  { letter: 's', owner: 'stock', need: 'session' },
  // Las facturas vencidas de proveedores.
  { letter: 'o', owner: 'purchases', need: 'purchases.debt' },
] as const satisfies readonly HeaderFieldDef[];
