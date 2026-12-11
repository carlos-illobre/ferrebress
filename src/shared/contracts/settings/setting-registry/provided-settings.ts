// El registro de los ajustes para todos con que trabaja todo el código (diseño de 06, § 13.2): lo arma la
// ferretería (`assembly/settings.ts`) y llega desde el `main.ts` de cada lado al arrancar, así lo genérico
// no importa el armado (T152; assembly.md § 6).
import { provided } from '../../../provided/provided.ts';
import type { SettingDef, SettingRegistry } from './create-setting-registry.ts';

// El armado le suma `registry` con `declare module`, y queda el tipo de cada ajuste; sin armado, el de
// cualquier registro.
// biome-ignore lint/suspicious/noEmptyInterface: la completa el armado con `declare module`
export interface ProvidedSettings {}
type Registry = ProvidedSettings extends { registry: infer R extends object }
  ? R
  : SettingRegistry<readonly SettingDef[]>;
export type SettingKey = Registry['settings'][number]['id'];

const held = provided<Registry>('el registro de los ajustes');

export const settings = held.value;
export const provideSettings = held.provide;
