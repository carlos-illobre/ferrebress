// Lo que se abre encima en la página del kit (la hoja, el diálogo y la tostada), cada uno solo: se
// dibuja arriba de todo y deja inerte lo de atrás, así su captura es la de la página entera.
import type { ComponentChildren } from 'preact';
import { Button } from '../ui/button/Button.tsx';
import { Dialog } from '../ui/dialog/Dialog.tsx';
import { LayerRoot } from '../ui/layer/LayerRoot.tsx';
import { Sheet } from '../ui/sheet/Sheet.tsx';
import { Toast } from '../ui/toast/Toast.tsx';
import { none } from './sample.ts';

export type KitLayer = 'sheet' | 'dialog' | 'toast';

export const layers: Record<KitLayer, () => ComponentChildren> = {
  sheet: () => (
    <Sheet
      title="Cobrar"
      subtitle="Juan Pérez"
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
      subtitle="No se deshace"
      size="sm"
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
    <LayerRoot
      toasts={
        <Toast text="Aviso guardado" icon="check" actions={[{ label: 'Deshacer', run: none }]} />
      }
    />
  ),
};
