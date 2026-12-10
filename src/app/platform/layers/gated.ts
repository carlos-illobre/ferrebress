// Algo que anda solo mientras una puerta está abierta (una capa enchufable que depende de un permiso,
// ADR-020 y ADR-027): se baja recién la primera vez que la puerta se abre, se prende, y se apaga al
// cerrarse, sin recargar. Con la puerta cerrada no se baja nada. Sin nada del negocio.
export type Gate = { open(): boolean; subscribe(listener: () => void): () => void };

// `load` baja lo que hay que prender y devuelve cómo prenderlo, que a su vez devuelve cómo apagarlo.
export function whileOpen(gate: Gate, load: () => Promise<() => () => void>): () => void {
  let stop: (() => void) | undefined;
  // Cada cambio de la puerta deja vieja la bajada que estaba en camino.
  let turn = 0;
  const sync = () => {
    turn++;
    if (!gate.open()) {
      stop?.();
      stop = undefined;
    } else if (!stop) {
      const mine = turn;
      void load().then((start) => {
        if (mine === turn && !stop) stop = start();
      });
    }
  };
  sync();
  const unsubscribe = gate.subscribe(sync);
  return () => {
    unsubscribe();
    turn++;
    stop?.();
    stop = undefined;
  };
}
