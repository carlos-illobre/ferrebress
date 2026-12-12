// «Próximamente» (maqueta, desktop/soon/; 00 · R1.3; v15-components.md § 4.4): lo que el marco abre en
// lugar de una pantalla que todavía no está, con el menú y las pestañas de su parte: el reloj de arena, qué
// pasa y dos partes adonde ir. Qué partes y qué hace cada una lo da el modelo.
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Button } from '../../ui/button/Button.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import './soon.css';

export type SoonExit = { id: string; icon: IconName; label: string; go: () => void };

export type SoonProps = { title: string; line: string; exits: readonly SoonExit[] };

export function Soon({ title, line, exits }: SoonProps) {
  return (
    <div class="soon-page">
      <div class="card soon-card fade-in">
        <div class="badge">
          <Icon name="hourglass" size="xl" />
        </div>
        <h2>{title}</h2>
        <p>{line}</p>
        <div style="display:flex;gap:8px;margin-top:8px">
          {exits.map((exit) => (
            <Button key={exit.id} look="soft" icon={exit.icon} doing={exit.label} onPress={exit.go}>
              {exit.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
