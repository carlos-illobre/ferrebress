// Un grupo del depósito con su cabecera (por proveedor, por sector; v15-components.md § 4.12): una tarjeta con
// lo suyo adentro, sin anidar tarjetas. Dos dibujos, el de cada hoja: en la computadora `section.dp-group >
// div.dp-group-head` con la tabla debajo (depot.css); en el celular `section.dp-group.card > div.dp-ghead`
// con los renglones debajo y, al pie, `div.dp-gfoot` (depot-phone.css), que la computadora no tiene. Lo de
// adelante (un avatar, la casilla de «Tildar todos»), lo de la derecha y lo de adentro lo arma la pantalla.
import type { ComponentChildren } from 'preact';
import { useNarrow } from '../../../platform/view/space/narrow.ts';

export type DepotGroupProps = {
  title: string;
  // La línea de abajo del título («3 un. para reclamar»).
  detail?: ComponentChildren;
  lead?: ComponentChildren;
  end?: ComponentChildren;
  children: ComponentChildren;
  // El pie del celular (llamar, «Armar pedido»).
  foot?: ComponentChildren;
};

const forms = {
  desk: { box: 'dp-group', head: 'dp-group-head', detail: 'quieter' },
  phone: { box: 'dp-group card', head: 'dp-ghead', detail: 't-detail' },
} as const;

export function DepotGroup({ title, detail, lead, end, children, foot }: DepotGroupProps) {
  const phone = useNarrow();
  const form = forms[phone ? 'phone' : 'desk'];
  return (
    <section class={form.box}>
      <div class={form.head}>
        {lead}
        <div class="grow">
          {/* biome-ignore lint/a11y/useSemanticElements: la maqueta lo dibuja con un div (como SectionHead). */}
          <div class="t-section" role="heading" aria-level={3}>
            {title}
          </div>
          {detail !== undefined && <div class={form.detail}>{detail}</div>}
        </div>
        {end}
      </div>
      {children}
      {phone && foot !== undefined && <div class="dp-gfoot">{foot}</div>}
    </section>
  );
}
