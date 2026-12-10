// Los identificadores nuevos (arquitectura, «Los datos»): UUID v7, que los genera quien crea el
// dato y se ordenan por tiempo, así un índice no se desordena y lo repetido no se duplica.
import { randomBytes } from 'node:crypto';
import type { Clock } from './clock.ts';

export function newId(clock: Clock): string {
  const bytes = randomBytes(16);
  const time = BigInt(clock.now().getTime());
  for (let i = 0; i < 6; i++) bytes[i] = Number((time >> BigInt(8 * (5 - i))) & 0xffn);
  bytes[6] = 0x70 | ((bytes[6] as number) & 0x0f);
  bytes[8] = 0x80 | ((bytes[8] as number) & 0x3f);
  const hex = bytes.toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

// Un identificador que manda el dispositivo es un UUID v7 escrito como lo escribe `newId`: en
// minúsculas, con la versión 7 y la variante de RFC 9562 (ADR-033). No mira su hora: la ventana, si la
// hay, la pone quien lo recibe, y el servidor nunca saca la hora de un identificador (arquitectura,
// «La plata, los identificadores y lo que se hace sin conexión»).
const uuidV7 = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const isUuidV7 = (id: string): boolean => uuidV7.test(id);
