// Las páginas de la lista (diseño de la aplicación de 07, § 1): la primera, espejada y la misma para
// los dos dispositivos; las siguientes, de cada uno (no viajan por el espejo, que tiene un tope), con
// la búsqueda que las pidió: una de otra búsqueda se descarta. Llegan solas de a una al ver el último
// renglón, hasta 500; después, con «Ver más», cada 500 (E30). Una que no llega se dice, con
// «Reintentar», y no se vuelve a pedir sola. Lo cambiado desde la ficha se queda en
// su lugar hasta la próxima búsqueda (E31).
import type { ProductRow, ProductsPage } from '@ferrebress/shared/contracts/catalog';
import { useRef, useState } from 'preact/hooks';
import { useMirroredQuery } from '../../../platform/mirror/query.ts';
import { catalogApi, type Search } from '../api.ts';
import { catalogSchemas } from '../schemas.ts';
import { catalogSettings } from '../settings.ts';
import { joined, withChanged } from './lines.ts';

// Las siguientes de una primera página: sus renglones, desde dónde siguen y hasta cuántos llegan solos.
type More = { from: ProductsPage; rows: ProductRow[]; next: string | undefined; limit: number };

const freshMore = (from: ProductsPage): More => ({
  from,
  rows: [],
  next: from.next,
  limit: catalogSettings.autoRows,
});

function useMore(search: Search, first: ProductsPage | undefined) {
  // local: las páginas siguientes son de cada dispositivo
  const [kept, setKept] = useState<More>();
  // local: si se está pidiendo una, para pedirlas de a una; una referencia, así dos avisos en el mismo
  // momento no piden dos
  const asking = useRef(false);
  // local: la página siguiente que no llegó, de esa primera página: no se vuelve a pedir sola
  const [failed, setFailed] = useState<ProductsPage>();
  const more = first && (kept?.from === first ? kept : freshMore(first));
  const ask = async (now: More) => {
    if (!now.next || asking.current) return;
    asking.current = true;
    setFailed(undefined);
    // Una que llega de otra búsqueda no se muestra: `more` es de la primera página de ahora.
    const result = await catalogApi.page(search, now.next);
    asking.current = false;
    if (!result.ok) return setFailed(now.from);
    setKept({ ...now, rows: [...now.rows, ...result.data.products], next: result.data.next });
  };
  const moreFailed = !!first && failed === first;
  return {
    more,
    moreFailed,
    // Se ve el último renglón: la siguiente, sola, mientras no se llegó al tope ni falló.
    reachedEnd: (rows: number) => {
      if (more && rows < more.limit && !moreFailed) void ask(more);
    },
    // «Reintentar» la que no llegó.
    retryMore: () => void ask(more as More),
    // «Ver más»: otros tantos. Solo se ofrece con la primera página, que trae `more`.
    showMore: () => {
      const now = more as More;
      void ask({ ...now, limit: now.limit + catalogSettings.autoRows });
    },
  };
}

export function usePages(search: Search, key: string) {
  const first = useMirroredQuery('catalog.products', () => catalogApi.page(search), [key], {
    mode: 'forward',
    schema: catalogSchemas.page,
  });
  const { more, moreFailed, reachedEnd, retryMore, showMore } = useMore(search, first.data);
  // local: lo cambiado desde la ficha, de esta búsqueda
  const [changed, setChanged] = useState({ key, rows: new Map<string, ProductRow>() });
  const ours = changed.key === key ? changed.rows : new Map<string, ProductRow>();
  // Con la primera página, `more` es la suya.
  const rows = first.data
    ? withChanged(joined(first.data.products, (more as More).rows), ours)
    : [];
  return {
    first,
    rows,
    moreFailed,
    retryMore,
    reachedEnd: () => reachedEnd(rows.length),
    // «Ver más», cuando hay más y ya no llegan solas.
    canShowMore: !!more?.next && rows.length >= more.limit,
    showMore,
    // Un producto cambiado (o más nuevo) desde la ficha.
    change: (row: ProductRow) => setChanged({ key, rows: new Map(ours).set(row.id, row) }),
  };
}
