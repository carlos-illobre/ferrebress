// Lo que cada lado espeja del lector (diseño de 07b1, § 5): lo que pide, lo que contesta a un pedido
// del otro y si cerró un pedido del otro, cada uno con el número del pedido (`nonce`). Lo que llega sin
// esta forma no entra.
import * as z from 'zod/mini';
import { isPrintable } from '../camera/accept.ts';

const nonce = z.string().check(z.regex(/^[a-z0-9]{16}$/));
// El lugar lo elige la pantalla que pide (por ejemplo, `catalog.search`); el lector no sabe qué es.
export const placeShape = z.string().check(z.regex(/^[a-z0-9.:-]{1,60}$/));
const codeOf = (max: number) =>
  z.string().check(
    z.maxLength(max),
    z.refine((text) => isPrintable(text, max), 'Un código imprimible'),
  );

// La forma, con el largo de un código de la aplicación.
export const scannerShapeOf = (codeMax: number) =>
  z.strictObject({
    ask: z.nullable(z.strictObject({ nonce, place: placeShape })),
    answer: z.nullable(z.strictObject({ nonce, code: codeOf(codeMax) })),
    cancel: z.nullable(nonce),
  });
export type Shared = z.infer<ReturnType<typeof scannerShapeOf>>;

export const nothingShared: Shared = { ask: null, answer: null, cancel: null };

// Un número nuevo para cada pedido: 16 letras y números al azar.
export function newNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => (byte % 36).toString(36)).join('');
}
