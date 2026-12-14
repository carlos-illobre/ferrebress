// Las muestras de la familia de las listas de precios (C9b): en el celular los productos de «Ver qué
// cambia» (el que sube, el que baja, el que hay que revisar, el nuevo, la fila que no se leyó) con los
// títulos de sus grupos; y las piezas de la biblioteca como las dibuja la hoja de esta familia (la barra de
// arriba con las píldoras que filtran y la cuenta al pie en la computadora; en el celular las píldoras).
// Como la maqueta (`price-lists`, `price-list-review`).
import { useState } from 'preact/hooks';
import { useNarrow } from '../../../../../platform/view/space/narrow.ts';
import {
  CostButton,
  ReviewChange,
  ReviewGroup,
  ReviewRow,
} from '../../../price-lists/ReviewRow.tsx';
import { HelpQ } from '../../../ui/help/HelpQ.tsx';
import { ListFoot } from '../../../ui/list-foot/ListFoot.tsx';
import { ListTopBar } from '../../../ui/list-top-bar/ListTopBar.tsx';
import { PhoneList } from '../../../ui/phone-list/PhoneList.tsx';
import { Pill } from '../../../ui/pill/Pill.tsx';
import { Search } from '../../../ui/search/Search.tsx';
import { StatPill } from '../../../ui/stat/StatPill.tsx';
import { none, ok } from '../../sample.ts';
import { PhoneOnly } from '../samples/stage.tsx';

export function ReviewRowSample() {
  const cost = (value: string, name: string) => (
    <CostButton value={value} label={`Así se calcula el costo de ${name}`} onPress={none} />
  );
  return (
    <PhoneOnly>
      <ReviewGroup review>Para revisar · más del 50 %</ReviewGroup>
      <PhoneList>
        <ReviewRow
          code="BU-1007"
          name={'Arandela plana 1/4" × 100'}
          brand="Fixser"
          cost={cost('$ 47.374,95', 'Arandela plana')}
          was="$ 11.498,77"
          change={<ReviewChange up>+312 %</ReviewChange>}
          review
        />
      </PhoneList>
      <ReviewGroup>Cambian de costo</ReviewGroup>
      <PhoneList>
        <ReviewRow
          code="BU-1014"
          name={'Tuerca hexagonal 1/4" × 100'}
          brand="Fixser"
          pills={
            <Pill tone="action" size="sm">
              Oferta 10 % hasta 31/12
            </Pill>
          }
          cost={
            <CostButton value="$ 6.405,11" usd="US$ 5,12" label="Así se calcula" onPress={none} />
          }
          was="$ 6.015,97"
          change={<ReviewChange up={false}>−6 %</ReviewChange>}
        />
        <ReviewRow
          code="BU-2001"
          name="Taco fischer 8 mm × 50"
          brand="Fischer"
          cost={cost('$ 3.120', 'Taco fischer')}
          change={
            <Pill tone="success" size="sm">
              Nuevo
            </Pill>
          }
        />
        <ReviewRow code="Fila 214" name="Codo 1/2 PP" detail="Sin precio en la columna del costo" />
      </PhoneList>
    </PhoneOnly>
  );
}

// Las piezas de la biblioteca con la hoja de esta familia.
export function PriceListsTopSample() {
  // vista: la píldora elegida y lo buscado en la muestra.
  const [top, setTop] = useState('');
  const [text, setText] = useState('');
  const pick = (which: string) => () => setTop(top === which ? '' : which);
  const pills = (
    <>
      <StatPill
        label="En espera"
        value="2"
        icon="hourglass"
        tone="urgent"
        selected={top === 'waiting'}
        onPress={pick('waiting')}
      />
      <StatPill
        label="No se pudo leer"
        value="2"
        icon="file-x"
        tone="error"
        selected={top === 'unreadable'}
        onPress={pick('unreadable')}
      />
    </>
  );
  if (useNarrow()) return <div class="stats pl-stats">{pills}</div>;
  return (
    <div class="pl">
      <ListTopBar look="pl-top">
        <Search label="Buscá un proveedor" size="lg" value={text} onInput={setText} />
        <HelpQ label="Cómo funciona" title="Listas" body="Cada proveedor con su lista." ok={ok} />
        <span class="spacer" />
        <div class="stats">{pills}</div>
      </ListTopBar>
      <ListFoot look="pl-count">
        <b>8</b> proveedores y la lista propia
      </ListFoot>
    </div>
  );
}
