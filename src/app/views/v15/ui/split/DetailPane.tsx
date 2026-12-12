// El detalle de lo elegido al costado de una lista de la 1.5, en la computadora (v15-components.md § 4.10
// y § 5, I4), con las dos formas de la maqueta (`look`), cada una con sus clases tal cual:
// - `pane` (block.css: Quién hizo qué, Anomalías, Lectores): `aside.detail-pane` con `div.dp-head` (el
//   ícono del tipo, el título y su línea, y lo de la derecha), `div.dp-body` y `div.dp-foot`. Al cambiar de
//   elegido, la cabecera y el cuerpo entran de nuevo con `dp-swap`; sin nada elegido, el vacío a todo el alto.
// - `card` (la hoja de Ventas y Clientes): `aside.card.raised.detail` con `div.detail-head` (`div.top` con el
//   título y lo de la derecha, y lo demás de la cabecera), `div.detail-body` y `div.detail-foot`, que entran
//   con `enter` cada vez; sin nada elegido, `div.detail-empty`.
// Lo que se ve y lo que hace cada botón lo da la pantalla; el detalle avisa solo lo que se lee
// (`aria-live`), como la maqueta.
import type { ComponentChildren } from 'preact';
import { useRef } from 'preact/hooks';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Empty } from '../empty/Empty.tsx';
import { Icon } from '../icon/Icon.tsx';

export type Detail = {
  // Qué es lo elegido: al cambiar, vuelve a entrar.
  id: string;
  title: ComponentChildren;
  line?: ComponentChildren;
  // En `pane`, el ícono del tipo (`span.type-ico.lg`).
  lead?: ComponentChildren;
  // A la derecha del título: una pastilla, el total.
  end?: ComponentChildren;
  // En `card`, lo demás de la cabecera (el cliente, los números).
  more?: ComponentChildren;
  body: ComponentChildren;
  foot?: ComponentChildren;
};

export type DetailPaneProps = {
  look: 'pane' | 'card';
  // Sin nada elegido: el ícono y lo que dice.
  empty: { icon: IconName; text: string };
  shown?: Detail | undefined;
  // Su nombre, para el lector de pantalla.
  label?: string | undefined;
};

// Si lo elegido ya cambió desde que se abrió: la maqueta anima el cambio, no la primera vez.
function useSwapped(id: string | undefined) {
  const first = useRef(id); // vista: lo elegido al abrir
  const swapped = useRef(false); // vista: si cambió una vez
  if (id !== first.current) swapped.current = true;
  return swapped.current;
}

function Pane({ shown, swap }: { shown: Detail; swap: boolean }) {
  const entering = swap ? ' dp-swap' : '';
  return (
    <>
      <div class={`dp-head${entering}`} key={`head-${shown.id}`}>
        {shown.lead}
        <div style="flex:1;min-width:0">
          <div class="t-row">{shown.title}</div>
          {shown.line !== undefined && <div class="t-detail">{shown.line}</div>}
        </div>
        {shown.end}
      </div>
      <div class={`dp-body${entering}`} key={`body-${shown.id}`}>
        {shown.body}
      </div>
      {shown.foot !== undefined && <div class="dp-foot">{shown.foot}</div>}
    </>
  );
}

function Card({ shown }: { shown: Detail }) {
  return (
    <>
      <div class="detail-head enter" key={`head-${shown.id}`}>
        <div class="top">
          <div class="grow">
            <h2 class="t-section" style="margin:0">
              {shown.title}
            </h2>
            {shown.line !== undefined && <div class="t-detail">{shown.line}</div>}
          </div>
          {shown.end}
        </div>
        {shown.more}
      </div>
      <div class="detail-body enter" key={`body-${shown.id}`}>
        {shown.body}
      </div>
      {shown.foot !== undefined && <div class="detail-foot">{shown.foot}</div>}
    </>
  );
}

function Nothing({ look, empty }: Pick<DetailPaneProps, 'look' | 'empty'>) {
  if (look === 'pane') return <Empty fill icon={empty.icon} title={empty.text} />;
  return (
    <div class="detail-empty">
      <div>
        <Icon name={empty.icon} size="xl" />
        <p class="t-body">{empty.text}</p>
      </div>
    </div>
  );
}

export function DetailPane({ look, empty, shown, label }: DetailPaneProps) {
  const swap = useSwapped(shown?.id);
  const pane = look === 'pane';
  let inside = <Nothing look={look} empty={empty} />;
  if (shown) inside = pane ? <Pane shown={shown} swap={swap} /> : <Card shown={shown} />;
  return (
    <aside
      class={pane ? 'detail-pane' : 'card raised detail'}
      aria-live="polite"
      aria-label={label}
    >
      {inside}
    </aside>
  );
}
