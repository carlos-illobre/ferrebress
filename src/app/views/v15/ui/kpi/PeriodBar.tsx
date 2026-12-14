// La barra del período de Negocio en el celular (14; v15-components.md § 4.9; phone.css «La barra del
// período»): `div.period-bar` con los períodos en un `Segmented` de todo el ancho (`period-seg`) y contra
// qué se compara abajo (`period-against`), o el período fijo de una pestaña que no lo elige
// (`period-fixed`), o lo que la pestaña pone en su lugar (el mes que se pasa); al pie, de qué hora son los
// números (`period-stamp`). En la computadora la barra es de la familia (business.css), no esta pieza.
import type { ComponentChildren } from 'preact';
import { addShapes, Icon } from '../icon/Icon.tsx';
import { linkShapes } from '../icon/link-shapes.tsx';
import { type Segment, Segmented } from '../segmented/Segmented.tsx';

addShapes({ calendar: linkShapes.calendar });

// Los períodos para elegir y contra qué se compara; o el período fijo de una pestaña que no lo elige
// («Diciembre de 2026»); o lo que la pestaña pone en su lugar. La barra de la computadora (`BusinessBar`, de
// la familia de Negocio) elige lo mismo.
export type PeriodChoice<T> =
  | { options: readonly Segment<T>[]; onChoose: (value: T) => void; against?: ComponentChildren }
  | { fixed: string }
  | { left: ComponentChildren };

export type PeriodBarProps<T> = PeriodChoice<T> & { stamp?: string | undefined };

function Periods<T extends string>(props: PeriodChoice<T>) {
  if ('left' in props) return <>{props.left}</>;
  if ('fixed' in props)
    return (
      <div class="period-fixed">
        <Icon name="calendar" size="s" />
        {props.fixed}
      </div>
    );
  return (
    <>
      <Segmented block className="period-seg" options={props.options} onChoose={props.onChoose} />
      {props.against && <div class="period-against">{props.against}</div>}
    </>
  );
}

export function PeriodBar<T extends string>(props: PeriodBarProps<T>) {
  return (
    <div class="period-bar">
      <Periods {...props} />
      {props.stamp && (
        <div class="period-stamp">
          <Icon name="clock" size="s" />
          {props.stamp}
        </div>
      )}
    </div>
  );
}
