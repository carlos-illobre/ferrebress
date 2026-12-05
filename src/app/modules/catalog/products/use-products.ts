// La lógica de Catálogo → Productos y la ficha (07 · pantallas 1 y 2; diseño de la aplicación de 07,
// § 1 y § 3): una sola pantalla para la lista y la ficha. Lo buscado y los filtros se espejan
// enseguida y el pedido sale 150 ms después de la última letra (E29); «Sin precio» y «Dados de baja» no
// van juntos (E36); el producto elegido va en la dirección. Sin «Ver costos» no se ve el margen, y si se
// lo quitan con la pantalla abierta, se pide todo de nuevo. Sin conexión, lo último que se vio, en gris
// (R6.2, E22).
import type { ProductRow } from '@ferrebress/shared/contracts/catalog';
import { useState } from 'preact/hooks';
import { useLastSeen } from '../../../platform/last-seen.ts';
import { useMirrored } from '../../../platform/mirror/use-mirrored.ts';
import { useNarrow } from '../../../platform/narrow.ts';
import { useScreen } from '../../../platform/screens.ts';
import { online as onlineStore } from '../../../platform/server/api.ts';
import { useSettled } from '../../../platform/settled.ts';
import { useStore } from '../../../platform/store.ts';
import { formatTime } from '../../../platform/time.ts';
import { notify } from '../../../platform/view/notify.ts';
import { openReview, openSupplier, openSuppliers } from '../../price-lists/index.ts';
import { person as me, useMay } from '../../sign-in/index.ts';
import type { Search, Show } from '../api.ts';
import { backToList, closeProduct, openProduct } from '../pages.ts';
import { useProduct } from '../product/use-product.ts';
import { catalogSchemas } from '../schemas.ts';
import { catalogSettings } from '../settings.ts';
import { catalogTexts as texts } from '../texts.ts';
import { useBrands } from './brands.ts';
import { headOf, nothingOf, rowLines } from './lines.ts';
import { usePages } from './use-pages.ts';

function usePermissions() {
  const who = useStore(me);
  const may = useMay();
  return {
    who: who as object,
    costs: may('price-lists.costs'),
    margins: may('catalog.margins'),
    products: may('catalog.products'),
  };
}

function useSearch() {
  const [q, setQ] = useMirrored('catalog.q', '', catalogSchemas.q);
  const [brand, setBrand] = useMirrored<string | null>('catalog.brand', null, catalogSchemas.brand);
  const [show, setShow] = useMirrored<Show>('catalog.show', 'all', catalogSchemas.show);
  const search: Search = { q, brand, show };
  return {
    search,
    ...{ setQ, setBrand, setShow },
    // Tocar un filtro lo pone y saca el otro; tocarlo de nuevo lo saca (E36). La marca sigue.
    toggleShow: (next: Exclude<Show, 'all'>) => setShow(show === next ? 'all' : next),
    clearFilters: () => {
      setQ('');
      setBrand(null);
      setShow('all');
    },
  };
}

// Lo que se pide: lo buscado ya asentado, con el permiso de ver costos (sin él, otra respuesta).
function useAsked(search: Search, costs: boolean) {
  const key = useSettled(
    JSON.stringify([search.q.trim(), search.brand, search.show, costs]),
    catalogSettings.settleMs,
  );
  const [q, brand, show] = JSON.parse(key) as [string, string | null, Show];
  return { key, asked: { q, brand, show } };
}

// El elegido: desde la lista en el celular agrega un paso; con ↑ ↓ en la computadora, lo reemplaza.
const chooserOf = (narrow: boolean) => (id: string) => openProduct(id, narrow);

function useList(productId: string | undefined) {
  const may = usePermissions();
  const online = useStore(onlineStore);
  const filters = useSearch();
  const { key, asked } = useAsked(filters.search, may.costs);
  const pages = usePages(asked, key);
  const seen = useLastSeen('catalog-products', may.who, pages.first.data);
  const page = pages.first.data ?? (pages.first.failed ? seen?.data : undefined);
  const live = online && !!pages.first.data;
  const rows: readonly ProductRow[] = pages.first.data ? pages.rows : (page?.products ?? []);
  return { may, online, filters, pages, page, live, rows, seen, productId };
}

export type Place = 'search' | 'margin' | 'unit' | 'vat';

// Lo de cómo se mira la ficha en este dispositivo: «Así se calcula» abierto en lo ancho y plegado en lo
// angosto (no se espeja), y a qué lugar mandó el cursor un atajo (Alt + M, U o I) o Esc en la caja del
// margen (la búsqueda).
function useSheetPlaces(narrow: boolean) {
  // local: plegado o abierto es de cada dispositivo
  const [howOpen, setHowOpen] = useState<boolean>();
  // local: el cursor es de este dispositivo
  const [place, setPlace] = useState<{ to: Place; n: number }>({ to: 'margin', n: 0 });
  const how = howOpen ?? !narrow;
  return {
    howOpen: how,
    toggleHow: () => setHowOpen(!how),
    place,
    goTo: (to: Place) => setPlace({ to, n: place.n + 1 }),
  };
}

const goneNow = () => {
  notify(texts.notFound, 'triangle-alert');
  closeProduct();
};

export function useProducts(productId: string | undefined) {
  const list = useList(productId);
  const { may, filters, pages, page, rows, live } = list;
  const narrow = useNarrow();
  const stepCents = page?.stepCents ?? 1;
  const brands = useBrands(
    filters.search.brand,
    filters.setBrand,
    filters.search.show === 'discontinued',
  );
  const product = useProduct({
    id: productId,
    row: rows.find((row) => row.id === productId),
    stepCents,
    may,
    live,
    changed: pages.change,
    gone: goneNow,
  });
  const model = {
    ...filtersOf(list),
    ...brands,
    head: page && headOf(page, filters.search.show),
    rows: rows.map((row) => rowLines(row, stepCents, may.costs)),
    nothing: page && nothingOf(page, filters.search, rows.length),
    ...{
      chosen: productId,
      choose: chooserOf(narrow),
      back: backToList,
      ...{ openSupplier, openList: openReview },
      openLists: openSuppliers,
    },
    ...moreOf(list),
    // En lo angosto, la lista o la ficha; en lo ancho, las dos (la lista queda montada siempre).
    ...{ narrow, listHidden: narrow && !!productId, sheetShown: !narrow || !!productId },
    ...{ live, online: list.online, fresh: !!pages.first.data, failed: pages.first.failed },
    retry: pages.first.invalidate,
    seenAtShown: formatTime(list.seen?.at as Date),
    loaded: !!page,
    product,
    ...useSheetPlaces(narrow),
  };
  useScreen('catalog-products', model);
  return model;
}

// Las páginas siguientes: sin conexión, no se piden solas; la que no llegó, con «Reintentar».
function moreOf({ online, pages }: ReturnType<typeof useList>) {
  return {
    reachedEnd: () => {
      if (online) pages.reachedEnd();
    },
    canShowMore: pages.canShowMore,
    showMore: pages.showMore,
    moreFailed: pages.moreFailed,
    retryMore: pages.retryMore,
  };
}

function filtersOf({ filters }: ReturnType<typeof useList>) {
  const { search } = filters;
  return {
    q: search.q,
    searchMax: catalogSchemas.max,
    setQ: (text: string) => filters.setQ(text.slice(0, catalogSchemas.max)),
    noPrice: search.show === 'noPrice',
    discontinued: search.show === 'discontinued',
    toggleNoPrice: () => filters.toggleShow('noPrice'),
    toggleDiscontinued: () => filters.toggleShow('discontinued'),
    clearFilters: filters.clearFilters,
  };
}

export type Products = ReturnType<typeof useProducts>;
