// «Próximamente» (maqueta, desktop/soon/ y phone/soon/; Zócalo 00 · R1.3): lo que el marco abre en lugar de
// una pantalla que todavía no está, con el menú y las pestañas de su parte, y dos partes adonde ir.
import type { FrameModel } from '../../../../modules/frame/model.ts';
import { layoutTexts } from '../../../../modules/frame/model.ts';
import { Button } from '../../ui/button/Button.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import './soon.css';

export function Soon({ frame }: { frame: FrameModel }) {
  return (
    <div class="soon-page">
      <div class="soon-card">
        <div class="badge">
          <Icon name="hourglass" size="huge" />
        </div>
        <h2>{layoutTexts.soonTitle}</h2>
        <p>{layoutTexts.soonLine}</p>
        <div class="soon-exits">
          {frame.exits.map((part) => (
            <Button
              key={part.id}
              look="soft"
              icon={part.icon}
              doing={part.name.short}
              onPress={() => frame.openPart(part)}
            >
              {part.name.short}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
