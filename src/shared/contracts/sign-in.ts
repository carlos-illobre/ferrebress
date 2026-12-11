// La forma de lo que entra y sale de las rutas de entrar (diseño de 01, § 4), con largos máximos
// para cada campo (revisión de seguridad, punto 7). La usan el servidor para validar y la
// aplicación para armar los pedidos.
import * as z from 'zod/mini';
import type { Environment } from './header/server-header.ts';
import type { PermissionId } from './permissions/permission-catalog/provided-catalog.ts';

const base64url = (max: number) =>
  z.string().check(z.minLength(1), z.maxLength(max), z.regex(/^[A-Za-z0-9_-]+$/));

export const googleSignInBody = z.object({
  credential: z.string().check(z.minLength(1), z.maxLength(4096)),
  proofPublicKey: base64url(256),
});

// La salida pendiente lleva la hora en que se tocó «Salir», según el dispositivo, para la auditoría.
export const signOutBody = z.object({
  pending: z.optional(
    z.object({
      sessionId: z.uuid(),
      signature: base64url(200),
      // Milisegundos desde 1970, dentro de lo que una fecha puede ser.
      tappedAt: z.optional(z.int().check(z.minimum(0), z.maximum(8.64e15))),
    }),
  ),
});

export type NonceResponse = { nonce: string };

export type Person = {
  userId: string;
  name: string;
  email: string;
  // Sus roles y lo que puede (02 · R7.1): la unión de los permisos de sus roles.
  roles: { id: string; name: string }[];
  permissions: PermissionId[];
  // Quién le cambió los roles por última vez y cuándo, para «Ya no tenés permiso» (02 · R7.8).
  rolesChangedBy: string | null;
  rolesChangedAt: number | null;
  // Solo con sesión, desde un celular con la huella de esta persona y con el permiso: puede prender
  // «Trabajar sin conexión» (15 · R1).
  offline?: true;
};

// Vincular la huella responde si, con ella, ya se puede prender «Trabajar sin conexión».
export type LinkPasskeyResponse = { ok: true; offline: boolean };

export type StartResponse = {
  environment: Environment;
  version: string;
  googleClientId: string;
  // El script del botón de Google; en las pruebas de punta a punta, uno de prueba.
  googleScriptUrl: string;
  // La zona horaria del negocio, también sin sesión: la entrada muestra horas (06 · R5).
  businessTimeZone: string;
  googleNonce?: string;
  person?: Person;
  // El nombre de este dispositivo, si tiene, también sin sesión: la entrada lo muestra (01 · R2.5).
  deviceName?: string;
  // Lo que suma cada módulo, con sesión, por su nombre (diseño de 03, § 10.1); cada uno lee lo suyo.
  parts?: Record<string, unknown>;
};

export type SignInResponse = { person: Person; sessionId: string; offerPasskey: boolean };

// Lo que devuelve el navegador al crear o usar una huella; su forma la valida el servidor.
// Una respuesta de la huella, como mucho de 8 KB (diseño de 01, § 4).
const webAuthnResponse = z
  .record(z.string(), z.unknown())
  .check(z.refine((value) => JSON.stringify(value).length <= 8 * 1024));

export const linkPasskeyBody = z.object({ response: webAuthnResponse });

export const passkeySignInBody = z.object({
  response: webAuthnResponse,
  proofPublicKey: base64url(256),
});

export type PasskeySignInBody = z.infer<typeof passkeySignInBody>;

// Volver a confirmar con Google o la huella sin salir (diseño de 02, § 13).
export const confirmGoogleBody = z.object({
  credential: z.string().check(z.minLength(1), z.maxLength(4096)),
});
export const confirmPasskeyBody = z.object({ response: webAuthnResponse });

// Entrar a la computadora con el celular (diseño de 01, § 5).
// Abrir la pantalla con el QR: `tab` identifica la pestaña y sobrevive a recargarla, así una
// recarga reemplaza su pantalla en lugar de sumar otra.
export const openScreenBody = z.object({ tab: z.optional(z.uuid()) });

export const readCodeBody = z.object({ code: base64url(32) });

export const approveCodeBody = z.object({
  secret: base64url(64),
  // La huella ya vinculada, o una que se vincula en ese momento (R2.7).
  kind: z.enum(['assertion', 'registration']),
  response: webAuthnResponse,
  proofPublicKey: z.optional(base64url(256)),
});

export type ApproveCodeBody = z.infer<typeof approveCodeBody>;

// El pedido de Google (nonce) que da /api/start vence a los 10 minutos: la entrada lo renueva antes.
export const googleNonceMinutes = 10;

// Cada código dura un minuto (R2.5): lo renueva el servidor y la computadora muestra la cuenta.
export const codeSeconds = 60;

// Lo que firma la llave de prueba para una salida pendiente (diseño de 01, § 7).
export const signOutMessage = (sessionId: string): string => `sign-out:${sessionId}`;

export const cancelCodeBody = z.object({ secret: base64url(64) });

export const claimCodeBody = z.object({ permit: base64url(64), proofPublicKey: base64url(256) });

export type ReadCodeResponse = {
  secret: string;
  // `name`: el que le pusieron a la computadora, si tiene (04 · R9.7).
  computer: { label: string; name?: string };
  holdSeconds: number;
  authentication: unknown;
  // Solo si el celular entró con Google hace poco y todavía no tiene huella.
  registration?: unknown;
};

// La prueba del dispositivo al abrir una sesión (diseño de 01, § 6): en esta cabecera, el `nonce`, la
// parte pública de la llave del dispositivo y su firma de este texto, separados por puntos.
export const deviceProofHeaderName = 'X-Device-Proof';
export const deviceProofMessage = (deviceId: string, nonce: string, proofPublicKey: string) =>
  `device-proof:${deviceId}:${nonce}:${proofPublicKey}`;
export type DeviceNonceResponse = { nonce: string };
