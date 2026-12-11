// La fachada de Administración (capítulo 06, diseño de 06): la tabla de los ajustes, sus rutas,
// `settings()`, los valores de ahora, que leen los demás módulos sin esperar y sin mirar quién los ve
// (06 · R23.4), y los datos del negocio con su logo, que leen los documentos (06 · R16.2). No conoce a
// quien lo usa: ellos reciben la fachada en server/modules.ts.
import {
  type Business,
  businessOf,
  type Settings,
} from '@ferrebress/shared/contracts/administration';
import type { ServerModule } from '../../platform/modules.ts';
import { type AdministrationDependencies, createAdministrationContext } from './context.ts';
import { logoOf, removeUnnamedLogos } from './logo.ts';
import { createMemory } from './memory.ts';
import { createSettings } from './migrations/001-settings.ts';
import { stepInCents } from './migrations/002-step-cents.ts';
import { dropPhotoSizes } from './migrations/003-photo-sizes.ts';
import { registerRoutes } from './routes.ts';

export type { SettingConfirmation, SettingConfirmations } from './confirmations.ts';
export type Administration = {
  settings(): Settings;
  business: {
    // Sin cargar, `undefined` (06 · E67).
    get(): Business | undefined;
    // La WebP del logo, por el identificador que guarda `business`.
    logo(id: string): Promise<Uint8Array | undefined>;
  };
};

export function createAdministrationModule(dependencies: AdministrationDependencies) {
  const memory = createMemory();
  let logos: Parameters<typeof logoOf>[0];
  const module: ServerModule = {
    name: 'administration',
    schema: {
      schema: 'administration',
      migrations: {
        '001-settings': createSettings,
        '002-step-cents': stepInCents,
        '003-photo-sizes': dropPhotoSizes,
      },
    },
    async register(platform) {
      const ctx = createAdministrationContext(platform, memory, dependencies);
      // Si no se pueden leer o no valen, el servidor no arranca (diseño de 06, § 2).
      memory.load(await ctx.data.all());
      // Al arrancar, nada se está recibiendo; y un logo que ningún ajuste nombra no se usa más.
      await ctx.logos.clearReceived();
      await removeUnnamedLogos(ctx.logos, memory.settings().business?.logo);
      logos = ctx;
      registerRoutes(ctx);
    },
  };
  const administration: Administration = {
    settings: () => memory.settings(),
    business: {
      get: () => businessOf(memory.settings().business),
      // Lo leen los documentos, después de arrancar.
      logo: (id) => logoOf(logos as Parameters<typeof logoOf>[0], id),
    },
  };
  return { module, administration };
}
