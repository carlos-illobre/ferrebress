// La persona en un círculo (maqueta, v15.css y phone.css «.avatar», «.avatars»): sus iniciales o un ícono,
// del tamaño y el tono de la maqueta. Varios juntos se enciman un poco. Las iniciales las da el modelo; el
// nombre entero se ve al pasar el mouse (`name`), así unas iniciales sueltas dicen de quién son.
import type { ComponentChildren } from 'preact';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Icon } from '../icon/Icon.tsx';

export type AvatarProps = {
  initials?: string;
  icon?: IconName;
  size?: 'xs' | 'lg';
  tone?: 'pine' | 'off' | 'error';
  name?: string | undefined;
};

export function Avatar({ initials, icon, size, tone, name }: AvatarProps) {
  const classes = ['avatar', size, tone].filter(Boolean).join(' ');
  return (
    <span class={classes} aria-hidden="true" title={name}>
      {icon ? <Icon name={icon} size="s" /> : initials}
    </span>
  );
}

export function Avatars({ children }: { children: ComponentChildren }) {
  return <span class="avatars">{children}</span>;
}
