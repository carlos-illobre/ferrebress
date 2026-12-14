// Más → Administración en la 1.5 (06 · pantalla 1; maqueta desktop/administration y phone/administration;
// administration.md § 13.5), armada con la biblioteca. Arriba, los accesos directos a las pantallas que
// ponen otros módulos, cada uno solo con su permiso, y desde cualquiera de ellas se vuelve a los ajustes
// (R1.10). En la computadora, como `Settings`: la lista de los grupos a la izquierda, con su letra (Alt + G
// lleva a la lista y la letra sola elige, R1.8), y los ajustes del elegido al lado; en el celular, la lista
// de los grupos y una página por grupo con «‹ Atrás» (R1.9), sin letras. Se baja al abrirla, con sus
// íconos y sus hojas.
import {
  type AdministrationGroups,
  groupTexts,
  type SettingBlock,
  type SettingGroup,
  texts,
  useAdministrationGroups,
} from '../../../modules/administration/model.ts';
import { useNarrow } from '../../../platform/view/space/narrow.ts';
import { Button } from '../ui/button/Button.tsx';
import { Tile } from '../ui/figure/Tile.tsx';
import { HelpQ } from '../ui/help/HelpQ.tsx';
import { addShapes, Icon } from '../ui/icon/Icon.tsx';
import { Notice } from '../ui/notice/Notice.tsx';
import { PhoneItem, PhoneList } from '../ui/phone-list/PhoneList.tsx';
import { SectionHead } from '../ui/section-head/SectionHead.tsx';
import { SettingsGroup } from '../ui/settings/Settings.tsx';
import { Page } from '../ui/sheet/Page.tsx';
import { Business, Zone } from './Business.tsx';
import { Confirm } from './Confirm.tsx';
import { GroupNav } from './GroupNav.tsx';
import { Doors, JumpBar } from './Jumps.tsx';
import { SettingRows } from './Rows.tsx';
import { blockIcon, groupIcon, groupShapes } from './shapes.tsx';
import '../mockup/common/block.css';
import './administration.css';

addShapes(groupShapes);

type Props = { model: AdministrationGroups };

// Sin el permiso, que solo se mira y quién lo tiene (R1.2).
function ReadOnly({ model }: Props) {
  const ask = groupTexts.readOnlyHelp;
  return (
    <Notice
      tone="urgent"
      icon="lock"
      help={
        <HelpQ
          label={ask.ask}
          title={ask.title}
          body={texts.noPermission(model.holders)}
          ok={groupTexts.ok}
        />
      }
    >
      {groupTexts.readOnly}
    </Notice>
  );
}

// Lo que dice arriba: que vale para todos o, sin el permiso, que solo se mira.
function Intro({ model }: Props) {
  if (!model.canChange) return <ReadOnly model={model} />;
  const { forAll } = groupTexts;
  return (
    <div class="admin-note quiet">
      <Icon name="users" size="s" />
      <span>{forAll.long}</span>
      <HelpQ label={forAll.ask} title={forAll.title} body={forAll.help} ok={groupTexts.ok} />
    </div>
  );
}

// Un panel de ajustes; los que llevan título, con su ícono (en el celular, la tarjeta).
function Block({ model, block }: Props & { block: SettingBlock }) {
  const phone = useNarrow();
  const title = block.id && (
    <div class={phone ? 'card-title' : 'panel-title'}>
      {!phone && <Icon name={blockIcon(block.id)} size="s" />}
      {block.title}
    </div>
  );
  return (
    <div class={phone ? 'card' : 'panel'}>
      {title}
      <SettingRows model={model} rows={block.rows} />
    </div>
  );
}

// Lo de adentro de un grupo: la zona, sus paneles, los datos del negocio y los paneles de otros.
function GroupBody({ model, group }: Props & { group: SettingGroup }) {
  return (
    <>
      {group.zone && <Zone zone={group.zone} />}
      {group.blocks.map((block) => (
        <Block key={block.id ?? 'main'} model={model} block={block} />
      ))}
      {group.business && <Business model={model} row={group.business} />}
      {group.panels.map((id) => {
        const Panel = model.panelOf(id);
        return Panel && <Panel key={id} />;
      })}
    </>
  );
}

function Desktop({ model }: Props) {
  const shown = model.shownGroup;
  return (
    <div class="settings">
      <GroupNav model={model} shown={shown} />
      <div class="settings-body">
        <div class="admin-intro">
          <Intro model={model} />
          <Doors model={model} />
        </div>
        {shown && (
          <SettingsGroup name={shown.name} icon={groupIcon(shown.id)}>
            <GroupBody model={model} group={shown} />
          </SettingsGroup>
        )}
      </div>
    </div>
  );
}

// La página de un grupo, en el celular.
function GroupPage({ model, group }: Props & { group: SettingGroup }) {
  return (
    <Page title="" label={group.name} back={groupTexts.back} onBack={model.back}>
      <div class="stack-lg ad-page" style="padding-bottom:16px">
        <div class="grp-head">
          <Tile icon={groupIcon(group.id)} iconSize="s" />
          <h2>{group.name}</h2>
        </div>
        {!model.canChange && <ReadOnly model={model} />}
        <GroupBody model={model} group={group} />
      </div>
    </Page>
  );
}

function Phone({ model }: Props) {
  if (model.group) return <GroupPage model={model} group={model.group} />;
  const zone = model.groups.find((group) => group.zone)?.zone;
  return (
    <>
      <div>
        {!model.canChange && <ReadOnly model={model} />}
        <Doors model={model} />
      </div>
      <SectionHead look="section" end={<span class="t-detail">{groupTexts.forAll.short}</span>}>
        {groupTexts.settings}
      </SectionHead>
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
      {zone && (
        <p class="t-detail" style="margin:14px 4px 0;text-align:center">
          {zone.name}: {zone.place} · <span class="num clock">{zone.clock}</span>
        </p>
      )}
    </>
  );
}

// Sin lo que trajo el servidor: cargando, o sin conexión y sin haberlo visto (R1.6, E07).
function Waiting({ model }: Props) {
  return (
    <div class="admin-wait">
      <p>{model.waiting}</p>
      {model.failed && (
        <Button doing={texts.retry} onPress={model.retry}>
          {texts.retry}
        </Button>
      )}
    </div>
  );
}

function Ready({ model }: Props) {
  const phone = useNarrow();
  if (!model.data) return <Waiting model={model} />;
  return (
    <div class={model.stale ? 'admin is-stale' : 'admin'}>
      {model.stale && (
        <Notice icon="wifi-off" role="status">
          {texts.offline(model.seenAtShown).long}
        </Notice>
      )}
      {phone ? <Phone model={model} /> : <Desktop model={model} />}
      {model.asked && <Confirm model={model} />}
    </div>
  );
}

export function Administration() {
  const model = useAdministrationGroups();
  const Other = model.opened?.screen;
  if (!Other) return <Ready model={model} />;
  return (
    <div class="admin">
      <JumpBar model={model} />
      <Other />
    </div>
  );
}
