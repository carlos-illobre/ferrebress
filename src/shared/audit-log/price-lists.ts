// Los tipos de acción de las listas de precios (capítulo 08, R9.1) en Quién hizo qué, en el grupo
// «Catálogo» (05 · R2.1). Los costos de cada producto se ven solo con «Ver costos» (05 · R3.1).
import { privateSupplierFields, type SupplierField } from '../contracts/price-lists.ts';
import { type Entry, named, text } from './kinds.ts';

const fieldNames: Record<SupplierField, string> = {
  name: 'el nombre',
  seller: 'el vendedor',
  phone: 'el teléfono',
  email: 'el correo',
  note: 'la nota',
};
const fieldOf = (raw: unknown): string =>
  Object.hasOwn(fieldNames, String(raw)) ? fieldNames[raw as SupplierField] : 'un dato';
const supplier = (e: Parameters<Entry['says']>[0]) => named(e, 'supplier', 'un proveedor');
const count = (raw: unknown): number => (typeof raw === 'number' ? raw : 0);
const thousands = (n: number) => n.toLocaleString('es-AR');
const origins: Record<string, string> = {
  programmer: 'el lector de un programador',
  auto: 'el lector automático',
  ai: 'el lector generado por IA',
};
const readerOf = (data: Record<string, unknown>) => {
  const origin = origins[String(data.origin)] ?? 'un lector';
  return typeof data.supplier === 'string' ? `${origin} de ${data.supplier}` : origin;
};

export const priceListsTypes = {
  'suppliers.created': {
    group: 'catalog',
    tone: 'plain',
    icon: 'store',
    name: 'Dio de alta a un proveedor',
    shows: [],
    says: (e) => [text('Dio de alta al proveedor '), supplier(e)],
  },
  // De los datos personales (el contacto del vendedor y la nota), solo qué cambió (R9.1, E11).
  'suppliers.changed': {
    group: 'catalog',
    tone: 'plain',
    icon: 'notebook-pen',
    name: 'Cambió un dato de un proveedor',
    shows: ['field'],
    // De los datos personales queda solo que cambiaron (R9.1, E11).
    privateFields: privateSupplierFields,
    says: (e) => [text(`Cambió ${fieldOf(e.data.field)} de `), supplier(e)],
  },
  'suppliers.terms-changed': {
    group: 'catalog',
    tone: 'plain',
    icon: 'tags',
    name: 'Cambió cómo cobra un proveedor',
    shows: ['costs'],
    says: (e) => {
      const costs = count(e.data.costs);
      return [
        text('Cambió cómo cobra '),
        supplier(e),
        ...(costs > 0 ? [text(` (cambiaron ${thousands(costs)} costos)`)] : []),
      ];
    },
  },
  'suppliers.deactivated': {
    group: 'catalog',
    tone: 'amber',
    icon: 'archive',
    name: 'Dio de baja a un proveedor',
    shows: ['costs', 'discontinued'],
    says: (e) => [
      text('Dio de baja a '),
      supplier(e),
      text(
        ` (${thousands(count(e.data.costs))} perdieron su costo, ${thousands(count(e.data.discontinued))} quedaron dados de baja)`,
      ),
    ],
  },
  'suppliers.reactivated': {
    group: 'catalog',
    tone: 'plain',
    icon: 'archive-restore',
    name: 'Reactivó a un proveedor',
    shows: [],
    says: (e) => [text('Reactivó a '), supplier(e)],
  },
  'lists.uploaded': {
    group: 'catalog',
    tone: 'plain',
    icon: 'file-up',
    name: 'Subió una lista',
    shows: ['scope'],
    says: (e) => [
      text('Subió la lista '),
      named(e, 'list', 'sin nombre'),
      ...(e.data.scope === 'partial' ? [text(' (solo cambios)')] : []),
    ],
  },
  'lists.discarded': {
    group: 'catalog',
    tone: 'plain',
    icon: 'file-x',
    name: 'Descartó una lista',
    shows: ['reason'],
    says: (e) => [
      text(e.data.reason === 'cancelled' ? 'Canceló la lista ' : 'Descartó la lista '),
      named(e, 'list', 'sin nombre'),
    ],
  },
  // Con sus números (E80).
  'lists.applied': {
    group: 'catalog',
    tone: 'plain',
    icon: 'file-check',
    name: 'Aplicó una lista',
    shows: ['created', 'changed', 'gone', 'restored', 'listDate'],
    says: (e) => [
      text('Aplicó la lista '),
      named(e, 'list', 'sin nombre'),
      text(' de '),
      supplier(e),
      text(
        `: ${thousands(count(e.data.created))} nuevos, ${thousands(count(e.data.changed))} costos, ${thousands(count(e.data.gone))} bajas`,
      ),
    ],
  },
  // Los costos de cada producto, de a tandas: el anterior y el nuevo (R9.1).
  'lists.costs': {
    group: 'catalog',
    tone: 'plain',
    icon: 'circle-dollar-sign',
    name: 'Cambiaron costos por una lista',
    shows: ['costs'],
    shownWith: { 'data.costs': 'price-lists.costs' },
    says: (e) => [
      text(`Cambió el costo de ${thousands(e.targets.length)} productos con una lista`),
    ],
  },
  // Los lectores (R5.8, E50): de dónde salió y de qué proveedor.
  'readers.activated': {
    group: 'catalog',
    tone: 'plain',
    icon: 'play',
    name: 'Activó un lector',
    shows: ['origin', 'supplier'],
    says: (e) => [text(`Activó ${readerOf(e.data)}`)],
  },
  'readers.deactivated': {
    group: 'catalog',
    tone: 'amber',
    icon: 'pause',
    name: 'Desactivó un lector',
    shows: ['origin', 'supplier'],
    says: (e) => [text(`Desactivó ${readerOf(e.data)}`)],
  },
  'readers.assigned': {
    group: 'catalog',
    tone: 'plain',
    icon: 'link-2',
    name: 'Asoció un lector a un proveedor',
    shows: ['origin'],
    says: (e) => [text(`Asoció ${readerOf(e.data)} a `), supplier(e)],
  },
  // Los archivos de las listas (06 · R10.2).
  'files.deleted': {
    group: 'catalog',
    tone: 'amber',
    icon: 'trash-2',
    name: 'Borró el archivo de una lista',
    shows: [],
    says: () => [text('Borró el archivo de una lista')],
  },
  'files.restored': {
    group: 'catalog',
    tone: 'plain',
    icon: 'undo-2',
    name: 'Deshizo el borrado de un archivo',
    shows: [],
    says: () => [text('Deshizo el borrado del archivo de una lista')],
  },
} satisfies Record<string, Entry>;
