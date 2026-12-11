// El buscador de la 1.5 (maqueta, v15.css y phone.css «Buscador»; v15-components.md § 4.6):
// `label.search` con la lupa, la caja y, según la pantalla, la cruz que borra lo buscado (`clear`, a la
// vista solo con algo escrito), el botón de adentro (`action`: buscar con una foto en el celular), la
// tecla que se ve siempre (`hint`) y la letra con Alt. Lo que la pantalla pone adentro (buscar con una
// foto en la computadora) va en `children`. Avisa cada cambio de lo escrito; esperar antes de buscar es
// del modelo. En el celular no hay teclas (00 · R2). La caja es de búsqueda (el teclado del celular
// lo dice, y el lector de pantalla), sin la cruz que le pone el navegador: la cruz es `clear`.
import type { ComponentChildren } from 'preact';
import { useId } from 'preact/hooks';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { classes } from '../classes.ts';
import { addShapes, Icon, type IconSize } from '../icon/Icon.tsx';
import { peopleShapes } from '../icon/people-shapes.tsx';
import { Hint } from '../key/Hint.tsx';
import { type Shortcut, ShortcutKey } from '../key/ShortcutKey.tsx';
import './search.css';

addShapes({ search: peopleShapes.search });

export type SearchButton = { icon: IconName; label: string; onPress: () => void; off?: boolean };

export type SearchProps = {
  value: string;
  // Su nombre, para el lector de pantalla; sin `placeholder`, también lo que se ve vacío.
  label: string;
  onInput: (text: string) => void;
  placeholder?: string | undefined;
  size?: 'lg';
  // La lupa, salvo que la pantalla pida otro (la marca, `tags`).
  icon?: IconName;
  iconSize?: IconSize;
  clear?: { label: string; onPress: () => void } | undefined;
  action?: SearchButton | undefined;
  hint?: string | undefined;
  shortcut?: Shortcut | undefined;
  // Lo que la maqueta le suma en una pantalla (`rv-search`, `rc-search`).
  className?: string | undefined;
  children?: ComponentChildren;
};

function Clear({ clear, shown }: { clear: SearchProps['clear']; shown: boolean }) {
  if (!clear) return null;
  return (
    <button
      type="button"
      class="clear"
      aria-label={clear.label}
      hidden={!shown}
      onClick={clear.onPress}
    >
      <Icon name="x" size="s" />
    </button>
  );
}

function Action({ action }: { action: SearchButton | undefined }) {
  if (!action) return null;
  return (
    <button
      type="button"
      class={classes('in-btn', action.off && 'is-off')}
      aria-label={action.label}
      onClick={action.onPress}
    >
      <Icon name={action.icon} />
    </button>
  );
}

export function Search(props: SearchProps) {
  const id = useId();
  const phone = useNarrow();
  return (
    <label class={classes('search', props.size, props.className)} for={id}>
      <Icon name={props.icon ?? 'search'} size={props.iconSize} />
      <input
        id={id}
        type="search"
        aria-label={props.label}
        placeholder={props.placeholder ?? props.label}
        autocomplete="off"
        spellcheck={false}
        value={props.value}
        onInput={(event) => props.onInput(event.currentTarget.value)}
      />
      <Clear clear={props.clear} shown={props.value !== ''} />
      <Action action={props.action} />
      {!phone && props.hint && <Hint>{props.hint}</Hint>}
      {props.children}
      {!phone && props.shortcut && <ShortcutKey {...props.shortcut} />}
    </label>
  );
}
