// Los medios de pago de Cobrar (maqueta, charge.css «.method»; v15-components.md § 4.12, la familia de
// Cobrar): los botones con el ícono del medio en su color (`span.sw`), el nombre, abajo lo que hace falta
// saber (`span.why`, con su «?» armada) y a la derecha lo que cambia el total (`span.tag`: «+5 %»,
// «Cuotas»). El que ya está en el cobro lleva `is-used`. El que no se puede elegir no es un botón: dice por
// qué y su «?» es lo único que se toca (`aria-disabled`, como la maqueta, que lo dibuja con un botón y la
// «?» adentro). En la computadora el nombre va en `span.mt` y lleva la letra con Alt; en el celular, en el
// `span` con su estilo en línea de la maqueta. Qué medios hay, cuál se usa y por qué uno no, lo dice el
// modelo. Reemplaza a `ui/payment-method`.
import type { ComponentChildren } from 'preact';
import { useNarrow } from '../../../platform/view/space/narrow.ts';
import { classes } from '../ui/classes.ts';
import { Icon } from '../ui/icon/Icon.tsx';
import { type Shortcut, ShortcutKey } from '../ui/key/ShortcutKey.tsx';
import { type PayKind, payLook } from './pay-kind.ts';

export type PayMethodProps = {
  kind: PayKind;
  label: string;
  // Lo de abajo del nombre: por qué no se puede, o hasta cuánto («Hasta $ 12.000»).
  why?: ComponentChildren;
  // La «?» de `why`, armada.
  help?: ComponentChildren;
  // Lo que cambia el total: «+5 %», «Cuotas».
  tag?: string | undefined;
  used?: boolean | undefined;
  // No se puede elegir: `why` dice por qué.
  off?: boolean | undefined;
  onPick: () => void;
  shortcut?: Shortcut | undefined;
};

function Name(props: PayMethodProps & { phone: boolean }) {
  const why = props.why !== undefined && (
    <span class="why">
      {props.why}
      {props.help !== undefined && ' '}
      {props.help}
    </span>
  );
  const name = (
    <>
      <span class="nm">{props.label}</span>
      {why}
    </>
  );
  if (props.phone) return <span style={{ minWidth: 0, flex: 1 }}>{name}</span>;
  return <span class="mt">{name}</span>;
}

export function PayMethod(props: PayMethodProps) {
  const phone = useNarrow();
  const look = payLook(props.kind);
  const shape = classes('method', look.kind, props.used && 'is-used');
  const inside = (
    <>
      <span class="sw">
        <Icon name={look.icon} />
      </span>
      <Name {...props} phone={phone} />
      {props.tag !== undefined && <span class="tag">{props.tag}</span>}
    </>
  );
  if (props.off)
    return (
      <div class={shape} aria-disabled="true">
        {inside}
      </div>
    );
  return (
    <button type="button" class={shape} aria-pressed={props.used === true} onClick={props.onPick}>
      {inside}
      {!phone && props.shortcut && <ShortcutKey {...props.shortcut} />}
    </button>
  );
}

// La grilla de los medios: tres por fila en la computadora (`div.methods`), dos en el celular
// (`div.ch-methods`).
export function PayMethods({ children }: { children: ComponentChildren }) {
  return <div class={useNarrow() ? 'ch-methods' : 'methods'}>{children}</div>;
}

// El título de los medios («Cómo paga») con su «?».
export function PayTitle({
  children,
  help,
}: {
  children: ComponentChildren;
  help?: ComponentChildren;
}) {
  return (
    <div class="t-label pay-title">
      {children}
      {help !== undefined && ' '}
      {help}
    </div>
  );
}
