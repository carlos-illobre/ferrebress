// Lo de un código leído en la búsqueda de Catálogo → Productos (07 · R7.5): el aviso de que ningún
// producto lo tiene, o que lo tiene uno dado de baja, y el modo de cargarlo a un producto.
import { catalogTexts as texts, type Products as View } from '../../../modules/catalog/model.ts';
import { Say } from '../ui/say/Say.tsx';

// Lo leído que ningún producto tiene, o que tiene uno dado de baja (R7.5).
export function Notice({ view }: { view: View }) {
  const { notice } = view;
  if (!notice) return null;
  return (
    <div class="catalog-notice" role="status">
      <p>{notice.text}</p>
      {notice.goneId && (
        <button
          type="button"
          class="lists-link"
          data-mark=""
          onClick={() => view.choose(notice.goneId as string)}
        >
          {texts.openGone}
        </button>
      )}
      {notice.assign && (
        <button type="button" class="lists-button" data-mark="" onClick={view.assignCode}>
          {texts.assign}
        </button>
      )}
    </div>
  );
}

// «Elegí a qué producto cargarle el código …», con «Cancelar» (Esc).
export function Assigning({ view }: { view: View }) {
  if (!view.assigning) return null;
  return (
    <div class="catalog-notice catalog-assigning" role="status">
      <p>
        <Say words={view.assigning} />
      </p>
      <button
        type="button"
        class="lists-button"
        data-mark=""
        data-close=""
        onClick={view.cancelAssign}
      >
        {texts.cancelAssign}
      </button>
    </div>
  );
}
