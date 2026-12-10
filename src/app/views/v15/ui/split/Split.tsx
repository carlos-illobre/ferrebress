// La pantalla dividida de la 1.5 (Productos, Stock): la lista a la izquierda y la ficha de lo elegido al
// costado, que se cambia al elegir otra fila; sin nada elegido, lo que el modelo dice («Elegí un
// producto»). En el celular la ficha no va al costado: la pantalla la abre en una hoja.
import type { ComponentChildren } from 'preact';
import './split.css';

export type SplitProps = {
  list: ComponentChildren;
  // La ficha de lo elegido, o nada.
  card: ComponentChildren;
  // Lo que se ve al costado sin nada elegido.
  none: ComponentChildren;
  // El nombre de la ficha, para quien no ve la pantalla.
  cardLabel: string;
};

export function Split({ list, card, none, cardLabel }: SplitProps) {
  const chosen = card !== undefined && card !== null && card !== false;
  return (
    <div class="split">
      <div class="split-list">{list}</div>
      <aside class={chosen ? 'split-card' : 'split-card is-empty'} aria-label={cardLabel}>
        {chosen ? card : none}
      </aside>
    </div>
  );
}
