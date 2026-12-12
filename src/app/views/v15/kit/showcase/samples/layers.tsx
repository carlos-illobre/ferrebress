// Las muestras de las capas de la computadora (C2): el lugar de las capas, el diálogo, la hoja lateral, el
// menú flotante y la tostada, con cada variante y cada estado de v15-components.md § 4.2 y § 4.3, como
// los abre la vitrina de la maqueta (common/index.html «Capas»). Cada una abierta en su recuadro.
import { Dialog } from '../../../ui/dialog/Dialog.tsx';
import { Drawer } from '../../../ui/dialog/Drawer.tsx';
import { Hint } from '../../../ui/key/Hint.tsx';
import { Tip } from '../../../ui/layer/Tip.tsx';
import { MenuItem, MenuList, MenuSep } from '../../../ui/popover/MenuList.tsx';
import { Popover } from '../../../ui/popover/Popover.tsx';
import { Toast } from '../../../ui/toast/Toast.tsx';
import { none } from '../../sample.ts';
import { Opened, Stage } from './stage.tsx';

function Foot({ action, danger }: { action: string; danger?: boolean }) {
  return (
    <>
      <span class="spacer" />
      <button type="button" class="btn btn-plain" data-close="">
        Cancelar <Hint>Esc</Hint>
      </button>
      <button type="button" class={danger ? 'btn btn-danger strong' : 'btn btn-primary'}>
        {action} <Hint>Enter</Hint>
      </button>
    </>
  );
}

const field = (
  <div class="field">
    <label for="showcase-item">Descripción</label>
    <input id="showcase-item" class="input" value="Tornillo para madera" />
  </div>
);

export function LayerRootSample() {
  return (
    <Stage height={160} toasts={<Toast text="Guardado" ok />}>
      <Tip text="Vender" at={{ left: 24, top: 24 }} />
    </Stage>
  );
}

export function DialogSample() {
  return (
    <div class="kit-showcase-rows">
      <Stage height={380}>
        <Dialog
          title="Ítem libre"
          subtitle="Algo que no está en el catálogo"
          icon="pencil"
          onClose={none}
          foot={<Foot action="Agregar" />}
        >
          {field}
        </Dialog>
      </Stage>
      <Stage height={320}>
        <Dialog
          title="¿Borrar el producto?"
          subtitle="No se deshace"
          icon="trash-2"
          tone="error"
          size="sm"
          onClose={none}
          foot={<Foot action="Borrar" danger />}
        >
          <p class="t-body">Se borra de la lista y de las ventas que vengan.</p>
        </Dialog>
      </Stage>
      <Stage height={320}>
        <Dialog
          title="Hay que actualizar"
          icon="refresh-cw"
          tone="urgent"
          size="sm"
          foot={
            <>
              <span class="t-detail">Tarda unos segundos</span>
              <span class="spacer" />
              <button type="button" class="btn btn-primary">
                Actualizar
              </button>
            </>
          }
        >
          <p class="t-body">El servidor ya no entiende esta versión.</p>
        </Dialog>
      </Stage>
      <Stage height={360}>
        <Dialog title="Sin ícono, grande" size="lg" onClose={none} foot={<Foot action="Listo" />}>
          <p class="t-body">El diálogo grande, sin ícono en la cabecera.</p>
        </Dialog>
      </Stage>
    </div>
  );
}

export function DrawerSample() {
  return (
    <div class="kit-showcase-rows">
      {([undefined, 'lg'] as const).map((size) => (
        <Stage key={size ?? 'base'} height={360}>
          <Drawer
            title="Martillo carpintero"
            subtitle="Bahco · BAH-428"
            back="Productos"
            size={size}
            onClose={none}
            foot={<Foot action="Guardar" />}
          >
            <dl class="facts">
              <dt>Costo</dt>
              <dd>$ 15.000</dd>
              <dt>Precio</dt>
              <dd>$ 24.000</dd>
            </dl>
          </Drawer>
        </Stage>
      ))}
    </div>
  );
}

export function PopoverSample() {
  return (
    <Stage height={300}>
      <Opened label="Menú flotante">
        {(anchor) => (
          <Popover anchor={anchor} onClose={none} letters>
            <MenuList>
              <MenuItem icon="pencil" letter="E" onPick={none}>
                Editar
              </MenuItem>
              <MenuItem icon="copy" letter="C" onPick={none}>
                Copiar
              </MenuItem>
              <MenuItem icon="list" disabled onPick={none}>
                Apagada
              </MenuItem>
              <MenuSep />
              <MenuItem icon="trash-2" letter="B" danger onPick={none}>
                Borrar
              </MenuItem>
            </MenuList>
          </Popover>
        )}
      </Opened>
    </Stage>
  );
}

export function ToastSample() {
  return (
    <Stage
      height={300}
      toasts={
        <>
          <Toast text="Quitaste «Cinta métrica 5 m»" undo={{ label: 'Deshacer', run: none }} />
          <Toast text="Guardado" ok />
          <Toast
            text="Se mandó a la computadora"
            undo={{ label: 'Deshacer', run: none }}
            actions={[{ label: 'Ver', run: none }]}
          />
          <Toast text="Sin conexión" icon="wifi-off" />
          <Toast
            text="No se pudo mandar"
            tone="error"
            actions={[{ label: 'Reintentar', run: none }]}
          />
        </>
      }
    >
      {null}
    </Stage>
  );
}
