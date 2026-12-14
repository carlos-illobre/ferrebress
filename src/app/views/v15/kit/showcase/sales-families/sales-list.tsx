// La muestra de las piezas de la biblioteca como las dibuja la hoja de la familia de Ventas y Clientes
// (C9b): la barra de arriba (`toolbar`), los números chicos (`compact`), la cuenta al pie (`list-foot`) y
// los pasos de un cambio, como en `customers` y `to-remember` de la maqueta.
import { useState } from 'preact/hooks';
import { HelpQ } from '../../../ui/help/HelpQ.tsx';
import { ListFoot } from '../../../ui/list-foot/ListFoot.tsx';
import { ListTopBar } from '../../../ui/list-top-bar/ListTopBar.tsx';
import { Search } from '../../../ui/search/Search.tsx';
import { Stat, Stats } from '../../../ui/stat/Stat.tsx';
import { Steps } from '../../../ui/steps/Steps.tsx';
import { ok } from '../../sample.ts';

export function SalesListSample() {
  // vista: el número elegido y lo buscado en la muestra.
  const [top, setTop] = useState('late');
  const [text, setText] = useState('');
  const pick = (which: string) => () => setTop(top === which ? '' : which);
  return (
    <div style={{ display: 'grid', gap: '12px' }}>
      <ListTopBar look="toolbar" end={<span class="asof">A las 12:41</span>}>
        <Search
          label="Buscar un cliente"
          placeholder="Nombre, teléfono o DNI"
          value={text}
          onInput={setText}
        />
        <HelpQ label="Cómo se busca" body="Por nombre, teléfono, DNI o CUIT." ok={ok} />
      </ListTopBar>
      <Stats compact>
        <Stat
          label="Atrasados"
          value="3"
          tone="error"
          icon="clock"
          selected={top === 'late'}
          onPress={pick('late')}
        />
        <Stat
          label="A favor"
          value="$ 46.200"
          tone="success"
          icon="wallet"
          selected={top === 'credit'}
          onPress={pick('credit')}
        />
      </Stats>
      <ListFoot>12 clientes</ListFoot>
      <Steps steps={['Qué vuelve', 'Cómo se arregla', 'Listo']} at={1} />
    </div>
  );
}
