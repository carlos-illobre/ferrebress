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
  type SettingGroup,
  texts,
  useAdministrationGroups,
} from '../../../modules/administration/model.ts';
import { isPhone } from '../../../platform/view/device.ts';
import { Tile } from '../ui/figure/Tile.tsx';
import { HelpQ } from '../ui/help/HelpQ.tsx';
import { addShapes, Icon } from '../ui/icon/Icon.tsx';
import { Key } from '../ui/key/Key.tsx';
import { PhoneItem, PhoneList } from '../ui/phone-list/PhoneList.tsx';
import { Business, Zone } from './Business.tsx';
import { Confirm } from './Confirm.tsx';
import { SettingRows } from './Rows.tsx';
import { groupIcon, groupShapes } from './shapes.tsx';
import '../mockup/common/block.css';
import './administration.css';
import './controls.css';
// Lo del celular, después de todo lo demás: lo pisa.
import './phone.css';

addShapes(groupShapes);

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
            <Icon name="chevron-right" size="s" />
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
        <Icon name="lock" size="s" />
        {groupTexts.readOnly}
        <HelpQ
          label={groupTexts.readOnly}
          body={texts.noPermission(model.holders)}
          ok={groupTexts.ok}
        />
      </p>
    );
  const { forAll } = groupTexts;
  return (
    <p class="admin-note">
      {isPhone() ? forAll.short : [<Icon key="icon" name="users" size="s" />, forAll.long]}
      <HelpQ label={forAll.long} body={forAll.help} ok={groupTexts.ok} />
    </p>
  );
}

function Group({ model, group }: Props & { group: SettingGroup }) {
  return (
    <section class="settings-group" aria-label={group.name}>
      <h2>
        <Icon name={groupIcon(group.id)} />
        {group.name}
      </h2>
      {group.zone && <Zone zone={group.zone} />}
      {group.rows.length > 0 && (
        <div class="panel">
          <SettingRows model={model} rows={group.rows} />
        </div>
      )}
      {group.business && <Business model={model} row={group.business} />}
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
      <legend>
        <Icon name="list" size="s" />
        {groupTexts.groups}
      </legend>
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
          <Icon name={groupIcon(group.id)} size="s" />
          <span class="grow">{group.name}</span>
          <Key letter={group.letter} scope="groups" />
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
          <Icon name="chevron-left" size="s" />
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
      <PhoneList>
        {model.groups.map((group) => (
          <PhoneItem
            key={group.id}
            className="ad-group"
            lead={<Tile icon={groupIcon(group.id)} iconSize="s" />}
            title={group.name}
            detail={group.line}
            chevron
            onOpen={() => model.choose(group.id)}
          />
        ))}
      </PhoneList>
    </div>
  );
}

// Sin lo que trajo el servidor: cargando, o sin conexión y sin haberlo visto (R1.6, E07).
function Waiting({ model }: Props) {
  return (
    <div class="admin-wait">
      <p>{model.waiting}</p>
      {model.failed && (
        <button type="button" class="btn" onClick={model.retry}>
          {texts.retry}
        </button>
      )}
    </div>
  );
}

function Settings({ model }: Props) {
  if (!model.data) return <Waiting model={model} />;
  return (
    <div class={model.stale ? 'admin is-stale' : 'admin'}>
      {model.stale && <p class="notice">{texts.offline(model.seenAtShown).long}</p>}
      {isPhone() ? <Phone model={model} /> : <Desktop model={model} />}
      {model.asked && <Confirm model={model} />}
    </div>
  );
}

export function Administration() {
  const model = useAdministrationGroups();
  const Other = model.opened?.screen;
  if (!Other) return <Settings model={model} />;
  return (
    <div class="admin">
      <Jumps model={model} />
      <Other />
    </div>
  );
}
