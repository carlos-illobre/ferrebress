// Un producto en «Ver qué cambia» de una lista de precios del celular (maqueta, lists.css «.rv-row»;
// phone/price-list-review; v15-components.md § 4.12, la familia de las listas): un renglón del celular
// (`div.item.rv-row`) con el código chico, la descripción en dos líneas con la marca (`span.brd`) y sus
// pastillas; a la derecha el costo nuevo, que se toca para ver su cuenta (`button.cost-btn`, con los
// dólares abajo si los hay), el de antes tachado (`span.was.num`) y cuánto cambió (`ReviewChange`) o una
// pastilla. El que hay que revisar lleva su raya (`is-review`). La fila que no se leyó lleva el porqué
// (`detail`) en lugar de la marca. `ReviewGroup` es el título de cada grupo (`div.rv-group`, en rojo el de
// revisar). Qué cambió y cuánto lo dice el modelo.
import type { ComponentChildren } from 'preact';
import { classes } from '../ui/classes.ts';

export type ReviewRowProps = {
  code: ComponentChildren;
  name: ComponentChildren;
  brand?: ComponentChildren;
  // Por qué no se leyó, en lugar de la marca.
  detail?: ComponentChildren;
  pills?: ComponentChildren;
  // El costo nuevo (`CostButton`) o «—».
  cost?: ComponentChildren;
  was?: ComponentChildren;
  // Cuánto cambió, o la pastilla de nuevo o de baja.
  change?: ComponentChildren;
  review?: boolean | undefined;
};

function End(props: ReviewRowProps) {
  if (props.cost === undefined && props.change === undefined) return null;
  return (
    <div class="end">
      {props.cost}
      {props.was !== undefined && <span class="was num">{props.was}</span>}
      {props.change}
    </div>
  );
}

export function ReviewRow(props: ReviewRowProps) {
  const brand = props.brand !== undefined;
  return (
    <div class={classes('item rv-row', props.review && 'is-review')}>
      <div class="main">
        <span class="code">{props.code}</span>
        <div class={brand ? 't-row clamp-2' : 't-row'}>
          {props.name}
          {brand && (
            <>
              {' '}
              <span class="brd">· {props.brand}</span>
            </>
          )}
        </div>
        {props.detail !== undefined && <div class="t-detail">{props.detail}</div>}
        {props.pills !== undefined && <div class="pills">{props.pills}</div>}
      </div>
      <End {...props} />
    </div>
  );
}

// El costo que se toca para ver de dónde sale (`button.cost-btn`), con los dólares abajo si los hay.
export function CostButton(props: {
  value: ComponentChildren;
  usd?: ComponentChildren;
  label: string;
  onPress: () => void;
}) {
  return (
    <button type="button" class="cost-btn" aria-label={props.label} onClick={props.onPress}>
      <b class="num">{props.value}</b>
      {props.usd !== undefined && <span class="usd">{props.usd}</span>}
    </button>
  );
}

// Cuánto cambió el costo (`span.chg`): en rojo si subió, en verde si bajó.
export function ReviewChange({ children, up }: { children: string; up: boolean }) {
  return <span class={`chg ${up ? 'up' : 'down'}`}>{children}</span>;
}

export function ReviewGroup({ children, review }: { children: string; review?: boolean }) {
  return <div class={classes('rv-group', review && 'review')}>{children}</div>;
}
