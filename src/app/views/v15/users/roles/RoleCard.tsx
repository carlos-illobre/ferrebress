// Un rol de la lista de la 1.5 en el celular (02 · R7.12; maqueta phone/roles, `ro-card`): la tarjeta con
// su ícono, su nombre (los fijos, «No se borra» con el candado), su descripción y por qué coincidió lo
// buscado, y abajo sus dos números en grande, en recuadros, con hasta cinco iniciales. Tocarla lo abre.
// La versión corta de la descripción todavía no está en el modelo (T194): va la larga, como en la
// maqueta cuando un rol no tiene corta.
import { rolesTexts as t } from '../../../../modules/users/model.ts';
import { privateProps } from '../../../../platform/view/private.ts';
import { Tile } from '../../ui/figure/Tile.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import { Description, Faces, Kept, type Row } from './RoleRow.tsx';

function Numbers({ row }: { row: Row }) {
  return (
    <div class="ro-nums">
      <div class="ro-num">
        <b class="num">{row.permissions.count}</b>
        <span>{row.permissions.ofAll}</span>
      </div>
      <div class="ro-num">
        <b class="num">{row.people.count}</b>
        <span>{row.people.line}</span>
        {row.people.count > 0 && (
          <span class="avatars" {...privateProps()}>
            <Faces faces={row.faces.narrow} />
          </span>
        )}
      </div>
    </div>
  );
}

export function RoleCard({ row, open }: { row: Row; open: () => void }) {
  const { role } = row;
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: la tarjeta entera abre el rol; con el teclado, su nombre, que es un botón.
    // biome-ignore lint/a11y/noStaticElementInteractions: ídem.
    <div class="card ro-card" onClick={open}>
      <div class="top">
        <Tile icon={row.icon} />
        <div class="main">
          <button type="button" class="nm ro-open" aria-label={t.open(role.name)}>
            {role.name}
            <Kept row={row} lock />
          </button>
          <Description row={row} />
          {row.why && (
            <span class="why" {...privateProps()}>
              {row.why}
            </span>
          )}
        </div>
        <Icon name="chevron-right" className="chev" />
      </div>
      <Numbers row={row} />
    </div>
  );
}
