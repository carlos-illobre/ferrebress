// La confirmación del redondeo en la 1.5 (06 · R3.4, E18): cuántos precios cambian, unos ejemplos, con
// «Cambiar N precios» y «Cancelar»; si el recálculo no se pudo, lo dice y deja reintentar (R3.5, E22).
import type { AdministrationGroups } from '../../../modules/administration/model.ts';
import { texts } from '../../../modules/administration/model.ts';
import { Button } from '../ui/button/Button.tsx';
import { Dialog } from '../ui/dialog/Dialog.tsx';

const t = texts.rounding;
const screen = 'administration-confirm';

export function Confirm({ model }: { model: AdministrationGroups }) {
  // Se dibuja solo con la confirmación abierta, y entonces el modelo da sus líneas.
  const lines = model.confirm as NonNullable<AdministrationGroups['confirm']>;
  const failed = model.asked?.failed;
  return (
    <Dialog
      title={lines.title}
      subtitle={t.confirmDetail}
      foot={
        <>
          <Button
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
      <p class="admin-count">{lines.count}</p>
      <table class="admin-examples">
        <tbody>
          {lines.examples.map((one) => (
            <tr key={one.name}>
              <td>{one.name}</td>
              <td class="num">{one.change}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {failed && <p role="alert">{t.recalcFailed}</p>}
    </Dialog>
  );
}
