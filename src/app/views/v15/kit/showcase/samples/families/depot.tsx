// Las muestras de la familia del depósito (C9a, v15-components.md § 4.12): el grupo por proveedor con sus
// renglones, el producto y su cantidad, el número grande, los importes y las letras, como los dibuja la
// maqueta (`faulty`, `stock`, `suppliers-debt`, `to-buy`, `purchase` y `counts`), con la hoja de la familia
// (I11). Angosta, la misma muestra es la del celular.
import { useState } from 'preact/hooks';
import { useNarrow } from '../../../../../../platform/view/space/narrow.ts';
import { Abc, AbcSplit } from '../../../../depot/Abc.tsx';
import { AccountLines } from '../../../../depot/AccountLines.tsx';
import { DepotGroup } from '../../../../depot/DepotGroup.tsx';
import { DepotHero } from '../../../../depot/DepotHero.tsx';
import { DepotProduct } from '../../../../depot/DepotProduct.tsx';
import { DepotQty } from '../../../../depot/DepotQty.tsx';
import { Button } from '../../../../ui/button/Button.tsx';
import { Check } from '../../../../ui/check/Check.tsx';
import { Avatar } from '../../../../ui/figure/Avatar.tsx';
import { Thumb } from '../../../../ui/figure/Thumb.tsx';
import { Tile } from '../../../../ui/figure/Tile.tsx';
import { addShapes } from '../../../../ui/icon/Icon.tsx';
import { permissionShapes } from '../../../../ui/icon/permission-shapes.tsx';
import { PhoneItem, PhoneList } from '../../../../ui/phone-list/PhoneList.tsx';
import { Pill } from '../../../../ui/pill/Pill.tsx';
import { Table } from '../../../../ui/table/Table.tsx';
import { none } from '../../../sample.ts';
import '../../../../depot/depot.css';
import { note } from '../list-common.tsx';

const faulty = [
  { id: 'f3', name: 'Canilla monocomando cocina', meta: 'FV · FV-411', qty: '2 un.' },
  { id: 'f4', name: 'Llave de paso 1/2" esférica', meta: 'Hidro 3 · H3-LP12', qty: '1 un.' },
];
const closedOne = 'ya se cerró 1 un.';

addShapes({ truck: permissionShapes.truck, 'message-circle': permissionShapes['message-circle'] });

function DeskRows({ label }: { label: string }) {
  const rows = faulty.map((item, index) => ({
    id: item.id,
    onOpen: none,
    cells: [
      <DepotProduct name={item.name} meta={item.meta} key="p" />,
      <DepotQty value={item.qty} sub={index === 0 ? closedOne : undefined} key="q" />,
    ],
  }));
  return (
    <Table
      label={label}
      look="dense"
      columns={[{ label: 'Producto' }, { label: 'Abiertos', end: true }]}
      rows={rows}
    />
  );
}

function PhoneRows() {
  return (
    <>
      {faulty.map((item, index) => (
        <PhoneItem
          key={item.id}
          className="dp-row"
          leadKind="thumb"
          lead={<Thumb size="sm" />}
          title={item.name}
          detail={item.meta}
          end={<DepotQty value={item.qty} sub={index === 0 ? closedOne : undefined} />}
          onOpen={none}
        />
      ))}
    </>
  );
}

export function DepotGroupSample() {
  // vista: si están tildados todos los de la muestra.
  const [all, setAll] = useState(true);
  const phone = useNarrow();
  return (
    <div class="kit-showcase-rows">
      <DepotGroup
        title="Sanitarios del Parque"
        detail="3 un. para reclamar"
        lead={phone ? <Tile icon="truck" /> : <Avatar icon="truck" tone="pine" />}
        end={
          !phone && (
            <Button size="sm" look="plain" doing="Abriendo su cuenta" onPress={none}>
              Su cuenta
            </Button>
          )
        }
        foot={
          <Button size="sm" icon="message-circle" doing="Llamando" onPress={none}>
            11 5555-0145
          </Button>
        }
      >
        {phone ? <PhoneRows /> : <DeskRows label="Fallados de Sanitarios del Parque" />}
      </DepotGroup>
      <DepotGroup
        title="Bulonera Centro"
        detail={all ? '5 de 5 tildados' : '0 de 5 tildados'}
        lead={<Check label="Tildar todos" checked={all} onChange={setAll} />}
        end={<Pill tone="urgent">Stock bajo</Pill>}
      >
        {phone ? <PhoneRows /> : <DeskRows label="Para comprar a Bulonera Centro" />}
      </DepotGroup>
      {note('En el celular el grupo es una tarjeta, con el pie; la computadora no tiene pie.')}
    </div>
  );
}

export function DepotProductSample() {
  return (
    <div class="kit-showcase-rows">
      {useNarrow() ? (
        <PhoneList>
          <PhoneRows />
        </PhoneList>
      ) : (
        <DeskRows label="Fallados" />
      )}
      {note(
        'En el celular el producto es un renglón de la lista (`dp-row`) con la cantidad grande.',
      )}
    </div>
  );
}

export function DepotHeroSample() {
  return (
    <div class="kit-showcase-rows">
      <div>
        <DepotHero label="Se debe" value="$ 681.496,00" />
      </div>
      <div class="tb-summary">
        <DepotHero value="17" small />
        <span class="t-section">para comprar</span>
      </div>
    </div>
  );
}

export function AccountLinesSample() {
  return (
    <AccountLines
      lines={[
        { label: 'Neto', value: '$ 200.400,00' },
        { label: 'IVA 21 %', value: '$ 42.084,00' },
        {
          label: 'Descuento al pie',
          value: <input class="input num sm" placeholder="0" aria-label="Descuento al pie" />,
          field: true,
        },
        { label: 'Total de la factura', value: '$ 248.496,00', total: true },
      ]}
    />
  );
}

export function AbcSample() {
  return (
    <div class="kit-showcase-rows">
      <AbcSplit
        counts={[
          ['A', 8],
          ['B', 21],
          ['C', 34],
        ]}
      />
      <span>
        <Abc letter="A" /> <Abc letter="B" /> <Abc letter="C" />
      </span>
    </div>
  );
}
