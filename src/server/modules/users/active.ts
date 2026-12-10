// Si una persona sigue activa (diseño de 02, § 25.9), para quien guarda algo de ella y no lo tiene
// que abrir después de la baja: los enlaces a un documento (ADR-029). En memoria, así preguntar por
// alguien que ya se preguntó no consulta la base; la baja y el alta avisan `users.permissions-changed`
// y se olvida al confirmar. Borrar no avisa, pero solo se borra a quien nunca entró, que no dejó nada.
import type { Kysely } from 'kysely';
import { createGuardedMemory } from '../../platform/memory.ts';
import type { Platform } from '../../platform/modules.ts';
import { type UsersTables, usersData } from './data.ts';

export function createActive(platform: Platform) {
  const memory = createGuardedMemory<string, boolean>();
  platform.events.on(
    'users.permissions-changed',
    async ({ userIds }) =>
      () =>
        memory.forget(userIds),
  );
  return (userId: string): Promise<boolean> =>
    memory.load(
      userId,
      async () =>
        (await usersData(platform.db as Kysely<UsersTables>).findById(userId))?.active === true,
    );
}
