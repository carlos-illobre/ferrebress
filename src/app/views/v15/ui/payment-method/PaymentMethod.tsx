// Un medio de pago con su color, el mismo en todas partes (00 · R11.10). La pieza no conoce los medios:
// toma el color de styles/payment-methods.css por el nombre que le da el modelo (`--<medio>` y
// `--<medio>-soft`). Apagado, dice el motivo corto a la vista y la ayuda larga en su «?» (payments.md,
// R5.7).
import type { ComponentChildren } from 'preact';
import { HelpQ } from '../help/HelpQ.tsx';
import './payment-method.css';

export type PaymentMethodProps = {
  // El nombre del medio en styles/payment-methods.css («cash», «transfer»…).
  method: string;
  label: string;
  amount?: ComponentChildren;
  selected?: boolean;
  onPick: () => void;
  // Por qué no se puede usar: corto a la vista y largo en la ayuda.
  off?: { short: string; long?: string } | undefined;
  ok: string;
};

export function PaymentMethod(props: PaymentMethodProps) {
  const { method, label, amount, selected, onPick, off, ok } = props;
  return (
    <div
      class={selected ? 'pay-method is-selected' : 'pay-method'}
      style={{ '--pay': `var(--${method})`, '--pay-soft': `var(--${method}-soft)` }}
    >
      <button
        type="button"
        class="pay-pick"
        aria-pressed={!!selected}
        disabled={!!off}
        onClick={onPick}
      >
        <span class="pay-dot" aria-hidden="true" />
        <span class="pay-name">{label}</span>
        {amount !== undefined && <span class="pay-amount">{amount}</span>}
      </button>
      {off && (
        <span class="pay-off">
          {off.short}
          <HelpQ label={off.short} body={off.long} ok={ok} />
        </span>
      )}
    </div>
  );
}
