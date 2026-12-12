// La luz y la tarjeta de la conexión del menú de la computadora (maqueta, common/frame.js «La luz de
// conexión y lo pendiente»; 00 · R4.1; v15-components.md § 4.4): la luz al pie (`ConnLight`), con el color
// de su estado, y arriba de la persona la tarjeta (`StatusCard`) con dos líneas (`StatusLine`): la
// conexión, con su punto o la ruedita, y el vínculo con el celular, con el teléfono de latas (`CanPhone`),
// el aparato y lo que gasta. Cuándo se abre la tarjeta y qué dice cada línea lo da el modelo.
import type { ComponentChildren } from 'preact';
import { Icon } from '../../ui/icon/Icon.tsx';
import { Key } from '../../ui/key/Key.tsx';
import { Dot, type DotTone } from '../../ui/pill/Dot.tsx';

// La ruedita de la luz y de la línea mientras envía, con la medida que le pone la maqueta en línea.
const spinnerSize = (size: number) =>
  `width:${size}px;height:${size}px;border-width:2px;color:var(--urgent)`;

export type Lamp = { tone: DotTone; spinning?: boolean };

function LampDot({ lamp, size }: { lamp: Lamp; size: number }) {
  return lamp.spinning ? (
    <span class="spinner" style={spinnerSize(size)} aria-hidden="true" />
  ) : (
    <Dot tone={lamp.tone} />
  );
}

// El hilo del teléfono de latas dice el estado del vínculo (03 · R4.1): tenso, con un nudo, flojo o cortado.
export type CanLine = 'taut' | 'knot' | 'slack' | 'cut';
const lines: Record<CanLine, ComponentChildren> = {
  taut: <path d="M9 9H27" />,
  knot: (
    <>
      <path d="M9 9H27" />
      <circle cx="18" cy="9" r="2.2" fill="currentColor" />
    </>
  ),
  slack: <path d="M9 9Q18 17 27 9" />,
  cut: <path d="M9 9Q11.5 12.5 14 13.5M27 9Q24.5 12.5 22 13.5" />,
};

export function CanPhone({ tone, line, large }: { tone: DotTone; line: CanLine; large?: boolean }) {
  return (
    <svg
      class={large ? `can-phone ${tone} lg` : `can-phone ${tone}`}
      viewBox="0 0 36 18"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M2 4L9 6.5V11.5L2 14Z" fill="currentColor" fill-opacity=".22" />
      <path d="M34 4L27 6.5V11.5L34 14Z" fill="currentColor" fill-opacity=".22" />
      {lines[line]}
    </svg>
  );
}

export type StatusLineProps = {
  text: string;
  // El punto de la conexión, o el teléfono de latas del vínculo.
  lamp?: Lamp;
  can?: { tone: DotTone; line: CanLine };
  // Las líneas chicas: el aparato, o lo que pide hacer; y lo que gasta, aparte.
  sub?: string;
  meter?: string;
  red?: boolean;
  letter?: string | undefined;
  // Lo que abre (lo pendiente, el detalle del vínculo); sin él, la línea solo dice.
  onPress?: () => void;
};

export function StatusLine(props: StatusLineProps) {
  const { text, lamp, can, sub, meter, red, letter, onPress } = props;
  const inside = (
    <>
      {lamp && <LampDot lamp={lamp} size={10} />}
      {can && <CanPhone {...can} />}
      <span class="txt">
        {text}
        {sub && <small>{sub}</small>}
        {meter && <small class="meter-kb">{meter}</small>}
      </span>
      <Key letter={letter} scope="menu" />
    </>
  );
  const classes = red ? 'status-line is-red' : 'status-line';
  if (!onPress) return <div class={classes}>{inside}</div>;
  return (
    <button
      type="button"
      class={classes}
      {...(letter && { 'data-mark': '', 'data-key': letter })}
      onClick={onPress}
    >
      {inside}
    </button>
  );
}

// La tarjeta: se dibuja abierta, y entra con su animación (`card-in`) cada vez que se abre.
export function StatusCard({ label, children }: { label: string; children: ComponentChildren }) {
  return (
    <section class="status-card card-in" aria-label={label}>
      {children}
    </section>
  );
}

export type ConnLightProps = {
  lamp: Lamp;
  // El estado corto, que se ve solo con el menú angosto; el largo es su nombre.
  short: string;
  label: string;
  open: boolean;
  red?: boolean;
  letter?: string | undefined;
  onPress: () => void;
};

export function ConnLight(props: ConnLightProps) {
  const { lamp, short, label, open, red, letter } = props;
  const classes = ['conn-light', open && 'is-open', red && 'is-red'].filter(Boolean).join(' ');
  return (
    <button
      type="button"
      class={classes}
      aria-expanded={open}
      aria-label={label}
      data-tip={label}
      {...(letter && { 'data-mark': '', 'data-key': letter })}
      onClick={props.onPress}
    >
      <LampDot lamp={lamp} size={12} />
      <span class="light-txt">{short}</span>
      <Icon name={open ? 'chevron-down' : 'chevron-up'} size="s" />
      <Key letter={letter} scope="menu" />
    </button>
  );
}
