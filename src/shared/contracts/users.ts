// La forma de lo que entra y sale de las rutas de Usuarios (diseño de 02, § 4), con largos máximos
// para cada campo. La usan el servidor para validar y la aplicación para armar los pedidos.
import * as z from 'zod/mini';
import { type RoleSummary, roleIds } from './roles.ts';

// Los largos de una persona: el correo y el nombre que escribe quien la autoriza.
export const personLimits = { email: 254, name: 80 } as const;

const version = z.int().check(z.minimum(1), z.maximum(2 ** 31 - 1));
const name = z.nullable(z.string().check(z.maxLength(personLimits.name)));

// Autorizar pide al menos un rol, elegido a mano (R3.3).
export const authorizeBody = z.strictObject({
  email: z.email().check(z.maxLength(personLimits.email)),
  name: z.optional(name),
  roles: roleIds,
});

// Sin `name`, no cambia; `name` vacío o nulo, vuelve al de Google. Sin `email`, no cambia.
export const changeBody = z.object({
  version,
  name: z.optional(name),
  email: z.optional(z.email().check(z.maxLength(personLimits.email))),
});

export const versionBody = z.object({ version });

export const cutBody = z.object({ from: z.enum(['card', 'lost']) });

// Una persona como la ve la lista (R3.1): las horas, en milisegundos desde 1970 (hora del servidor).
export type PersonRow = {
  id: string;
  // El que escribió quien la autorizó (para cambiarlo), y el que se muestra (R3.4).
  name: string | null;
  displayName: string;
  email: string;
  active: boolean;
  self: boolean;
  authorizedAt: number;
  // Quién la autorizó; nulo, la instalación.
  authorizedBy: string | null;
  deactivatedAt: number | null;
  lastSignInAt: number | null;
  neverSignedIn: boolean;
  version: number;
  // Sus sesiones abiertas y sus celulares con huella: solo para quien tiene «Cortar sesiones y
  // huellas» (02 · R9.2); sin el permiso no viajan.
  sessions?: number;
  phones?: number;
  // Sus roles (R3.1), también los de una persona dada de baja (R4.3).
  roleIds: string[];
  // Tiene algún permiso que quien mira no tiene (R7.11): sus botones no aparecen. Lo trae la lista;
  // la respuesta de un cambio dice `false` y la aplicación conserva el de la lista.
  outranks: boolean;
  // Es el único Superadministrador activo que ya entró (Zócalo 02 · R7.11, R7.15): nadie la da de baja
  // ni le corta sesiones o celulares, y su tarjeta dice por qué. Como `outranks`, lo trae la lista.
  soleSuperadmin: boolean;
};

// `roles`: los nombres para las pastillas y el filtro por rol (R3.1), una sola vez.
export type PeopleResponse = { people: PersonRow[]; roles: RoleSummary[] };
export type PersonResponse = { person: PersonRow };

// Cómo entró una sesión (R5.2).
export type Way = 'google' | 'passkey' | 'qr' | 'offline';

// `deviceName`: el nombre que le pusieron al dispositivo (04 · R9.4), si tiene.
export type SessionRow = {
  id: string;
  deviceLabel: string;
  deviceName?: string;
  way: Way;
  isPhone: boolean;
  createdAt: number;
  lastUsedAt: number;
};

// Un celular con huella (R5.5). `id` es opaco: ni el del dispositivo ni el de la huella.
// `here`: es el celular desde el que se mira, en la tarjeta propia (se le quita la huella como en
// Configuración, 04 · R6.2).
export type PhoneRow = {
  id: string;
  deviceLabel: string;
  deviceName?: string;
  here?: true;
  createdAt: number;
  lastUsedAt: number | null;
};

export type AccessResponse = { sessions: SessionRow[]; phones: PhoneRow[] };

// «Se perdió un celular» (R5.7): las personas con celulares para cortar.
export type LostPhone = {
  id: string;
  deviceLabel: string;
  deviceName?: string;
  sessions: number;
  passkey: boolean;
  lastUsedAt: number | null;
};
export type LostPhonesResponse = {
  people: { userId: string; displayName: string; self: boolean; phones: LostPhone[] }[];
};

// Qué cortó: cuántas sesiones cerró y si quitó la huella. En cero, no había nada que cortar.
export type CutResponse = { sessions: number; passkey: boolean };
export type ClosedResponse = { closed: number };
