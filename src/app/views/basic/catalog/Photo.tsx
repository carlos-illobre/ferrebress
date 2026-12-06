// La foto en la ficha (07 · R8.2 a R8.8, R8.11; pantalla 2): la foto, que se toca para verla entera, o
// «Sin foto»; con «Cambiar los datos de un producto», en el celular la cámara y la galería, en la
// computadora elegir un archivo (Alt + O lleva ahí), y «Quitar la foto»; el avance mientras sube y lo
// que no se guardó. La foto deja su lugar con su tamaño, así la ficha no salta al llegar.
import { useEffect, useRef } from 'preact/hooks';
import {
  type PhotoActions,
  photoAccept,
  type SheetLines,
  catalogTexts as texts,
  useLarge,
  type Products as View,
} from '../../../modules/catalog/model.ts';
import { useShortcutHints } from '../../../platform/view/shortcut-hints.ts';
import { Icon } from '../ui/icon/Icon.tsx';

type Lines = Pick<SheetLines, 'photo' | 'photoAlt' | 'enlargeLabel'>;
type Shown = NonNullable<SheetLines['photo']>;

function Image({ photo, alt, look }: { photo: Shown; alt: string; look: string }) {
  const image = useLarge(photo.sha);
  const url = image !== null && typeof image === 'object' ? image.url : undefined;
  return url ? (
    <img class={look} src={url} alt={alt} width={photo.width} height={photo.height} />
  ) : (
    <span
      class={`${look} product-photo-wait`}
      style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
    />
  );
}

// Un botón que abre la elección de una foto; con `capture`, la cámara del teléfono (R8.3).
function Pick(props: { view: View; label: string; capture?: boolean; first?: boolean }) {
  const { view, label, capture, first } = props;
  const keys = useShortcutHints('catalog-products');
  // vista: la caja de archivos, escondida, y el botón al que lleva Alt + O
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (first && view.place.n > 0 && view.place.to === 'photo') button.current?.focus();
  }, [view.place]);
  return (
    <>
      <button
        ref={button}
        type="button"
        class="lists-button"
        data-mark=""
        disabled={!view.product.canPhoto}
        onClick={() => input.current?.click()}
      >
        {label}
        {first && keys.photo && <kbd>{keys.photo}</kbd>}
      </button>
      <input
        ref={input}
        type="file"
        accept={photoAccept}
        capture={capture ? 'environment' : undefined}
        hidden
        onChange={(event) => {
          const box = event.currentTarget;
          view.product.pickPhoto(box.files?.[0]);
          box.value = '';
        }}
      />
    </>
  );
}

function Actions({ view, actions }: { view: View; actions: PhotoActions }) {
  const { product } = view;
  return (
    <div class="product-photo-actions">
      {actions.camera && <Pick view={view} label={actions.camera} capture first />}
      {actions.gallery && <Pick view={view} label={texts.gallery} />}
      {actions.file && <Pick view={view} label={texts.chooseFile} first />}
      {actions.remove && (
        <button
          type="button"
          class="lists-button"
          data-mark=""
          disabled={!product.canPhoto}
          onClick={product.removePhoto}
        >
          {texts.removePhoto}
        </button>
      )}
      {actions.hint && <p class="product-muted">{actions.hint}</p>}
    </div>
  );
}

// La foto a pantalla completa: Esc, «atrás» o la cruz la cierran.
export function Enlarged({ view }: { view: View }) {
  const lines = view.product.lines;
  if (!view.product.enlarged || !lines?.photo) return null;
  return (
    <section
      class="photo-enlarged"
      role="dialog"
      aria-modal="true"
      aria-label={lines.photoAlt}
      data-layer=""
    >
      <Image photo={lines.photo} alt={lines.photoAlt} look="photo-enlarged-image" />
      <button
        type="button"
        class="photo-enlarged-close"
        aria-label={texts.closePhoto}
        data-close=""
        onClick={view.product.closeEnlarged}
      >
        <Icon name="x" size="large" />
      </button>
    </section>
  );
}

export function Photo({ view, lines }: { view: View; lines: Lines }) {
  const { product } = view;
  return (
    <section class="product-photo">
      {lines.photo ? (
        <button
          type="button"
          class="product-photo-open"
          data-mark=""
          aria-label={lines.enlargeLabel}
          onClick={product.enlarge}
        >
          <Image photo={lines.photo} alt={lines.photoAlt} look="product-photo-image" />
        </button>
      ) : (
        <p class="product-photo-none">{texts.noPhoto}</p>
      )}
      {product.photoActions && <Actions view={view} actions={product.photoActions} />}
      {product.uploading && (
        <p class="product-muted" role="status">
          {product.uploading}
        </p>
      )}
      {product.photoSaid && (
        <p class="product-said" role="alert">
          {product.photoSaid}
        </p>
      )}
    </section>
  );
}
