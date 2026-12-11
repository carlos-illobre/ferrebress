// Los ajustes del catálogo (06 · R3, R4 y R12), en el grupo de los precios: el redondeo, los márgenes
// rápidos y el tamaño de una foto. Las claves son las de siempre: lo guardado sigue valiendo.
import * as z from 'zod/mini';
import type { SettingDef } from './setting-registry/create-setting-registry.ts';
import { between, oneOf } from './setting-registry/schemas.ts';

// Los pasos del redondeo, en centavos: un 1 o un 5 seguido de ceros, de un centavo («sin redondeo») a
// $ 10.000 (R3.2).
export const roundingSteps = [
  1, 5, 10, 50, 100, 500, 1000, 5000, 10_000, 50_000, 100_000, 500_000, 1_000_000,
] as const;
export const noRounding = 1;
export const quickMarginRange = { min: 1, max: 10_000, count: 5 } as const;
// La foto del producto (R12): el archivo que se sube.
export const photoMaxMbRange = { min: 1, max: 30 } as const;

const distinct = (list: number[]) => new Set(list).size === list.length;
const common = { group: 'prices', see: {}, change: 'settings.change' } as const;

export const catalogSettings = [
  {
    ...common,
    id: 'roundingStep',
    name: 'Redondeo',
    help: 'A qué múltiplo se lleva, siempre para arriba, el precio que calcula el sistema. Cambiarlo recalcula todos los precios.',
    edition: 'simple',
    initial: 100_000,
    schema: oneOf(roundingSteps),
    confirm: true,
  },
  {
    ...common,
    id: 'quickMargins',
    name: 'Márgenes rápidos',
    help: 'Los cinco atajos para elegir el margen de un producto, con las teclas 1 a 5. Cambiarlos no toca ningún producto.',
    edition: 'simple',
    initial: [300, 200, 100, 50, 25],
    schema: z
      .array(between(quickMarginRange))
      .check(z.length(quickMarginRange.count), z.refine(distinct)),
  },
  {
    ...common,
    id: 'photoMaxMb',
    name: 'Tamaño máximo de una foto',
    help: 'Vale desde la próxima foto que se pone; las guardadas quedan como están.',
    edition: 'full',
    initial: 20,
    schema: between(photoMaxMbRange),
  },
] as const satisfies readonly SettingDef[];
