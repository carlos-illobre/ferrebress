// Las partes de la página del kit con los colores con significado (00 · R11.10,
// R11.11): los cuatro medios de pago junto a la acción principal, las señales (bien, aviso, mal), cada
// texto sobre cada fondo y los importes que tapa el ojo (00 · R1.13).
import { formatExact } from '@ferrebress/shared/money/format';
import { Amount } from '../ui/amount/Amount.tsx';
import { Button } from '../ui/button/Button.tsx';
import { PaymentMethod } from '../ui/payment-method/PaymentMethod.tsx';
import { Pill } from '../ui/pill/Pill.tsx';
import { StatPills } from '../ui/stat-pill/StatPills.tsx';
import { Part } from './Part.tsx';
import { none, ok } from './sample.ts';

// Los medios de pago de la ferretería, cada uno con su color.
export const paymentMethods = [
  { method: 'cash', label: 'Efectivo' },
  { method: 'transfer', label: 'Transferencia' },
  { method: 'card', label: 'Tarjeta' },
  { method: 'account', label: 'Cuenta corriente' },
] as const;

const grounds = ['background', 'surface', 'sunken'] as const;
const inks = [
  { tone: 'ink', text: 'Texto' },
  { tone: 'text-2', text: 'Secundario' },
  { tone: 'text-3', text: 'Terciario' },
] as const;
const signals = [
  { tone: 'success', text: 'Salió bien' },
  { tone: 'urgent', text: 'Atención' },
  { tone: 'error', text: 'No se pudo' },
] as const;

export function ChargePart() {
  return (
    <Part name="Cobrar">
      <div class="kit-row">
        {paymentMethods.map((one, index) => (
          <PaymentMethod
            key={one.method}
            {...one}
            amount="$ 12.500"
            selected={index === 0}
            onPick={none}
            ok={ok}
          />
        ))}
      </div>
      <div class="kit-row">
        <Button doing="Cobrando" onPress={none} look="primary" icon="check" size="lg">
          Cobrar
        </Button>
        <Button doing="Anulando" onPress={none} look="danger">
          Anular
        </Button>
        <Button doing="Borrando" onPress={none} look="danger-strong" icon="trash-2">
          Borrar
        </Button>
      </div>
    </Part>
  );
}

export function SignalsPart() {
  return (
    <Part name="Señales">
      <StatPills
        label="Estados"
        filters={[
          { id: 'all', label: 'Todos', count: 12 },
          { id: 'urgent', label: 'Urgentes', count: 3, tone: 'urgent', icon: 'clock' },
          { id: 'error', label: 'Con error', count: 1, tone: 'error' },
          { id: 'success', label: 'Listos', count: 8, tone: 'success' },
        ]}
        selected="all"
        onPick={none}
      />
      <div class="kit-row">
        <Pill tone="outline" icon="cloud-off" className="unsent">
          Sin mandar
        </Pill>
        <Pill tone="urgent" size="sm" icon="hourglass" className="in-review">
          En revisión
        </Pill>
      </div>
    </Part>
  );
}

export function GroundsPart() {
  return (
    <Part name="Fondos">
      {grounds.map((ground) => (
        <div key={ground} class={`kit-ground on-${ground}`}>
          {[...inks, ...signals].map((one) => (
            <span key={one.tone} class={`tone-${one.tone}`}>
              {one.text}
            </span>
          ))}
        </div>
      ))}
      <div class="kit-row">
        {signals.map((signal) => (
          <span key={signal.tone} class={`kit-soft soft-${signal.tone}`}>
            {signal.text}
          </span>
        ))}
        <span class="kit-soft soft-action">Lo elegido</span>
      </div>
    </Part>
  );
}

export function AmountsPart() {
  return (
    <Part name="Importes">
      <div class="kit-row">
        <span>
          Precio <Amount amount={{ cents: 1250000n, sensitive: false }} format={formatExact} />
        </span>
        <span>
          Costo <Amount amount={{ cents: 830000n, sensitive: true }} format={formatExact} />
        </span>
        <span>
          Ganancia{' '}
          <Amount amount={{ cents: 420000n, sensitive: true }} format={formatExact} private />
        </span>
      </div>
    </Part>
  );
}
