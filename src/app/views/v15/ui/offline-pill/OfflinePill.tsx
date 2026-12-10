// Las marcas de lo hecho sin conexión (15 · R10.5): «Sin mandar», lo propio que todavía no salió, con la
// nube tachada; «En revisión», lo que llegó y espera que lo acepten, urgente, con el reloj de arena. El
// estado y el texto los da el modelo.

import { auditLogShapes } from '../icon/audit-log-shapes.tsx';
import { addShapes, Icon } from '../icon/Icon.tsx';
import { peopleShapes } from '../icon/people-shapes.tsx';
import './offline-pill.css';

addShapes({ 'cloud-off': auditLogShapes['cloud-off'], hourglass: peopleShapes.hourglass });

export type OfflinePillProps = { state: 'unsent' | 'inReview'; label: string; small?: boolean };

export function OfflinePill({ state, label, small }: OfflinePillProps) {
  const look = state === 'unsent' ? 'pill-unsent' : 'pill-in-review';
  return (
    <span class={small ? `offline-pill ${look} sm` : `offline-pill ${look}`}>
      <Icon name={state === 'unsent' ? 'cloud-off' : 'hourglass'} size="small" />
      {label}
    </span>
  );
}
