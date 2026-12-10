// La fila de la 1.5 que lleva a otra pantalla: ícono, título, una línea chica y el chevrón. Tocarla avisa;
// a dónde va lo decide el modelo.
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Icon } from '../icon/Icon.tsx';
import './go-row.css';

export type GoRowProps = { icon: IconName; title: string; line?: string; onGo: () => void };

export function GoRow({ icon, title, line, onGo }: GoRowProps) {
  return (
    <button type="button" class="go-row" onClick={onGo}>
      <Icon name={icon} />
      <span class="grow">
        <span class="go-title">{title}</span>
        {line && <small>{line}</small>}
      </span>
      <Icon name="chevron-right" size="small" />
    </button>
  );
}
