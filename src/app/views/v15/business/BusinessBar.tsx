// La barra del período de Negocio en la computadora (14 · R10.1; v15-components.md § 4.9 y § 4.12;
// business.css «.biz-bar»): arriba de todo, vale para las seis pestañas. Los períodos en un `Segmented` y
// contra qué se compara (`span.against`, con su «?»); o el período fijo de una pestaña que no lo elige
// (`span.fixed-note`); o lo que la pestaña pone en su lugar (el mes del contador); y, a la derecha, lo que
// la pestaña sume. En el celular la barra es `PeriodBar`, del kit.
import type { ComponentChildren } from 'preact';
import { addShapes, Icon } from '../ui/icon/Icon.tsx';
import { linkShapes } from '../ui/icon/link-shapes.tsx';
import type { PeriodChoice } from '../ui/kpi/PeriodBar.tsx';
import { Segmented } from '../ui/segmented/Segmented.tsx';

addShapes({ calendar: linkShapes.calendar });

export type BusinessBarProps<T> = PeriodChoice<T> & { end?: ComponentChildren };

function Periods<T extends string>(props: PeriodChoice<T>) {
  if ('left' in props) return <>{props.left}</>;
  if ('fixed' in props)
    return (
      <span class="fixed-note">
        <Icon name="calendar" size="s" />
        {props.fixed}
      </span>
    );
  return (
    <>
      <Segmented options={props.options} onChoose={props.onChoose} />
      {props.against !== undefined && <span class="against">{props.against}</span>}
    </>
  );
}

export function BusinessBar<T extends string>(props: BusinessBarProps<T>) {
  return (
    <div class="biz-bar">
      <Periods {...props} />
      {props.end}
    </div>
  );
}
