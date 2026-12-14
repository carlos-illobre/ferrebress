// Un rol de la lista de la 1.5 en la computadora (02 · R7.12; maqueta desktop/roles, `role-row`): su
// ícono, su nombre (los fijos, «No se borra»), su descripción, por qué coincidió lo buscado, cuántos
// permisos da de cuántos hay, cuántas personas lo tienen y sus iniciales. Tocarlo, o Enter con la marca
// del teclado encima, lo abre.
import { type RoleListModel, rolesTexts as t } from '../../../../modules/users/model.ts';
import { privateProps } from '../../../../platform/view/private.ts';
import { Avatar } from '../../ui/figure/Avatar.tsx';
import { Tile } from '../../ui/figure/Tile.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import { Pill } from '../../ui/pill/Pill.tsx';

export type Row = RoleListModel['rows'][number];
export type Faces = Row['faces']['wide'];

// «No se borra»; con el candado donde la maqueta lo pone.
export function Kept({ row, lock }: { row: Row; lock: boolean }) {
  if (!row.kept) return null;
  return (
    <Pill size="sm" {...(lock && { icon: 'lock' as const })}>
      {t.kept}
    </Pill>
  );
}

export function Description({ row }: { row: Row }) {
  const { description } = row.role;
  return description ? (
    <div class="ds">{description}</div>
  ) : (
    <div class="ds none">{t.noDescription}</div>
  );
}

// Las iniciales de quienes lo tienen, y «+N» con las que no entran.
export function Faces({ faces, small }: { faces: Faces; small?: boolean }) {
  const size = small ? { size: 'xs' as const } : {};
  return (
    <>
      {faces.faces.map((one) => (
        <Avatar key={one.id} initials={one.initials} {...size} tone="pine" />
      ))}
      {faces.more !== undefined && <Avatar initials={`+${faces.more}`} {...size} />}
    </>
  );
}

function Who({ row }: { row: Row }) {
  return (
    <div class="avatars" {...privateProps()}>
      {row.people.count > 0 ? (
        <Faces faces={row.faces.wide} small />
      ) : (
        <span class="t-detail">{t.noOne}</span>
      )}
    </div>
  );
}

export function RoleRow({ row, first, open }: { row: Row; first: boolean; open: () => void }) {
  const { role } = row;
  return (
    // biome-ignore lint/a11y/useSemanticElements: la maqueta lo dibuja con un div.
    // biome-ignore lint/a11y/useKeyWithClickEvents: Enter sobre el renglón lo maneja la navegación del teclado (ADR-019), no la vista.
    <div
      class="role-row"
      role="button"
      tabIndex={-1}
      aria-label={t.open(role.name)}
      data-row=""
      data-mark=""
      // El primero: Enter en el buscador lo abre (21 · R2.5).
      data-default={first ? '' : undefined}
      onClick={open}
    >
      <Tile icon={row.icon} size="lg" />
      <div style="min-width:0">
        <div class="nm">
          {role.name}
          <Kept row={row} lock={!!row.kept?.superadmin} />
        </div>
        <Description row={row} />
        {row.why && (
          <div class="why" {...privateProps()}>
            {row.why}
          </div>
        )}
      </div>
      <div class="n num">
        {row.permissions.count}
        <small>{row.permissions.ofAll}</small>
      </div>
      <div class="n num">
        {row.people.count}
        <small>{row.people.line}</small>
      </div>
      <Who row={row} />
      <span class="chev">
        <Icon name="chevron-right" />
      </span>
    </div>
  );
}
