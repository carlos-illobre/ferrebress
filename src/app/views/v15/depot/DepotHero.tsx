// El número protagonista del depósito con su rótulo: lo que se debe, lo que hay para comprar (v15-components.md
// § 4.12 y § 5, I1). Dos dibujos, el de cada hoja: en la computadora el rótulo (`div.t-label`) y el número
// (`div.dp-hero-n.num`) sueltos dentro de lo que los acomoda, o el chico (`span.dp-hero-n.sm`) en una
// fila; en el celular `div.dp-hero > div.t-label + div.n.num` (depot-phone.css). El número llega escrito.
import { useNarrow } from '../../../platform/view/space/narrow.ts';

export type DepotHeroProps = {
  value: string;
  label?: string | undefined;
  // El chico de una fila («17 para comprar»), en la computadora.
  small?: boolean;
};

export function DepotHero({ value, label, small }: DepotHeroProps) {
  const title = label !== undefined && <div class="t-label">{label}</div>;
  if (useNarrow())
    return (
      <div class="dp-hero">
        {title}
        <div class="n num">{value}</div>
      </div>
    );
  if (small) return <span class="dp-hero-n sm">{value}</span>;
  return (
    <>
      {title}
      <div class="dp-hero-n num">{value}</div>
    </>
  );
}
