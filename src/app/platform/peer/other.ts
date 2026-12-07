// El otro dispositivo, para el lector y el pedido de foto (03 · R9.5, R9.6, R10.6; diseños de 07b1,
// § 5, y de 07b2b, § 4): un punto de enganche (ADR-020). Lo llena el vínculo con su estado y sus
// acciones; sin el vínculo es `none` y ninguno de los dos ofrece usar otro dispositivo.
import { createStore } from '../store.ts';

export type OtherDevice = {
  // Sin el vínculo; sin otro vinculado; vinculado sin conectar; con el espejo en pausa; conectado.
  kind: 'none' | 'unlinked' | 'away' | 'paused' | 'connected';
  // «Vincular el celular», si no hay otro vinculado.
  link?: () => void;
  // «Reanudar», con el espejo en pausa.
  resume?: () => void;
};

export const otherDevice = createStore<OtherDevice>({ kind: 'none' });
