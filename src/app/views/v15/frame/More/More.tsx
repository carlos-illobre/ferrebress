// Más (00 · R1.2, R1.10; frame.md § 7.2; maqueta, common/frame.js y phone-frame.js `openMore`): sus
// opciones en el orden de 00 · R1.2, con su número, y «Pronto» en lo que todavía no existe, que no se
// abre. En la computadora es el menú flotante (`Popover`) al costado del botón; en el celular, una hoja
// con la persona arriba, sus opciones, «Avisar» y «Salir». Abierto o cerrado lo dice el modelo
// (`frame.more`, que se espeja); tocar afuera lo cierra. En la computadora, con el teclado, es una capa
// con letras propias (21 · R2.7): → o su letra lo abren con la primera opción marcada, cada opción se
// abre con su letra sola y Esc lo cierra.
import type { FrameModel, ShownPart } from '../../../../modules/frame/model.ts';
import { texts } from '../../../../modules/frame/model.ts';
import { Avatar } from '../../ui/figure/Avatar.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import { MenuItem, MenuList } from '../../ui/popover/MenuList.tsx';
import { Popover } from '../../ui/popover/Popover.tsx';
import { Sheet } from '../../ui/sheet/Sheet.tsx';
import { PersonActions, Roles } from '../PersonMenu/PersonMenu.tsx';
import { Marks } from '../Side/Marks.tsx';

function Option({
  option,
  frame,
  phone,
}: {
  option: ShownPart;
  frame: FrameModel;
  phone: boolean;
}) {
  const open = !option.closed;
  return (
    <MenuItem
      icon={option.icon}
      disabled={option.closed}
      letter={phone ? undefined : frame.letters.options[option.id]}
      end={
        <>
          <Marks mark={option.mark} />
          {phone && open && <Icon name="chevron-right" size="s" />}
        </>
      }
      onPick={() => frame.openPart(option)}
    >
      {option.name.short}
    </MenuItem>
  );
}

const options = (frame: FrameModel, phone: boolean) =>
  frame.more.map((option) => (
    <Option key={option.id} option={option} frame={frame} phone={phone} />
  ));

export function MorePop({ frame, anchor }: { frame: FrameModel; anchor: HTMLElement | null }) {
  if (!frame.moreMenu.open || !anchor) return null;
  return (
    <Popover anchor={anchor} label={texts.more} side="right" onClose={frame.moreMenu.close} letters>
      <div class="menu-list" style="width:260px">
        {options(frame, false)}
      </div>
    </Popover>
  );
}

export function MoreSheet({ frame }: { frame: FrameModel }) {
  if (!frame.moreMenu.open) return null;
  const { initials, name, roles } = frame.person;
  return (
    <Sheet title={texts.more} onClose={frame.moreMenu.close}>
      <div>
        <div style="display:flex;gap:12px;align-items:center;padding:4px 0 14px">
          <Avatar initials={initials} size="lg" />
          <div style="flex:1;min-width:0">
            <div class="t-row">{name}</div>
            <div class="pills" style="margin-top:6px">
              <Roles roles={roles} size="sm" />
            </div>
          </div>
        </div>
        <div class="list" style="padding:0 12px">
          <MenuList label={texts.more}>{options(frame, true)}</MenuList>
        </div>
        <div class="list" style="padding:0 12px;margin-top:12px">
          <PersonActions frame={frame} onDone={frame.moreMenu.close} phone />
        </div>
      </div>
    </Sheet>
  );
}
