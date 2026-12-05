// El margen en la ficha (07 · R2.1, R2.7; pantalla 2), con «Ver costos»: el de ahora y, con «Cambiar
// márgenes», los cinco rápidos con el precio que daría cada uno (Alt + 1 a 5) y otro escrito a mano
// (Alt + M: Enter guarda y Esc vuelve a la búsqueda), o sacarlo. Todo va marcado, para que la captura
// y los pasos de «Algo salió mal» no digan el margen (00 · R9.4). Sin conexión, o con otro margen en
// camino, se ven apagados.
import { useEffect, useRef } from 'preact/hooks';
import { catalogTexts as texts, type Products as View } from '../../../modules/catalog/model.ts';
import { privateProps } from '../../../platform/view/private.ts';
import { useShortcutHints } from '../../../platform/view/shortcut-hints.ts';

function Quick({ view }: { view: View }) {
  const keys = useShortcutHints('catalog-products');
  const { product } = view;
  return (
    <div class="product-quick" {...privateProps()}>
      {product.lines?.quick.map((option, index) => (
        <button
          key={option.margin}
          type="button"
          class="lists-chip"
          data-mark=""
          aria-pressed={option.chosen}
          disabled={!product.canMargin}
          onClick={() => void product.setMargin(option.margin)}
        >
          {option.label}
          {option.price && <span class="product-quick-price">{option.price}</span>}
          {keys[`quick${index + 1}`] && <kbd>{keys[`quick${index + 1}`]}</kbd>}
        </button>
      ))}
    </div>
  );
}

function Other({ view }: { view: View }) {
  const keys = useShortcutHints('catalog-products');
  const { product } = view;
  // vista: Alt + M trae el cursor a la caja
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (view.place.n > 0 && view.place.to === 'margin') box.current?.focus();
  }, [view.place]);
  return (
    <form
      class="product-other"
      onSubmit={(event) => {
        event.preventDefault();
        product.submitMargin();
      }}
    >
      <label>
        {texts.otherMargin}
        {keys.margin && <kbd>{keys.margin}</kbd>}
        <input
          {...privateProps()}
          ref={box}
          inputMode="numeric"
          autocomplete="off"
          value={product.marginText}
          disabled={!product.canMargin}
          onInput={(event) => product.typeMargin(event.currentTarget.value)}
        />
      </label>
      <button type="submit" class="lists-button" disabled={!product.canMargin}>
        {texts.saveMargin}
      </button>
      <button
        type="button"
        class="product-hidden"
        data-close=""
        onClick={() => view.goTo('search')}
      >
        {texts.closeMargin}
      </button>
      {product.shown?.margin !== null && (
        <button
          type="button"
          class="lists-button"
          data-mark=""
          disabled={!product.canMargin}
          onClick={() => void product.setMargin(null)}
        >
          {texts.removeMargin}
        </button>
      )}
    </form>
  );
}

export function Margin({ view }: { view: View }) {
  const { product } = view;
  return (
    <section class="product-margin">
      <p>
        <span>{texts.margin}</span> <b {...privateProps()}>{product.lines?.costs?.margin}</b>
      </p>
      {product.showsMargin && <Quick view={view} />}
      {product.showsMargin && <Other view={view} />}
    </section>
  );
}
