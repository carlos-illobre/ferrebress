// Un renglón del mapa de atajos (21 · R5.1, R5.4 a R5.6, R5.9; maqueta desktop/keyboard-shortcuts,
// shortcuts.css): `div.ks-row` es el botón que espera la tecla nueva, con el nombre (`span.nm`), «Volver a
// como viene» si cambió (`button.reset`, o un `span` vacío que guarda su lugar) y la tecla (`span.kcap`);
// debajo, por qué no se pudo elegir la apretada o con qué choca, con «Cambiarlas de lugar» o «Cancelar».
// Como en la maqueta, tocar el aviso no vuelve a esperar.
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

// La tecla: cambiada, en violeta; sin tecla, punteada; la que espera, latiendo (lo da `is-wait`).
function Cap({ row }: { row: ShortcutRow }) {
  if (row.waiting) return <span class="kcap">{listTexts.waiting}</span>;
  if (row.key === null) return <span class="kcap none">{listTexts.noKey}</span>;
  return <span class={row.changed ? 'kcap changed' : 'kcap'}>{row.key}</span>;
}

function Clash({ text, actions }: { text: string; actions: RowActions }) {
  return (
    <div class="ks-msg warn ks-clash" role="alert">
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

function Restore({ row, actions }: { row: ShortcutRow; actions: RowActions }) {
  if (!row.changed) return <span />;
  return (
    <button
      type="button"
      class="reset"
      onClick={(event) => {
        event.stopPropagation();
        actions.restore(row.command);
      }}
    >
      {listTexts.restore}
    </button>
  );
}

const inMessage = (event: Event) => (event.target as Element).closest('.ks-msg') !== null;

export function Row({ row, actions }: { row: ShortcutRow; actions: RowActions }) {
  const pick = () => actions.wait(row.command);
  return (
    // biome-ignore lint/a11y/useSemanticElements: la maqueta lo dibuja con un div, con el botón de volver adentro.
    <div
      class={row.waiting ? 'ks-row is-wait' : 'ks-row'}
      role="button"
      tabIndex={0}
      aria-label={`${row.name}: ${row.key ?? listTexts.noKey}`}
      onClick={(event) => !inMessage(event) && pick()}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' '))
          return;
        event.preventDefault();
        pick();
      }}
    >
      <span class="nm">
        {row.name}
        {row.detail && <small>{row.detail}</small>}
      </span>
      <Restore row={row} actions={actions} />
      <Cap row={row} />
      {row.note && (
        <div class="ks-msg bad" role="alert">
          <Icon name="ban" size="s" />
          <span class="grow">{row.note}</span>
        </div>
      )}
      {row.clash && <Clash text={row.clash} actions={actions} />}
    </div>
  );
}
