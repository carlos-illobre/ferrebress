// El número de un pedido entre los dos dispositivos (el lector, la foto): 16 letras y números al azar.
// Lo que llega con otra forma no es de ningún pedido.
import * as z from 'zod/mini';

export const nonceShape = z.string().check(z.regex(/^[a-z0-9]{16}$/));

export function newNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => (byte % 36).toString(36)).join('');
}
