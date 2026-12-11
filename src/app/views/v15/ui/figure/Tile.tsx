// El ícono en un cuadro (maqueta, v15.css y phone.css «.tile»): el de una fila de Usuarios o Roles, y en el
// celular el de un renglón. El tamaño y el tono son los de la maqueta.
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Icon, type IconSize } from '../icon/Icon.tsx';

export type TileProps = {
  icon: IconName;
  iconSize?: IconSize;
  size?: 'sm' | 'lg';
  tone?: 'muted' | 'danger' | 'action' | 'amber';
};

export function Tile({ icon, iconSize, size, tone }: TileProps) {
  const classes = ['tile', size, tone].filter(Boolean).join(' ');
  return (
    <span class={classes} aria-hidden="true">
      <Icon name={icon} size={iconSize} />
    </span>
  );
}
