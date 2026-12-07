// Lo que cada lado espeja del pedido de foto (diseño de 07b2b, § 4), con una sola forma para los dos.
// La computadora llena lo suyo: lo que pide (`ask`: el número, para qué es y el lado más largo),
// cuántas partes del envío llegaron (`got`, el avance que ven los dos) y si el envío de ahora no llegó
// (`failed`). El celular, lo suyo: si mostró el pedido (`seen`), si abrió la cámara o la galería
// (`camera`) y si lo canceló (`cancel`). Cada lado lee del otro solo lo que le toca: la computadora
// nunca mira un `ask` que venga del celular. Lo que llega sin esta forma no entra.
import * as z from 'zod/mini';
import { nonceShape as nonce } from '../mirror/nonce.ts';
import { platformSettings } from '../settings.ts';

const { side, maxParts, whatMax } = platformSettings.photoRequest;
const count = (min: number, max: number) => z.int().check(z.minimum(min), z.maximum(max));
// Sin caracteres de control, de formato (los que dan vuelta el texto) ni de uso privado.
const unsafe = /[\p{Cc}\p{Cf}\p{Co}\p{Cn}\p{Cs}]/u;
const what = z.string().check(
  z.minLength(1),
  z.maxLength(whatMax * 2),
  z.refine((text) => [...text].length <= whatMax && !unsafe.test(text)),
);
const sent = { nonce, attempt: count(1, Number.MAX_SAFE_INTEGER) };

export const sharedShape = z.strictObject({
  ask: z.nullable(z.strictObject({ nonce, what, maxSide: count(side.min, side.max) })),
  got: z.nullable(z.strictObject({ ...sent, parts: count(0, maxParts), of: count(1, maxParts) })),
  failed: z.nullable(z.strictObject(sent)),
  seen: z.nullable(nonce),
  camera: z.nullable(nonce),
  cancel: z.nullable(nonce),
});

export type Shared = z.infer<typeof sharedShape>;
export type Ask = NonNullable<Shared['ask']>;
export const nothingShared: Shared = {
  ask: null,
  got: null,
  failed: null,
  seen: null,
  camera: null,
  cancel: null,
};
