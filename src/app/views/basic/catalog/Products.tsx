// Catálogo → Productos (07 · pantallas 1 y 2): la búsqueda, los filtros, los números de arriba, la
// lista y, al lado (en lo ancho) o en su lugar (en lo angosto), la ficha. La lista queda montada
// siempre, así al volver de la ficha sigue donde estaba. La búsqueda es un «combobox»: ↑ ↓ eligen un
// producto sin sacar el cursor de ella. Se baja recién al abrirla (CatalogSlot).
import { useEffect, useRef } from 'preact/hooks';
import {
  type RowLines,
  catalogTexts as texts,
  useProducts,
  useThumb,
  type Products as View,
} from '../../../modules/catalog/model.ts';
import { useSeen } from '../../../platform/view/page.ts';
import { privateProps } from '../../../platform/view/private.ts';
import { useShortcutHints } from '../../../platform/view/shortcut-hints.ts';
import { PhoneLight } from '../frame/index.ts';
import { addShapes, Icon } from '../ui/icon/Icon.tsx';
import { peopleShapes } from '../ui/icon/people-shapes.tsx';
import { LoadState } from '../ui/load-state/LoadState.tsx';
import { Say } from '../ui/say/Say.tsx';
import { Search } from '../ui/search/Search.tsx';
import { Stale } from '../ui/stale/Stale.tsx';
import { Brand } from './Brand.tsx';
import { Assigning, Notice } from './Codes.tsx';
import { Product } from './Product.tsx';
import '../ui/parts/parts.css';
import './Products.css';

addShapes({ search: peopleShapes.search });

const listId = 'catalog-results';

function Top({ view }: { view: View }) {
  return (
    <div class="catalog-top">
      <Brand view={view} />
      <button
        type="button"
        class="lists-chip"
        data-mark=""
        aria-pressed={view.noPrice}
        onClick={view.toggleNoPrice}
      >
        {texts.noPrice}
      </button>
      <button
        type="button"
        class="lists-chip"
        data-mark=""
        aria-pressed={view.discontinued}
        onClick={view.toggleDiscontinued}
      >
        {texts.discontinued}
      </button>
      <button
        type="button"
        class="lists-chip"
        data-mark=""
        aria-pressed={view.noPhoto}
        onClick={view.toggleNoPhoto}
      >
        {texts.noPhoto}
      </button>
      {view.head && <span class="catalog-head">{view.head}</span>}
    </div>
  );
}

function Nothing({ view }: { view: View }) {
  if (view.nothing === 'empty')
    return (
      <div class="catalog-empty">
        <p>
          <Say words={texts.emptyCatalog} />
        </p>
        <button type="button" class="lists-button" data-mark="" onClick={view.openLists}>
          {texts.goToLists}
        </button>
      </div>
    );
  return (
    <div class="catalog-empty">
      <p>{texts.noResults}</p>
      <button type="button" class="lists-button" data-mark="" onClick={view.clearFilters}>
        {texts.clearFilters}
      </button>
    </div>
  );
}

// La miniatura, o su lugar vacío: los renglones quedan alineados (R8.6).
function Thumb({ row }: { row: RowLines }) {
  const image = useThumb(row.thumb);
  const url = image !== null && typeof image === 'object' ? image.url : undefined;
  return url ? (
    <img class="catalog-row-thumb" src={url} alt={row.photoAlt} width={48} height={48} />
  ) : (
    <span class="catalog-row-thumb" aria-hidden="true" />
  );
}

function Rows({ view }: { view: View }) {
  const seen = useSeen(view.reachedEnd);
  // vista: el elegido se lleva a la vista cuando cambia con ↑ ↓
  const chosen = useRef<HTMLButtonElement>(null);
  useEffect(() => chosen.current?.scrollIntoView?.({ block: 'nearest' }), [view.chosen]);
  return (
    <>
      <div id={listId} class="catalog-rows" role="listbox" aria-label={texts.list}>
        {view.rows.map((row) => (
          <button
            key={row.id}
            type="button"
            role="option"
            class={row.priced ? 'catalog-row' : 'catalog-row catalog-unpriced'}
            data-mark=""
            aria-selected={row.id === view.chosen}
            ref={(element) => {
              if (row.id === view.chosen) chosen.current = element;
            }}
            // vista: el clic del mouse o del dedo trae `detail`; el de la navegación con ↑ ↓, no
            onClick={(event) => (event.detail > 0 ? view.choose(row.id) : view.mark(row.id))}
          >
            <Thumb row={row} />
            <span class="catalog-row-name">{row.description}</span>
            <span class="catalog-row-more">{row.more}</span>
            <span class="catalog-row-price">{row.price}</span>
            {row.margin && (
              <span class="catalog-row-margin" {...privateProps()}>
                {row.margin}
              </span>
            )}
          </button>
        ))}
      </div>
      {/* vista: llegar acá pide la página que sigue; queda fija, así no se arma de nuevo en cada vuelta */}
      <div ref={seen} aria-hidden="true" class="catalog-end" />
    </>
  );
}

function More({ view }: { view: View }) {
  if (view.moreFailed)
    return (
      <div class="catalog-more-failed" role="alert">
        <span>{texts.moreFailed}</span>
        <button type="button" class="lists-button" data-mark="" onClick={view.retryMore}>
          {texts.retry}
        </button>
      </div>
    );
  if (!view.canShowMore) return null;
  return (
    <button type="button" class="lists-button catalog-more" data-mark="" onClick={view.showMore}>
      {texts.more}
    </button>
  );
}

function List({ view }: { view: View }) {
  if (!view.loaded)
    return (
      <LoadState look="catalog-loading" failed={view.failed} texts={texts} retry={view.retry} />
    );
  return (
    <div class={view.live ? 'catalog-body' : 'catalog-body catalog-stale'}>
      <Stale screen="catalog-products" view={view} texts={texts} />
      {view.nothing ? <Nothing view={view} /> : <Rows view={view} />}
      <More view={view} />
    </div>
  );
}

function Finder({ view }: { view: View }) {
  // vista: Esc en la caja del margen trae el cursor acá
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (view.place.n > 0 && view.place.to === 'search') box.current?.focus();
  }, [view.place]);
  // Enter manda el formulario (la navegación, o el navegador en el celular): un código escrito entero.
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        view.enter();
      }}
    >
      <Search
        look="catalog-search"
        icon={<Icon name="search" size="small" />}
        placeholder={texts.search}
        aria-label={texts.search.long}
        value={view.q}
        onText={view.setQ}
        maxLength={view.searchMax}
        ref={box}
        aria-controls={listId}
        data-slash=""
        data-clear=""
        data-autofocus=""
      />
    </form>
  );
}

export function Products({ productId }: { productId: string | undefined }) {
  const view = useProducts(productId);
  const keys = useShortcutHints('catalog-products');
  return (
    <div class={view.narrow ? 'catalog-products' : 'catalog-products catalog-wide'}>
      <section class="catalog-list" hidden={view.listHidden} aria-label={texts.list}>
        <header class="catalog-list-head">
          <PhoneLight />
          <div class="catalog-find">
            <Finder view={view} />
            {view.canScan && (
              <button type="button" class="lists-button" data-mark="" onClick={view.scan}>
                <Icon name="scan-barcode" size="small" />
                {texts.scan}
                {keys.scan && <kbd>{keys.scan}</kbd>}
              </button>
            )}
          </div>
          <Assigning view={view} />
          <Notice view={view} />
          <Top view={view} />
        </header>
        <List view={view} />
      </section>
      {view.sheetShown && <Product view={view} />}
    </div>
  );
}
