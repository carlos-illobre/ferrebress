// La tostada de la 1.5: el aviso corto al pie que pidió la lógica (platform/view/notify.ts), en su forma
// corta (Zócalo 00 · R3.2), con su botón si trae uno. Quien la dibuja le da el aviso y qué hacer con el
// botón; la pieza no lee nada.
import type { Notice } from '../../../../platform/view/notify.ts';
import { privateProps } from '../../../../platform/view/private.ts';
import { Icon } from '../icon/Icon.tsx';
import './toast.css';

export function Toast({ notice, onAct }: { notice: Notice | undefined; onAct: () => void }) {
  if (!notice) return null;
  return (
    // Puede decir un nombre o un correo: no va en la captura de «Algo salió mal».
    <div class="toast" role="status" {...privateProps()}>
      <Icon name={notice.icon} />
      <span class="toast-words">{notice.words.short}</span>
      {notice.action && (
        <button type="button" class="toast-action" onClick={onAct}>
          {notice.action.label}
        </button>
      )}
    </div>
  );
}
