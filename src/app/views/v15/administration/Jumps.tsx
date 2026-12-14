// Los accesos directos de Administración en la 1.5 (06 · R1.10; maqueta desktop/administration,
// phone/administration y admin-jump.js): en los ajustes, arriba, una tarjeta por pantalla (`door-card` en
// la computadora, `ad-door` en el celular), con su ícono y su número; desde otra pantalla de
// Administración, la fila chica que vuelve a los ajustes y lleva a las demás: en la computadora, en la
// cabecera; en el celular, arriba de la pantalla. Cada acceso, solo con su permiso (lo filtra el modelo).
import type { AdministrationGroups, Jump } from '../../../modules/administration/model.ts';
import { groupTexts } from '../../../modules/administration/model.ts';
import { useNarrow } from '../../../platform/view/space/narrow.ts';
import { ScreenActions } from '../frame/index.ts';
import { Button } from '../ui/button/Button.tsx';
import { Chip } from '../ui/chip/Chip.tsx';
import { Tile } from '../ui/figure/Tile.tsx';
import { TypeIco } from '../ui/figure/TypeIco.tsx';
import { Icon } from '../ui/icon/Icon.tsx';
import { Count } from '../ui/pill/Count.tsx';
import { jumpIcon, jumpTone } from './shapes.tsx';

type Props = { model: AdministrationGroups };

function DoorCard({ model, jump }: Props & { jump: Jump }) {
  return (
    <button type="button" class="door-card" onClick={() => model.go(jump.id)}>
      <TypeIco icon={jumpIcon(jump.id)} iconSize="s" tone={jumpTone(jump.id)} />
      <b>{jump.title.long}</b>
      {jump.count > 0 ? <Count strong>{jump.count}</Count> : <Icon name="chevron-right" />}
    </button>
  );
}

function PhoneDoor({ model, jump }: Props & { jump: Jump }) {
  const tone = jumpTone(jump.id);
  return (
    <button type="button" class="ad-door" onClick={() => model.go(jump.id)}>
      <Tile icon={jumpIcon(jump.id)} iconSize="s" {...(tone === 'amber' && { tone })} />
      <b>{jump.title.short}</b>
      {jump.count > 0 && <Count strong>{jump.count}</Count>}
    </button>
  );
}

// Arriba de los ajustes; sin ninguna pantalla que abrir, nada.
export function Doors({ model }: Props) {
  const phone = useNarrow();
  if (model.jumps.length === 0) return null;
  if (phone)
    return (
      <div class="ad-doors">
        {model.jumps.map((jump) => (
          <PhoneDoor key={jump.id} model={model} jump={jump} />
        ))}
      </div>
    );
  return (
    <div
      class="door-cards"
      style={`grid-template-columns:repeat(${model.jumps.length},minmax(0,1fr))`}
    >
      {model.jumps.map((jump) => (
        <DoorCard key={jump.id} model={model} jump={jump} />
      ))}
    </div>
  );
}

// Desde otra pantalla de Administración.
export function JumpBar({ model }: Props) {
  const phone = useNarrow();
  const bar = (
    <nav class="admin-jump" aria-label={groupTexts.jumps}>
      {model.jumps.map((jump) =>
        phone ? (
          <Chip
            key={jump.id}
            icon={jumpIcon(jump.id)}
            count={jump.count || undefined}
            onPress={() => model.go(jump.id)}
          >
            {jump.title.short}
          </Chip>
        ) : (
          <Button
            key={jump.id}
            size="sm"
            look="plain"
            icon={jumpIcon(jump.id)}
            doing={jump.title.long}
            onPress={() => model.go(jump.id)}
          >
            {jump.title.long}
            {jump.count > 0 && (
              <>
                {' '}
                <Count>{jump.count}</Count>
              </>
            )}
          </Button>
        ),
      )}
    </nav>
  );
  return phone ? bar : <ScreenActions>{bar}</ScreenActions>;
}
