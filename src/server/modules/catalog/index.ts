// La fachada del catálogo (07; 08 · R7; diseño de 07 y de 08, § 1): lo que hacen las listas con los
// productos, en lote y dentro de su transacción (ADR-001), que al confirmar pone al día el índice de
// búsqueda (`committed`); quien recalcula los precios cuando cambia el redondeo, para Administración;
// y las rutas de buscar, ver y cambiar un producto y su foto. No conoce a las listas de precios: la
// cuenta del costo le llega en `costSourceOf`, que conecta server/modules.ts. Las fotos van en su
// carpeta del almacén; el proceso que las achica arranca con el servidor, que achica una imagen de
// prueba (ADR-023), y la limpieza corre cada hora.
import type { CostSource } from '@ferrebress/shared/contracts/catalog';
import { createSearchIndex } from '@ferrebress/shared/search/index';
import type { Kysely, Transaction } from 'kysely';
import type { AfterCommit } from '../../platform/events.ts';
import { checkImages, createImages, type Shrinker } from '../../platform/images/images.ts';
import { createRemoteImages } from '../../platform/images/remote.ts';
import type { Platform, ServerModule } from '../../platform/modules.ts';
import type { SettingConfirmation } from '../administration/index.ts';
import { pagesData } from './data/pages.ts';
import { pricingData } from './data/pricing.ts';
import {
  type CatalogTables,
  catalogData,
  type NewProduct,
  type ProductChange,
  type ProductCost,
  type ProductRecord,
} from './data/products.ts';
import { refresher } from './indexing.ts';
import { createProducts } from './migrations/001-products.ts';
import { addPrices } from './migrations/002-prices.ts';
import { addBrandKey } from './migrations/003-brand-key.ts';
import { addBarcode } from './migrations/004-barcode.ts';
import { addPhotos } from './migrations/005-photos.ts';
import { addVersion } from './migrations/006-version.ts';
import { cleanPhotos } from './photo-cleanup.ts';
import { createRecalculator } from './recalculator.ts';
import type { CatalogSettings, Photos } from './routes/context.ts';
import { registerRoutes } from './routes/index.ts';
import { catalogSettings } from './settings.ts';
import { createWrites } from './writes.ts';

export type { NewProduct, ProductChange, ProductCost, ProductRecord } from './data/products.ts';
export { CatalogFull } from './writes.ts';

export type Catalog = {
  create(trx: Transaction<unknown>, products: readonly NewProduct[]): Promise<void>;
  update(trx: Transaction<unknown>, changes: readonly ProductChange[]): Promise<void>;
  setCosts(trx: Transaction<unknown>, costs: readonly ProductCost[]): Promise<void>;
  // Quita el costo que puso ese proveedor (se lo dio de baja, R2.4).
  dropSupplier(trx: Transaction<unknown>, supplierId: string): Promise<void>;
  // Ningún artículo lo trae (R7.4): conserva todo lo suyo (R7.5).
  discontinue(trx: Transaction<unknown>, ids: readonly string[]): Promise<void>;
  // Un artículo lo vuelve a traer.
  restore(trx: Transaction<unknown>, ids: readonly string[]): Promise<void>;
  // Lo que corre al confirmar la transacción: el índice de búsqueda, con lo que tocó.
  committed(trx: Transaction<unknown>): AfterCommit;
  // Espera que el índice de búsqueda esté al día con lo confirmado.
  indexed(): Promise<void>;
  read(db: Kysely<unknown>, ids: readonly string[]): Promise<ProductRecord[]>;
};

export type CatalogOptions = {
  // De dónde sale el costo de un producto, de las listas de precios (07 · R2.6).
  costSourceOf: (productId: string) => Promise<CostSource | undefined>;
  // Los ajustes de Administración de ahora: el paso del redondeo, los márgenes rápidos y los topes de
  // las fotos.
  settings: () => CatalogSettings;
  // Si achica la imagen de prueba al arrancar: las pruebas que no miran las fotos no lo hacen.
  checkImages: boolean;
};

// Lo que se pide, de a uno y en orden, aunque uno falle.
function oneAtATime() {
  let last: Promise<unknown> = Promise.resolve();
  return <T>(job: () => Promise<T>): Promise<T> => {
    const run = last.then(job);
    const ignore = () => undefined;
    last = run.then(ignore, ignore);
    return run;
  };
}

// Las fotos: su carpeta, sin lo que quedó a medio recibir (puede tener la ubicación, R8.5); el proceso
// que las achica, probado al arrancar; y la limpieza.
async function startPhotos(platform: Platform, check: boolean): Promise<Photos> {
  const files = platform.files.under('photos');
  await files.clearReceived();
  let running: Shrinker | undefined;
  // En su contenedor si lo hay (ADR-023); si no (las pruebas), en un proceso de esta máquina.
  const url = platform.config.IMAGES_URL;
  const images = () => {
    running ??= url
      ? createRemoteImages(url, catalogSettings.photos.images)
      : createImages(catalogSettings.photos.images);
    return running;
  };
  platform.onClose(async () => running?.close());
  if (check) await checkImages(images(), files);
  const locked = oneAtATime();
  platform.every(catalogSettings.photos.cleanupEveryMs, () =>
    locked(() => cleanPhotos(platform.db as Kysely<CatalogTables>, files, platform.clock)),
  );
  return { files, images, locked };
}

const dbOf = (db: Kysely<unknown>) => db as Kysely<CatalogTables>;

export function createCatalogModule(options: CatalogOptions) {
  const index = createSearchIndex();
  let db: Kysely<CatalogTables>;
  const refresh = refresher(index, () => pagesData(db));
  const writes = createWrites({ refresh });
  let photos: Photos;
  const module: ServerModule = {
    name: 'catalog',
    schema: {
      schema: 'catalog',
      migrations: {
        '001-products': createProducts,
        '002-prices': addPrices,
        '003-brand-key': addBrandKey,
        '004-barcode': addBarcode,
        '005-photos': addPhotos,
        '006-version': addVersion,
      },
    },
    async register(platform) {
      db = dbOf(platform.db);
      await pricingData(db).start(options.settings().roundingStep);
      index.replace(await pagesData(db).docs(), []);
      photos = await startPhotos(platform, options.checkImages);
      registerRoutes({ platform, db, index, changed: writes.queue, photos, ...options });
    },
  };
  const catalog: Catalog = {
    ...writes,
    read: (on, ids) => catalogData(dbOf(on)).read(ids),
  };
  const recalculator: SettingConfirmation = createRecalculator(() => db as Kysely<unknown>);
  // El proceso que achica las fotos achica también el logo del negocio: uno solo para el servidor.
  const images = () => photos.images();
  return { module, catalog, recalculator, images };
}
