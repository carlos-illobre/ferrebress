// La ficha de un producto (07 · pantalla 2; diseño de la aplicación de 07, § 1 y § 3), en dos tiempos:
// apenas se elige, lo que ya trae su renglón; con el elegido quieto 150 ms, la ficha entera (con ↓
// apretada no se piden fichas una tras otra). Los cambios se guardan al elegir; el precio nuevo de un
// margen se calcula en el momento, sin esperar al servidor (R2.7), y vuelve a como estaba si no se
// guardó. Sin conexión o sin el permiso, nada se toca; sin conexión, se ve apagado.
import {
  marginRange,
  type Product,
  type ProductChangeResponse,
  type ProductRow,
  type Unit,
  type Vat,
} from '@ferrebress/shared/contracts/catalog';
import { salePrice } from '@ferrebress/shared/pricing/sale';
import { useEffect, useRef, useState } from 'preact/hooks';
import { useLatest } from '../../../platform/latest.ts';
import { useSettled } from '../../../platform/settled.ts';
import { catalogApi } from '../api.ts';
import { catalogSettings } from '../settings.ts';
import { catalogTexts as texts } from '../texts.ts';
import { changesOf } from './changes.ts';
import { type Shown, sheetLines } from './lines.ts';
import { useSaid } from './said.ts';
import { type BarcodeDeps, useBarcode } from './use-barcode.ts';
import { usePhotoOf } from './use-photo-of.ts';

export type Sheet = {
  id: string | undefined;
  row: ProductRow | undefined;
  stepCents: number;
  may: { costs: boolean; margins: boolean; products: boolean };
  live: boolean;
  // En lo angosto (el celular): la cámara y la galería; en lo ancho, el archivo.
  narrow: boolean;
  // El producto cambiado (o más nuevo que su renglón), para la lista.
  changed: (row: ProductRow) => void;
  // Ya no está.
  gone: () => void;
  // El lector para la caja del código de este producto, y buscar un código (los repetidos, R7.4).
  scan: (id: string, onCode: (code: string) => void) => void;
  search: (text: string) => void;
};

// Con qué «Ver costos» se pidió: si cambia, la que había se descarta (diseño § 3).
// `unchecked`: llegó antes que su renglón de la lista, y falta compararla.
type Detail = {
  id: string;
  costs: boolean;
  product?: Product;
  failed?: boolean;
  unchecked?: boolean;
};

// La ficha que llegó antes que la página, cuando llega su renglón.
function useCompared(sheet: Sheet, detail: Detail | undefined, setDetail: (d: Detail) => void) {
  useEffect(() => {
    if (!detail?.unchecked || !detail.product || !sheet.row) return;
    if (newer(sheet.row, detail.product)) sheet.changed(detail.product);
    setDetail({ ...detail, unchecked: false });
  }, [detail, sheet.row]);
}

// Si la ficha trajo el producto más nuevo que su renglón de la lista (otra persona lo cambió). La foto,
// por su huella.
const fields = [
  'sale',
  'state',
  'margin',
  'unit',
  'vat',
  'vatManual',
  'cost',
  'barcode',
  'barcodeManual',
] as const;
const newer = (row: ProductRow | undefined, product: Product) =>
  !!row &&
  ((row.photo?.sha ?? null) !== (product.photo?.sha ?? null) ||
    fields.some((field) => row[field] !== product[field]));

type Got = Awaited<ReturnType<typeof catalogApi.product>>;

// Lo que llegó de la ficha pedida: el producto (y a la lista, si es más nuevo que su renglón de ahora;
// si el renglón todavía no está, se compara cuando llega), ya no está o no se pudo.
function received(sheet: Sheet, asked: string, result: Got, put: (detail: Detail) => void) {
  const { costs } = sheet.may;
  if (result.ok) {
    if (newer(sheet.row, result.data)) sheet.changed(result.data);
    return put({ id: asked, costs, product: result.data, unchecked: !sheet.row });
  }
  if (result.error === 'not-found') return sheet.gone();
  put({ id: asked, costs, failed: true });
}

function useDetail(sheet: Sheet) {
  // local: la ficha entera, de cada dispositivo (con los permisos de quien la mira)
  const [detail, setDetail] = useState<Detail>();
  // local: cuántas veces se pidió de nuevo
  const [round, setRound] = useState(0);
  const latest = useLatest();
  // local: lo que llega se compara con el renglón de ahora, no con el del pedido
  const now = useRef(sheet);
  now.current = sheet;
  const asked = useSettled(sheet.id, catalogSettings.settleMs);
  useEffect(() => {
    if (asked === undefined || asked !== sheet.id) return;
    void latest(catalogApi.product(asked)).then(
      (result) => result && received(now.current, asked, result, setDetail),
    );
  }, [asked, sheet.may.costs, sheet.may.margins, round]);
  const mine = detail?.id === sheet.id && detail?.costs === sheet.may.costs ? detail : undefined;
  useCompared(sheet, mine, setDetail);
  return {
    detail: mine,
    put: (row: ProductChangeResponse) =>
      setDetail({
        id: row.id,
        costs: sheet.may.costs,
        product: { ...(mine?.product as Product), ...row },
      }),
    retry: () => setRound(round + 1),
  };
}

// El margen que se está guardando, con su precio calculado en el momento.
function withMargin(shown: Shown, margin: number | null, stepCents: number): Shown {
  if (margin === null) {
    const { sale: _, ...unpriced } = shown;
    return { ...unpriced, margin, state: 'no-price' };
  }
  if (!shown.cost) return { ...shown, margin };
  const sale = salePrice(BigInt(shown.cost), margin, shown.vat, stepCents).sale;
  return { ...shown, margin, sale: String(sale), state: 'priced' };
}

// «Otro margen»: un número entero de 1 a 10.000 (E09); lo que no vale se dice y no se manda.
function useMarginBox(id: string, save: (margin: number) => unknown, say: (text: string) => void) {
  // local: lo escrito, de la ficha que se mira
  const [typed, setTyped] = useState({ id, text: '' });
  const text = typed.id === id ? typed.text : '';
  return {
    marginText: text,
    typeMargin: (next: string) =>
      setTyped({ id, text: next.slice(0, catalogSettings.marginLetters) }),
    submitMargin: () => {
      const value = Number(text);
      if (!/^\d+$/.test(text) || value < marginRange.min || value > marginRange.max)
        return say(texts.invalidMargin);
      setTyped({ id, text: '' });
      void save(value);
    },
  };
}

// Lo que se muestra: la ficha entera si llegó, o el renglón; con el margen que se está guardando.
function useShown(sheet: Sheet) {
  const { detail, put, retry } = useDetail(sheet);
  // local: el margen que se está guardando, para ver su precio enseguida
  const [pending, setPending] = useState<{ id: string; margin: number | null }>();
  const base: Shown | undefined = detail?.product ?? sheet.row;
  const stepCents = detail?.product?.stepCents ?? sheet.stepCents;
  const optimistic = pending?.id === sheet.id ? pending : undefined;
  return {
    shown: base && optimistic ? withMargin(base, optimistic.margin, stepCents) : base,
    stepCents,
    // Un margen en camino: hasta que contesta, no se manda otro (lo de antes sería el que no se guardó).
    saving: !!optimistic,
    ...{ detail, put, retry, setPending },
  };
}

// Lo que llegó de un cambio: a la ficha y a la lista. Con otro código, la ficha se pide de nuevo, por
// los productos que tienen el mismo (R7.4).
function applier(
  sheet: Sheet,
  { detail, put, retry }: Pick<ReturnType<typeof useShown>, 'detail' | 'put' | 'retry'>,
) {
  return (row: ProductChangeResponse) => {
    const recount = !!detail?.product && detail.product.barcode !== row.barcode;
    put(row);
    sheet.changed(row);
    if (recount) retry();
  };
}

// El código de barras: lo que dice, la caja y buscar los otros productos con el mismo (R7.4).
function useBarcodeOf(sheet: Sheet, shown: Shown | undefined, deps: BarcodeDeps) {
  return {
    // Con el permiso, la caja, «Escanear el código» y «Sacar el código» (sin conexión, apagados).
    showsBarcodeBox: sheet.may.products,
    ...useBarcode(deps),
    searchBarcode: () => shown?.barcode && sheet.search(shown.barcode),
  };
}

const loadTexts = { ...texts, loadFailed: texts.productFailed };

export function useProduct(sheet: Sheet) {
  const { shown, stepCents, saving, detail, put, retry, setPending } = useShown(sheet);
  const id = sheet.id as string;
  const { say, sayBarcode, said, barcodeSaid } = useSaid(id, sheet.id);
  const apply = applier(sheet, { detail, put, retry });
  const changeDeps = { id, apply, gone: sheet.gone };
  const changes = changesOf({ ...changeDeps, say });
  const barcodeChanges = changesOf({ ...changeDeps, say: sayBarcode });
  // Lo que se puede tocar: con conexión, con el producto a la vista y con el permiso de cada cosa.
  const touchable = sheet.live ? shown : undefined;
  const marginOf = sheet.may.margins && !saving ? touchable : undefined;
  const dataOf = sheet.may.products ? touchable : undefined;
  const setMargin = async (margin: number | null) => {
    if (!marginOf || marginOf.margin === margin) return;
    say(undefined);
    setPending({ id, margin });
    // Con «Cambiar márgenes», que incluye «Ver costos», el margen llega siempre (R2.7).
    await changes.margin(marginOf.margin as number | null, margin);
    setPending(undefined);
  };
  const box = useMarginBox(id, setMargin, say);
  return {
    shown,
    lines: shown && sheetLines(shown, stepCents, sheet.may.costs),
    ...useBarcodeOf(sheet, shown, {
      ...{ id, dataOf, changes: barcodeChanges, say: sayBarcode, scan: sheet.scan },
    }),
    ...usePhotoOf(sheet, shown, dataOf, apply),
    // Lo cambiado en el otro dispositivo (E68): a la ficha, si es este producto.
    receive: (row: ProductChangeResponse) => row.id === sheet.id && put(row),
    ...{ loadFailed: !!detail?.failed, retryProduct: retry },
    // Los textos de la ficha que no llegó, y lo que no se guardó.
    ...{ loadTexts, said, barcodeSaid },
    // Con «Cambiar márgenes» los márgenes se ven; se tocan con conexión y sin otro en camino.
    showsMargin: sheet.may.margins && !!shown,
    // «Sacar el margen», si tiene uno (R2.1).
    canRemoveMargin: !!shown && shown.margin !== null,
    ...{ canMargin: !!marginOf, canData: !!dataOf, setMargin, ...box },
    setUnit: (unit: Unit) => {
      if (dataOf && dataOf.unit !== unit) void changes.unit(dataOf.unit, unit);
    },
    setVat: (vat: Vat) => {
      if (dataOf && dataOf.vat !== vat)
        void changes.vat({ vat: dataOf.vat, manual: dataOf.vatManual }, vat);
    },
  };
}

export type ProductSheet = ReturnType<typeof useProduct>;
