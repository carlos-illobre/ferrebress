// Las muestras de las piezas sueltas del marco de la computadora (C3): «Sin permiso» con y sin quién lo
// da; «Próximamente»; la cinta del ambiente de pruebas y el bloqueo de versión, en su recuadro; y el
// lector de códigos en cada estado, como los dibuja la maqueta (common/frame.js).
import { Blocker } from '../../../frame/Blocker/Blocker.tsx';
import { NoPermissionCard } from '../../../frame/NoPermission/NoPermissionCard.tsx';
import { Scanner, type ScannerProps } from '../../../frame/Scanner/Scanner.tsx';
import { Soon } from '../../../frame/Soon/Soon.tsx';
import { TestFrame } from '../../../frame/TestFrame/TestFrame.tsx';
import { Button } from '../../../ui/button/Button.tsx';
import { HelpQ } from '../../../ui/help/HelpQ.tsx';
import { none, ok } from '../../sample.ts';
import { Box } from './frame.tsx';
import { Stage } from './stage.tsx';

const blocked = {
  screen: 'Cierres de caja',
  title: 'No tenés permiso para Cierres de caja',
  missing: 'Falta «Ver los cierres».',
  why: 'Cada pantalla pide un permiso. Te lo da quien tiene «Administrar roles».',
  goTo: { label: 'Ir a Vender', go: none },
  copy: async () => {},
  who: undefined,
};

const words = {
  why: 'Para qué sirve',
  understood: 'Entendido',
  going: 'Yendo',
  copying: 'Copiando',
  copy: 'Copiar el pedido',
};

export function NoPermissionSample() {
  const who = {
    summary: 'Te lo da Lucía Ferreyra',
    rows: [
      { label: 'Lo tienen', value: 'Administrador (Lucía Ferreyra) · Encargado (Marcos Paz)' },
      { label: 'Te lo puede dar', value: 'Quien tiene «Administrar roles»: Lucía Ferreyra' },
      { label: 'Tus roles', value: 'Vendedor' },
    ],
  };
  return (
    <div class="kit-showcase-rows">
      <NoPermissionCard blocked={{ ...blocked, who }} words={words} />
      <NoPermissionCard blocked={{ ...blocked, goTo: '' }} words={words} />
    </div>
  );
}

export function SoonSample() {
  return (
    <Soon
      title="Próximamente"
      line="Esta pantalla todavía no está en la versión 1.5."
      exits={[
        { id: 'sale', icon: 'shopping-cart', label: 'Vender', go: none },
        { id: 'products', icon: 'tags', label: 'Catálogo', go: none },
      ]}
    />
  );
}

export function TestFrameSample() {
  return (
    <Box height={120}>
      <TestFrame text="Ambiente de prueba · nada de esto es real" />
    </Box>
  );
}

export function BlockerSample() {
  return (
    <Box height={340}>
      <Stage height={340}>
        <Blocker
          title="Hay que actualizar para seguir"
          icon="refresh-cw"
          help={
            <HelpQ
              label="Hay que actualizar para seguir"
              body="El servidor ya no entiende esta versión."
              ok={ok}
            />
          }
        >
          <Button doing="Actualizando" look="primary" size="lg" onPress={none}>
            Actualizar
          </Button>
        </Blocker>
      </Stage>
    </Box>
  );
}

const scanning: ScannerProps = {
  title: 'Escanear',
  subtitle: 'Lee un código y se cierra',
  state: 'reading',
  says: 'Leyendo con el celular…',
  line: 'Apuntá la cámara del Moto G54 al código.',
  typing: {
    label: 'O escribí el código',
    value: '',
    placeholder: '7791234567890',
    onInput: none,
    onSend: none,
  },
  close: { label: 'Cerrar', onPress: none },
};

export function ScannerSample() {
  const states: ScannerProps[] = [
    scanning,
    {
      ...scanning,
      state: 'unlinked',
      says: 'El lector es la cámara del celular. Vinculalo una vez y escaneás desde acá.',
      action: { label: 'Vincular el celular', icon: 'qr-code', onPress: none },
    },
    {
      ...scanning,
      state: 'paused',
      says: 'Están desconectados: reconectá para usar el celular',
      action: { label: 'Reconectar', icon: 'link', onPress: none },
    },
    { ...scanning, state: 'waiting', says: 'Abrí Ferrebress en el celular y apuntá al código.' },
  ];
  return (
    <div class="kit-showcase-rows">
      {states.map((one) => (
        <Stage key={one.state} height={420}>
          <Scanner {...one} />
        </Stage>
      ))}
    </div>
  );
}
