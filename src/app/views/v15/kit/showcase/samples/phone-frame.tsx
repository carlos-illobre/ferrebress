// Las muestras del marco del celular (C4): el aparato con la cabecera, las pestañas, la luz, la barra de
// la acción principal y el menú de abajo; «Sin permiso» del celular; la hoja que pide una foto y la
// cámara, con las variantes de v15-components.md § 4.5. Cada una en su recuadro del ancho del celular;
// con la ventana ancha, dice que es del celular.
import { PhoneNoPermission } from '../../../frame/NoPermission/PhoneNoPermission.tsx';
import { ActionBar, BarRow } from '../../../frame/phone/ActionBar.tsx';
import { Camera } from '../../../frame/phone/Camera.tsx';
import { PhHead } from '../../../frame/phone/PhHead.tsx';
import { PhNav } from '../../../frame/phone/PhNav.tsx';
import { PhoneFrame } from '../../../frame/phone/PhoneFrame.tsx';
import { PhotoAsk } from '../../../frame/phone/PhotoAsk.tsx';
import { PhTabs } from '../../../frame/phone/PhTabs.tsx';
import { LightLead, StatusPill } from '../../../frame/phone/StatusPill.tsx';
import { none } from '../../sample.ts';
import { PhoneOnly, Stage } from './stage.tsx';

const parts = [
  { id: 'sell', name: 'Vender', icon: 'shopping-cart', on: true, onPress: none },
  {
    id: 'catalog',
    name: 'Catálogo',
    icon: 'package',
    on: false,
    mark: { kind: 'count', text: '3' },
    onPress: none,
  },
  { id: 'stock', name: 'Depósito', icon: 'warehouse', on: false, onPress: none },
  { id: 'more', name: 'Más', icon: 'menu', on: false, onPress: none },
] as const;

const tabs = [
  { id: 'sale', label: 'Vender' },
  { id: 'cash', label: 'Caja', count: 2 },
];

const offline = (
  <StatusPill
    status="conn"
    tone="amber"
    lead={<LightLead tone="urgent" spins />}
    text="Enviando 3…"
    label="La conexión: enviando 3"
  />
);

function Lines() {
  return (
    <section class="screen">
      {['Martillo carpintero', 'Destornillador plano', 'Cinta métrica 5 m', 'Tornillos 6 × 40'].map(
        (name) => (
          <p key={name} class="t-body">
            {name}
          </p>
        ),
      )}
    </section>
  );
}

export function PhoneFrameSample() {
  return (
    <PhoneOnly>
      <Stage height={720}>
        <PhoneFrame
          title="Vender"
          bar={
            <BarRow>
              <button type="button" class="btn grow">
                Presupuesto
              </button>
              <button type="button" class="btn btn-primary grow">
                Cobrar
              </button>
            </BarRow>
          }
          nav={<PhNav label="Menú" parts={parts} />}
        >
          <PhHead title="Vender" eye={false} status={offline} />
          <PhTabs label="Vender" tabs={tabs} selected="sale" onPick={none} />
          <Lines />
        </PhoneFrame>
      </Stage>
    </PhoneOnly>
  );
}

export function ActionBarSample() {
  return (
    <PhoneOnly>
      <ActionBar>
        <BarRow>
          <button type="button" class="btn grow">
            Corregir
          </button>
          <button type="button" class="btn btn-primary grow">
            Recibir
          </button>
        </BarRow>
      </ActionBar>
    </PhoneOnly>
  );
}

const blocked = {
  screen: 'registerClosings',
  title: 'No tenés permiso para ver los cierres',
  missing: 'Falta «Ver los cierres de caja».',
  why: 'Para controlar lo que entró y salió de la caja.',
  goTo: { label: 'Ir a Vender', go: none },
  copy: () => Promise.resolve(),
  who: {
    summary: 'Te lo da Lucía Ferreyra',
    rows: [
      { label: 'Lo tiene', value: 'Encargado' },
      { label: 'Te lo da', value: 'Lucía Ferreyra' },
    ],
  },
};

export function PhoneNoPermissionSample() {
  return (
    <PhoneOnly>
      <PhoneNoPermission blocked={blocked} />
    </PhoneOnly>
  );
}

const photo = {
  title: 'La computadora quiere una foto',
  detail: 'De Martillo carpintero. Llega a la ficha que la pidió.',
  picks: [
    { label: 'Sacar la foto', camera: true },
    { label: 'Elegir de la galería', camera: false },
  ],
  accept: 'image/jpeg,image/png,image/webp',
  onOpen: none,
  onFile: none,
  cancel: 'Cancelar',
  onClose: none,
};

export function PhotoAskSample() {
  return (
    <PhoneOnly>
      <div class="kit-showcase-rows">
        <Stage height={600}>
          <PhotoAsk {...photo} sending={{ label: 'Mandando la foto…', percent: 60 }} />
        </Stage>
        <Stage height={600}>
          <PhotoAsk {...photo} says="Ese formato no se puede usar: sacala con la cámara." alert />
        </Stage>
      </div>
    </PhoneOnly>
  );
}

const typing = {
  label: 'O tipeá el código',
  send: 'Buscar',
  value: '',
  onInput: none,
  onSend: none,
};

export function CameraSample() {
  return (
    <PhoneOnly>
      <div class="kit-showcase-rows">
        <Stage height={720}>
          <Camera
            title="Escanear"
            close="Cerrar"
            onClose={none}
            torch={{ label: 'Linterna', on: false, onPress: none }}
            hint="Apuntá al código de barras"
            read={{ name: 'Martillo carpintero', sub: '7790001000017', count: '2' }}
            modes={[
              { label: 'De a uno', on: true, onPress: none },
              { label: 'De corrido', icon: 'scan-line', on: false, onPress: none },
            ]}
            log={{ text: '2 lecturas · sigue abierta', count: true }}
            typing={typing}
          />
        </Stage>
        <Stage height={720}>
          <Camera
            title="Escanear"
            close="Cerrar"
            onClose={none}
            hint="Apuntá al código de barras"
            off={{
              icon: 'camera-off',
              title: 'No se puede usar la cámara',
              lines: ['Chrome no tiene permiso. Para dárselo:'],
              steps: ['Tocá el candado, arriba.', 'Prendé «Cámara».'],
              open: { label: 'Abrir la cámara', onPress: none },
            }}
            typing={{ ...typing, error: 'Un código tiene hasta 64 letras y números.' }}
          />
        </Stage>
      </div>
    </PhoneOnly>
  );
}
