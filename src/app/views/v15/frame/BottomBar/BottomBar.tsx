// La barra de abajo del celular (Zócalo 00 · R1.1; frame.md § 7.2): las partes del celular, donde la que
// se fija al lado de otra (Caja) es una pestaña de esa (`phoneParts`), y Más al final, que abre su hoja
// con la persona, «Avisar» y «Salir» (R1.10). Con Más abierto, la marcada es Más.
import type { FrameModel, ShownPart } from '../../../../modules/frame/model.ts';
import { texts } from '../../../../modules/frame/model.ts';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Icon } from '../../ui/icon/Icon.tsx';
import { MoreSheet } from '../More/More.tsx';
import { Marks } from '../Side/Marks.tsx';
import './bottom-bar.css';

type Item = Pick<ShownPart, 'mark' | 'closed'> & { name: string; icon: IconName };

function Button({ item, on, onPress }: { item: Item; on: boolean; onPress: () => void }) {
  return (
    <button
      type="button"
      class={on ? 'nav-part is-active' : 'nav-part'}
      aria-current={on ? 'page' : undefined}
      aria-disabled={item.closed}
      onClick={onPress}
    >
      <span class="pip">
        <Icon name={item.icon} size="large" />
        <Marks mark={item.mark} />
      </span>
      {item.name}
    </button>
  );
}

export function BottomBar({ frame }: { frame: FrameModel }) {
  const moreOn = frame.moreActive(true);
  return (
    <>
      <nav class="ph-nav" aria-label={texts.menu}>
        {frame.phoneParts.map((part) => (
          <Button
            key={part.id}
            item={{ ...part, name: part.name.short }}
            on={frame.phoneOn(part.id)}
            onPress={() => frame.openPart(part)}
          />
        ))}
        <Button
          item={{
            name: texts.more,
            icon: 'menu',
            closed: false,
            ...(frame.moreMark && { mark: frame.moreMark }),
          }}
          on={moreOn}
          onPress={frame.moreMenu.toggle}
        />
      </nav>
      <MoreSheet frame={frame} />
    </>
  );
}
