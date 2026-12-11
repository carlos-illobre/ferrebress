// Los ajustes de la entrada y de la sesión (Zócalo 06 · R6 y R11), en el grupo del acceso: los tiempos
// de la sesión, las horas sin conexión y los intentos. Las claves son las de siempre.
import type { SettingDef } from './setting-registry/create-setting-registry.ts';
import { between, oneOf } from './setting-registry/schemas.ts';

export const sessionIdleOptions = [15, 30, 60, 120] as const;
export const sessionMaxOptions = [4, 8, 12, 24] as const;
export const offlineHoursOptions = [4, 8, 12, 24, 48, 72] as const;
export const attemptsPerMinuteRange = { min: 3, max: 60 } as const;
export const failedPerHourRange = { min: 5, max: 100 } as const;

const common = { group: 'access', edition: 'full', see: {}, change: 'settings.change' } as const;

export const signInSettings = [
  {
    ...common,
    id: 'sessionIdle',
    name: 'Tiempo sin uso',
    help: 'Después de cuánto sin usarla se cierra una sesión. Vale en el momento para todas.',
    initial: 60,
    schema: oneOf(sessionIdleOptions),
  },
  {
    ...common,
    id: 'sessionMax',
    name: 'Tope desde que se entró',
    help: 'Cuánto dura una sesión como mucho. Vale en el momento para todas.',
    initial: 8,
    schema: oneOf(sessionMaxOptions),
  },
  {
    ...common,
    id: 'offlineHours',
    name: 'Horas para entrar y trabajar sin conexión',
    help: 'Desde el último contacto con el servidor. Más horas es más tiempo en que un celular perdido se abre sin que el servidor se entere.',
    initial: 24,
    schema: oneOf(offlineHoursOptions),
  },
  {
    ...common,
    id: 'googleAttempts',
    name: 'Intentos por minuto con Google',
    help: 'Por dispositivo.',
    initial: 10,
    schema: between(attemptsPerMinuteRange),
  },
  {
    ...common,
    id: 'passkeyAttempts',
    name: 'Intentos por minuto con la huella',
    help: 'Por dispositivo.',
    initial: 20,
    schema: between(attemptsPerMinuteRange),
  },
  {
    ...common,
    id: 'failedAttempts',
    name: 'Intentos fallidos por hora',
    help: 'Por cuenta.',
    initial: 20,
    schema: between(failedPerHourRange),
  },
] as const satisfies readonly SettingDef[];
