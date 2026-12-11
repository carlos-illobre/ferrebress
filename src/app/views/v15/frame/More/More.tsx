// Más (00 · R1.2, R1.10; frame.md § 7.2): sus opciones en el orden de 00 · R1.2, con su número, y
// «Pronto» en lo que todavía no existe, que no se abre. En la computadora es un menú flotante al lado del
// botón; en el celular, una hoja con la persona arriba, sus opciones, «Avisar» y «Salir». Abierto o
// cerrado lo dice el modelo (`frame.more`, que se espeja); tocar afuera lo cierra. En la computadora,
// con el teclado, es una capa con letras propias (21 · R2.7): → o su letra lo abren con la primera opción
// marcada, cada opción se abre con su letra sola y Esc lo cierra.
import type { FrameModel, ShownPart } from '../../../../modules/frame/model.ts';
import { texts } from '../../../../modules/frame/model.ts';
import { useOutside } from '../../../../platform/view/page.ts';
import { Icon } from '../../ui/icon/Icon.tsx';
import { MenuKey } from '../../ui/mark/MenuKey.tsx';
import { Sheet } from '../../ui/sheet/Sheet.tsx';
import { Avatar, PersonActions, Roles } from '../PersonMenu/PersonMenu.tsx';
import { Marks } from '../Side/Marks.tsx';
import './more.css';

function Option({
  option,
  frame,
  phone,
}: {
  option: ShownPart;
  frame: FrameModel;
  phone?: boolean;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      class={option.closed ? 'menu-item is-disabled' : 'menu-item'}
      aria-disabled={option.closed}
      {...(!phone && { 'data-mark': '', 'data-key': frame.letters.options[option.id] })}
      onClick={() => frame.openPart(option)}
    >
      <Icon name={option.icon} />
      <span class="grow">{option.name.short}</span>
      <Marks mark={option.mark} />
      {phone && !option.closed && <Icon name="chevron-right" size="small" />}
      {!phone && <MenuKey letter={frame.letters.options[option.id]} />}
    </button>
  );
}

const options = (frame: FrameModel, phone?: boolean) =>
  frame.more.map((option) => (
    <Option key={option.id} option={option} frame={frame} {...(phone && { phone })} />
  ));

export function MorePop({ frame }: { frame: FrameModel }) {
  useOutside(frame.moreMenu.open, '[data-more]', frame.moreMenu.close);
  if (!frame.moreMenu.open) return null;
  return (
    <div
      class="side-pop more-pop"
      role="menu"
      aria-label={texts.more}
      data-more=""
      data-layer=""
      data-letters=""
    >
      <button type="button" hidden data-close="" onClick={frame.moreMenu.close} />
      <div class="menu-list">{options(frame)}</div>
    </div>
  );
}

export function MoreSheet({ frame }: { frame: FrameModel }) {
  if (!frame.moreMenu.open) return null;
  return (
    <Sheet title={texts.more} onClose={frame.moreMenu.close}>
      <div class="more-person">
        <Avatar initials={frame.person.initials} large />
        <div class="grow">
          <div class="more-name">{frame.person.name}</div>
          <Roles roles={frame.person.roles} />
        </div>
      </div>
      <div class="menu-list more-list" role="menu" aria-label={texts.more}>
        {options(frame, true)}
      </div>
      <div class="more-list">
        <PersonActions frame={frame} onDone={frame.moreMenu.close} />
      </div>
    </Sheet>
  );
}
