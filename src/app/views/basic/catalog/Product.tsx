// La ficha de un producto (07 · pantalla 2): la foto (Photo.tsx), que se toca para verla entera, sus
// datos, el precio, la baja, con «Ver costos» el margen (con los márgenes rápidos y otro a mano), el
// proveedor, el costo, la lista y «Así se calcula»; la unidad, el IVA y el código de barras. En la
// computadora, lo que se arrastra a la ficha va a la foto. Lo que no se puede tocar se ve igual. Lo que
// pide «Ver costos» (los importes, el margen, el proveedor y lo que la ficha dice de ellos) va marcado,
// para que la captura y los pasos de «Algo salió mal» lo tapen (00 · R9.4).
import { useEffect, useRef } from 'preact/hooks';
import {
  type SheetLines,
  catalogTexts as texts,
  unitOptions,
  type Products as View,
  vatOptions,
} from '../../../modules/catalog/model.ts';
import { privateProps } from '../../../platform/view/private.ts';
import { useShortcutHints } from '../../../platform/view/shortcut-hints.ts';
import { LoadState } from '../ui/load-state/LoadState.tsx';
import { Barcode } from './Barcode.tsx';
import { Margin } from './Margin.tsx';
import { Enlarged, Photo } from './Photo.tsx';
import './Product.css';

type Option<T> = { value: T; label: string };

function Choices<T extends string | number>(props: {
  label: string;
  options: readonly Option<T>[];
  chosen: T;
  disabled: boolean;
  focus: number;
  onChoose: (value: T) => void;
}) {
  // vista: Alt + U o Alt + I traen el cursor a la elegida
  const group = useRef<HTMLFieldSetElement>(null);
  useEffect(() => {
    if (props.focus > 0)
      group.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
  }, [props.focus]);
  return (
    <fieldset class="product-choices" aria-label={props.label} data-roving="" ref={group}>
      <legend>{props.label}</legend>
      {props.options.map((option) => (
        <button
          key={option.value}
          type="button"
          class="lists-chip"
          aria-pressed={option.value === props.chosen}
          tabIndex={option.value === props.chosen ? 0 : -1}
          disabled={props.disabled}
          onClick={() => props.onChoose(option.value)}
        >
          {option.label}
        </button>
      ))}
    </fieldset>
  );
}

function Costs({ view }: { view: View }) {
  const { lines } = view.product;
  const costs = lines?.costs;
  if (!costs) return null;
  return (
    <dl class="product-costs">
      <dt>{texts.supplier}</dt>
      <dd>
        {costs.supplier ? (
          <button
            type="button"
            class="lists-link"
            data-mark=""
            {...privateProps()}
            onClick={() => view.openSupplier(costs.supplier?.id as string)}
          >
            {costs.supplier.name}
          </button>
        ) : (
          texts.noSupplier
        )}
      </dd>
      <dt>{texts.cost}</dt>
      <dd {...privateProps()}>{costs.cost}</dd>
      {costs.listId && (
        <dd class="product-list">
          <button
            type="button"
            class="lists-link"
            data-mark=""
            onClick={() => view.openList(costs.listId as string)}
          >
            {costs.list}
          </button>
        </dd>
      )}
    </dl>
  );
}

function How({ view }: { view: View }) {
  const keys = useShortcutHints('catalog-products');
  const how = view.product.lines?.how;
  if (!how) return null;
  return (
    <section class="product-how">
      <button
        type="button"
        class="product-how-toggle"
        data-mark=""
        aria-expanded={view.howOpen}
        onClick={view.toggleHow}
      >
        {texts.howCost}
        {keys.how && <kbd>{keys.how}</kbd>}
      </button>
      {view.howOpen && (
        <ol class="product-how-lines" {...privateProps()}>
          {how.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
      )}
    </section>
  );
}

function Data({ view, lines }: { view: View; lines: SheetLines }) {
  const { product } = view;
  return (
    <>
      <Choices
        label={texts.unit}
        options={unitOptions}
        chosen={lines.unit}
        disabled={!product.canData}
        focus={view.place.to === 'unit' ? view.place.n : 0}
        onChoose={product.setUnit}
      />
      <Choices
        label={texts.vat}
        options={vatOptions}
        chosen={lines.vatValue}
        disabled={!product.canData}
        focus={view.place.to === 'vat' ? view.place.n : 0}
        onChoose={product.setVat}
      />
      {lines.vatManual && <p class="product-muted">{texts.vatManual}</p>}
    </>
  );
}

function Sheet({ view }: { view: View }) {
  const { product } = view;
  const lines = product.lines;
  if (!lines)
    return (
      <LoadState
        look="product-loading"
        failed={product.loadFailed}
        texts={product.loadTexts}
        retry={product.retryProduct}
      />
    );
  return (
    <>
      <Photo view={view} lines={lines} />
      <header class="product-head">
        <h2>{lines.description}</h2>
        <p class="product-muted">{lines.identity}</p>
        {lines.gone && <p class="product-gone">{lines.gone}</p>}
      </header>
      <Barcode view={view} lines={lines.barcode} />
      <p class={lines.priced ? 'product-price' : 'product-price product-unpriced'}>
        <span>{texts.price}</span>
        <b>{lines.price}</b>
      </p>
      {product.loadFailed && (
        <LoadState
          look="product-failed"
          failed
          texts={product.loadTexts}
          retry={product.retryProduct}
        />
      )}
      {lines.costs && <Margin view={view} />}
      {product.said && (
        <p class="product-said" role="alert" {...privateProps()}>
          {product.said}
        </p>
      )}
      <Data view={view} lines={lines} />
      <Costs view={view} />
      <How view={view} />
    </>
  );
}

// vista: lo que se arrastra a la ficha va al modelo, que toma la primera imagen
const dropProps = (view: View) =>
  !view.product.acceptsDrop
    ? {}
    : {
        onDragOver: (event: DragEvent) => {
          if (event.dataTransfer?.types.includes('Files')) event.preventDefault();
        },
        onDrop: (event: DragEvent) => {
          if (view.product.takeImage(event.dataTransfer?.files ?? [])) event.preventDefault();
        },
      };

export function Product({ view }: { view: View }) {
  return (
    <section class="product" aria-label={texts.sheet} {...dropProps(view)}>
      <Enlarged view={view} />
      {view.narrow && (
        <button type="button" class="lists-link" data-mark="" onClick={view.back}>
          ‹ {texts.back}
        </button>
      )}
      {view.chosen ? <Sheet view={view} /> : <p class="product-none">{texts.choose}</p>}
    </section>
  );
}
