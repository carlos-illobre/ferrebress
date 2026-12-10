// La ayuda «?» (Zócalo 00 · R3.2): al lado de lo que explica, dice la forma larga del texto, la misma
// en la computadora y en el celular. En la computadora abre un globo que se cierra con otro toque o
// tocando afuera; en el celular, una hoja con «Entendido». La «?» no lleva letra fija (13 · R3.1). Sin
// forma larga no hay «?» (R3.4): lo que se explica solo no lleva ayuda.
import { useId, useState } from 'preact/hooks';
import { isPhone } from '../../../../platform/view/device.ts';
import { useOutside } from '../../../../platform/view/page.ts';
import { Sheet } from '../sheet/Sheet.tsx';
import './help.css';

export type HelpProps = {
  // Lo que explica, en su forma corta: nombra la «?» y titula la hoja.
  label: string;
  // La forma larga, ya resuelta por el modelo (con o sin teclas).
  text: string | undefined;
  // El botón que cierra la hoja del celular («Entendido»).
  ok: string;
};

export function Help({ label, text, ok }: HelpProps) {
  const [open, setOpen] = useState(false); // vista: si el globo o la hoja están abiertos
  const id = useId();
  const phone = isPhone();
  const close = () => setOpen(false);
  useOutside(open && !phone, `[data-help="${id}"]`, close);
  if (!text) return null;
  return (
    <span class="help" data-help={id}>
      <button
        type="button"
        class={open ? 'help-q is-open' : 'help-q'}
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        ?
      </button>
      {open && !phone && (
        <span class="help-pop" role="tooltip">
          {text}
        </span>
      )}
      {open && phone && (
        <Sheet
          title={label}
          onClose={close}
          foot={
            <button type="button" class="help-ok" data-close="" onClick={close}>
              {ok}
            </button>
          }
        >
          <p class="help-body">{text}</p>
        </Sheet>
      )}
    </span>
  );
}
