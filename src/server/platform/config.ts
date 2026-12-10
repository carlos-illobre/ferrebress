// La configuración del .env (diseño de 01, § 11): la valida al arrancar y frena si falta algo,
// así un error de configuración se ve antes de atender el primer pedido.
import { environments } from '@ferrebress/shared/contracts/header/server-header';
import { isTimeZone } from '@ferrebress/shared/time/business';
import * as z from 'zod/mini';

const text = z.string().check(z.minLength(1));
const googleIssuer = 'https://accounts.google.com';
const googleScript = 'https://accounts.google.com/gsi/client';
// Una llave de los secretos: 32 bytes al azar en base64 (ADR-030).
const isKey = (value: string) =>
  /^[A-Za-z0-9+/]{43}=$/.test(value) && Buffer.from(value, 'base64').length === 32;
const secretsKey = text.check(z.refine(isKey));

// Sin valores por omisión: lo que cambia entre ambientes tiene que estar escrito.
const configSchema = z.object({
  ENVIRONMENT: z.enum(environments),
  VERSION: text,
  PORT: z.coerce.number().check(z.int(), z.positive()),
  PUBLIC_ORIGIN: z.url(),
  DATABASE_URL: text,
  AUDIT_PATH: text,
  // Dónde se guardan los archivos que se suben (08 · R4.4); `:memory:` en las pruebas.
  FILES_PATH: text,
  GOOGLE_CLIENT_ID: text,
  GOOGLE_ISSUER: z.url(),
  GOOGLE_JWKS_URL: z.url(),
  GOOGLE_SCRIPT_URL: z.url(),
  // Solo en las pruebas de punta a punta: la persona que el arranque carga en la base en memoria,
  // que el comando del primer Administrador no ve (diseño de 02, § 7).
  E2E_FIRST_ADMIN_EMAIL: z.optional(z.email()),
  TRUSTED_PROXY: text,
  // El contenedor que achica las imágenes (ADR-023). En pruebas y en producción va siempre; en las de
  // punta a punta, sin él, se achican en un proceso de esta máquina.
  IMAGES_URL: z.optional(z.url()),
  // La zona horaria del negocio (06 · R5): se fija al instalar y no cambia con el servidor andando.
  BUSINESS_TIME_ZONE: text.check(z.refine(isTimeZone)),
  // La llave de los secretos que carga el negocio y de las claves derivadas (ADR-030, ADR-033),
  // distinta en cada ambiente; sin ella el servidor no arranca. La anterior, solo mientras se cambia:
  // lo sellado con ella se vuelve a sellar con la nueva al arrancar.
  SECRETS_KEY: secretsKey,
  SECRETS_KEY_OLD: z.optional(secretsKey),
});

export type Config = z.infer<typeof configSchema>;

export class ConfigError extends Error {}

// Lee la configuración o falla diciendo qué variables faltan o están mal, nunca sus valores.
export function readConfig(env: Record<string, string | undefined>): Config {
  const result = configSchema.safeParse(env);
  if (!result.success) {
    const names = [...new Set(result.error.issues.map((issue) => issue.path.join('.')))];
    throw new ConfigError(`Faltan o están mal estas variables del .env: ${names.join(', ')}`);
  }
  assertRealGoogle(result.data);
  if (result.data.SECRETS_KEY_OLD === result.data.SECRETS_KEY)
    throw new ConfigError('SECRETS_KEY_OLD tiene que ser distinta de SECRETS_KEY');
  return result.data;
}

// Fuera de las pruebas de punta a punta, Google es el de verdad: con un emisor de prueba,
// cualquiera que lea el repositorio podría fabricar un pase (revisión de seguridad, punto 9). Y las
// de punta a punta solo corren con la base en memoria: un .env de la máquina con ENVIRONMENT=e2e
// por error no arranca (revisión de seguridad, 35).
function assertRealGoogle(config: Config): void {
  if (config.ENVIRONMENT !== 'e2e' && config.E2E_FIRST_ADMIN_EMAIL) {
    throw new ConfigError('E2E_FIRST_ADMIN_EMAIL solo vale con ENVIRONMENT=e2e');
  }
  if (config.ENVIRONMENT !== 'e2e' && !config.IMAGES_URL) {
    throw new ConfigError(`Con ENVIRONMENT=${config.ENVIRONMENT}, falta IMAGES_URL`);
  }
  if (config.ENVIRONMENT === 'e2e') {
    if (config.DATABASE_URL === 'memory://') return;
    throw new ConfigError('Con ENVIRONMENT=e2e, DATABASE_URL tiene que ser memory://');
  }
  if (config.GOOGLE_ISSUER !== googleIssuer || config.GOOGLE_SCRIPT_URL !== googleScript) {
    throw new ConfigError(
      `Con ENVIRONMENT=${config.ENVIRONMENT}, GOOGLE_ISSUER y GOOGLE_SCRIPT_URL tienen que ser los de Google`,
    );
  }
}
