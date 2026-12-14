// Negocio calculando sus números (00 · R7.3; 14; v15-components.md § 4.12): lo que se está haciendo, con la
// ruedita, y el lugar de los números y de las tarjetas mientras cargan. Dos dibujos, el de cada hoja: en la
// computadora `div.loading-note` con cuánto falta (`meter`), cuatro `sk-kpi` y dos `sk-card` (business.css);
// en el celular `div.bz-loading` y los bloques con las medidas que la maqueta les pone en línea. El texto y
// cuánto va (de 0 a 1) los da el modelo.
import { useNarrow } from '../../../platform/view/space/narrow.ts';
import { Meter } from '../ui/figure/Meter.tsx';
import { Skeleton } from '../ui/loading/Skeleton.tsx';
import { Spinner } from '../ui/loading/Spinner.tsx';

export type BusinessLoadingProps = { text: string; part: number };

const card = { height: '220px', borderRadius: '16px', marginTop: '12px' };

function Block({ look }: { look: 'sk-kpi' | 'sk-card' }) {
  return <div class={`skeleton ${look}`} aria-hidden="true" />;
}

export function BusinessLoading({ text, part }: BusinessLoadingProps) {
  if (useNarrow())
    return (
      <>
        <div class="bz-loading" role="status">
          <Spinner />
          <span class="grow">{text}</span>
        </div>
        <div class="kpis">
          <Skeleton height="118px" radius="16px" />
          <Skeleton height="118px" radius="16px" />
        </div>
        <div class="skeleton" style={card} aria-hidden="true" />
      </>
    );
  return (
    <>
      <div class="loading-note" role="status">
        <Spinner />
        <span class="grow">{text}</span>
        <Meter part={part} inline />
      </div>
      <div class="kpis">
        <Block look="sk-kpi" />
        <Block look="sk-kpi" />
        <Block look="sk-kpi" />
        <Block look="sk-kpi" />
      </div>
      <div class="grid-2">
        <Block look="sk-card" />
        <Block look="sk-card" />
      </div>
    </>
  );
}
