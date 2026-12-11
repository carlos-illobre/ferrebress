// Las partes de la página del kit con las demás piezas de la 1.5 (E1a.08 y E1a.09), con datos de
// muestra: botones y teclas, la ayuda y el desplegable, pestañas y elecciones, filas, el buscador, las
// esperas y los íconos. Cada una es la que saca su captura en claro y oscuro (T172).
import { Button } from '../ui/button/Button.tsx';
import { Disclosure } from '../ui/disclosure/Disclosure.tsx';
import { Dots } from '../ui/dots/Dots.tsx';
import { Empty } from '../ui/empty/Empty.tsx';
import { GoRow } from '../ui/go-row/GoRow.tsx';
import { GroupHead } from '../ui/group-head/GroupHead.tsx';
import { Help } from '../ui/help/Help.tsx';
import { Hero } from '../ui/hero/Hero.tsx';
import { administrationShapes } from '../ui/icon/administration-shapes.tsx';
import { auditLogShapes } from '../ui/icon/audit-log-shapes.tsx';
import { catalogShapes } from '../ui/icon/catalog-shapes.tsx';
import { deviceSettingsShapes } from '../ui/icon/device-settings-shapes.tsx';
import { addShapes, Icon, type IconName } from '../ui/icon/Icon.tsx';
import { linkShapes } from '../ui/icon/link-shapes.tsx';
import { menuShapes } from '../ui/icon/menu-shapes.tsx';
import { peopleShapes } from '../ui/icon/people-shapes.tsx';
import { permissionShapes } from '../ui/icon/permission-shapes.tsx';
import { priceListsShapes } from '../ui/icon/price-lists-shapes.tsx';
import { rolesShapes } from '../ui/icon/roles-shapes.tsx';
import { shapes } from '../ui/icon/shapes.tsx';
import { Key } from '../ui/key/Key.tsx';
import { PalettePick } from '../ui/palette-pick/PalettePick.tsx';
import { ProgressWait } from '../ui/progress-wait/ProgressWait.tsx';
import { RowAction } from '../ui/row-action/RowAction.tsx';
import { SearchTop } from '../ui/search-top/SearchTop.tsx';
import { SettingRow } from '../ui/setting-row/SettingRow.tsx';
import { Split } from '../ui/split/Split.tsx';
import { Tabs } from '../ui/tabs/Tabs.tsx';
import { Part } from './Part.tsx';
import { none, ok } from './sample.ts';

const dotsGroups = [
  {
    title: 'Acciones',
    actions: [
      { id: 'edit', label: 'Cambiar', icon: 'pencil', run: none },
      { id: 'off', label: 'Sin conexión', run: none, disabled: true },
      { id: 'delete', label: 'Borrar', icon: 'trash-2', run: none, danger: true },
    ],
  },
  { title: 'Filtros', actions: [{ id: 'mine', label: 'Solo los míos', run: none, on: true }] },
] as const;

// Los íconos que llegan con cada pantalla, todos de entrada: la página los muestra a todos juntos.
const later = [
  administrationShapes,
  auditLogShapes,
  catalogShapes,
  deviceSettingsShapes,
  linkShapes,
  peopleShapes,
  permissionShapes,
  priceListsShapes,
  rolesShapes,
];
for (const more of later) addShapes(more);
const icons = [
  ...new Set([shapes, menuShapes, ...later].flatMap((drawn) => Object.keys(drawn))),
] as IconName[];

export function ButtonsPart() {
  return (
    <Part name="Botones y teclas">
      <div class="kit-row">
        <Button doing="Guardando" onPress={none} primary icon="save">
          Guardar
        </Button>
        <Button doing="Copiando" onPress={none} icon="copy">
          Copiar
        </Button>
        <Button doing="Mirando" onPress={none} look="outline">
          Ver
        </Button>
        <Button doing="Sumando" onPress={none} look="soft" icon="plus">
          Sumar
        </Button>
        <Button doing="Cerrando" onPress={none} look="plain" size="small" icon="x" closes>
          Cancelar
        </Button>
        <Button doing="Borrando" onPress={none} disabled>
          Apagado
        </Button>
      </div>
      <div class="kit-row">
        <Key>Enter</Key>
        <Key state="changed">R</Key>
        <Key state="waiting">…</Key>
        <RowAction index={1} doing="Abriendo" onPress={none} icon="eye">
          Abrir
        </RowAction>
        <Dots label="Otras cosas" groups={dotsGroups} />
      </div>
    </Part>
  );
}

export function HelpPart() {
  return (
    <Part name="Ayuda y desplegable">
      <p class="kit-row">
        Qué es el margen <Help label="Por qué" text="Lo que se le suma al costo." ok={ok} />
      </p>
      <Disclosure summary="Más datos" value="3 cambios" open>
        Lo que se puede consultar pero no es la tarea.
      </Disclosure>
      <Disclosure summary="Cerrado">Adentro</Disclosure>
    </Part>
  );
}

export function ChoicesPart() {
  return (
    <Part name="Pestañas y elecciones">
      <Tabs
        label="Vistas"
        tabs={[
          { id: 'today', label: 'Hoy', count: 4 },
          { id: 'week', label: 'La semana' },
          { id: 'month', label: 'El mes' },
        ]}
        selected="today"
        onPick={none}
      />
      <PalettePick
        label="Colores"
        palettes={[
          { id: 'lavender', name: 'Lavanda' },
          { id: 'clay', name: 'Arcilla' },
          { id: 'steel', name: 'Acero' },
          { id: 'forest', name: 'Bosque' },
        ]}
        selected="lavender"
        onPick={none}
      />
    </Part>
  );
}

export function RowsPart() {
  return (
    <Part name="Filas">
      <GroupHead>Caja</GroupHead>
      <SettingRow name="Días" help="Cuántos días se guarda" ok={ok} range="de 1 a 30">
        <input aria-label="Días" value="7" />
      </SettingRow>
      <GoRow icon="settings" title="Lectores" line="3 configurados" onGo={none} />
      <div class="kit-row">
        <Hero
          label="Se debe"
          help="Lo que deben los clientes"
          ok={ok}
          value="$ 1.234"
          line="12 clientes"
        />
        <Hero label="Caja" ok={ok} value="$ 9" small />
      </div>
      <Empty
        title="Todavía no hay ventas"
        icon="receipt"
        why="Las ventas del día aparecen acá."
        ok={ok}
        line="Cuando cobres la primera, la vas a ver."
      />
    </Part>
  );
}

export function SearchPart() {
  return (
    <Part name="Buscar y dividir">
      <SearchTop
        label="Buscá un producto"
        query="clavo"
        onInput={none}
        scan={{ label: 'Escanear', onScan: none }}
      />
      <Split
        list={<p>Clavos de 2 pulgadas</p>}
        card={undefined}
        none="Elegí un producto"
        cardLabel="Ficha"
      />
    </Part>
  );
}

export function WaitsPart() {
  return (
    <Part name="Esperas">
      <ProgressWait doing="Esperando al servidor" />
      <ProgressWait
        doing="Subiendo la lista"
        measured={{ done: 3, total: 10, text: '3 de 10 MB' }}
      />
      <ProgressWait doing="Subiendo la lista" done="Listo" />
    </Part>
  );
}

export function IconsPart() {
  return (
    <Part name="Íconos">
      <div class="kit-icons">
        {icons.map((name) => (
          <Icon key={name} name={name} />
        ))}
      </div>
    </Part>
  );
}
