// Lo personal de alguien de afuera se saca al anotar, no al leer (diseño de 05, § 14.3): de esos
// campos queda que cambiaron, sin el antes ni el después. Como lo anotado no se cambia ni se borra,
// es la forma de que borrar a pedido los datos de alguien no deje copias acá.
import type { AuditEvent, PrivateFieldsOf } from './event.ts';

const changed = { changed: true } as const;

export function withoutPrivate(event: AuditEvent, privateOf: PrivateFieldsOf): AuditEvent {
  const { changes } = event;
  if (!changes) return event;
  const found = privateOf(event.type).filter((field) => Object.hasOwn(changes, field));
  if (found.length === 0) return event;
  return {
    ...event,
    changes: { ...changes, ...Object.fromEntries(found.map((field) => [field, changed])) },
  };
}
