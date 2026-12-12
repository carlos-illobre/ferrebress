// Las muestras de las capas del celular (C2): la hoja que sube, el menú de acciones, «Elegí de la lista»,
// «Elegí», la hoja de una cantidad y la página que entra de costado, con cada variante de
// v15-components.md § 4.3, como las abre la vitrina de la maqueta (common/phone.html). Cada una abierta en
// su recuadro del ancho del celular; con la ventana ancha, dice que es del celular.
import { useState } from 'preact/hooks';
import { Icon } from '../../../ui/icon/Icon.tsx';
import { Pill } from '../../../ui/pill/Pill.tsx';
import { AskQty } from '../../../ui/sheet/AskQty.tsx';
import { Choose } from '../../../ui/sheet/Choose.tsx';
import { MenuSheet } from '../../../ui/sheet/MenuSheet.tsx';
import { Page } from '../../../ui/sheet/Page.tsx';
import { PickFrom } from '../../../ui/sheet/PickFrom.tsx';
import { Sheet } from '../../../ui/sheet/Sheet.tsx';
import { none } from '../../sample.ts';
import { PhoneOnly, Stage } from './stage.tsx';

const charge = (
  <button type="button" class="btn btn-primary">
    Cobrar
  </button>
);

export function SheetSample() {
  return (
    <PhoneOnly>
      <div class="kit-showcase-rows">
        <Stage height={420}>
          <Sheet
            title="Cobrar"
            subtitle="Juan Pérez"
            icon="banknote"
            onClose={none}
            foot={
              <>
                <button type="button" class="btn btn-plain" data-close="">
                  Cancelar
                </button>
                {charge}
              </>
            }
          >
            <p class="t-body">Lo que se cobra, en una hoja.</p>
          </Sheet>
        </Stage>
        <Stage height={420}>
          <Sheet
            title="No se puede cobrar"
            icon="triangle-alert"
            tone="urgent"
            stackFoot
            footWhy="Falta elegir el medio de pago."
            foot={
              <button type="button" class="btn btn-primary" disabled>
                Cobrar
              </button>
            }
          >
            <p class="t-body">Sin cruz: la cierran sus botones.</p>
          </Sheet>
        </Stage>
        <Stage height={640}>
          <Sheet title="Alta" size="tall" icon="package-plus" tone="action" onClose={none}>
            <p class="t-body">La hoja alta.</p>
          </Sheet>
        </Stage>
      </div>
    </PhoneOnly>
  );
}

export function MenusSample() {
  return (
    <PhoneOnly>
      <div class="kit-showcase-rows">
        <Stage height={460}>
          <MenuSheet
            title="Juan Pérez"
            subtitle="11 5555-1234"
            onClose={none}
            items={[
              { label: 'Mandar por WhatsApp', icon: 'send', run: none },
              { label: 'Ver la cuenta', icon: 'wallet', small: 'Debe $ 12.000', run: none },
              'sep',
              { label: 'Quitar', icon: 'trash-2', danger: true, run: none },
              {
                label: 'Borrar',
                icon: 'trash-2',
                disabled: true,
                small: 'Tiene ventas',
                run: none,
              },
            ]}
          />
        </Stage>
        <PickFromSample />
        <Stage height={400}>
          <Choose
            title="Redondeo"
            subtitle="De los precios de venta"
            options={[
              { value: '1', label: 'Al peso' },
              { value: '10', label: 'A $ 10', small: 'Lo de siempre' },
              { value: '100', label: 'A $ 100' },
            ]}
            current="10"
            currentLabel="Ahora"
            onPick={none}
            onClose={none}
          />
        </Stage>
        <Stage height={520}>
          <AskQty
            title="Clavo 2″"
            subtitle="Por kilo"
            top={<Pill tone="pine">Hay 12 kg</Pill>}
            label="Cuántos kilos"
            unit="kg"
            value="15"
            onInput={none}
            error="Hay 12 kg: no alcanza."
            help="Con coma para los gramos."
            ok="Agregar"
            cancel="Cancelar"
            onOk={none}
            onClose={none}
          />
        </Stage>
      </div>
    </PhoneOnly>
  );
}

// La lista para elegir, con su buscador andando.
function PickFromSample() {
  // vista: lo escrito en el buscador de la muestra
  const [query, setQuery] = useState('');
  const boxes = ['Caja 1', 'Caja 2', 'Mostrador'].filter((box) => box.includes(query));
  return (
    <Stage height={520}>
      <PickFrom
        title="¿Qué caja?"
        subtitle="Donde entra la plata"
        intro="La caja de este mostrador."
        search={{ placeholder: 'Buscá la caja', query, onQuery: setQuery }}
        items={boxes.map((box) => ({ value: box, label: box, small: 'Abierta' }))}
        nothing={`Nada con «${query}».`}
        current="Caja 2"
        currentLabel="El de ahora"
        onPick={none}
        onClose={none}
      />
    </Stage>
  );
}

export function PageSample() {
  return (
    <PhoneOnly>
      <Stage height={560}>
        <Page
          title="Martillo carpintero"
          back="Productos"
          onBack={none}
          right={
            <button type="button" class="btn btn-plain btn-icon sm" aria-label="Más de la ficha">
              <Icon name="ellipsis" />
            </button>
          }
          foot={charge}
        >
          <p class="t-body">La ficha, a pantalla completa.</p>
        </Page>
      </Stage>
    </PhoneOnly>
  );
}
