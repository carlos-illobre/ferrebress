// Las partes de la página del kit con los colores con significado (00 · R11.10,
// R11.11): los medios de pago de Cobrar junto a la acción principal, con la hoja de su familia, las señales
// (bien, aviso, mal), cada texto sobre cada fondo y los importes que tapa el ojo (00 · R1.13).
import { formatExact } from '@ferrebress/shared/money/format';
import { PayMethod, PayMethods } from '../charge/PayMethod.tsx';
import type { PayKind } from '../charge/pay-kind.ts';
import { Amount } from '../ui/amount/Amount.tsx';
import { Button } from '../ui/button/Button.tsx';
import { Pill } from '../ui/pill/Pill.tsx';
import { Stat, Stats } from '../ui/stat/Stat.tsx';
import { Part } from './Part.tsx';
import { none } from './sample.ts';
import '../charge/charge.css';

// Los medios de pago de la ferretería, cada uno con su color.
export const paymentMethods: readonly { kind: PayKind; label: string; tag?: string }[] = [
  { kind: 'cash', label: 'Efectivo' },
  { kind: 'transfer', label: 'Transferencia o QR' },
  { kind: 'debit', label: 'Débito', tag: '+5 %' },
  { kind: 'account', label: 'Cuenta corriente' },
];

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
      <PayMethods>
        {paymentMethods.map((one, index) => (
          <PayMethod key={one.kind} {...one} used={index === 0} onPick={none} />
        ))}
      </PayMethods>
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
      <Stats>
        <Stat label="Todos" value="12" icon="list" selected onPress={none} />
        <Stat label="Urgentes" value="3" tone="urgent" icon="clock" onPress={none} />
        <Stat label="Con error" value="1" tone="error" icon="circle-alert" onPress={none} />
        <Stat label="Listos" value="8" tone="success" icon="check" onPress={none} />
      </Stats>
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
