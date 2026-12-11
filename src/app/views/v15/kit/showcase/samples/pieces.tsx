// Las muestras de la base de la biblioteca (C1) que no son botones: las pastillas, el número, la luz,
// «Pronto», las figuras chicas, lo que carga y el importe, con cada variante de v15-components.md § 4.1.
// `TypeIco` es de block.css, que la página carga para mostrarlo.
import { formatExact } from '@ferrebress/shared/money/format';
import { Avatar, Avatars } from '../../../ui/figure/Avatar.tsx';
import { Meter } from '../../../ui/figure/Meter.tsx';
import { Thumb } from '../../../ui/figure/Thumb.tsx';
import { Tile } from '../../../ui/figure/Tile.tsx';
import { TypeIco } from '../../../ui/figure/TypeIco.tsx';
import { ProgressNote } from '../../../ui/loading/ProgressNote.tsx';
import { Skeleton } from '../../../ui/loading/Skeleton.tsx';
import { Spinner } from '../../../ui/loading/Spinner.tsx';
import { Money } from '../../../ui/money/Money.tsx';
import { Count } from '../../../ui/pill/Count.tsx';
import { Dot } from '../../../ui/pill/Dot.tsx';
import { Pill, Pills } from '../../../ui/pill/Pill.tsx';
import { Soon } from '../../../ui/pill/Soon.tsx';
import '../../../mockup/common/block.css';
// Los dibujos de todos los íconos.
import '../../every-icon.ts';

const photo = `${import.meta.env.VITE_MOCKUP ?? '/'}common/photos/hammer.webp`;

export function PillSample() {
  return (
    <div class="kit-showcase-rows">
      <Pills>
        <Pill>Neutra</Pill>
        <Pill tone="success" icon="check">
          Emitida
        </Pill>
        <Pill tone="urgent">Hay 3 un.</Pill>
        <Pill tone="error">Rechazada</Pill>
        <Pill tone="pine">Servicio</Pill>
        <Pill tone="action">− 10 %</Pill>
        <Pill tone="outline">Contorno</Pill>
      </Pills>
      <Pills>
        <Pill size="sm">Chica</Pill>
        <Pill tone="success" size="lg">
          Grande
        </Pill>
        <Pill tone="outline" icon="cloud-off" className="unsent">
          Sin mandar
        </Pill>
        <Pill tone="urgent" icon="hourglass" className="in-review">
          En revisión
        </Pill>
      </Pills>
      <span class="t-detail">
        En un renglón del celular:{' '}
        <Pills inline>
          <Pill tone="error">Stock bajo</Pill>
          <Pill tone="pine">Combo</Pill>
        </Pills>
      </span>
    </div>
  );
}

export function CountSample() {
  return (
    <div class="kit-showcase-row">
      <Count>12</Count>
      <Count strong>4</Count>
      <Dot />
      <Dot tone="success" live />
      <Dot tone="urgent" />
      <Dot tone="error" />
      <Dot tone="off" />
      <Soon>Pronto</Soon>
    </div>
  );
}

export function FigureSample() {
  return (
    <div class="kit-showcase-rows">
      <div class="kit-showcase-row">
        <Thumb photo={photo} size="lg" />
        <Thumb photo={photo} />
        <Thumb photo={photo} size="sm" />
        <Thumb />
        <Avatar initials="LF" size="lg" />
        <Avatar initials="LF" />
        <Avatar initials="CR" tone="pine" />
        <Avatar initials="MA" tone="off" />
        <Avatar icon="triangle-alert" tone="error" />
        <Avatars>
          <Avatar initials="LF" size="xs" />
          <Avatar initials="CR" size="xs" tone="pine" />
          <Avatar initials="+2" size="xs" />
        </Avatars>
      </div>
      <div class="kit-showcase-row">
        <Tile icon="users" size="lg" iconSize="l" />
        <Tile icon="users" />
        <Tile icon="users" size="sm" iconSize="s" />
        <Tile icon="shield" tone="muted" />
        <Tile icon="ban" tone="danger" />
        <Tile icon="badge-percent" tone="action" />
        <Tile icon="clock" tone="amber" />
        <TypeIco icon="pencil" iconSize="s" />
        <TypeIco icon="pencil" tone="pine" iconSize="s" />
        <TypeIco icon="clock" tone="amber" iconSize="s" />
        <TypeIco icon="ban" tone="red" large />
      </div>
      <Meter part={0.62} />
      <div class="kit-showcase-row">
        {(['success', 'urgent', 'error'] as const).map((tone, index) => (
          <span key={tone} class="kit-showcase-meter">
            <Meter part={0.3 + index * 0.3} tone={tone} inline />
          </span>
        ))}
      </div>
    </div>
  );
}

export function LoadingSample() {
  return (
    <div class="kit-showcase-rows">
      <Skeleton height="18px" width="60%" />
      <Skeleton height="18px" width="85%" />
      <Skeleton height="60px" radius="16px" />
      <span>
        En un renglón: <Skeleton height="14px" width="80px" inline />
      </span>
      <div class="kit-showcase-row">
        <Spinner />
        <ProgressNote>Buscando en el padrón…</ProgressNote>
      </div>
    </div>
  );
}

export function MoneySample() {
  return (
    <div class="kit-showcase-rows">
      <span class="t-total">
        <Money amount={{ cents: 10100000n, sensitive: false }} format={formatExact} big />
      </span>
      <span class="t-number">
        <Money amount={{ cents: -84530000n, sensitive: false }} format={formatExact} big />
      </span>
      <span>
        Precio <Money amount={{ cents: 1250000n, sensitive: false }} format={formatExact} />
      </span>
      <span>
        Costo, que tapa el ojo:{' '}
        <Money amount={{ cents: 830000n, sensitive: true }} format={formatExact} />
      </span>
    </div>
  );
}
