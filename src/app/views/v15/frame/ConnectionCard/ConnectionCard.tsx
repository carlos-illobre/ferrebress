// La luz y la tarjeta de la conexión en el menú de la computadora (maqueta, common/frame.js, «La luz de
// conexión y lo pendiente»; Zócalo 00 · R4.1; frame.md § 7.5): la luz, al pie, con el color de su estado;
// la tarjeta, arriba de la persona, con el estado en palabras y el indicador del vínculo (`link`, que pone
// el armado). Cuándo se abre lo decide el modelo (`cardOpen`).
import type { ComponentChildren } from 'preact';
import type { Connection } from '../../../../modules/frame/model.ts';
import { Icon } from '../../ui/icon/Icon.tsx';
import './connection-card.css';

export function Dot({ connection }: { connection: Connection }) {
  return connection.light === 'sending' ? (
    <span class="conn-spinner keeps-moving" aria-hidden="true" />
  ) : (
    <span class={`dot ${connection.tone}`} aria-hidden="true" />
  );
}

export function Light({ connection }: { connection: Connection }) {
  return (
    <button
      type="button"
      class={connection.open ? 'conn-light is-open' : 'conn-light'}
      aria-expanded={connection.open}
      aria-label={connection.label}
      title={connection.words.long}
      onClick={connection.toggle}
    >
      <Dot connection={connection} />
      <span class="light-txt">{connection.words.short}</span>
      <Icon name={connection.open ? 'chevron-down' : 'chevron-up'} size="small" />
    </button>
  );
}

export function ConnectionCard({
  connection,
  link,
}: {
  connection: Connection;
  link?: ComponentChildren;
}) {
  if (!connection.open) return null;
  return (
    <section class="status-card" aria-label={connection.label}>
      <div class="status-line">
        <Dot connection={connection} />
        <span class="txt">{connection.words.long}</span>
      </div>
      {link && <div class="status-line">{link}</div>}
    </section>
  );
}
