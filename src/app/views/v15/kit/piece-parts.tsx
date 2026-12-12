// Las partes de la página del kit con las demás piezas de la 1.5 (E1a.08 y E1a.09), con datos de
// muestra: botones y teclas, la ayuda y el desplegable, pestañas y elecciones, filas, la barra de una lista
// con el detalle al lado, las esperas y los íconos. Cada una es la que saca su captura en claro y oscuro (T172).
import { Button } from '../ui/button/Button.tsx';
import { Chip, Chips } from '../ui/chip/Chip.tsx';
import { Disclosure } from '../ui/disclosure/Disclosure.tsx';
import { DotsMenu } from '../ui/dots/DotsMenu.tsx';
import { Empty } from '../ui/empty/Empty.tsx';
import { InputGroup } from '../ui/field/InputGroup.tsx';
import { HelpQ } from '../ui/help/HelpQ.tsx';
import { Icon } from '../ui/icon/Icon.tsx';
import { Hint } from '../ui/key/Hint.tsx';
import { ListTopBar } from '../ui/list-top-bar/ListTopBar.tsx';
import { PalettePick } from '../ui/palette-pick/PalettePick.tsx';
import { ProgressWait } from '../ui/progress-wait/ProgressWait.tsx';
import { RowAction } from '../ui/row-action/RowAction.tsx';
import { Search } from '../ui/search/Search.tsx';
import { SectionHead } from '../ui/section-head/SectionHead.tsx';
import { SettingRow } from '../ui/settings/SettingRow.tsx';
import { DetailPane } from '../ui/split/DetailPane.tsx';
import { Split } from '../ui/split/Split.tsx';
import { Tabs } from '../ui/tabs/Tabs.tsx';
import { everyIcon } from './every-icon.ts';
import { Part } from './Part.tsx';
import { none, ok } from './sample.ts';
import '../mockup/common/block.css';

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

export function ButtonsPart() {
  return (
    <Part name="Botones y teclas">
      <div class="kit-row">
        <Button doing="Guardando" onPress={none} look="primary" icon="save">
          Guardar
        </Button>
        <Button doing="Copiando" onPress={none} icon="copy">
          Copiar
        </Button>
        <Button doing="Mirando" onPress={none} look="dark">
          Ver
        </Button>
        <Button doing="Sumando" onPress={none} look="soft" icon="plus">
          Sumar
        </Button>
        <Button doing="Cerrando" onPress={none} look="plain" size="sm" icon="x" closes>
          Cancelar
        </Button>
        <Button doing="Borrando" onPress={none} disabled>
          Apagado
        </Button>
      </div>
      <div class="kit-row">
        <Hint>Enter</Hint>
        <Hint>Esc</Hint>
        <RowAction index={1} doing="Abriendo" onPress={none} icon="eye">
          Abrir
        </RowAction>
        <DotsMenu label="Otras cosas" groups={dotsGroups} />
      </div>
    </Part>
  );
}

export function HelpPart() {
  return (
    <Part name="Ayuda y desplegable">
      <p class="kit-row">
        Qué es el margen <HelpQ label="Por qué" body="Lo que se le suma al costo." ok={ok} />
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
      <SectionHead look="group">Caja</SectionHead>
      <SettingRow
        name="Días"
        help={<HelpQ label="Días" body="Cuántos días se guarda" ok={ok} />}
        range="de 1 a 30"
      >
        <InputGroup label="Días" numeric value="7" affixEnd="días" />
      </SettingRow>
      <Empty
        title="Todavía no hay ventas"
        icon="receipt"
        help={<HelpQ label="Por qué está vacía" body="Las ventas del día aparecen acá." ok={ok} />}
        line="Cuando cobres la primera, la vas a ver."
      />
    </Part>
  );
}

export function SearchPart() {
  return (
    <Part name="Buscar y dividir">
      <ListTopBar look="filters" end={<span class="quiet">Al 12:45</span>}>
        <Search label="Buscá un producto" value="clavo" onInput={none} />
        <Chips>
          <Chip onPress={none} selected>
            Con deuda
          </Chip>
          <Chip onPress={none}>Atrasados</Chip>
        </Chips>
      </ListTopBar>
      <Split list={<p>Clavos de 2 pulgadas</p>}>
        <DetailPane
          look="pane"
          label="Ficha"
          empty={{ icon: 'mouse-pointer-2', text: 'Elegí un producto' }}
        />
      </Split>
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
        {everyIcon.map((name) => (
          <Icon key={name} name={name} />
        ))}
      </div>
    </Part>
  );
}
