// El código de barras en la ficha (07 · R7.1 a R7.4; pantalla 2): el código o «Sin código de barras»,
// si lo cargó alguien a mano y los otros productos que lo tienen, con su acceso. Con «Cambiar los datos
// de un producto», la caja (Alt + K: Enter guarda y Esc vuelve a la búsqueda), «Escanear el código»
// (Alt + E con el cursor en la caja) y «Sacar el código». Sin conexión, apagados.
import { useEffect, useRef } from 'preact/hooks';
import {
  type BarcodeLines,
  catalogTexts as texts,
  type Products as View,
} from '../../../modules/catalog/model.ts';
import { useShortcutHints } from '../../../platform/view/shortcut-hints.ts';

function Same({ view, lines }: { view: View; lines: BarcodeLines }) {
  if (!lines.same.length) return null;
  return (
    <ul class="product-same">
      {lines.same.map((one) => (
        <li key={one.id}>
          <button type="button" class="lists-link" data-mark="" onClick={() => view.open(one.id)}>
            {one.text}
          </button>
        </li>
      ))}
      {lines.sameMore && (
        <li>
          <button
            type="button"
            class="lists-link"
            data-mark=""
            onClick={() => void view.product.searchBarcode()}
          >
            {lines.sameMore}
          </button>
        </li>
      )}
    </ul>
  );
}

function Box({ view, has }: { view: View; has: boolean }) {
  const keys = useShortcutHints('catalog-products');
  const { product } = view;
  // vista: Alt + K trae el cursor a la caja
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (view.place.n > 0 && view.place.to === 'barcode') box.current?.focus();
  }, [view.place]);
  return (
    <form
      class="product-other product-barcode-box"
      onSubmit={(event) => {
        event.preventDefault();
        product.submitBarcode();
      }}
    >
      <label>
        {texts.barcodeBox}
        {keys.barcode && <kbd>{keys.barcode}</kbd>}
        <input
          ref={box}
          name="barcode"
          autocomplete="off"
          spellcheck={false}
          value={product.barcodeText}
          disabled={!product.canData}
          onInput={(event) => product.typeBarcode(event.currentTarget.value)}
          onFocus={() => view.barcodeFocus(true)}
          onBlur={() => view.barcodeFocus(false)}
        />
      </label>
      <button type="submit" class="lists-button" disabled={!product.canData}>
        {texts.saveBarcode}
      </button>
      <button
        type="button"
        class="product-hidden"
        data-close=""
        onClick={() => view.goTo('search')}
      >
        {texts.closeMargin}
      </button>
      <Actions view={view} has={has} />
    </form>
  );
}

// «Escanear el código» y, si tiene uno, «Sacar el código».
function Actions({ view, has }: { view: View; has: boolean }) {
  const { product } = view;
  return (
    <>
      <button
        type="button"
        class="lists-button"
        data-mark=""
        disabled={!product.canData}
        onClick={product.scanBarcode}
      >
        {texts.scanBarcode}
      </button>
      {has && (
        <button
          type="button"
          class="lists-button"
          data-mark=""
          disabled={!product.canData}
          onClick={product.removeBarcode}
        >
          {texts.removeBarcode}
        </button>
      )}
    </>
  );
}

export function Barcode({ view, lines }: { view: View; lines: BarcodeLines }) {
  return (
    <section class="product-barcode">
      <p>
        <span>{texts.barcode}</span> <b>{lines.value}</b>
        {lines.manual && <span class="product-muted"> · {lines.manual}</span>}
      </p>
      <Same view={view} lines={lines} />
      {view.product.showsBarcodeBox && <Box view={view} has={lines.has} />}
      {view.product.barcodeSaid && (
        <p class="product-said" role="alert">
          {view.product.barcodeSaid}
        </p>
      )}
    </section>
  );
}
