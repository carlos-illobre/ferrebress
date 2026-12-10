// El nombre de ese momento de quien hizo una acción y de las personas que tocó (diseño de 05, § 2.1):
// lo usan quien escribe la tanda y quien muestra la que todavía no se escribió, así las dos dicen lo mismo.
import type { AuditEvent, PersonUpdate, Target } from './event.ts';

// Las personas de hoy que conoce la auditoría, por su identificador.
export type Known = Map<string, PersonUpdate>;

// Si el módulo no dio el nombre, el de hoy, que en este punto de la tanda es el de ese momento.
export function withNames(event: AuditEvent, known: Known): AuditEvent {
  const { actor } = event;
  const nameOf = (userId: string) => known.get(userId)?.name;
  const named = (target: Target): Target => {
    const name = target.kind === 'person' && target.name === undefined && nameOf(target.id);
    return name ? { ...target, name } : target;
  };
  const actorName = actor.kind === 'person' ? (actor.name ?? nameOf(actor.userId)) : undefined;
  return {
    ...event,
    ...(actor.kind === 'person' && { actor: { ...actor, ...(actorName && { name: actorName }) } }),
    ...(event.targets && { targets: event.targets.map(named) }),
  };
}
