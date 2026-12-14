// Los roles en el celular, «¿Qué puede hacer…?» (02 · pantalla 3; maqueta phone/users, «.pr»): «Igual que
// alguien», que copia los roles de otra persona; un interruptor por rol, con su descripción, cuántos
// permisos da y el candado si no se toca (R7.14); y lo que puede, de cada parte, con lo que suma y lo que
// pierde. Lo usan autorizar y los roles de una persona; no guarda nada.
import { type RoleOption, sheetTexts as t } from '../../../../modules/users/model.ts';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { privateProps } from '../../../../platform/view/private.ts';
import { classes } from '../../ui/classes.ts';
import { Icon } from '../../ui/icon/Icon.tsx';
import { Changes, type Delta } from './Changes.tsx';

type Group = { id: string; name: string; icon: IconName; has: number; of: string; share: number };

export type PickerProps = {
  options: RoleOption[];
  toggle: (id: string) => void;
  others: { id: string; name: string; initials: string }[];
  like: (id: string) => void;
  chosenCount: string;
  groups: Group[];
  total: string;
  delta: Delta | undefined;
  error: string | undefined;
};

function RoleSwitch({ role, toggle }: { role: RoleOption; toggle: (id: string) => void }) {
  return (
    <div class={classes('role-sw', role.on && 'is-on', role.lock && 'is-locked')}>
      <span class="tile sm">
        <Icon name={role.icon} size="s" />
      </span>
      <div class="main">
        <div class="t-row">{role.name}</div>
        <div class={role.description ? 'ds' : 'ds none'}>{role.description ?? t.noDescription}</div>
        <div class="ds">{role.count}</div>
        {role.lock && (
          <div class="lock">
            <Icon name="lock" size="s" />
            {role.lock}
          </div>
        )}
      </div>
      <button
        type="button"
        class={classes('switch', role.on && 'is-on')}
        role="switch"
        aria-checked={role.on}
        aria-label={role.name}
        disabled={!!role.lock}
        onClick={() => toggle(role.id)}
      />
    </div>
  );
}

function Abilities({ groups }: { groups: Group[] }) {
  return (
    <div class="list">
      {groups.map((group) => (
        <div key={group.id} class={classes('pr-group', !group.has && 'zero')}>
          <Icon name={group.icon} />
          <span class="nm">{group.name}</span>
          <span class="v">{group.of}</span>
          <span class="bar">
            <b style={`transform:scaleX(${group.share})`} />
          </span>
        </div>
      ))}
    </div>
  );
}

export function RolePicker(props: PickerProps) {
  const none = props.options.every((one) => !one.on);
  return (
    <div class="pr">
      <div>
        <div class="section-title" style="margin-top:0">
          {t.like}
        </div>
        <div class="pr-like" {...privateProps()}>
          {props.others.map((one) => (
            <button key={one.id} type="button" class="chip" onClick={() => props.like(one.id)}>
              <span class="avatar pine">{one.initials}</span>
              {one.name}
            </button>
          ))}
        </div>
      </div>
      <div>
        <div class="section-title" style="margin-top:0">
          {t.roles} <span class="t-detail">{props.chosenCount}</span>
        </div>
        <div class="list">
          {props.options.map((role) => (
            <RoleSwitch key={role.id} role={role} toggle={props.toggle} />
          ))}
        </div>
        {props.error && (
          <div class="error-text" role="alert" style="margin-top:8px">
            <Icon name="circle-alert" size="s" />
            {props.error}
          </div>
        )}
      </div>
      <div class="pr-can">
        <div class="section-title" style="margin:0 4px">
          {t.canNow} <span class="t-detail">{props.total}</span>
        </div>
        {props.delta && <Changes delta={props.delta} narrow />}
        {none ? (
          <div class="dev-empty">{t.pickOne.short}</div>
        ) : (
          <Abilities groups={props.groups} />
        )}
      </div>
    </div>
  );
}
