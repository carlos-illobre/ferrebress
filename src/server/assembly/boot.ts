// Lo que corre al arrancar el servidor, en orden (assembly.md § 3.2): el control de lo que juntó el
// armado, antes de tocar la base, así un registro mal escrito detiene el arranque sin escribir nada; las
// migraciones y el registro de cada módulo (app.ts); el arranque de los roles fijos con el catálogo y los
// roles de la ferretería (users.md § 25.3); y, solo en las pruebas de punta a punta, la primera persona,
// con la misma regla que el comando de la instalación (diseño de 02, § 7).
import { createServer } from '../app.ts';
import { addFirstAdministrator } from '../modules/users/first.ts';
import { bootRoles } from '../modules/users/roles/boot.ts';
import type { Config } from '../platform/config.ts';
import { checkRegistries } from './check.ts';
import type { Assembled } from './modules.ts';

export async function boot(
  config: Config,
  { modules, ports, registries }: Pick<Assembled, 'modules' | 'ports' | 'registries'>,
  options?: Parameters<typeof createServer>[2],
) {
  checkRegistries({ ...registries, ports: ports.unfilled() });
  const server = await createServer(config, modules, options);
  const { platform } = server;
  await bootRoles(platform, registries);
  const first = config.E2E_FIRST_ADMIN_EMAIL;
  if (first) await addFirstAdministrator(platform.db, platform.clock, first);
  return server;
}
