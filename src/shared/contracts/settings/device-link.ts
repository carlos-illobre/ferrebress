// El ajuste del vínculo entre el celular y la computadora (Zócalo 06 · R7), en el grupo del acceso.
import type { SettingDef } from './setting-registry/create-setting-registry.ts';
import { between } from './setting-registry/schemas.ts';

export const pairingDaysRange = { min: 1, max: 365 } as const;

export const deviceLinkSettings = [
  {
    id: 'pairingDays',
    group: 'access',
    name: 'Días del vínculo',
    help: 'Cuánto dura el vínculo entre celular y computadora desde la última vez que estuvieron en espejo.',
    edition: 'full',
    see: {},
    change: 'settings.change',
    initial: 30,
    schema: between(pairingDaysRange),
  },
] as const satisfies readonly SettingDef[];
