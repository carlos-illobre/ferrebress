// Las muestras de las barras del depósito (C9a, v15-components.md § 4.12): lo tildado, el buscador con sus
// resultados (con lo encontrado, sin nada y cerrado), la barra de abajo del celular y la de arriba de una
// lista (`dp-top`), como las dibuja la maqueta (`to-buy`, `receive-goods`, `stock` y `purchase-orders`), con la
// hoja de la familia (I11).
import { useState } from 'preact/hooks';
import { useNarrow } from '../../../../../../platform/view/space/narrow.ts';
import { DepotActionBar } from '../../../../depot/DepotActionBar.tsx';
import { type Found, Results } from '../../../../depot/Results.tsx';
import { SelectionBar } from '../../../../depot/SelectionBar.tsx';
import { Button } from '../../../../ui/button/Button.tsx';
import { auditLogShapes } from '../../../../ui/icon/audit-log-shapes.tsx';
import { addShapes } from '../../../../ui/icon/Icon.tsx';
import { peopleShapes } from '../../../../ui/icon/people-shapes.tsx';
import { ListTopBar } from '../../../../ui/list-top-bar/ListTopBar.tsx';
import { Search } from '../../../../ui/search/Search.tsx';
import { none } from '../../../sample.ts';
import '../../../../depot/depot.css';
import { key, note } from '../list-common.tsx';

addShapes({ 'clipboard-list': auditLogShapes['clipboard-list'], info: peopleShapes.info });

export function SelectionBarSample() {
  const build = (
    <Button size="sm" look="primary" doing="Armando el pedido" onPress={none}>
      Sumar al borrador N.º 0142
    </Button>
  );
  const bar = (
    <SelectionBar icon="clipboard-list" text="Bulonera Centro · 5 renglones tildados">
      {build}
    </SelectionBar>
  );
  if (useNarrow()) return <DepotActionBar>{bar}</DepotActionBar>;
  return bar;
}

const products: readonly Found[] = [
  { key: 'tape', name: 'Cinta métrica 5 m', meta: 'Stanley · ST-5M' },
  { key: 'insul', name: 'Cinta aisladora 20 m negra', meta: 'Tecnolux · TL-CA20' },
  {
    key: 'teflon',
    name: 'Cinta de teflón 3/4" × 10 m',
    meta: 'Sellador · SE-T34 · lo vende otro proveedor',
  },
];

const finds = (text: string) => {
  if (!text) return undefined;
  const words = text.toLowerCase();
  return products.filter((one) => one.name.toLowerCase().includes(words));
};

export function ResultsSample() {
  // vista: lo escrito en la muestra y el marcado.
  const [text, setText] = useState('cinta');
  const [marked, setMarked] = useState('tape');
  const found = finds(text)?.map((one) => ({ ...one, marked: one.key === marked }));
  return (
    <div class="kit-showcase-rows">
      <Results
        label="Productos"
        found={found}
        onPick={setMarked}
        none={`Ningún producto con «${text}».`}
        foot={{ icon: 'info', text: '¿No está? Sumalo «sin producto» con Alt N.' }}
      >
        <Search
          label="Sumá un renglón: descripción o código"
          value={text}
          onInput={setText}
          shortcut={key('find')}
        />
      </Results>
      <div style={{ height: '220px' }} />
      {note('Escribí «xx» para ver «ninguno», o borrá para cerrarlo.')}
    </div>
  );
}

export function DepotActionBarSample() {
  const find = <Search label="Buscá un producto" value="" onInput={none} />;
  return (
    <div class="kit-showcase-rows">
      <DepotActionBar
        find={
          <>
            {find}
            <Button
              look="dark"
              icon="scan-barcode"
              label="Escanear"
              className="scan"
              doing="Abriendo la cámara"
              onPress={none}
            />
          </>
        }
      />
      <DepotActionBar
        find={find}
        actions={
          <Button look="primary" icon="truck" doing="Abriendo" onPress={none}>
            Recibir mercadería
          </Button>
        }
      />
    </div>
  );
}

export function DepotTopSample() {
  return (
    <ListTopBar look="dp-top">
      <Search
        label="Buscá un producto"
        value=""
        onInput={none}
        size="lg"
        hint="↑ ↓"
        shortcut={key('find')}
      />
      <Button
        look="dark"
        icon="scan-barcode"
        className="scan-btn"
        shortcut={key('scan')}
        doing="Abriendo el lector"
        onPress={none}
      >
        Escanear
      </Button>
    </ListTopBar>
  );
}
