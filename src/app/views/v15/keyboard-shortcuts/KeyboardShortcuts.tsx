// Configuración → Atajos de teclado en la 1.5 (21 · R5.1, R5.8, R6.1; keyboard-shortcuts.md § 7.5;
// maqueta desktop/keyboard-shortcuts): arriba el buscador, la ayuda «?» y «Volver a como viene» para
// todos; debajo el mapa de atajos, un grupo por «Parte · Pantalla». Sin conexión, el aviso y la lista en
// gris. Solo en la computadora: el celular no tiene atajos. Imprimir el mapa llega con `documents`.
import { listTexts, useKeyboardShortcuts } from '../../../modules/keyboard-shortcuts/model.ts';
import { Button } from '../ui/button/Button.tsx';
import { Empty } from '../ui/empty/Empty.tsx';
import { HelpQ } from '../ui/help/HelpQ.tsx';
import { deviceSettingsShapes } from '../ui/icon/device-settings-shapes.tsx';
import { addShapes, Icon } from '../ui/icon/Icon.tsx';
import { peopleShapes } from '../ui/icon/people-shapes.tsx';
import { Search } from '../ui/search/Search.tsx';
import { SectionHead } from '../ui/section-head/SectionHead.tsx';
import { Row } from './Row.tsx';
import './keyboard-shortcuts.css';

addShapes({
  'rotate-ccw': deviceSettingsShapes['rotate-ccw'],
  'search-x': peopleShapes['search-x'],
});

export function KeyboardShortcuts() {
  const list = useKeyboardShortcuts();
  return (
    <div class={list.offline ? 'ks is-off' : 'ks'}>
      {list.offline && (
        <p class="ks-off" role="status">
          <Icon name="wifi-off" />
          <span class="grow">{list.offlineText}</span>
        </p>
      )}
      <div class="ks-top">
        <Search label={listTexts.search} value={list.term} onInput={list.search} />
        <HelpQ label={listTexts.helpTitle} body={listTexts.help} ok={listTexts.ok} />
        <span class="grow" />
        {list.anyChanged && !list.offline && (
          <Button
            doing={listTexts.restore}
            look="plain"
            icon="rotate-ccw"
            onPress={list.restoreAll}
          >
            {listTexts.restore}
          </Button>
        )}
      </div>
      <div class="ks-list">
        {list.empty && <Empty title={list.empty} icon="search-x" />}
        {list.groups.map((group) => (
          <section key={group.title} class="ks-group">
            <SectionHead look="group">{group.title}</SectionHead>
            {group.rows.map((row) => (
              <Row key={row.command} row={row} actions={list} />
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
