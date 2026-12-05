// El otro dispositivo, para el lector (03 · R9.5, R9.6; diseño de 07b1, § 5): un punto de enganche
// (ADR-020). Lo llena el vínculo con su estado y sus acciones; sin el vínculo es `none` y el lector no
// ofrece leer con otro dispositivo.
import { createStore } from '../store.ts';

export type ScannerPeer = {
  // Sin el vínculo; sin otro vinculado; vinculado sin conectar; con el espejo en pausa; conectado.
  kind: 'none' | 'unlinked' | 'away' | 'paused' | 'connected';
  // «Vincular el celular», si no hay otro vinculado.
  link?: () => void;
  // «Reanudar», con el espejo en pausa.
  resume?: () => void;
};

export const scannerPeer = createStore<ScannerPeer>({ kind: 'none' });
