// La lista de lo que pasa o pasó (maqueta, users.css «.cut-list»): un ícono chico y su texto por renglón.
// La usan dar de baja y «Se perdió un celular».
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { privateProps } from '../../../../platform/view/private.ts';
import { Icon } from '../../ui/icon/Icon.tsx';

export function CutList({ lines }: { lines: { icon: IconName; text: string }[] }) {
  return (
    <ul class="cut-list" {...privateProps()}>
      {lines.map((line) => (
        <li key={line.text}>
          <Icon name={line.icon} size="s" />
          <span>{line.text}</span>
        </li>
      ))}
    </ul>
  );
}
