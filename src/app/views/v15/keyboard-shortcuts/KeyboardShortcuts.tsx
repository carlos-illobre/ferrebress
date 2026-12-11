// Configuración → Atajos de teclado en la 1.5 (21 · R5.1, R5.8, R6.1; keyboard-shortcuts.md § 7.5;
// maqueta desktop/keyboard-shortcuts): arriba el buscador, la ayuda «?» y «Volver a como viene» para
// todos; debajo el mapa de atajos, un grupo por «Parte · Pantalla». Sin conexión, el aviso y la lista en
// gris. Solo en la computadora: el celular no tiene atajos. Imprimir el mapa llega con `documents`.
import { listTexts, useKeyboardShortcuts } from '../../../modules/keyboard-shortcuts/model.ts';
import { Button } from '../ui/button/Button.tsx';
import { Empty } from '../ui/empty/Empty.tsx';
import { GroupHead } from '../ui/group-head/GroupHead.tsx';
import { Help } from '../ui/help/Help.tsx';
import { deviceSettingsShapes } from '../ui/icon/device-settings-shapes.tsx';
import { addShapes, Icon } from '../ui/icon/Icon.tsx';
import { peopleShapes } from '../ui/icon/people-shapes.tsx';
import { SearchTop } from '../ui/search-top/SearchTop.tsx';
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
        <SearchTop label={listTexts.search} query={list.term} onInput={list.search} />
        <Help label={listTexts.helpTitle} text={listTexts.help} ok={listTexts.ok} />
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
        {list.empty && <Empty title={list.empty} icon="search-x" ok={listTexts.ok} />}
        {list.groups.map((group) => (
          <section key={group.title} class="ks-group">
            <GroupHead>{group.title}</GroupHead>
            {group.rows.map((row) => (
              <Row key={row.command} row={row} actions={list} />
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
