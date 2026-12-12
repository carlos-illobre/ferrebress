// La lista de opciones de un menú (v15-components.md § 4.3, `div.menu-list`), en el menú flotante de la
// computadora y en la hoja del celular: cada opción es `button.menu-item`, con su ícono, su texto (y en el
// celular, una línea chica), lo del final y, en la computadora, su letra sola (21 · R2.9). Apagada dice
// por qué en su línea chica; roja si no se deshace. `MenuSep` separa grupos.
import type { ComponentChildren } from 'preact';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Icon, type IconSize } from '../icon/Icon.tsx';
import { Key } from '../key/Key.tsx';

// `label`: en una hoja, la lista es el menú y lleva su nombre; en el menú flotante, el menú es él.
export function MenuList({ children, label }: { children: ComponentChildren; label?: string }) {
  const named: Record<string, string> = label ? { role: 'menu', 'aria-label': label } : {};
  return (
    <div class="menu-list" {...named}>
      {children}
    </div>
  );
}

export function MenuSep() {
  return <div class="menu-sep" />;
}

export type MenuItemProps = {
  children: ComponentChildren;
  onPick: () => void;
  icon?: IconName | undefined;
  iconSize?: IconSize | undefined;
  // La línea chica, o por qué está apagada (celular).
  small?: string | undefined;
  // Lo que va al final: la pastilla de lo elegido.
  end?: ComponentChildren;
  danger?: boolean | undefined;
  disabled?: boolean | undefined;
  letter?: string | undefined;
  // Un filtro de un toque: si está puesto. Sin `on`, es una acción.
  on?: boolean | undefined;
};

const classOf = ({ danger, disabled }: MenuItemProps) =>
  ['menu-item', danger && 'danger', disabled && 'is-disabled'].filter(Boolean).join(' ');

export function MenuItem(props: MenuItemProps) {
  const { children, onPick, icon, iconSize, small, end, disabled, letter, on } = props;
  return (
    <button
      type="button"
      class={classOf(props)}
      disabled={disabled}
      {...(on === undefined
        ? { role: 'menuitem' }
        : { role: 'menuitemcheckbox', 'aria-checked': on })}
      data-mark=""
      data-key={letter}
      onClick={onPick}
    >
      {icon && <Icon name={icon} size={iconSize} />}
      <span class="grow">
        {children}
        {small && <small>{small}</small>}
      </span>
      {on && <Icon name="check" size="s" />}
      {end}
      <Key letter={letter} scope="menu" />
    </button>
  );
}
