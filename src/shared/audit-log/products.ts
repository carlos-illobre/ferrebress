// Los tipos de acción del catálogo (capítulo 07, R5.1) en Quién hizo qué: el margen, la unidad, el IVA
// y el código de barras de un producto, con el valor de antes y el de después; su foto, con las dos
// huellas guardadas y sin mostrarlas (R8.2, E69); y una foto rechazada, con el motivo. El margen se ve
// solo con «Ver costos» (05 · R3.1).
import { centsText } from '../money/money.ts';
import { changeOf, type Entry, named, text } from './kinds.ts';

const percent = (raw: unknown) => (typeof raw === 'number' ? `${raw} %` : 'sin margen');
const vat = (raw: unknown) => `${(Number(raw) / 10).toLocaleString('es-AR')} %`;
const barcode = (raw: unknown) => (typeof raw === 'string' ? raw : 'sin código');
const price = (raw: unknown) => (typeof raw === 'string' ? centsText(BigInt(raw)) : 'sin precio');

const photoChanges: Record<string, string> = {
  added: 'Le puso la foto',
  replaced: 'Le cambió la foto',
  removed: 'Le quitó la foto',
};
const photoReasons: Record<string, string> = {
  heic: 'era HEIC',
  unreadable: 'no se pudo abrir',
  'too-big': 'pesaba más que el máximo',
  cut: 'la subida se cortó',
};

type Shown = { changes: Record<string, { before?: unknown; after?: unknown } | undefined> };
const change = (e: Shown, field: string, shown: (raw: unknown) => string) =>
  changeOf(e.changes[field], shown);
// El margen, como el costo, solo con «Ver costos»: con él y el precio se saca el costo (07 · R4.1).
const margin = {
  'changes.margin.before': 'price-lists.costs',
  'changes.margin.after': 'price-lists.costs',
} as const;
// El precio de venta lo ve cualquiera con sesión (07 · R4.1): no pide nada.
const salePrice = { 'changes.price.before': {}, 'changes.price.after': {} } as const;
// El precio, si cambió.
const withPrice = (e: Shown) =>
  e.changes.price ? [text(' (precio '), change(e, 'price', price), text(')')] : [];

export const productsTypes = {
  'products.margin-changed': {
    group: 'catalog',
    tone: 'plain',
    icon: 'badge-percent',
    name: 'Cambió el margen de un producto',
    shows: [],
    shownWith: { ...margin, ...salePrice },
    says: (e) => [
      text('Cambió el margen de '),
      named(e, 'product', 'un producto'),
      text(': '),
      change(e, 'margin', percent),
      ...withPrice(e),
    ],
  },
  'products.unit-changed': {
    group: 'catalog',
    tone: 'plain',
    icon: 'ruler',
    name: 'Cambió la unidad de un producto',
    shows: [],
    says: (e) => [
      text('Cambió la unidad de '),
      named(e, 'product', 'un producto'),
      text(': '),
      change(e, 'unit', String),
    ],
  },
  'products.vat-changed': {
    group: 'catalog',
    tone: 'plain',
    icon: 'receipt',
    name: 'Cambió el IVA de un producto',
    shows: [],
    shownWith: salePrice,
    says: (e) => [
      text('Cambió el IVA de '),
      named(e, 'product', 'un producto'),
      text(': '),
      change(e, 'vat', vat),
      ...withPrice(e),
    ],
  },
  'products.barcode-changed': {
    group: 'catalog',
    tone: 'plain',
    icon: 'scan-barcode',
    name: 'Cambió el código de barras de un producto',
    shows: [],
    says: (e) => [
      text('Cambió el código de barras de '),
      named(e, 'product', 'un producto'),
      text(': '),
      change(e, 'barcode', barcode),
    ],
  },
  'products.photo-changed': {
    group: 'catalog',
    tone: 'plain',
    icon: 'image',
    name: 'Cambió la foto de un producto',
    shows: [],
    says: (e) => [
      text(`${photoChanges[String(e.data.change)] ?? 'Le cambió la foto'} a `),
      named(e, 'product', 'un producto'),
    ],
  },
  'products.photo-rejected': {
    group: 'refused',
    tone: 'amber',
    icon: 'image-off',
    name: 'Se rechazó una foto',
    shows: [],
    says: (e) => [
      text('Quiso ponerle a '),
      named(e, 'product', 'un producto'),
      text(
        ` una foto que no se aceptó: ${photoReasons[String(e.data.reason)] ?? 'no se pudo usar'}`,
      ),
    ],
  },
} satisfies Record<string, Entry>;
