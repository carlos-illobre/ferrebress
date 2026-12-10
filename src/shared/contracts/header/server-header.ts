// La cabecera X-Ferrebress que lleva cada respuesta: la forma `piggyback` del ADR-003.
import { product } from '../product.ts';
import { fieldLetter, ownLetters } from './header-fields.ts';

export const serverHeaderName = `X-${product.name}`;

// Lo que una pantalla pide sola, sin que nadie la toque (05 · R4.6): no cuenta como uso de la sesión
// (01 · R3.3) y cada módulo puede tratarlo aparte (su propio límite, no anotar que se abrió algo).
export const automaticHeaderName = 'X-Auto';

export const environments = ['testing', 'production', 'e2e'] as const;
export type Environment = (typeof environments)[number];

// `permissions`: con sesión, la huella de los permisos de quien pregunta (02 · R7.8). `fields`: lo que
// suma cada módulo, una letra y un valor corto (diseño de 03, § 3.5): la cabecera no los conoce. La hora
// no va acá sino en X-Ferrebress-Time (ADR-033): así, mientras no cambia nada, la cabecera es igual en
// cada respuesta y HTTP/2 la guarda en su tabla (revisión de performance, M1).
export type ServerHeader = {
  version: string;
  environment: Environment;
  permissions?: string;
  fields?: Record<string, string>;
};

export const serverTimeHeaderName = `X-${product.name}-Time`;
export const fieldValue = /^[0-9A-Za-z_-]{1,32}$/;

// Los campos van siempre en el mismo orden, el de sus letras, sumen los módulos en el orden que sea.
export const formatServerHeader = (header: ServerHeader): string =>
  `v=${header.version}; e=${header.environment}` +
  (header.permissions ? `; p=${header.permissions}` : '') +
  Object.entries(header.fields ?? {})
    .sort(([one], [other]) => one.localeCompare(other))
    .map(([letter, value]) => `; ${letter}=${value}`)
    .join('');

// Los campos que sumó algún módulo, solo los que tienen la forma de un campo.
const extraFields = (fields: Record<string, string>) =>
  Object.fromEntries(
    Object.entries(fields).filter(
      ([letter, value]) =>
        fieldLetter.test(letter) && !ownLetters.has(letter) && fieldValue.test(value),
    ),
  );

export function parseServerHeader(value: string | null): ServerHeader | undefined {
  const fields = Object.fromEntries(
    (value ?? '').split(';').map((field) => field.trim().split('=') as [string, string]),
  );
  const environment = environments.find((name) => name === fields.e);
  if (!fields.v || !environment) return undefined;
  const permissions = /^[0-9a-f]{8}$/.test(fields.p ?? '') ? fields.p : undefined;
  const extra = extraFields(fields);
  return {
    version: fields.v,
    environment,
    ...(permissions && { permissions }),
    ...(Object.keys(extra).length > 0 && { fields: extra }),
  };
}

// La hora del servidor, en milisegundos desde 1970, sola en su cabecera.
export const formatServerTime = (serverTime: number): string => String(serverTime);
export const parseServerTime = (value: string | null): number | undefined =>
  /^\d+$/.test(value ?? '') ? Number(value) : undefined;

// Sube cuando un contrato de la API cambia de forma incompatible. La aplicación la manda en
// X-App-Version y el servidor rechaza las menores que la mínima que entiende (00 · R5.5). En 3, el
// paso del redondeo pasó a centavos (06 · R3.2); en 4, la hora pasó a X-Ferrebress-Time.
export const contractVersion = 4;

// Desde qué versión del contrato la aplicación lee la hora aparte (ADR-033). A una anterior, todavía
// abierta desde antes del despliegue, el servidor le suma `t=` a X-Ferrebress: su lector la pedía y,
// sin ella, descartaba toda la cabecera (la versión nueva, los permisos, los campos de los módulos).
export const timeApartSince = 4;
export const appVersionHeaderName = 'X-App-Version';
export const deviceIdHeaderName = 'X-Device-Id';
