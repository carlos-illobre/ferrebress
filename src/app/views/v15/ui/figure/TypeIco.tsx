// El ícono redondo de un tipo de acción o de anomalía (maqueta, block.css «.type-ico»): el ícono en su
// cuadrito del color del tono. Lo que significa lo dice el texto de al lado.
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Icon, type IconSize } from '../icon/Icon.tsx';

export type TypeIcoTone = 'pine' | 'amber' | 'red';

export type TypeIcoProps = {
  icon: IconName;
  iconSize?: IconSize;
  large?: boolean | undefined;
  tone?: TypeIcoTone | undefined;
};

export function TypeIco({ icon, iconSize, large, tone }: TypeIcoProps) {
  const classes = ['type-ico', large && 'lg', tone].filter(Boolean).join(' ');
  return (
    <span class={classes} aria-hidden="true">
      <Icon name={icon} size={iconSize} />
    </span>
  );
}
