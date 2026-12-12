// La ayuda «?» (00 · R3.2; v15-components.md § 4.2; maqueta, frame.js y phone-frame.js `FB.help`): el
// círculo chico al lado de lo que explica, que dice la forma larga del texto, la misma en la computadora y
// en el celular. En la computadora abre un globo al lado (`div.popover > div.help-pop`) que se cierra con
// otro toque, tocando afuera o con Esc; en el celular, una hoja con «Entendido». La «?» no lleva letra fija
// (21 · R3.1). Sin texto largo no hay «?» (R3.4): lo que se explica solo no lleva ayuda.
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { Icon } from '../icon/Icon.tsx';
import { Popover } from '../popover/Popover.tsx';
import { Sheet } from '../sheet/Sheet.tsx';

export type HelpQProps = {
  // Lo que explica, en su forma corta: nombra la «?» y, sin título, titula la hoja.
  label: string;
  // El título del globo y de la hoja.
  title?: string | undefined;
  // La forma larga, ya resuelta por el modelo (con o sin teclas): texto o párrafos.
  body: ComponentChildren | undefined;
  // El botón que cierra la hoja del celular («Entendido»).
  ok: string;
  // `lg`, más grande; `sm`, más chica.
  size?: 'lg' | 'sm' | undefined;
};

export function HelpQ({ label, title, body, ok, size }: HelpQProps) {
  // vista: la «?», mientras su globo o su hoja están abiertos
  const [anchor, setAnchor] = useState<HTMLElement>();
  const phone = useNarrow();
  const close = () => setAnchor(undefined);
  if (!body) return null;
  const classes = ['help-q', size, anchor && 'is-open'].filter(Boolean).join(' ');
  return (
    <>
      <button
        type="button"
        class={classes}
        aria-label={label}
        aria-expanded={anchor !== undefined}
        onClick={(event) => setAnchor(anchor ? undefined : event.currentTarget)}
      >
        ?
      </button>
      {anchor && !phone && (
        <Popover anchor={anchor} role="tooltip" onClose={close} width={300}>
          <div class="help-pop">
            {title && (
              <div class="help-title">
                <Icon name="circle-help" size="s" />
                {title}
              </div>
            )}
            <div class="help-body">{body}</div>
          </div>
        </Popover>
      )}
      {anchor && phone && (
        <Sheet
          title={title ?? label}
          icon="circle-help"
          onClose={close}
          foot={
            <button type="button" class="btn btn-soft block" data-close="" onClick={close}>
              {ok}
            </button>
          }
        >
          <div class="help-body">{body}</div>
        </Sheet>
      )}
    </>
  );
}
