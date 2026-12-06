// La ficha del producto elegido en Catálogo → Productos, y lo cambiado que se comparte entre los dos
// dispositivos (R6.1, E68).
import type { ProductChangeResponse, ProductRow } from '@ferrebress/shared/contracts/catalog';
import { useEffect, useRef } from 'preact/hooks';
import { useMirrored } from '../../../platform/mirror/use-mirrored.ts';
import { scanner } from '../../../platform/scanner/scanner.ts';
import { notify } from '../../../platform/view/notify.ts';
import { backToList, closeProduct } from '../pages.ts';
import { isNewer, type Sheet, useProduct } from '../product/use-product.ts';
import { barcodePlace } from '../scanner/places.ts';
import { catalogSchemas } from '../schemas.ts';
import { catalogTexts as texts } from '../texts.ts';

// Lo de la lista que usa la ficha.
type SheetList = {
  productId: string | undefined;
  rows: readonly ProductRow[];
  may: Sheet['may'];
  live: boolean;
  pages: { change: (row: ProductRow) => void };
};

export const goneNow = () => {
  notify(texts.notFound, 'triangle-alert');
  closeProduct();
};

// La ficha del elegido, con el lector para su caja del código y la búsqueda de sus repetidos.
export function useSheet(
  list: SheetList,
  stepCents: number,
  narrow: boolean,
  setQ: (text: string) => void,
) {
  const { productId, rows, may, live } = list;
  const shared = useShared(list);
  const product = useProduct({
    id: productId,
    row: rows.find((row) => row.id === productId),
    ...{ stepCents, may, live, narrow, changed: shared.changed, gone: goneNow },
    scan: (id, onCode) => scanner.open(barcodePlace(id), onCode),
    search: (text) => {
      setQ(text);
      if (narrow) backToList();
    },
  });
  shared.useArrived(product.receive);
  return product;
}

// Lo cambiado en un dispositivo se ve en el otro (R6.1, E68): el último renglón cambiado se espeja (un
// renglón, no la lista). Lo que llega del otro va a la lista y, si es el que se ve, a la ficha; solo si
// es más nuevo que lo que se muestra: el espejo lo vuelve a mandar al reconectarse, aunque sea viejo.
function useShared({ pages, rows }: SheetList) {
  const [last, setLast] = useMirrored('catalog.changed', null, catalogSchemas.changed);
  // local: los que se cambiaron acá, para no tomarlos como llegados (dos cambios seguidos)
  const mine = useRef(new WeakSet<ProductChangeResponse>());
  return {
    // Lo que llega a la ficha trae siempre el paso del redondeo (la ficha entera o un cambio).
    changed: (row: ProductRow) => {
      pages.change(row);
      mine.current.add(row as ProductChangeResponse);
      setLast(row as ProductChangeResponse);
    },
    useArrived: (receive: (row: ProductChangeResponse) => void) =>
      useEffect(() => {
        if (!last || mine.current.has(last)) return;
        if (
          !isNewer(
            last,
            rows.find((row) => row.id === last.id),
          )
        )
          return;
        pages.change(last);
        receive(last);
      }, [last]),
  };
}
