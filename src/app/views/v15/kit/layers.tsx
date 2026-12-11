// Lo que se abre encima en la página del kit (la hoja, el diálogo y la tostada), cada uno solo: se
// dibuja arriba de todo y deja inerte lo de atrás, así su captura es la de la página entera.
import type { ComponentChildren } from 'preact';
import { Button } from '../ui/button/Button.tsx';
import { Dialog } from '../ui/dialog/Dialog.tsx';
import { Sheet } from '../ui/sheet/Sheet.tsx';
import { Toast } from '../ui/toast/Toast.tsx';
import { none } from './sample.ts';

export type KitLayer = 'sheet' | 'dialog' | 'toast';

export const layers: Record<KitLayer, () => ComponentChildren> = {
  sheet: () => (
    <Sheet
      title="Cobrar"
      line="Juan Pérez"
      onClose={none}
      foot={
        <Button doing="Cobrando" onPress={none} look="primary">
          Cobrar
        </Button>
      }
    >
      <p>Lo que se cobra, en una hoja.</p>
    </Sheet>
  ),
  dialog: () => (
    <Dialog
      title="¿Borrar el producto?"
      line="No se deshace"
      size="small"
      foot={
        <Button doing="Borrando" onPress={none} look="danger-strong">
          Borrar
        </Button>
      }
    >
      <p>Se borra de la lista y de las ventas que vengan.</p>
    </Dialog>
  ),
  toast: () => (
    <Toast
      notice={{
        words: { long: 'Se guardó el aviso para mandarlo', short: 'Aviso guardado' },
        icon: 'check',
        action: { label: 'Deshacer', run: none },
      }}
      onAct={none}
    />
  ),
};
