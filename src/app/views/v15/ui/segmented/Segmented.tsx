// Elegir una de pocas opciones a la vista (maqueta, v15.css y phone.css «.segmented»; v15-components.md
// § 4.6): `div.segmented` con un botón por opción, la elegida con `is-selected` (y `aria-pressed`), cada
// una con su ícono chico, cuántos hay (`span.count`) y su letra con Alt si los lleva. `block` ocupa todo
// el ancho; `className` suma lo de la pantalla (`period-seg`). Avisa la que se elige y, si la pantalla lo
// pide, la que se mira (para mostrar lo que haría). En el celular no hay teclas (00 · R2).
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { classes } from '../classes.ts';
import { Icon } from '../icon/Icon.tsx';
import { type Shortcut, ShortcutKey } from '../key/ShortcutKey.tsx';
import { Count } from '../pill/Count.tsx';

export type Segment<T> = {
  value: T;
  label: string;
  selected: boolean;
  icon?: IconName | undefined;
  count?: number | string | undefined;
  shortcut?: Shortcut | undefined;
};

export type SegmentedProps<T> = {
  options: readonly Segment<T>[];
  onChoose: (value: T) => void;
  // La que se mira con el mouse o el foco; sin ninguna, `undefined`.
  onLook?: ((value: T | undefined) => void) | undefined;
  block?: boolean;
  disabled?: boolean;
  className?: string | undefined;
};

export function Segmented<T extends string | number>(props: SegmentedProps<T>) {
  const phone = useNarrow();
  const look = (value: T | undefined) => () => props.onLook?.(value);
  return (
    <div class={classes('segmented', props.block && 'block', props.className)}>
      {props.options.map((option) => (
        <button
          type="button"
          key={option.value}
          class={option.selected ? 'is-selected' : undefined}
          aria-pressed={option.selected}
          disabled={props.disabled}
          onMouseEnter={look(option.value)}
          onMouseLeave={look(undefined)}
          onFocus={look(option.value)}
          onBlur={look(undefined)}
          onClick={() => props.onChoose(option.value)}
        >
          {option.icon && <Icon name={option.icon} size="s" />}
          {option.label}
          {option.count !== undefined && (
            <>
              {' '}
              <Count>{option.count}</Count>
            </>
          )}
          {!phone && option.shortcut && <ShortcutKey {...option.shortcut} />}
        </button>
      ))}
    </div>
  );
}
