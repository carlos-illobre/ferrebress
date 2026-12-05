// La caja de la marca (07 · pantalla 1, R3.4): sugiere las del catálogo mientras se escribe; tocar una,
// o ↓ sin salir de la caja (que toca la primera, la regla del buscador con su lista), la elige y
// filtra. Vaciarla, o la ×, la saca.
import { catalogTexts as texts, type Products as View } from '../../../modules/catalog/model.ts';
import { Icon } from '../ui/icon/Icon.tsx';

const listId = 'catalog-brands';

export function Brand({ view }: { view: View }) {
  return (
    <div class="catalog-brand">
      <input
        type="search"
        class="catalog-brand-box"
        autocomplete="off"
        aria-label={texts.brand}
        aria-controls={listId}
        placeholder={texts.anyBrand}
        maxLength={view.brandMax}
        value={view.brandText}
        data-clear=""
        onInput={(event) => view.typeBrand(event.currentTarget.value)}
      />
      {view.brandText !== '' && (
        <button
          type="button"
          class="catalog-brand-clear"
          aria-label={texts.clearBrand}
          data-mark=""
          onClick={view.clearBrand}
        >
          <Icon name="x" size="small" />
        </button>
      )}
      {view.suggested.length > 0 && (
        <div id={listId} class="catalog-brand-list" role="listbox" aria-label={texts.brand}>
          {view.suggested.map((name) => (
            <button
              key={name}
              type="button"
              role="option"
              class="catalog-brand-option"
              aria-selected={false}
              onClick={() => view.chooseBrand(name)}
            >
              {name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
