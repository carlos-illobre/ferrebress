// La barra de abajo del celular (00 · R1.1; frame.md § 7.2), con `PhNav`: las partes del celular, donde la
// que se fija al lado de otra (Caja) es una pestaña de esa (`phoneParts`), y Más al final, que abre su hoja
// con la persona, «Avisar» y «Salir» (R1.10). Con Más abierto, la marcada es Más.
import type { FrameModel } from '../../../../modules/frame/model.ts';
import { texts } from '../../../../modules/frame/model.ts';
import { MoreSheet } from '../More/More.tsx';
import { PhNav } from '../phone/PhNav.tsx';

const moreId = 'more';

export function BottomBar({ frame }: { frame: FrameModel }) {
  const parts = frame.phoneParts.map((part) => ({
    id: part.id,
    name: part.name.short,
    icon: part.icon,
    mark: part.mark,
    on: frame.phoneOn(part.id),
    closed: part.closed,
    onPress: () => frame.openPart(part),
  }));
  const more = {
    id: moreId,
    name: texts.more,
    icon: 'menu' as const,
    mark: frame.moreMark,
    on: frame.moreActive(true),
    onPress: frame.moreMenu.toggle,
  };
  return (
    <>
      <PhNav label={texts.menu} parts={[...parts, more]} />
      <MoreSheet frame={frame} />
    </>
  );
}
