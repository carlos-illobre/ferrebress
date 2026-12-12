// La cabecera de un diálogo, una hoja lateral o una hoja del celular (v15-components.md § 4.3): el ícono
// con su tono, el título y la línea chica, y la cruz que cierra, que es lo que hace Esc (`data-close`,
// 21 · R2.6). Sin `onClose`, no se cierra así: lo cierran sus botones.
import type { HTMLAttributes } from 'preact';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Icon } from '../icon/Icon.tsx';
import { useLayers } from './LayerRoot.tsx';

// El tono del ícono, con los nombres de la maqueta; sin tono, el de la marca.
export type HeadTone = 'error' | 'urgent' | 'action' | 'success';

export type HeadProps = {
  title: string;
  subtitle?: string | undefined;
  icon?: IconName | undefined;
  tone?: HeadTone | undefined;
  // Cerrar sin hacer nada: con la cruz, Esc, tocar afuera o, en el celular, bajándola.
  onClose?: (() => void) | undefined;
};

// `grab`: en la hoja del celular, lo que la baja con el dedo desde la cabecera.
type LayerHeadProps = HeadProps & {
  kind: 'dialog' | 'sheet';
  grab?: HTMLAttributes<HTMLDivElement> | undefined;
};

export function LayerHead({ kind, grab, ...head }: LayerHeadProps) {
  const { title, subtitle, icon, tone, onClose } = head;
  const { closeLabel } = useLayers();
  return (
    <div class={`${kind}-head`} {...grab}>
      {icon && (
        <div class={tone ? `head-icon ${tone}` : 'head-icon'}>
          <Icon name={icon} />
        </div>
      )}
      <div class="titles">
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {onClose && (
        <button
          type="button"
          class="close-x"
          aria-label={closeLabel}
          data-close=""
          onClick={onClose}
        >
          <Icon name="x" size={kind === 'sheet' ? 's' : undefined} />
        </button>
      )}
    </div>
  );
}
