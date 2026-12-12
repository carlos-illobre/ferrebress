// La hoja de una cantidad, del celular (v15-components.md § 4.3; maqueta, phone-frame.js `FB.askQty`): lo
// de arriba, el número grande con su unidad, el error en el lugar y la ayuda, la cuenta que sale de lo
// escrito y, al pie, «Cancelar» y la acción, grande. Lo que se escribe se avisa al modelo, que dice si hay
// un error, la cuenta y el texto del botón; la acción no cierra la hoja: lo decide el modelo.
import type { ComponentChildren } from 'preact';
import { useId } from 'preact/hooks';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Icon } from '../icon/Icon.tsx';
import type { HeadTone } from '../layer/LayerHead.tsx';
import { Sheet } from './Sheet.tsx';

export type AskQtyProps = {
  title: string;
  subtitle?: string | undefined;
  icon?: IconName | undefined;
  tone?: HeadTone | undefined;
  // Lo de arriba del número.
  top?: ComponentChildren;
  label: string;
  unit: string;
  // Sin decimales (las unidades): el teclado del celular, solo con números.
  whole?: boolean | undefined;
  value: string;
  placeholder?: string | undefined;
  onInput: (value: string) => void;
  error?: string | undefined;
  help?: string | undefined;
  // La cuenta que sale de lo escrito, y lo de abajo.
  calc?: ComponentChildren;
  extra?: ComponentChildren;
  ok: string;
  cancel: string;
  onOk: () => void;
  onClose: () => void;
};

function Foot({ ok, cancel, onOk, onClose }: AskQtyProps) {
  return (
    <>
      <button type="button" class="btn btn-plain" data-close="" onClick={onClose}>
        {cancel}
      </button>
      <button type="button" class="btn btn-primary lg" data-primary="" onClick={onOk}>
        <Icon name="check" />
        <span>{ok}</span>
      </button>
    </>
  );
}

export function AskQty(props: AskQtyProps) {
  const { title, subtitle, icon = 'hash', tone, top, label, unit, error, help } = props;
  const id = useId();
  return (
    <Sheet
      title={title}
      subtitle={subtitle}
      icon={icon}
      tone={tone}
      onClose={props.onClose}
      foot={<Foot {...props} />}
    >
      <div class="stack-lg">
        {top}
        <div class="field">
          <label for={id}>{label}</label>
          <div class="qty-big">
            <input
              id={id}
              class={error ? 'input num is-invalid' : 'input num'}
              inputMode={props.whole ? 'numeric' : 'decimal'}
              enterkeyhint="done"
              autocomplete="off"
              placeholder={props.placeholder}
              value={props.value}
              aria-invalid={error !== undefined}
              onInput={(event) => props.onInput(event.currentTarget.value)}
            />
            <span class="unit">{unit}</span>
          </div>
          {error && (
            <div class="error-text" role="alert">
              <Icon name="circle-alert" size="s" />
              {error}
            </div>
          )}
          {help && <div class="help">{help}</div>}
        </div>
        <div>{props.calc}</div>
        {props.extra}
      </div>
    </Sheet>
  );
}
