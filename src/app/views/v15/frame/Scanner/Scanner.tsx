// El lector de códigos de la computadora (maqueta, common/frame.js «El lector de códigos»; 03 · R9;
// v15-components.md § 4.3 y § 4.4): un diálogo que espera la lectura del celular vinculado. Arriba, lo que
// pasa con el celular (`reading`: leyendo; `waiting`, `paused`, `unlinked`: un aviso con lo que se puede
// hacer); abajo, la caja para tipear el código, que se manda con Enter; en el pie, «Cerrar». Lo que dice
// cada estado, lo tipeado y qué hace cada cosa lo da el modelo del lector.
import type { ComponentChildren } from 'preact';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Dialog } from '../../ui/dialog/Dialog.tsx';
import { Field } from '../../ui/field/Field.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import { Hint } from '../../ui/key/Hint.tsx';
import { Search } from '../../ui/search/Search.tsx';

export type ScannerState = 'reading' | 'waiting' | 'paused' | 'unlinked' | 'typing';

export type ScannerProps = {
  title: string;
  subtitle?: string | undefined;
  state: ScannerState;
  // Lo que dice el estado y, leyendo, la línea de abajo.
  says: string;
  line?: string | undefined;
  // Lo que se puede hacer desde el aviso: vincular el celular, reanudar.
  action?: { label: string; icon: IconName; onPress: () => void } | undefined;
  typing: {
    label: string;
    value: string;
    placeholder?: string | undefined;
    invalid?: string | undefined;
    onInput: (text: string) => void;
    onSend: () => void;
  };
  close: { label: string; onPress: () => void };
  // De corrido: lo último que leyó.
  log?: ComponentChildren;
};

// Leyendo: el cuadro verde con el código que se mueve, como en la maqueta (sus medidas van en línea).
const reading = {
  box: 'display:flex;gap:16px;align-items:center;padding:14px;border-radius:14px;background:var(--pine);color:var(--on-pine)',
  icon: 'position:relative;width:56px;height:56px;border-radius:14px;background:rgba(255,255,255,.12);display:grid;place-items:center',
  line: 'position:absolute;left:10px;right:10px;height:2px;background:var(--action);top:28px;border-radius:2px',
};

const notices: Record<Exclude<ScannerState, 'reading' | 'typing'>, [string, IconName]> = {
  waiting: ['notice urgent', 'smartphone'],
  paused: ['notice urgent scan-off', 'unlink'],
  unlinked: ['notice info', 'smartphone'],
};

function Visual({ state, says, line, action }: ScannerProps) {
  if (state === 'typing') return null;
  if (state === 'reading')
    return (
      <div style={reading.box}>
        <div style={reading.icon}>
          <Icon name="scan-barcode" size="l" />
          <span class="scan-line" style={reading.line} />
        </div>
        <div>
          <b style="font-size:16px">{says}</b>
          {line && <div style="opacity:.8;font-size:14px">{line}</div>}
        </div>
      </div>
    );
  const [classes, icon] = notices[state];
  return (
    <div class={classes} role="status">
      <Icon name={icon} />
      <div class="grow">
        {says}
        {action && (
          <div class="actions">
            <button type="button" class="btn sm" onClick={action.onPress}>
              <Icon name={action.icon} size="s" />
              {action.label}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function Scanner(props: ScannerProps) {
  const { typing, close } = props;
  return (
    <Dialog
      title={props.title}
      subtitle={props.subtitle}
      icon="scan-barcode"
      size="sm"
      onClose={close.onPress}
      foot={
        <>
          <span class="spacer" />
          <button type="button" class="btn" data-close="" onClick={close.onPress}>
            {close.label} <Hint>Esc</Hint>
          </button>
        </>
      }
    >
      <div style="display:grid;gap:14px">
        <Visual {...props} />
        <form
          onSubmit={(event) => {
            event.preventDefault();
            typing.onSend();
          }}
        >
          <Field label={typing.label} group error={typing.invalid}>
            <Search
              label={typing.label}
              value={typing.value}
              placeholder={typing.placeholder}
              icon="scan-barcode"
              hint="Enter"
              onInput={typing.onInput}
            />
          </Field>
        </form>
        {props.log !== undefined && (
          <div class="scan-log t-detail" aria-live="polite">
            {props.log}
          </div>
        )}
      </div>
    </Dialog>
  );
}
