// Lo que comparten las piezas de Administración en el servidor: la plataforma, las consultas, la
// memoria de los ajustes, los dueños de los que piden confirmar, el nombre de una persona, quién achica
// las imágenes, dónde se guardan los logos y los pasos comunes.
import type { Kysely } from 'kysely';
import { createGuards } from '../../platform/guards.ts';
import type { Shrinker } from '../../platform/images/images.ts';
import type { Platform } from '../../platform/modules.ts';
import type { SettingConfirmations } from './confirmations.ts';
import { type AdministrationTables, administrationData } from './data.ts';
import type { Memory } from './memory.ts';
import { administrationSettings } from './settings.ts';

export type AdministrationDependencies = {
  nameOf: (userId: string) => Promise<string | null>;
  confirmations: SettingConfirmations;
  // El proceso que achica las imágenes (ADR-023), el mismo de las fotos: se arma la primera vez.
  images: () => Shrinker;
};

export function createAdministrationContext(
  platform: Platform,
  memory: Memory,
  { nameOf, confirmations, images }: AdministrationDependencies,
) {
  return {
    platform,
    memory,
    nameOf,
    confirmations,
    images,
    logos: platform.files.under('logos'),
    data: administrationData(platform.db as Kysely<AdministrationTables>),
    ...createGuards(platform, {
      topic: 'administration',
      window: administrationSettings.throttledAudit,
    }),
  };
}

export type AdministrationContext = ReturnType<typeof createAdministrationContext>;
