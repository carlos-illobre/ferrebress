// La confirmación del redondeo en la 1.5 (06 · R3.4, E18; maqueta desktop/administration, «Cambiar el
// redondeo»): qué se recalcula, unos ejemplos en la tabla chica y, en el aviso, cuántos precios cambian, con
// «Cancelar» y «Cambiar N precios»; si el recálculo no se pudo, lo dice y deja reintentar (R3.5, E22).
import type { AdministrationGroups } from '../../../modules/administration/model.ts';
import { texts } from '../../../modules/administration/model.ts';
import { Button } from '../ui/button/Button.tsx';
import { Dialog } from '../ui/dialog/Dialog.tsx';
import { Notice } from '../ui/notice/Notice.tsx';

const t = texts.rounding;
const screen = 'administration-confirm';

export function Confirm({ model }: { model: AdministrationGroups }) {
  // Se dibuja solo con la confirmación abierta, y entonces el modelo da sus líneas.
  const lines = model.confirm as NonNullable<AdministrationGroups['confirm']>;
  const failed = model.asked?.failed;
  return (
    <Dialog
      icon="tags"
      title={lines.title}
      size="lg"
      foot={
        <>
          <span class="spacer" />
          <Button
            look="plain"
            closes
            doing={t.cancel}
            onPress={model.cancel}
            shortcut={{ screen, command: failed ? 'later' : 'cancel' }}
          >
            {failed ? t.later : t.cancel}
          </Button>
          <Button
            look="primary"
            doing={t.confirm(lines.prices)}
            onPress={model.confirmStep}
            shortcut={{ screen, command: failed ? 'retry' : 'confirm' }}
          >
            {failed ? texts.retry : t.confirm(lines.prices)}
          </Button>
        </>
      }
    >
      <p class="t-body" style="margin:0">
        {t.confirmDetail}
      </p>
      {lines.examples.length > 0 && (
        <div class="table-wrap" style="box-shadow:none">
          <table class="table compact">
            <tbody>
              {lines.examples.map((one) => (
                <tr key={one.name}>
                  <td>{one.name}</td>
                  <td class="r num" style="font-weight:800">
                    {one.change}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Notice tone="urgent" icon="triangle-alert">
        {lines.count}
      </Notice>
      {failed && (
        <Notice tone="error" icon="circle-alert" role="alert">
          {t.recalcFailed}
        </Notice>
      )}
    </Dialog>
  );
}
