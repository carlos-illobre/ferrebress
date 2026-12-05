// Qué pasa con un código leído en la búsqueda o con Enter (07 · R7.5, R7.6; diseño de 07b1, § 4), sin
// tecnología: con un solo producto que lo tiene, su ficha; con varios, la lista; con ninguno (solo lo
// leído), el aviso, que ofrece cargarlo a un producto a quien puede, o dice quién lo tiene dado de baja.
import { barcodeOf, barcodeShape } from '@ferrebress/shared/catalog/barcode';
import type { ProductsPage, SameBarcode } from '@ferrebress/shared/contracts/catalog';
import * as z from 'zod/mini';
import { catalogTexts as texts } from '../texts.ts';

// Lo leído (la cámara) o Enter (la caja, o un lector por USB): Enter no avisa nada nuevo.
export type Asked = 'read' | 'enter';

// `assign`: el código ya pasado por barcodeOf, si se le ofrece cargarlo a un producto.
export type Notice = { code: string; gone?: SameBarcode; assign?: string };

export type Outcome = { open: string } | { notice: Notice } | undefined;

export function outcomeOf(page: ProductsPage, code: string, asked: Asked, may: boolean): Outcome {
  if (page.byCode === 1 && page.byCodeId) return { open: page.byCodeId };
  if (asked === 'enter' || page.byCode > 0) return undefined;
  const { byCodeGone: gone } = page;
  const assign = gone || !may ? undefined : barcodeOf(code);
  return { notice: { code, ...(gone && { gone }), ...(assign && { assign }) } };
}

export function noticeLines(notice: Notice) {
  return {
    text: notice.gone ? texts.goneHas(notice.gone.description) : texts.noneHas(notice.code),
    goneId: notice.gone?.id,
    assign: !!notice.assign,
  };
}

export type NoticeLines = ReturnType<typeof noticeLines>;

// El modo de cargarlo, espejado: el código ya pasado por barcodeOf, o nada.
export const assignSchema = z.nullable(z.string().check(z.regex(barcodeShape)));
