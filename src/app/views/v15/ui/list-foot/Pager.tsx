// El paginado de la 1.5 (v15-components.md § 4.8): dos dibujos, como en la maqueta. En la computadora
// (block.css, desktop/audit-log) `.pager` con cuántas hay (`span.t-detail.pg-total`), el espacio y
// «Anterior» y «Siguiente» chicos con su flecha y la tecla que se ve siempre; en el celular
// (phone/audit-log, en la barra de abajo) los dos botones suaves con la flecha grande y, en el medio
// (`div.mid`), la página y cuántas hay, sin teclas (00 · R2). Los botones llevan `data-page`, así RePág y
// AvPág los tocan (la capa de la navegación, ADR-019). Qué página se pide lo decide el modelo.
import type { ComponentChildren } from 'preact';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { Icon } from '../icon/Icon.tsx';
import { Hint } from '../key/Hint.tsx';

export type PageTurn = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  // La tecla que se ve siempre en la computadora (RePág, AvPág).
  hint?: string | undefined;
};

export type PagerProps = {
  // El nombre del paginado para el lector de pantalla.
  label: string;
  // Lo de la computadora: «47 acciones · página 1 de 3».
  total: ComponentChildren;
  // Lo del celular: la página y cuántas hay.
  page: ComponentChildren;
  count: ComponentChildren;
  previous: PageTurn;
  next: PageTurn;
};

const arrow = { previous: 'chevron-left', next: 'chevron-right' } as const;

function Turn({ to, turn, phone }: { to: 'previous' | 'next'; turn: PageTurn; phone: boolean }) {
  const common = {
    type: 'button' as const,
    'data-page': to,
    disabled: turn.disabled,
    onClick: turn.onPress,
  };
  if (phone)
    return (
      <button {...common} class="btn btn-soft" aria-label={turn.label}>
        <Icon name={arrow[to]} size="l" />
      </button>
    );
  const icon = <Icon name={arrow[to]} size="s" />;
  return (
    <button {...common} class="btn sm">
      {to === 'previous' && icon}
      {turn.label}
      {turn.hint && <Hint>{turn.hint}</Hint>}
      {to === 'next' && icon}
    </button>
  );
}

export function Pager({ label, total, page, count, previous, next }: PagerProps) {
  const phone = useNarrow();
  return (
    <nav class="pager" aria-label={label}>
      {phone ? (
        <>
          <Turn to="previous" turn={previous} phone />
          <div class="mid">
            <b>{page}</b>
            <span>{count}</span>
          </div>
        </>
      ) : (
        <>
          <span class="t-detail pg-total">{total}</span>
          <span class="grow" />
          <Turn to="previous" turn={previous} phone={false} />
        </>
      )}
      <Turn to="next" turn={next} phone={phone} />
    </nav>
  );
}
