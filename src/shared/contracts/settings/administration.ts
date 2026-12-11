// Los ajustes de Administración que no son de otro módulo: los datos del negocio que llevan la factura
// y su PDF (06 · R16.2), en el grupo «El negocio». Sin valor de arranque: se cargan al instalar y,
// mientras faltan, el ajuste lo dice (06 · E67). Los lee `business.get()`.
import * as z from 'zod/mini';
import type { SettingDef } from './setting-registry/create-setting-registry.ts';

// El largo máximo de cada texto, en letras (06 · R16.2).
export const businessTextMax = { legalName: 120, address: 120, phone: 30 } as const;
// El nombre de fantasía, lo que dice el cartel: opcional; vacío, va la razón social (06 · R16.2).
export const businessNameMax = 120;

// Las condiciones frente al IVA que puede tener quien factura (06 · R16.2), con su nombre.
export const vatConditions = {
  registered: 'Responsable inscripto',
  simplified: 'Monotributista',
  exempt: 'Exento',
} as const;

// Cómo se nombran en una línea: por la razón social; antes de cargarlos, «sin cargar».
export const businessShown = (raw: unknown): string =>
  (raw as { legalName?: string } | undefined)?.legalName ?? 'sin cargar';

// Se guardan sin los espacios de los costados; solo espacios es vacío.
const text = (max: number) => z.string().check(z.trim(), z.minLength(1), z.maxLength(max));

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
      // Sin decirlo, vacío.
      name: z._default(z.string().check(z.trim(), z.maxLength(businessNameMax)), ''),
      address: text(businessTextMax.address),
      vatCondition: z.enum(Object.keys(vatConditions) as [keyof typeof vatConditions]),
      pointOfSale: z.int().check(z.minimum(1), z.maximum(99_999)),
      phone: text(businessTextMax.phone),
      // La imagen guardada (el PNG o el JPG que se subió, achicado para la factura), por su huella.
      logo: z.string().check(z.regex(/^[0-9a-f]{64}$/)),
    }),
  },
] as const satisfies readonly SettingDef[];

type Stored = z.output<(typeof administrationSettings)[0]['schema']>;
// Los datos del negocio como los lee quien los usa (los documentos): con el nombre que va, el de
// fantasía o, si está vacío, la razón social (06 · R16.2, E112). Sin cargar, ninguno (06 · E67). El
// país no es un dato: Ferrebress es de Argentina.
export type Business = Stored;
export const businessOf = (stored: Stored | undefined): Business | undefined =>
  stored && { ...stored, name: stored.name.trim() || stored.legalName };
