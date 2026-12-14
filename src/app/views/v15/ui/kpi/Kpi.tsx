// Los números de Negocio (14; v15-components.md § 4.9 y § 5, I6): `div.kpis` con un `Kpi` por número. El
// rótulo con su ícono, el número que dice de dónde sale (`Explain`, 00 · R8.1), lo de al lado (`small`),
// lo de abajo (`k-sub`) y las comparaciones (`Compare`). Dos dibujos, cada uno el de su hoja: en la
// computadora (business.css) el número va en `span.k-value` y la tarjeta que lleva a otra pestaña lo hace
// desde la flecha de su título (`button.go`), que la tapa entera (`cover.css`): la tarjeta y el número van
// separados, sin un botón dentro de otro, y se ve como el `button.kpi` de la maqueta; en el celular
// (phone.css) el número es el botón (`button.k-value.num`) y lo que lleva a otra pestaña es `button.k-go`,
// abajo. Qué número, con qué tono y adónde lleva lo decide el modelo.
import type { ComponentChildren } from 'preact';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { classes } from '../classes.ts';
import type { CalcProps } from '../explain/Calc.tsx';
import { Explain } from '../explain/Explain.tsx';
import { Icon } from '../icon/Icon.tsx';
import { Compare, type Comparison } from './Compare.tsx';
import './cover.css';

export type KpiProps = {
  label: string;
  icon?: IconName | undefined;
  // El número, como se ve.
  value: ComponentChildren;
  // Lo de al lado del número («34 sin contar») y lo de abajo.
  small?: ComponentChildren;
  sub?: ComponentChildren;
  tone?: 'urgent' | 'error' | 'success' | undefined;
  // Lo que va aparte (la raya cortada); `wide` ocupa las dos columnas del celular.
  apart?: boolean;
  wide?: boolean;
  // La cuenta que abre el número; sin ella, el número no se toca.
  explain?: (CalcProps & { label?: string | undefined }) | undefined;
  compare?: readonly Comparison[] | undefined;
  // La «?» del rótulo, de la computadora: el porqué de lo que va aparte.
  help?: ComponentChildren;
  // Lo que lleva a otra pestaña; `label` es el texto del botón del celular («Ventas») y el nombre de la
  // flecha de la computadora.
  go?: { label: string; onPress: () => void } | undefined;
};

export function Kpis(props: { children: ComponentChildren; columns?: number | undefined }) {
  const columns = props.columns && `grid-template-columns:repeat(${props.columns},minmax(0,1fr))`;
  return (
    <div class="kpis" style={columns || undefined}>
      {props.children}
    </div>
  );
}

function Value({ value, small, explain, phone }: KpiProps & { phone: boolean }) {
  const aside = small !== undefined && <small>{small}</small>;
  if (phone && explain)
    return (
      <Explain {...explain} className="k-value num">
        <span class="explain">{value}</span>
        {aside}
      </Explain>
    );
  if (phone)
    return (
      <span class="k-value num">
        <span>{value}</span>
        {aside}
      </span>
    );
  return (
    <span class="k-value">
      {explain ? <Explain {...explain}>{value}</Explain> : <span class="num">{value}</span>}
      {aside}
    </span>
  );
}

function Content(props: KpiProps & { phone: boolean }) {
  return (
    <>
      <span class="k-label">
        {props.icon && <Icon name={props.icon} size="s" />}
        {props.label}
        {!props.phone && props.help && [' ', props.help]}
        {!props.phone && props.go && (
          <button
            type="button"
            class="go cover"
            aria-label={props.go.label}
            data-mark=""
            onClick={props.go.onPress}
          >
            <Icon name="chevron-right" size="s" />
          </button>
        )}
      </span>
      <Value {...props} />
      {props.sub !== undefined && <span class="k-sub">{props.sub}</span>}
      {props.compare && <Compare lines={props.compare} phone={props.phone} />}
    </>
  );
}

export function Kpi(props: KpiProps) {
  const phone = useNarrow();
  const { go } = props;
  const look = classes(
    'kpi',
    props.tone && `tone-${props.tone}`,
    props.apart && 'apart',
    phone && props.wide && 'wide',
    !phone && go && 'has-cover',
  );
  return (
    <div class={look}>
      <Content {...props} phone={phone} />
      {phone && go && (
        <button type="button" class="k-go" onClick={go.onPress}>
          {go.label}
          <Icon name="chevron-right" size="s" />
        </button>
      )}
    </div>
  );
}
