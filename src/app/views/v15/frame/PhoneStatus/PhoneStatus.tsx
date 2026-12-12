// Debajo del título, en el celular (maqueta, common/phone-frame.js `paintStatus`; 00 · R4.1; frame.md
// § 7.5): el indicador del vínculo (`link`, que pone el armado) y, solo si no está todo en línea, la luz
// con su estado corto, en ámbar (E20).
import type { ComponentChildren } from 'preact';
import type { Connection } from '../../../../modules/frame/model.ts';
import { LightLead, StatusPill } from '../phone/StatusPill.tsx';

export function PhoneStatus({
  connection,
  link,
}: {
  connection: Connection;
  link?: ComponentChildren;
}) {
  return (
    <>
      {link}
      {connection.onPhone && (
        <StatusPill
          status="conn"
          tone="amber"
          lead={<LightLead tone={connection.tone} spins={connection.spinning} />}
          text={connection.words.short}
          label={connection.label}
        />
      )}
    </>
  );
}
