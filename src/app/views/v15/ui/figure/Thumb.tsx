// La foto de un producto sobre el azulejo hundido (maqueta, v15.css y phone.css «.thumb»): con la foto, la
// imagen; sin foto, el ícono. La imagen es decorativa: el nombre lo dice el renglón.
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Icon } from '../icon/Icon.tsx';

export type ThumbProps = { photo?: string | undefined; icon?: IconName; size?: 'sm' | 'lg' };

export function Thumb({ photo, icon = 'package', size }: ThumbProps) {
  return (
    <span class={size ? `thumb ${size}` : 'thumb'}>
      {photo ? <img src={photo} alt="" /> : <Icon name={icon} />}
    </span>
  );
}
