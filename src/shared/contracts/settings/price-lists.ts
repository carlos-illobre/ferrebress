// Los ajustes de las listas de precios (06 · R8), en su grupo y con «Administración completa» (R23.4):
// cuándo se marca un costo, cuándo se avisa y cuánto ocupan los archivos. Las claves son las de siempre.
import type { SettingDef } from './setting-registry/create-setting-registry.ts';
import { between } from './setting-registry/schemas.ts';

export const reviewPercentRange = { min: 1, max: 1000 } as const;
export const goneWarnPercentRange = { min: 1, max: 100 } as const;
export const maxFileMbRange = { min: 1, max: 100 } as const;
export const confirmRowsRange = { min: 1000, max: 10_000_000 } as const;
// Los MB de los ajustes son de 1.048.576 bytes, como los cuenta el sistema operativo.
export const megabyte = 2 ** 20;
export const filesMbRange = { min: 10, max: 100_000 } as const;
export const unappliedFileDaysRange = { min: 1, max: 3650 } as const;

const common = { group: 'lists', edition: 'full', see: {}, change: 'settings.change' } as const;

export const priceListsSettings = [
  {
    ...common,
    id: 'reviewPercent',
    name: 'Cuánto cambia un costo para revisarlo',
    help: 'Desde qué cambio un costo se marca «para revisar» al ver qué cambia una lista. También lo usa Compras.',
    initial: 50,
    schema: between(reviewPercentRange),
  },
  {
    ...common,
    id: 'goneWarnPercent',
    name: 'Bajas que avisan antes de aplicar',
    help: 'Qué parte de los productos de un proveedor tiene que dar de baja una lista para avisarlo antes.',
    initial: 20,
    schema: between(goneWarnPercentRange),
  },
  {
    ...common,
    id: 'maxFileMb',
    name: 'Tamaño máximo del archivo',
    help: 'De una planilla o un PDF que se sube.',
    initial: 30,
    schema: between(maxFileMbRange),
  },
  {
    ...common,
    id: 'confirmRows',
    name: 'Desde cuántas filas se avisa',
    help: 'Antes de leer una planilla muy grande se pregunta. No es un tope.',
    initial: 200_000,
    schema: between(confirmRowsRange),
  },
  {
    ...common,
    id: 'filesMb',
    name: 'Cuánto ocupan entre todos',
    help: 'Al pasarlo se borran los más viejos; el más nuevo queda siempre.',
    initial: 100,
    schema: between(filesMbRange),
  },
  {
    ...common,
    id: 'unappliedFileDays',
    name: 'Días del archivo de una lista que no se aplicó',
    help: 'A los cuántos días se borra solo.',
    initial: 30,
    schema: between(unappliedFileDaysRange),
  },
] as const satisfies readonly SettingDef[];
