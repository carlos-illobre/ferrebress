// Mandar y recibir archivos con el otro dispositivo (diseño de 07b2b, § 4): un punto de enganche
// (ADR-020). Lo llena el vínculo mientras está vivo; sin él, `undefined` y nadie ofrece mandarle nada
// al otro. Lo que llega es una parte de un envío: quien la espera arma el archivo.
import { createStore } from '../store.ts';

export type FilePart = {
  nonce: string;
  // El envío: cada reintento del mismo pedido suma uno.
  attempt: number;
  part: number;
  of: number;
  bytes: Uint8Array;
};

export type PeerFiles = {
  // Qué es este dispositivo en el vínculo: pide la computadora y saca la foto su celular.
  side: 'phone' | 'computer';
  // Lo parte y lo manda por la conexión que espeja; false si no hay conexión o no salió.
  send(nonce: string, attempt: number, bytes: Uint8Array): boolean;
  // Qué pedido se espera y quién recibe sus partes; con `null`, ninguno: lo que llegue se tira.
  expect(nonce: string | null, listener?: (part: FilePart) => void): void;
  // Las cabeceras que dicen por qué vínculo llegó lo de ahora: lo que se guarde con ese archivo las
  // lleva, así el servidor lo rechaza si ese vínculo ya terminó, aunque la conexión se haya cortado.
  vouch(): Record<string, string>;
};

export const peerFiles = createStore<PeerFiles | undefined>(undefined);
