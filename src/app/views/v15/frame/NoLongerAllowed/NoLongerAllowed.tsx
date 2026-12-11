// «Ya no tenés permiso» (Zócalo 02 · R7.8; frame.md § 7.7): le sacaron el permiso de la pantalla abierta.
// Dice quién le sacó qué rol, los roles que tenía y los que tiene, que lo demás sigue como lo dejó, y la
// cuenta hasta la primera opción, que se detiene con el mouse o el dedo en cualquier parte del aviso.
import type { NoLongerAllowed as Model } from '../../../../modules/frame/model.ts';
import { noPermissionWords } from '../../../../modules/frame/model.ts';
import { privateProps } from '../../../../platform/view/private.ts';
import { Button } from '../../ui/button/Button.tsx';
import { Dialog } from '../../ui/dialog/Dialog.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import './no-longer-allowed.css';

export function NoLongerAllowed({ lost }: { lost: Model }) {
  return (
    <Dialog
      title={lost.title}
      size="small"
      onPointerInside={lost.hold}
      foot={
        <>
          <span class="lost-count" aria-live="polite">
            {lost.leaving}
          </span>
          <Button doing={noPermissionWords.going} primary onPress={lost.go}>
            {lost.goLabel}
          </Button>
        </>
      }
    >
      <div class="lost-body">
        <p {...privateProps()}>{lost.said}</p>
        <dl class="lost-roles">
          <dt>{noPermissionWords.had}</dt>
          <dd class="pills">
            {lost.had.map((role) => (
              <span key={role.id} class={role.gone ? 'pill pill-gone' : 'pill'}>
                {role.name}
              </span>
            ))}
          </dd>
          <dt>{noPermissionWords.have}</dt>
          <dd class="pills">
            {lost.have.map((role) => (
              <span key={role.id} class="pill">
                {role.name}
              </span>
            ))}
          </dd>
        </dl>
        <p class="lost-kept">
          <Icon name="check" size="small" />
          {noPermissionWords.kept}
        </p>
      </div>
    </Dialog>
  );
}
