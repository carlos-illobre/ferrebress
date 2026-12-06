// Lo que comparten las rutas del catálogo: la plataforma, la base, el índice, los pasos de cada ruta
// (anotar y frenar), las fotos y lo que le llega de afuera.
import type { Settings } from '@ferrebress/shared/contracts/administration';
import type { CostSource } from '@ferrebress/shared/contracts/catalog';
import type { SearchIndex } from '@ferrebress/shared/search/index';
import type { Context } from 'hono';
import type { Kysely } from 'kysely';
import { createGuards } from '../../../platform/guards.ts';
import type { Shrinker } from '../../../platform/images/images.ts';
import type { Platform } from '../../../platform/modules.ts';
import { permissionsOf } from '../../../platform/permissions.ts';
import type { FileStore } from '../../../platform/storage/files.ts';
import type { CatalogTables } from '../data/products.ts';

// Los ajustes de Administración que lee el catálogo (06 · R3, R4 y R12).
export type CatalogSettings = Pick<Settings, 'roundingStep' | 'quickMargins' | 'photoMaxMb'>;

// Dónde se guardan las fotos y quién las achica, que arranca la primera vez que se lo pide.
export type Photos = {
  files: FileStore;
  images: () => Shrinker;
  // Guardar una foto y la limpieza, de a uno: la limpieza no borra los archivos de una foto que se
  // está volviendo a guardar.
  locked: <T>(job: () => Promise<T>) => Promise<T>;
};

export type CatalogDependencies = {
  platform: Platform;
  db: Kysely<CatalogTables>;
  index: SearchIndex;
  costSourceOf: (productId: string) => Promise<CostSource | undefined>;
  // Lo que cambió un pedido, para la cola del índice de búsqueda.
  changed: (ids: string[]) => void;
  // Los ajustes de ahora, de Administración: el paso del redondeo (los decimales del precio), los
  // márgenes rápidos y los topes de las fotos.
  settings: () => CatalogSettings;
  photos: Photos;
};

export const createRoutesContext = (deps: CatalogDependencies) => ({
  ...deps,
  ...createGuards(deps.platform, { topic: 'catalog', window: { max: 1, windowMs: 60_000 } }),
});

export type CatalogContext = ReturnType<typeof createRoutesContext>;

// Si quien pide ve los costos (R4.1).
export const seesCosts = (c: Context) => permissionsOf(c).includes('price-lists.costs');
export const setsMargins = (c: Context) => permissionsOf(c).includes('catalog.margins');
