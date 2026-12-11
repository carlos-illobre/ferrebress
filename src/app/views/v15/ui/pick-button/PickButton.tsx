// El botón que abre «elegí» en el celular (maqueta, phone.css «.pick-btn» y FB.chooseButton;
// v15-components.md § 4.6): `button.pick-btn` con el ícono chico, lo elegido y la flecha, que no va si no
// se puede cambiar. Lo que abre (la hoja `Choose`) lo da la pantalla como acción: el botón no la conoce.
// Dentro de un `Field` lo nombran el rótulo y lo elegido.
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { classes } from '../classes.ts';
import { useFieldLink } from '../field/link.ts';
import { addShapes, Icon } from '../icon/Icon.tsx';
import { rolesShapes } from '../icon/roles-shapes.tsx';

addShapes({ 'chevron-down': rolesShapes['chevron-down'] });

export type PickButtonProps = {
  // Lo elegido.
  children: string;
  onPress: () => void;
  icon?: IconName | undefined;
  size?: 'sm';
  disabled?: boolean;
  // Lo que la maqueta le suma en una pantalla (`grow`).
  className?: string | undefined;
};

export function PickButton(props: PickButtonProps) {
  const link = useFieldLink();
  return (
    <button
      type="button"
      class={classes('pick-btn', props.size, props.className)}
      id={link?.id}
      aria-labelledby={link && `${link.labelId} ${link.id}`}
      aria-haspopup="dialog"
      disabled={props.disabled}
      onClick={props.onPress}
    >
      {props.icon && <Icon name={props.icon} size="s" />}
      <span class="grow">{props.children}</span>
      {!props.disabled && <Icon name="chevron-down" size="s" />}
    </button>
  );
}
