// La capa de los atajos (Zócalo 13; ADR-019, ADR-020, ADR-041): anda solo con la puerta del teclado
// abierta (la persona entrada, con «Atajos de teclado», en la computadora) y, con la puerta cerrada, ni
// se baja. Desde el arranque escucha la huella de lo elegido, que es un texto y no pide nada, para no
// perderse la del primer pedido. La encuentra main.ts sola; borrar esta carpeta y las carpetas
// shortcuts/ de los módulos la saca sin romper nada.
import { hearHash, keyboardGate } from '../../modules/keyboard-shortcuts/index.ts';
import { whileOpen } from '../../platform/layers/gated.ts';

export function start(): () => void {
  const stops = [
    hearHash(),
    whileOpen(keyboardGate, () => import('./layer.ts').then((layer) => layer.start)),
  ];
  return () => {
    for (const stop of stops) stop();
  };
}
