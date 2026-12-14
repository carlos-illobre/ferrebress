// Los roles para tildar en la computadora (02 · pantalla 3; maqueta desktop/users, «.role-opts»): cada uno
// con su ícono, su nombre, su descripción, cuántos permisos da y, si no se puede tocar, el candado con
// el porqué (R7.14). Los usan autorizar y los roles de una persona; no guardan nada.
import type { RoleOption } from '../../../../modules/users/model.ts';
import { classes } from '../../ui/classes.ts';
import { Icon } from '../../ui/icon/Icon.tsx';

const locked = 'display:flex;gap:4px;align-items:center;color:var(--text-2);font-weight:650';

function RoleOpt({ role, toggle }: { role: RoleOption; toggle: (id: string) => void }) {
  return (
    <label class={classes('role-opt', role.on && 'is-on', role.lock && 'is-locked')}>
      <input
        type="checkbox"
        checked={role.on}
        disabled={!!role.lock}
        value={role.id}
        onChange={() => toggle(role.id)}
      />
      <span class="tile">
        <Icon name={role.icon} />
      </span>
      <span style="min-width:0">
        <span class="nm" style="display:block">
          {role.name}
        </span>
        {role.description && (
          <span class="ds" style="display:block">
            {role.description}
          </span>
        )}
        {role.lock && (
          <span class="ds" style={locked}>
            <Icon name="lock" size="s" />
            {role.lock}
          </span>
        )}
      </span>
      <span class="ct">{role.count}</span>
    </label>
  );
}

export function RoleOpts(props: { options: RoleOption[]; toggle: (id: string) => void }) {
  return (
    <div class="role-opts">
      {props.options.map((role) => (
        <RoleOpt key={role.id} role={role} toggle={props.toggle} />
      ))}
    </div>
  );
}
