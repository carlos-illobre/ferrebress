// El menú de la persona (00 · R1.10; frame.md § 7.2; maqueta, common/frame.js `openPerson` y
// phone-frame.js `openMore`): quién entró, con sus roles, «Avisar» y «Salir», en cualquier pantalla y
// tenga los permisos que tenga (E01d). En la computadora es el menú flotante (`Popover`) al lado de su
// nombre, al pie del menú; en el celular, lo mismo va en la hoja de Más (`More/`). Elegir una opción
// cierra el menú, como en la maqueta.
import type { FrameModel } from '../../../../modules/frame/model.ts';
import { layoutTexts, texts } from '../../../../modules/frame/model.ts';
import { Avatar } from '../../ui/figure/Avatar.tsx';
import { addShapes } from '../../ui/icon/Icon.tsx';
import { permissionShapes } from '../../ui/icon/permission-shapes.tsx';
import { Pill } from '../../ui/pill/Pill.tsx';
import { MenuItem, MenuList, MenuSep } from '../../ui/popover/MenuList.tsx';
import { Popover } from '../../ui/popover/Popover.tsx';

addShapes({ 'message-circle': permissionShapes['message-circle'] });

type Actions = { frame: FrameModel; onDone: () => void };

// Los roles en pastillas verdes; en el celular, chicas.
export function Roles({ roles, size }: { roles: readonly string[]; size?: 'sm' }) {
  return (
    <>
      {roles.map((role) => (
        <Pill key={role} tone="pine" {...(size && { size })}>
          {role}
        </Pill>
      ))}
    </>
  );
}

// «Avisar» (sin permiso) y «Salir». En la computadora, la línea chica de «Avisar» es la de la maqueta
// (`t-detail` en su renglón); en el celular, la de la lista (`small`).
export function PersonActions({ frame, onDone, phone }: Actions & { phone?: boolean }) {
  const pick = (run: () => void) => () => {
    onDone();
    run();
  };
  const detail = layoutTexts.reportDetail;
  return (
    <MenuList label={layoutTexts.person}>
      <MenuItem
        icon="message-circle"
        onPick={pick(frame.report)}
        small={phone ? detail : undefined}
      >
        {layoutTexts.report}
        {!phone && (
          <span class="t-detail" style="display:block">
            {detail}
          </span>
        )}
      </MenuItem>
      <MenuItem icon="log-out" danger onPick={pick(frame.signOut)}>
        {texts.signOut.short}
      </MenuItem>
    </MenuList>
  );
}

export function PersonMenu({ frame, onDone, anchor }: Actions & { anchor: HTMLElement }) {
  const { initials, name, roles } = frame.person;
  return (
    <Popover anchor={anchor} role="dialog" label={layoutTexts.person} side="right" onClose={onDone}>
      <div style="width:280px">
        <div class="pad" style="display:flex;gap:12px;align-items:center">
          <Avatar initials={initials} />
          <div>
            <b>{name}</b>
          </div>
        </div>
        <div class="pad" style="padding-top:0;display:flex;gap:6px;flex-wrap:wrap">
          <Roles roles={roles} />
        </div>
        <MenuSep />
        <PersonActions frame={frame} onDone={onDone} />
      </div>
    </Popover>
  );
}
