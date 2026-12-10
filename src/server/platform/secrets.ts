// Los secretos guardados cifrados y las claves derivadas (ADR-030, ADR-033), sin nada del negocio: un
// secreto que carga una persona (una clave de una API, un certificado) se guarda sellado con
// AES-256-GCM, y una clave para otro uso se deriva con HKDF-SHA-256, las dos desde `SECRETS_KEY`.
// Así una copia de la base no sirve sin el .env, y pasar a un servicio de claves cambia solo este
// archivo.
import { createCipheriv, createDecipheriv, createHash, hkdfSync, randomBytes } from 'node:crypto';
import { platformSettings } from './settings.ts';

// Las llaves del .env, en base64: la de ahora y, mientras se cambia, la anterior.
export type SecretKeys = { SECRETS_KEY: string; SECRETS_KEY_OLD?: string | undefined };

// De quién es el secreto: va como dato asociado, así un sellado copiado a otra fila o a otro
// secreto no se abre.
export type SealedOf = { module: string; name: string };

const nonceBytes = 12;
const tagBytes = 16;
const idBytes = 8;

// Cada parte con su largo delante: dos combinaciones distintas nunca dan los mismos bytes
// (revisión de seguridad, hallazgo 18).
function lengthPrefixed(parts: string[]): Buffer {
  return Buffer.concat(
    parts.flatMap((part) => {
      const bytes = Buffer.from(part, 'utf8');
      const length = Buffer.alloc(4);
      length.writeUInt32BE(bytes.length);
      return [length, bytes];
    }),
  );
}

// Una llave y su número: los primeros bytes de su huella, que viajan con el sellado para saber con
// cuál se abre sin probar las dos.
function keyOf(base64: string) {
  const key = Buffer.from(base64, 'base64');
  return { key, id: createHash('sha256').update(key).digest().subarray(0, idBytes) };
}

type Key = ReturnType<typeof keyOf>;

function seal(current: Key, text: string, of: SealedOf): string {
  const nonce = randomBytes(nonceBytes);
  const cipher = createCipheriv('aes-256-gcm', current.key, nonce);
  cipher.setAAD(lengthPrefixed([of.module, of.name]));
  const body = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  return Buffer.concat([current.id, nonce, cipher.getAuthTag(), body]).toString('base64');
}

// Abre o falla: otra llave, otro dueño o un byte tocado no abren.
function open(keys: Key[], sealed: string, of: SealedOf): { text: string; key: Key } {
  const bytes = Buffer.from(sealed, 'base64');
  const key = keys.find(({ id }) => id.equals(bytes.subarray(0, idBytes)));
  if (!key || bytes.length < idBytes + nonceBytes + tagBytes)
    throw new Error('El secreto no se puede abrir con estas llaves');
  const nonce = bytes.subarray(idBytes, idBytes + nonceBytes);
  const decipher = createDecipheriv('aes-256-gcm', key.key, nonce);
  decipher.setAAD(lengthPrefixed([of.module, of.name]));
  decipher.setAuthTag(bytes.subarray(idBytes + nonceBytes, idBytes + nonceBytes + tagBytes));
  const body = bytes.subarray(idBytes + nonceBytes + tagBytes);
  return { text: Buffer.concat([decipher.update(body), decipher.final()]).toString('utf8'), key };
}

// El uso lleva su versión (`tickets.pending:v1`): cambiar una clave derivada es subir la versión.
const purposeShape = /^[a-z][a-z0-9-]*(\.[a-z0-9-]+)*:v\d+$/;

function derive(current: Key, purpose: string, parts: string[]): Buffer {
  if (!purposeShape.test(purpose))
    throw new Error(`El uso «${purpose}» tiene que ser modulo.nombre:vN, con su versión`);
  return Buffer.from(hkdfSync('sha256', current.key, lengthPrefixed(parts), purpose, 32));
}

export function createSecrets({ SECRETS_KEY, SECRETS_KEY_OLD }: SecretKeys) {
  const current = keyOf(SECRETS_KEY);
  const keys = SECRETS_KEY_OLD ? [current, keyOf(SECRETS_KEY_OLD)] : [current];
  return {
    seal: (text: string, of: SealedOf): string => seal(current, text, of),
    open: (sealed: string, of: SealedOf): string => open(keys, sealed, of).text,
    // Al arrancar, el módulo dueño pasa cada sellado: el que se abrió con la llave anterior vuelve
    // sellado con la nueva para guardarlo; el que ya es de la nueva, `null`.
    reseal(sealed: string, of: SealedOf): string | null {
      const { text, key } = open(keys, sealed, of);
      return key === current ? null : seal(current, text, of);
    },
    // Una clave de 32 bytes para otro uso: `purpose` como información y `parts` (la persona, el
    // dispositivo) como sal.
    derive: (purpose: string, ...parts: string[]): Buffer => derive(current, purpose, parts),
  };
}

export type Secrets = ReturnType<typeof createSecrets>;

// Lo único que se muestra de un secreto cargado: sus últimos cuatro caracteres; de uno corto, nada.
export const last4 = (text: string): string =>
  text.length < platformSettings.secretShownFromLength ? '' : text.slice(-4);
