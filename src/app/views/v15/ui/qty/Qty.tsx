// La cantidad de la 1.5 (maqueta, v15.css y phone.css «.qty»; v15-components.md § 4.6): `div.qty` con
// «menos», la caja del número, la unidad y «más»; en rojo si no vale y apagada si no se puede tocar.
// Los botones van solo si la pantalla los da. `inline` es el `span.qty` de una celda, sin botones. Avisa
// lo que se escribe, lo que quedó al salir y cada botón; cuánto vale lo decide el modelo.
import { classes } from '../classes.ts';
import { addShapes, Icon } from '../icon/Icon.tsx';
import { rolesShapes } from '../icon/roles-shapes.tsx';

addShapes({ minus: rolesShapes.minus, plus: rolesShapes.plus });

export type QtyStep = { label: string; onPress: () => void };

export type QtyProps = {
  value: string;
  label: string;
  onInput?: ((text: string) => void) | undefined;
  onBlur?: ((text: string) => void) | undefined;
  unit?: string | undefined;
  less?: QtyStep | undefined;
  more?: QtyStep | undefined;
  // El teclado del celular: solo números enteros, o con coma (el de siempre).
  inputMode?: 'numeric' | 'decimal';
  placeholder?: string | undefined;
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  inline?: boolean;
  className?: string | undefined;
};

type StepProps = {
  step: QtyStep | undefined;
  icon: 'minus' | 'plus';
  disabled: boolean | undefined;
};

function Step({ step, icon, disabled }: StepProps) {
  if (!step) return null;
  return (
    <button type="button" aria-label={step.label} disabled={disabled} onClick={step.onPress}>
      <Icon name={icon} size="s" />
    </button>
  );
}

export function Qty(props: QtyProps) {
  const Box = props.inline ? 'span' : 'div';
  return (
    <Box
      class={classes(
        'qty',
        props.invalid && 'is-invalid',
        props.disabled && 'is-disabled',
        props.className,
      )}
    >
      <Step step={props.less} icon="minus" disabled={props.disabled} />
      <input
        class="num"
        inputMode={props.inputMode ?? 'decimal'}
        value={props.value}
        placeholder={props.placeholder}
        aria-label={props.label}
        aria-invalid={props.invalid || undefined}
        readOnly={props.readOnly}
        disabled={props.disabled}
        onInput={(event) => props.onInput?.(event.currentTarget.value)}
        onBlur={(event) => props.onBlur?.(event.currentTarget.value)}
      />
      {props.unit && <span class="unit">{props.unit}</span>}
      <Step step={props.more} icon="plus" disabled={props.disabled} />
    </Box>
  );
}
