// El pie de lo que se guarda (autorizar, el nombre y el correo): «Cancelar» y el botón que manda, con
// Enter de atajo, que espera la conexión (R2.2). En la computadora, a la derecha.

import { sheetTexts as t } from '../../../../modules/users/model.ts';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Button } from '../../ui/button/Button.tsx';

type Props = {
  yes: string;
  icon?: IconName;
  phone: boolean;
  online: boolean;
  close: () => void;
  send: () => unknown;
};

export function SaveFoot({ yes, icon, phone, online, close, send }: Props) {
  return (
    <>
      {!phone && <span class="spacer" />}
      <Button look="plain" doing={t.cancel} onPress={close} closes>
        {t.cancel}
      </Button>
      <Button
        look="primary"
        {...(icon && { icon })}
        doing={yes}
        hint={t.enter}
        onPress={send}
        disabled={!online}
      >
        {yes}
      </Button>
    </>
  );
}
