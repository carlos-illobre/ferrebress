// «Confirmá que sos vos» en la 1.5 (02 · R3.8; maqueta desktop/users y phone/users, `D.reauth`): lo que da
// acceso pide haber entrado hace menos de 5 minutos. Encima de lo que haya; al confirmar, se cierra y
// repite solo lo que se estaba haciendo. Google dibuja su botón en su propio marco, como en la entrada; la
// huella, solo en un celular que la tiene. Dice qué da lo que se guarda, para que no pase escondido.
import { useEffect, useRef } from 'preact/hooks';
import {
  googleFramePath,
  confirmTexts as t,
  texts,
  useConfirm,
} from '../../../../modules/sign-in/model.ts';
import { privateProps } from '../../../../platform/view/private.ts';
import { Button } from '../../ui/button/Button.tsx';
import { Dialog } from '../../ui/dialog/Dialog.tsx';
import { useSay } from './say.ts';

type Props = { onConfirmed: () => unknown; onClose: () => void; what: string[] };

function Google({ show }: { show: (element: HTMLIFrameElement) => () => void }) {
  // vista: el marco donde Google dibuja su botón.
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => show(frame.current as HTMLIFrameElement), []);
  return <iframe ref={frame} class="us-google" src={googleFramePath} title={texts.google} />;
}

export function ConfirmYou({ onConfirmed, onClose, what }: Props) {
  const confirm = useConfirm(onConfirmed, onClose);
  const { phone } = useSay();
  return (
    <Dialog
      size="sm"
      icon="shield-check"
      title={t.title}
      onClose={onClose}
      foot={
        <>
          {!phone && <span class="spacer" />}
          {confirm.canPasskey && (
            <Button look="dark" icon="fingerprint" doing={t.checking} onPress={confirm.withPasskey}>
              {t.passkey}
            </Button>
          )}
          <Button look="plain" doing={t.cancel} onPress={onClose} closes>
            {t.cancel}
          </Button>
        </>
      }
    >
      <p class="t-body" style="margin:0">
        {t.lead}
      </p>
      {what.length > 0 && (
        <ul class="cut-list" {...privateProps()}>
          {what.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
      <Google show={confirm.showGoogle} />
      {confirm.failed && (
        <div class="error-text" role="alert">
          {t.failed}
        </div>
      )}
    </Dialog>
  );
}
