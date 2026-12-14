// Las muestras de la familia de Cobrar (C9b): los medios de pago con cada estado (el que se usa, el que
// cambia el total, el que no se puede y su porqué, el saldo a favor), el total con sus renglones y la
// factura, los pagos con el vuelto, las cuotas y «Quitar», y si cubren el total, como los dibuja la maqueta
// (`charge`, con su panel «Estados»). Se tocan: elegir un medio lo suma a los pagos de la muestra.
import { formatExact } from '@ferrebress/shared/money/format';
import { useState } from 'preact/hooks';
import { shortcutHints } from '../../../../../platform/view/shortcut-hints.ts';
import { useNarrow } from '../../../../../platform/view/space/narrow.ts';
import { ChargeTotal } from '../../../charge/ChargeTotal.tsx';
import { Change, Coverage } from '../../../charge/Coverage.tsx';
import { Pay } from '../../../charge/Pay.tsx';
import { PayMethod, PayMethods, PayTitle } from '../../../charge/PayMethod.tsx';
import type { PayKind } from '../../../charge/pay-kind.ts';
import { Button } from '../../../ui/button/Button.tsx';
import { Explain } from '../../../ui/explain/Explain.tsx';
import { InputGroup } from '../../../ui/field/InputGroup.tsx';
import { HelpQ } from '../../../ui/help/HelpQ.tsx';
import { Icon } from '../../../ui/icon/Icon.tsx';
import { Money } from '../../../ui/money/Money.tsx';
import { Segmented } from '../../../ui/segmented/Segmented.tsx';
import { none, ok } from '../../sample.ts';

const screen = 'showcase';
const hints = shortcutHints.get();
shortcutHints.set({
  ...hints,
  [screen]: { ...hints[screen], cash: 'E', debit: 'D', credit: 'C', transfer: 'T' },
});

const methods: readonly { kind: PayKind; label: string; tag?: string }[] = [
  { kind: 'cash', label: 'Efectivo' },
  { kind: 'debit', label: 'Débito', tag: '+5 %' },
  { kind: 'credit', label: 'Crédito', tag: 'Cuotas' },
  { kind: 'transfer', label: 'Transferencia o QR' },
];

const help = (
  <HelpQ
    label="Cómo se elige el medio"
    title="Cómo paga"
    body="Efectivo ya está elegido por todo el total: si paga así, solo cobrá."
    ok={ok}
  />
);

export function PayMethodSample() {
  // vista: los medios que la muestra tiene en el cobro.
  const [used, setUsed] = useState<readonly PayKind[]>(['cash']);
  const pick = (kind: PayKind) => () =>
    setUsed(used.includes(kind) ? used.filter((one) => one !== kind) : [...used, kind]);
  return (
    <div class="show-keys">
      <PayTitle help={help}>Cómo paga</PayTitle>
      <PayMethods>
        {methods.map((method) => (
          <PayMethod
            key={method.kind}
            {...method}
            used={used.includes(method.kind)}
            onPick={pick(method.kind)}
            shortcut={{ screen, command: method.kind }}
          />
        ))}
        <PayMethod
          kind="account"
          label="Cuenta corriente"
          off
          why="Elegí un cliente"
          help={
            <HelpQ
              label="Por qué"
              title="Cuenta corriente"
              body="Cuenta corriente necesita un cliente con la cuenta habilitada."
              ok={ok}
            />
          }
          onPick={none}
        />
        <PayMethod
          kind="balance"
          label="Saldo a favor"
          why="Hasta $ 12.000"
          used={used.includes('balance')}
          onPick={pick('balance')}
        />
      </PayMethods>
    </div>
  );
}

const calc = {
  title: 'Así se calcula',
  lines: [
    { label: 'Suma de los renglones', value: '$ 100.200' },
    { label: 'Redondeo', value: '$ 800' },
  ],
  total: { label: 'Total a cobrar', value: '$ 101.000' },
};

export function ChargeTotalSample() {
  const phone = useNarrow();
  const total = (
    <Explain {...calc} className={phone ? 'big t-total' : 't-total'} label="Total a cobrar">
      <Money amount={{ cents: 10100000n, sensitive: false }} format={formatExact} big />
    </Explain>
  );
  const lines = [
    { label: 'Suma de los renglones', value: '$ 100.200' },
    { label: 'Recargo Débito 5 %', value: '$ 5.010', tone: 'sur' as const },
    { label: 'Redondeo', value: '$ 800' },
  ];
  return (
    <ChargeTotal
      label="Total a cobrar"
      total={total}
      lines={phone ? lines : [...lines, { label: 'Total', value: '$ 106.010', tone: 'tot' }]}
    >
      {!phone && (
        <div class="invoice-box">
          <div class="kind">
            <Icon name="file-text" />
            <span class="grow">
              <span class="t-row">Factura B</span>
              <span class="t-detail" style={{ display: 'block' }}>
                A consumidor final
              </span>
            </span>
            <Button doing="Pasando a Factura A" onPress={none} size="sm">
              Factura A
            </Button>
          </div>
        </div>
      )}
    </ChargeTotal>
  );
}

const amount = (label: string, value: string) => (
  <InputGroup affix="$" numeric inputMode="numeric" label={label} value={value} />
);

export function PaySample() {
  // vista: lo que escribió en «Paga con» y las cuotas elegidas en la muestra.
  const [tendered, setTendered] = useState('110.000');
  const [cuotas, setCuotas] = useState(3);
  const remove = (label: string) => (
    <Button doing="Quitando" onPress={none} look="plain" size="sm" icon="x" label={label} />
  );
  return (
    <div style={{ display: 'grid', gap: '8px' }}>
      <Pay
        kind="cash"
        label="Efectivo"
        amount={amount('Importe con Efectivo', '60.000')}
        remove={remove('Quitar Efectivo')}
      >
        <label for="showcase-tendered" style={{ fontWeight: 700, color: 'var(--ink)' }}>
          Paga con
        </label>
        <InputGroup
          affix="$"
          numeric
          inputMode="numeric"
          label="Paga con"
          placeholder="opcional"
          value={tendered}
          onInput={setTendered}
        />
        {tendered && <Change label="Vuelto" amount="$ 50.000" />}
      </Pay>
      <Pay
        kind="credit"
        label="Crédito"
        amount={amount('Importe con Crédito', '41.000')}
        remove={remove('Quitar Crédito')}
        fresh
      >
        <span>Cuotas</span>
        <Segmented
          options={[1, 3, 6].map((value) => ({
            value,
            label: value === 1 ? '1' : `${value} · ${value === 3 ? 10 : 20} %`,
            selected: value === cuotas,
          }))}
          onChoose={setCuotas}
        />
        <span>Recargo 10 % · $ 4.100</span>
      </Pay>
      <Pay kind="transfer" label="Transferencia o QR" amount={amount('Importe', '101.000')} />
    </div>
  );
}

export function CoverageSample() {
  return (
    <div style={{ display: 'grid', gap: '8px' }}>
      <Coverage tone="urgent">
        Faltan <span class="num">$ 4.100</span>
      </Coverage>
      <Coverage tone="error">
        Te pasaste <span class="num">$ 2.000</span>: bajá algún importe
      </Coverage>
      <Coverage tone="success" split="Efectivo $ 60.000 · Crédito $ 45.100">
        Está todo cubierto
      </Coverage>
    </div>
  );
}
