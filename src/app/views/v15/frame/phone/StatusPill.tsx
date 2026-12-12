// Una de las dos pastillas de debajo del título del celular (maqueta, phone-frame.js `paintStatus`;
// 00 · R4.1; 03 · R4.1): el vínculo con la computadora (`link`, con el teléfono de latas) o la luz de la
// conexión (`conn`, solo si no está todo en línea), con su estado corto y, debajo, chico, lo que agrega.
// En ámbar o en rojo según lo pendiente. Con acción es un botón que abre su detalle; sin ella, solo dice.
import type { ComponentChildren } from 'preact';
import { classes } from '../../ui/classes.ts';

export type StatusPillProps = {
  status: 'link' | 'conn';
  tone?: 'amber' | 'red' | undefined;
  // Lo de adelante: el dibujo del vínculo, el punto de la luz o la ruedita.
  lead: ComponentChildren;
  text: string;
  small?: string | undefined;
  label?: string | undefined;
  onPress?: (() => void) | undefined;
};

export function StatusPill(props: StatusPillProps) {
  const inside = (
    <>
      {props.lead}
      <span>
        {props.text}
        {props.small && <small>{props.small}</small>}
      </span>
    </>
  );
  const shared = {
    class: classes('st-pill', props.tone && `is-${props.tone}`),
    'data-status': props.status,
    'aria-label': props.label,
  };
  return props.onPress ? (
    <button type="button" {...shared} onClick={props.onPress}>
      {inside}
    </button>
  ) : (
    <span role="status" {...shared}>
      {inside}
    </span>
  );
}

// La ruedita de la luz mientras envía, con la medida y el color que le pone la maqueta en línea.
const spinning = { width: '10px', height: '10px', borderWidth: '2px', color: 'var(--urgent)' };

export function LightLead({ tone, spins }: { tone: string; spins: boolean }) {
  return spins ? (
    <span class="spinner" style={spinning} aria-hidden="true" />
  ) : (
    <span class={`dot ${tone}`} aria-hidden="true" />
  );
}
