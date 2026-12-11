// Las muestras de la base de la biblioteca (C1): el ícono, el botón y las teclas, con cada variante y cada
// estado de v15-components.md § 4.1, como los dibuja la vitrina de la maqueta (common/index.html «Botones y
// teclas»). Las letras con Alt se ven siempre (`show-keys`), y las pone acá la página, no la capa de los
// atajos. El celular no dibuja teclas: la misma muestra, angosta, se ve sin ellas.
import { shortcutHints } from '../../../../../platform/view/shortcut-hints.ts';
import { Button } from '../../../ui/button/Button.tsx';
import { Icon } from '../../../ui/icon/Icon.tsx';
import { Hint } from '../../../ui/key/Hint.tsx';
import { Key } from '../../../ui/key/Key.tsx';
// Los dibujos de todos los íconos.
import '../../every-icon.ts';
import { none } from '../../sample.ts';

const screen = 'showcase';
shortcutHints.set({ ...shortcutHints.get(), [screen]: { charge: 'C', scan: 'E', save: 'G' } });
const key = (command: string) => ({ shortcut: { screen, command } });
// Una espera que no termina: el botón queda con su ruedita.
const forever = () => new Promise(() => {});

export function IconSample() {
  return (
    <div class="kit-showcase-row">
      <Icon name="search" />
      <Icon name="search" size="s" />
      <Icon name="search" size="l" />
      <Icon name="search" size="xl" />
      <Icon name="chevron-right" className="chev" />
    </div>
  );
}

export function ButtonSample() {
  return (
    <div class="show-keys kit-showcase-rows">
      <div class="kit-showcase-row">
        <Button doing="Cobrando" onPress={none} look="primary" icon="banknote" {...key('charge')}>
          Cobrar
        </Button>
        <Button doing="Escaneando" onPress={none} look="dark" icon="scan-barcode" {...key('scan')}>
          Escanear
        </Button>
        <Button doing="Guardando" onPress={none} {...key('save')}>
          Guardar
        </Button>
        <Button doing="Mirando" onPress={none} look="soft">
          Suave
        </Button>
        <Button doing="Volviendo" onPress={none} look="plain" hint="Esc" closes>
          Llano
        </Button>
        <Button doing="Borrando" onPress={none} look="danger" icon="trash-2">
          Borrar
        </Button>
        <Button doing="Borrando" onPress={none} look="danger-strong" icon="trash-2">
          Borrar para siempre
        </Button>
        <Button doing="Abriendo" onPress={none} icon="ellipsis" label="Más" />
        <Button doing="Abriendo" onPress={none} look="soft" size="sm" icon="ellipsis" label="Más" />
        <Button doing="Guardando" onPress={none} disabled>
          Deshabilitado
        </Button>
        <Button doing="Esperando" onPress={forever}>
          Esperar (no termina)
        </Button>
      </div>
      <div class="kit-showcase-row">
        <Button doing="Achicando" onPress={none} size="sm">
          Chico
        </Button>
        <Button doing="Cobrando" onPress={none} look="primary" size="lg">
          Grande
        </Button>
        <Button doing="Agregando" onPress={none} look="plain" size="sm" icon="plus">
          Agregar
        </Button>
      </div>
      <Button doing="Recibiendo" onPress={none} look="primary" block>
        Todo el ancho
      </Button>
      <div class="kit-showcase-row">
        <Button doing="Quitando" onPress={none} look="danger" size="lg" wrap sub="Sigue debiendo">
          Quitar la cuenta
        </Button>
      </div>
    </div>
  );
}

export function KeySample() {
  return (
    <div class="show-keys kit-showcase-row">
      <Key letter="C" />
      <Hint>Enter</Hint>
      <Hint>Esc</Hint>
      <Button doing="Cobrando" onPress={none} look="primary" hint="Enter" {...key('charge')}>
        Cobrar
      </Button>
    </div>
  );
}
