// La fila de un ajuste de la 1.5 (maqueta, block.css «.setting»; v15-components.md § 4.10), con las dos
// formas de la maqueta:
// - la de Administración: `div.setting > div.s-name` (el nombre y su «?»), `div.s-what` (lo que es, vacío
//   si no dice nada), `div.s-ctl` (el rango, `span.s-range`, y el control a la derecha, en dos renglones) y
//   `div.s-msg` (lo que no vale, en el lugar);
// - `stacked`, la de IA: sin `s-what`, con el control debajo del nombre y el rango después.
// Lo de abajo de todo (`below`: los recargos, las cuotas) ocupa el ancho. La «?» llega armada. En el
// celular, la misma fila con las medidas de phone.css. Avisa lo que avisa su control, que da la pantalla.
// Con `mark`, la recorren ↑ ↓.
import type { ComponentChildren } from 'preact';
import { classes } from '../classes.ts';
import { Icon } from '../icon/Icon.tsx';

export type SettingRowProps = {
  name: ComponentChildren;
  help?: ComponentChildren;
  what?: ComponentChildren;
  // Lo que puede valer, corto («7 a 730 días»).
  range?: string | undefined;
  children: ComponentChildren;
  error?: string | undefined;
  stacked?: boolean;
  // Sin el permiso para cambiarlo: se ve y no se toca.
  readOnly?: boolean;
  // Recién guardado: la fila se ilumina una vez.
  saved?: boolean;
  below?: ComponentChildren;
  // La recorren ↑ ↓ (la navegación del teclado, `data-mark`).
  mark?: boolean;
};

function Range({ range }: { range: string | undefined }) {
  return range ? <span class="s-range">{range}</span> : null;
}

export function SettingRow(props: SettingRowProps) {
  const { stacked, range } = props;
  return (
    <div
      class={classes('setting', props.readOnly && 'is-readonly', props.saved && 'saved-flash')}
      data-mark={props.mark ? '' : undefined}
    >
      <div class="s-name">
        {props.name}
        {props.help}
      </div>
      {!stacked && <div class="s-what">{props.what}</div>}
      <div class="s-ctl" style={stacked ? 'grid-row:auto;grid-column:1' : undefined}>
        {!stacked && <Range range={range} />}
        {props.children}
        {stacked && <Range range={range} />}
      </div>
      <div class="s-msg">
        {props.error && (
          <div class="error-text">
            <Icon name="circle-alert" size="s" />
            {props.error}
          </div>
        )}
      </div>
      {props.below}
    </div>
  );
}
