// La luz y la tarjeta de la conexión en el menú de la computadora, conectadas al modelo (00 · R4.1;
// frame.md § 7.5): la luz al pie (`ConnLight`) y, arriba de la persona, la tarjeta (`StatusCard`) con el
// estado en palabras y el indicador del vínculo (`link`, que pone el armado). Cuándo se abre lo decide el
// modelo (`cardOpen`).
import type { ComponentChildren } from 'preact';
import type { Connection } from '../../../../modules/frame/model.ts';
import { ConnLight, type Lamp, StatusCard, StatusLine } from '../StatusCard/StatusCard.tsx';

const lampOf = (connection: Connection): Lamp => ({
  // El modelo da el tono con los nombres de la maqueta.
  tone: connection.tone as Lamp['tone'],
  spinning: connection.spinning,
});

// `letter`: su letra sola en el menú de la computadora, para el teclado (21 · R2.7).
export function Light({ connection, letter }: { connection: Connection; letter?: string }) {
  return (
    <ConnLight
      lamp={lampOf(connection)}
      short={connection.words.short}
      label={connection.label}
      open={connection.open}
      letter={letter}
      onPress={connection.toggle}
    />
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
    <StatusCard label={connection.label}>
      <StatusLine lamp={lampOf(connection)} text={connection.words.long} />
      {link}
    </StatusCard>
  );
}
