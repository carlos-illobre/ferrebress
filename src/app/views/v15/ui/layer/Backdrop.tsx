// El fondo velado detrás de un diálogo o una hoja (v15-components.md § 4.3, `div.backdrop`). Tocarlo
// cierra lo de encima solo si se puede cerrar así (`onTap`).
export function Backdrop({ shown, onTap }: { shown: boolean; onTap?: (() => void) | undefined }) {
  return <div class={shown ? 'backdrop is-in' : 'backdrop'} aria-hidden="true" onClick={onTap} />;
}
