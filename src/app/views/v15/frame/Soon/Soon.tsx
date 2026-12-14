// «Próximamente» (maqueta, desktop/soon/ y phone/soon/; 00 · R1.3; v15-components.md § 4.4): lo que el
// marco abre en lugar de una pantalla que todavía no está, con el menú y las pestañas de su parte: el reloj
// de arena, qué pasa y dos partes adonde ir. En la computadora la tarjeta va en el medio (`soon-page`) y
// cada salida lleva el ícono de su parte; en el celular, la tarjeta sola y las salidas sin ícono. Qué
// partes y qué hace cada una lo da el modelo.
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { Button } from '../../ui/button/Button.tsx';
import { addShapes, Icon } from '../../ui/icon/Icon.tsx';
import { peopleShapes } from '../../ui/icon/people-shapes.tsx';

addShapes({ hourglass: peopleShapes.hourglass });

export type SoonExit = { id: string; icon: IconName; label: string; go: () => void };

export type SoonProps = { title: string; line: string; exits: readonly SoonExit[] };

export function Soon({ title, line, exits }: SoonProps) {
  const phone = useNarrow();
  const card = (
    <div class="card soon-card fade-in">
      <div class="badge">
        <Icon name="hourglass" size="xl" />
      </div>
      <h2>{title}</h2>
      <p>{line}</p>
      <div style="display:flex;gap:8px;margin-top:8px">
        {exits.map((exit) => (
          <Button
            key={exit.id}
            look="soft"
            {...(!phone && { icon: exit.icon })}
            doing={exit.label}
            onPress={exit.go}
          >
            {exit.label}
          </Button>
        ))}
      </div>
    </div>
  );
  return phone ? card : <div class="soon-page">{card}</div>;
}
