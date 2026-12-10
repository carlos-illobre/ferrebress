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
    name: 'Para revisar',
    help: 'Un costo que cambia más que esto se marca para revisar antes de aplicar la lista',
    initial: 50,
    schema: between(reviewPercentRange),
  },
  {
    ...common,
    id: 'goneWarnPercent',
    name: 'Aviso de bajas',
    help: 'Si una lista da de baja más productos del proveedor que esto, se avisa antes de aplicarla',
    initial: 20,
    schema: between(goneWarnPercentRange),
  },
  {
    ...common,
    id: 'maxFileMb',
    name: 'Tamaño de una lista',
    help: 'El archivo más grande que se acepta como lista de precios',
    initial: 30,
    schema: between(maxFileMbRange),
  },
  {
    ...common,
    id: 'confirmRows',
    name: 'Aviso de filas',
    help: 'Una planilla con más filas que esto se pregunta antes de leerla; no es un tope',
    initial: 200_000,
    schema: between(confirmRowsRange),
  },
  {
    ...common,
    id: 'filesMb',
    name: 'Espacio de los archivos',
    help: 'Lo que ocupan entre todos los archivos de las listas; al pasarlo se borran los más viejos',
    initial: 100,
    schema: between(filesMbRange),
  },
  {
    ...common,
    id: 'unappliedFileDays',
    name: 'Listas sin aplicar',
    help: 'El archivo de una lista que nunca se aplicó se borra pasados estos días',
    initial: 30,
    schema: between(unappliedFileDaysRange),
  },
] as const satisfies readonly SettingDef[];
