// Las muestras de la familia de Ventas y Clientes (C9b): lo que se ve en el detalle de una venta, un
// presupuesto o un cliente (los renglones, la cuenta, los medios de pago con su punto, lo que le pasó), las
// opciones en tarjeta de un cambio, y en el celular la cabecera de la página de un detalle, cuántas hay
// arriba de la lista y el pie con dos botones. Como la maqueta (`today-sales`, `quotes`, `customer`,
// `customers`, `to-remember`).
import { useState } from 'preact/hooks';
import { useNarrow } from '../../../../../platform/view/space/narrow.ts';
import { Choice } from '../../../customers/Choice.tsx';
import { DetailHead } from '../../../customers/DetailHead.tsx';
import { History } from '../../../customers/History.tsx';
import { Kv, KvLine } from '../../../customers/Kv.tsx';
import { MiniLine, MiniLines } from '../../../customers/MiniLines.tsx';
import { PageFoot } from '../../../customers/PageFoot.tsx';
import { PayDot, PayDots } from '../../../customers/PayDot.tsx';
import { ScCount } from '../../../customers/ScCount.tsx';
import { Button } from '../../../ui/button/Button.tsx';
import { Pill } from '../../../ui/pill/Pill.tsx';
import { none } from '../../sample.ts';
import { PhoneOnly } from '../samples/stage.tsx';

export function SaleDetailSample() {
  const phone = useNarrow();
  const title = (text: string) =>
    phone ? <div class="sec">{text}</div> : <div class="sec-title">{text}</div>;
  return (
    <div style={{ display: 'grid', gap: '16px' }}>
      <div>
        {title('Renglones')}
        <MiniLines>
          <MiniLine
            name="Martillo carpintero 27 mm mango de fibra"
            amount="$ 24.000"
            sub={<span>1 un. × $ 24.000</span>}
          />
          <MiniLine
            name="Lámpara LED 12 W luz fría"
            amount="$ 3.000"
            sub={
              <>
                <span>1 un. × $ 3.000</span>
                <Pill tone="urgent">Devuelto</Pill>
              </>
            }
            gone
          />
        </MiniLines>
      </div>
      <Kv>
        <KvLine label="Suma de 2 renglones" value="$ 27.000" />
        <KvLine label="Devuelto" value="− $ 3.000" tone="neg" />
        <KvLine label="Total" value="$ 24.000" tone="tot" />
      </Kv>
      <div>
        {title('Cómo pagó')}
        <Kv>
          <KvLine
            label={
              <PayDot kind="cash" ink>
                Efectivo
              </PayDot>
            }
            value="$ 20.000"
          />
          <KvLine
            label={
              <PayDot kind="debit" ink>
                Débito
              </PayDot>
            }
            value="$ 4.000"
          />
          <KvLine label="Factura B 0003-00012457" value={<Pill tone="success">B</Pill>} bare />
        </Kv>
      </div>
    </div>
  );
}

export function PayDotSample() {
  const kinds = [
    ['cash', 'Efectivo', '$ 116.000'],
    ['debit', 'Débito', '$ 23.000'],
    ['transfer', 'Transferencia', '$ 100.000'],
    ['account', 'Cuenta corriente', '$ 85.000'],
    ['balance', 'Saldo a favor', '$ 4.000'],
  ] as const;
  return (
    <PayDots>
      {kinds.map(([kind, label, amount]) => (
        <PayDot key={kind} kind={kind} amount={amount}>
          {label}
        </PayDot>
      ))}
    </PayDots>
  );
}

export function HistorySample() {
  return (
    <History
      items={[
        {
          key: 'charged',
          icon: 'check',
          tone: 'success',
          text: (
            <>
              <b>Cobrada</b> por Tomás Rivas
            </>
          ),
          when: 'Hoy 12:41',
        },
        {
          key: 'returned',
          icon: 'arrow-left',
          tone: 'urgent',
          text: (
            <>
              <b>Devolvió</b> la lámpara
            </>
          ),
          when: 'Hoy 15:10',
        },
        {
          key: 'voided',
          icon: 'circle-x',
          tone: 'error',
          text: (
            <>
              <b>Anulada</b> la factura
            </>
          ),
          when: 'Hoy 15:12',
        },
        { key: 'note', icon: 'minus', text: <b class="num">− $ 3.000</b>, when: 'Ayer' },
      ]}
    />
  );
}

export function ChoiceSample() {
  // vista: la opción elegida de la muestra.
  const [how, setHow] = useState('credit');
  return (
    <div style={{ display: 'grid', gap: '8px' }}>
      <Choice
        name="showcase-how"
        value="refund"
        title="Reintegro"
        detail="Pide «Registrar devoluciones»"
        on={false}
        off
        onPick={none}
      />
      <Choice
        name="showcase-how"
        value="credit"
        title="Saldo a favor"
        detail="En la ficha de Ana Etchegaray"
        on={how === 'credit'}
        onPick={() => setHow('credit')}
      />
      <Choice
        name="showcase-how"
        value="change"
        title="Cambio por otro producto"
        detail="Se suma a una venta nueva"
        on={how === 'change'}
        onPick={() => setHow('change')}
      />
    </div>
  );
}

export function PhoneDetailSample() {
  return (
    <PhoneOnly>
      <div style={{ display: 'grid', gap: '12px' }}>
        <ScCount
          end={
            <Button doing="Abriendo" onPress={none} look="plain" size="sm">
              Ordenar
            </Button>
          }
        >
          6 presupuestos
        </ScCount>
        <DetailHead
          kicker="Presupuesto N.º 0148"
          title="Ramón Quiroga"
          subtitle="11 5555-0142"
          amount="$ 182.000"
          pills={
            <>
              <Pill tone="success" icon="circle-check">
                Vigente
              </Pill>
              <Pill tone="outline">Hasta el 15/12</Pill>
            </>
          }
          detail="El 08/12 · lo hizo Lucía Ferreyra"
        />
        <DetailHead
          kicker="Descripción libre"
          title="Tornillo autoperforante 14 × 1"
          detail="Se agrupa sin distinguir acentos ni mayúsculas"
          big
        />
        <PageFoot why="Sin internet no se manda: queda para cuando vuelva.">
          <Button doing="Recordando" onPress={none} look="soft" icon="clock">
            Recordar
          </Button>
          <Button doing="Cobrando" onPress={none} look="plain" icon="banknote">
            Cobrar
          </Button>
        </PageFoot>
      </div>
    </PhoneOnly>
  );
}
