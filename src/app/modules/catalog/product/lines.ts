// Lo que muestra la ficha de un producto (07 · pantalla 2), sin tecnología: la foto primero (R8.6), sus
// datos, el precio o por qué no tiene (R2.4), con «Ver costos» el margen, el proveedor, el costo y «Así
// se calcula» (R2.6), los márgenes rápidos con el precio que daría cada uno (E32) y si está dado de baja
// (E33).
import {
  type Gone,
  type Product,
  type ProductRow,
  units,
  type Vat,
  vats,
} from '@ferrebress/shared/contracts/catalog';
import { centsText, formatPesos, priceText, stepText } from '@ferrebress/shared/money/money';
import { salePrice } from '@ferrebress/shared/pricing/sale';
import { stepsLines } from '../../price-lists/index.ts';
import { marginText, priceOf } from '../products/lines.ts';
import { catalogTexts as texts } from '../texts.ts';
import { barcodeLines } from './barcode.ts';

// Lo que se sabe del producto: el renglón de la lista, enseguida, y la ficha entera cuando llega.
export type Shown = ProductRow & Partial<Omit<Product, keyof ProductRow>>;

const vatNumber = (vat: number) => (vat / 10).toLocaleString('es-AR');
export const vatText = (vat: number) => `${vatNumber(vat)} %`;

export const unitOptions = units.map((unit) => ({ value: unit, label: unit }));
export const vatOptions = vats.map((vat) => ({ value: vat as Vat, label: vatText(vat) }));

function goneOf(gone: Gone | undefined): string {
  if (gone?.cause === 'supplier') return texts.goneWithSupplier;
  // Una lista aplicada siempre tiene fecha; sin ella, como a quien no ve costos.
  if (gone?.cause === 'list' && gone.since) return texts.goneSince(gone.since);
  return texts.gone;
}

// La cuenta del precio (R2.6): el costo con su cuenta, el margen, el IVA, sin redondear y redondeado.
function howLines(product: Shown, stepCents: number): string[] | undefined {
  if (!product.basis || !product.cost || product.margin === null || product.margin === undefined)
    return undefined;
  const steps = salePrice(BigInt(product.cost), product.margin, product.vat, stepCents);
  return [
    ...stepsLines(product.basis),
    texts.steps.margin(product.margin, centsText(steps.withMargin)),
    texts.steps.vat(vatNumber(product.vat), centsText(steps.raw)),
    texts.steps.rounded(stepText(stepCents), centsText(steps.sale)),
  ];
}

// Los márgenes rápidos con el precio que daría cada uno, con el paso de ahora (E32).
function quickOf(product: Shown, stepCents: number) {
  const cost = product.cost ? BigInt(product.cost) : undefined;
  return (product.quickMargins ?? []).map((margin, index) => ({
    margin,
    // El nombre de su atajo (Alt + 1 a 5).
    shortcut: `quick${index + 1}`,
    label: texts.marginOf(margin),
    price:
      cost === undefined
        ? undefined
        : priceText(salePrice(cost, margin, product.vat, stepCents).sale, stepCents),
    chosen: product.margin === margin,
  }));
}

// Con «Ver costos»: el margen, el proveedor, el costo y la lista de la que sale.
function costLines(product: Shown) {
  return {
    margin: marginText(product.margin),
    supplier: product.supplier ?? undefined,
    cost: product.cost ? formatPesos(BigInt(product.cost)) : texts.states['no-cost'],
    listId: product.basis?.listId,
    // El acceso a la lista, con su fecha (pantalla 2).
    list: product.basis
      ? product.basis.listDate
        ? texts.fromList(product.basis.listDate)
        : texts.openList
      : undefined,
  };
}

export function sheetLines(product: Shown, stepCents: number, seesCosts: boolean) {
  return {
    description: product.description,
    // La marca y el código del proveedor, en un renglón: «Fischer · Código T-3». El de barras va aparte.
    identity: [product.brand, `${texts.code} ${product.code}`].filter(Boolean).join(' · '),
    unit: product.unit,
    vat: vatText(product.vat),
    vatValue: product.vat as Vat,
    vatManual: product.vatManual,
    price: priceOf(product, stepCents),
    priced: product.sale !== undefined,
    gone: product.discontinued ? goneOf(product.gone) : undefined,
    costs: seesCosts ? costLines(product) : undefined,
    how: seesCosts ? howLines(product, stepCents) : undefined,
    quick: quickOf(product, stepCents),
    // El código de barras, aparte (R7.1 a R7.4).
    barcode: barcodeLines(product),
    // La foto, primera (R8.6): su huella y su tamaño, para dejar su lugar; sin foto, «Sin foto».
    photo: product.photo,
    photoAlt: texts.photoOf(product.description),
    enlargeLabel: texts.enlarge(product.description),
  };
}

export type SheetLines = ReturnType<typeof sheetLines>;
