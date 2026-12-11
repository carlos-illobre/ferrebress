// Debajo del título, en el celular (maqueta, common/phone-frame.js, `.ph-status`; Zócalo 00 · R4.1;
// frame.md § 7.5): el indicador del vínculo (`link`, que pone el armado) y, solo si no está todo en línea,
// la luz con su estado corto (E20).
import type { ComponentChildren } from 'preact';
import type { Connection } from '../../../../modules/frame/model.ts';
import { Dot } from '../ConnectionCard/ConnectionCard.tsx';
import './phone-status.css';

export function PhoneStatus({
  connection,
  link,
}: {
  connection: Connection;
  link?: ComponentChildren;
}) {
  if (!connection.onPhone && !link) return null;
  return (
    <>
      {link}
      {connection.onPhone && (
        <span class="st-pill is-amber" role="status" aria-label={connection.label}>
          <Dot connection={connection} />
          <span>{connection.words.short}</span>
        </span>
      )}
    </>
  );
}
