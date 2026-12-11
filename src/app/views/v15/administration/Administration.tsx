// Más → Administración en la 1.5 (06 · pantalla 1; maqueta desktop/administration y phone/administration;
// administration.md § 13.5). Arriba, los accesos directos a las pantallas que ponen otros módulos, cada
// uno solo con su permiso, y desde cualquiera de ellas se vuelve a los ajustes (R1.10). En la computadora,
// la lista de los grupos a la izquierda, con su letra (Alt + G la marca y la letra sola elige, R1.8), y los
// ajustes del elegido al lado; en el celular, la lista de los grupos y una página por grupo con «‹ Atrás»
// (R1.9), sin letras. Se baja al abrirla, con sus íconos.
import { useEffect, useRef } from 'preact/hooks';
import {
  type AdministrationGroups,
  groupTexts,
  type Jump,
  type Placed,
  type SettingGroup,
  texts,
  useAdministrationGroups,
} from '../../../modules/administration/model.ts';
import {
  type AdministrationPanel,
  type AdministrationScreen,
  useSlotCards,
} from '../../../modules/frame/model.ts';
import { isPhone } from '../../../platform/view/device.ts';
import { GoRow } from '../ui/go-row/GoRow.tsx';
import { Help } from '../ui/help/Help.tsx';
import { administrationShapes } from '../ui/icon/administration-shapes.tsx';
import { addShapes, Icon } from '../ui/icon/Icon.tsx';
import { Key } from '../ui/key/Key.tsx';
import { Business, Zone } from './Business.tsx';
import { Confirm } from './Confirm.tsx';
import { SettingRows } from './Rows.tsx';
import './administration.css';
import './controls.css';
// Lo del celular, después de todo lo demás: lo pisa.
import './phone.css';

addShapes(administrationShapes);

type Props = { model: AdministrationGroups };

function Jumps({ model }: Props) {
  const phone = isPhone();
  return (
    <nav class="door-cards" aria-label={groupTexts.jumps}>
      {model.jumps.map((jump: Jump) => (
        <button type="button" class="door-card" key={jump.id} onClick={() => model.go(jump.id)}>
          <b>{phone ? jump.title.short : jump.title.long}</b>
          {jump.count > 0 ? (
            <span class="count">{jump.count}</span>
          ) : (
            <Icon name="chevron-right" size="small" />
          )}
        </button>
      ))}
    </nav>
  );
}

// Lo que dice arriba: que vale para todos o, sin el permiso, que solo se mira y quién lo tiene (R1.2).
function Intro({ model }: Props) {
  if (!model.canChange)
    return (
      <p class="notice">
        <Icon name="lock" size="small" />
        {groupTexts.readOnly}
        <Help
          label={groupTexts.readOnly}
          text={texts.noPermission(model.holders)}
          ok={groupTexts.ok}
        />
      </p>
    );
  const { forAll } = groupTexts;
  return (
    <p class="admin-note">
      {isPhone() ? forAll.short : forAll.long}
      <Help label={forAll.long} text={forAll.help} ok={groupTexts.ok} />
    </p>
  );
}

function Group({ model, group }: Props & { group: SettingGroup }) {
  return (
    <section class="settings-group" aria-label={group.name}>
      <h2>{group.name}</h2>
      {group.zone && <Zone zone={group.zone} />}
      {group.rows.length > 0 && (
        <div class="panel">
          <SettingRows model={model} rows={group.rows} />
        </div>
      )}
      {group.id === 'business' && <Business model={model} />}
      {group.panels.map((id) => {
        const Panel = model.panelOf(id);
        return Panel && <Panel key={id} />;
      })}
    </section>
  );
}

// La lista de los grupos en la computadora: una casilla por grupo, con su letra (data-key) en una región
// con letras propias, así la letra sola lo elige. Alt + G lleva el cursor a la elegida.
function GroupList({ model, shown }: Props & { shown: SettingGroup }) {
  const current = useRef<HTMLInputElement>(null); // vista: la casilla elegida, para llevarle el cursor
  useEffect(() => {
    if (model.toGroups > 0) current.current?.focus();
  }, [model.toGroups]);
  return (
    <fieldset class="group-nav" data-letters="">
      <legend>{groupTexts.groups}</legend>
      {model.groups.map((group) => (
        <label key={group.id} class={group.id === shown.id ? 'is-current' : ''}>
          <input
            type="radio"
            name="admin-group"
            {...(group.id === shown.id && { ref: current })}
            data-key={group.letter.toLowerCase()}
            checked={group.id === shown.id}
            onClick={() => model.choose(group.id)}
          />
          <span class="grow">{group.name}</span>
          <Key>{group.letter}</Key>
        </label>
      ))}
    </fieldset>
  );
}

function Desktop({ model }: Props) {
  const shown = model.shownGroup;
  return (
    <div class="settings">
      {shown && <GroupList model={model} shown={shown} />}
      <div class="settings-body">
        <Intro model={model} />
        <Jumps model={model} />
        {shown && <Group model={model} group={shown} />}
      </div>
    </div>
  );
}

function Phone({ model }: Props) {
  const page = model.group;
  if (page)
    return (
      <div class="settings-page">
        <button type="button" class="admin-back" onClick={model.back}>
          <Icon name="chevron-left" size="small" />
          {groupTexts.back}
        </button>
        <Group model={model} group={page} />
      </div>
    );
  return (
    <div class="settings-page">
      <Jumps model={model} />
      <h2 class="admin-list-head">
        {groupTexts.settings}
        <Intro model={model} />
      </h2>
      <div class="panel">
        {model.groups.map((group) => (
          <GoRow
            key={group.id}
            icon="sliders-horizontal"
            title={group.name}
            line={group.line}
            onGo={() => model.choose(group.id)}
          />
        ))}
      </div>
    </div>
  );
}

// Sin lo que trajo el servidor: cargando, o sin conexión y sin haberlo visto (R1.6, E07).
function Waiting({ model }: Props) {
  const never = model.failed;
  return (
    <div class="admin-wait">
      <p>{never ? (model.online ? texts.loadFailed : texts.neverSeen) : texts.loading}</p>
      {never && (
        <button type="button" class="btn" onClick={model.retry}>
          {texts.retry}
        </button>
      )}
    </div>
  );
}

function Settings({ model }: Props) {
  if (!model.data) return <Waiting model={model} />;
  const stale = !model.fresh || !model.online;
  return (
    <div class={stale ? 'admin is-stale' : 'admin'}>
      {stale && <p class="notice">{texts.offline(model.seenAtShown).long}</p>}
      {isPhone() ? <Phone model={model} /> : <Desktop model={model} />}
      {model.asked && <Confirm model={model} />}
    </div>
  );
}

// Lo que pusieron otros módulos en Administración, que la persona puede ver (frame.md § 7.12).
const usePlaced = (): Placed => ({
  screens: useSlotCards('administration.screens') as unknown as AdministrationScreen[],
  panels: useSlotCards('administration.panels') as unknown as AdministrationPanel[],
});

export function Administration() {
  const model = useAdministrationGroups(usePlaced());
  const Other = model.opened?.screen;
  if (!Other) return <Settings model={model} />;
  return (
    <div class="admin">
      <Jumps model={model} />
      <Other />
    </div>
  );
}
