// La persona en un círculo (maqueta, v15.css y phone.css «.avatar», «.avatars»): sus iniciales o un ícono,
// del tamaño y el tono de la maqueta. Varios juntos se enciman un poco. Las iniciales las da el modelo.
import type { ComponentChildren } from 'preact';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Icon } from '../icon/Icon.tsx';

export type AvatarProps = {
  initials?: string;
  icon?: IconName;
  size?: 'xs' | 'lg';
  tone?: 'pine' | 'off' | 'error';
};

export function Avatar({ initials, icon, size, tone }: AvatarProps) {
  const classes = ['avatar', size, tone].filter(Boolean).join(' ');
  return (
    <span class={classes} aria-hidden="true">
      {icon ? <Icon name={icon} size="s" /> : initials}
    </span>
  );
}

export function Avatars({ children }: { children: ComponentChildren }) {
  return <span class="avatars">{children}</span>;
}
