// Un renglón del mapa de atajos (21 · R5.1, R5.4 a R5.6, R5.9; maqueta keyboard-shortcuts): la acción
// con su tecla, que se toca para esperar la nueva; «Volver a como viene» si cambió; y, debajo, por qué
// no se pudo elegir la apretada o con qué choca, con «Cambiarlas de lugar» o «Cancelar».
import type { ShortcutRow } from '../../../modules/keyboard-shortcuts/model.ts';
import { listTexts } from '../../../modules/keyboard-shortcuts/model.ts';
import { Button } from '../ui/button/Button.tsx';
import { Icon } from '../ui/icon/Icon.tsx';

export type RowActions = {
  wait: (command: string) => void;
  restore: (command: string) => void;
  swap: () => void;
  cancel: () => void;
};

// La tecla como la dibuja la maqueta en esta pantalla (shortcuts.css «.kcap»): cambiada, en violeta; sin
// tecla, punteada; la que espera la nueva, latiendo (lo da el renglón con `is-wait`).
function Shown({ row }: { row: ShortcutRow }) {
  if (row.waiting) return <span class="kcap">{listTexts.waiting}</span>;
  if (row.key === null) return <span class="kcap none">{listTexts.noKey}</span>;
  return <span class={row.changed ? 'kcap changed' : 'kcap'}>{row.key}</span>;
}

function Clash({ text, actions }: { text: string; actions: RowActions }) {
  return (
    <div class="ks-msg warn" role="alert">
      <Icon name="triangle-alert" size="s" />
      <span class="grow">{text}</span>
      <Button doing={listTexts.swap} size="sm" look="dark" onPress={actions.swap}>
        {listTexts.swap}
      </Button>
      <Button doing={listTexts.cancel} size="sm" look="plain" onPress={actions.cancel}>
        {listTexts.cancel}
      </Button>
    </div>
  );
}

export function Row({ row, actions }: { row: ShortcutRow; actions: RowActions }) {
  return (
    <div class={row.waiting ? 'ks-row is-wait' : 'ks-row'}>
      <button type="button" class="ks-pick" onClick={() => actions.wait(row.command)}>
        <span class="nm">
          {row.name}
          {row.detail && <small>{row.detail}</small>}
        </span>
        <Shown row={row} />
      </button>
      {row.changed && (
        <button type="button" class="ks-reset" onClick={() => actions.restore(row.command)}>
          {listTexts.restore}
        </button>
      )}
      {row.note && (
        <p class="ks-msg bad" role="alert">
          <Icon name="ban" size="s" />
          <span class="grow">{row.note}</span>
        </p>
      )}
      {row.clash && <Clash text={row.clash} actions={actions} />}
    </div>
  );
}
