// Los ajustes de Administración que no son de otro módulo: los datos del negocio que llevan la factura
// y su PDF (06 · R16.2), en el grupo «El negocio». Sin valor de arranque: se cargan al instalar y,
// mientras faltan, el ajuste lo dice (06 · E67). Los lee `business.get()`.
import * as z from 'zod/mini';
import type { SettingDef } from './setting-registry/create-setting-registry.ts';

// El largo máximo de cada texto, en letras (06 · R16.2).
export const businessTextMax = { legalName: 120, address: 120, phone: 30 } as const;

// Las condiciones frente al IVA que puede tener quien factura (06 · R16.2), con su nombre.
export const vatConditions = {
  registered: 'Responsable inscripto',
  simplified: 'Monotributista',
  exempt: 'Exento',
} as const;

// Cómo se nombran en una línea: por la razón social; antes de cargarlos, «sin cargar».
export const businessShown = (raw: unknown): string =>
  (raw as { legalName?: string } | undefined)?.legalName ?? 'sin cargar';

const text = (max: number) =>
  z.string().check(
    z.maxLength(max),
    z.refine((value) => value.trim() !== ''),
  );

export const administrationSettings = [
  {
    id: 'business',
    group: 'business',
    name: 'Los datos del negocio',
    help: 'Van en la factura y en su PDF.',
    edition: 'simple',
    see: {},
    change: 'settings.change',
    schema: z.strictObject({
      legalName: text(businessTextMax.legalName),
      address: text(businessTextMax.address),
      vatCondition: z.enum(Object.keys(vatConditions) as [keyof typeof vatConditions]),
      pointOfSale: z.int().check(z.minimum(1), z.maximum(99_999)),
      phone: text(businessTextMax.phone),
      // La imagen guardada (el PNG o el JPG que se subió, achicado para la factura).
      logo: z.uuid(),
    }),
  },
] as const satisfies readonly SettingDef[];
