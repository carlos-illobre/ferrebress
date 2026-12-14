// La cantidad de un renglón del depósito, grande porque es lo que se busca (v15-components.md § 4.12), con
// lo de abajo («ya se cerró 1 un.», «mín. 10 un.»). Dos dibujos, el de cada hoja: en la computadora
// `span.dp-qty.num` y `small.quieter` (depot.css); en el celular `b.dp-q.num` y `small`, dentro del `end` del
// renglón (depot-phone.css). La cantidad llega escrita, con su unidad.
import type { ComponentChildren } from 'preact';
import { useNarrow } from '../../../platform/view/space/narrow.ts';

const block = { display: 'block' };

export function DepotQty({ value, sub }: { value: string; sub?: ComponentChildren }) {
  if (useNarrow())
    return (
      <>
        <b class="dp-q num">{value}</b>
        {sub !== undefined && <small>{sub}</small>}
      </>
    );
  return (
    <>
      <span class="dp-qty num">{value}</span>
      {sub !== undefined && (
        <small class="quieter" style={block}>
          {sub}
        </small>
      )}
    </>
  );
}
