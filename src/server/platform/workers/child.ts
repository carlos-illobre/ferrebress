// Lo que hace todo proceso de un grupo (pool.ts) al arrancar: recibe un trabajo por vez y cuenta lo que
// pasa. No recibe ninguna variable de entorno y tiene tope de memoria: el del motor y el de todo el
// proceso (lo que se abre afuera del motor, un ZIP o una imagen), que se mira cada 100 ms. Queda fuera
// de la cobertura: corre solo en el proceso hijo, y la lógica de cada trabajo se prueba en el mismo
// proceso.
import { writeFileSync } from 'node:fs';

export function serveJobs<J, M>(
  run: (job: J, send: (message: M) => Promise<void>) => Promise<void>,
  failed: M,
) {
  // Si el contenedor se queda sin memoria, que muera este proceso y no el servidor. Subirlo no pide
  // privilegios; fuera de Linux no existe y no importa.
  try {
    writeFileSync('/proc/self/oom_score_adj', '1000');
  } catch {}

  const limitBytes = Number(process.argv[2]) * 2 ** 20;
  setInterval(() => {
    if (process.memoryUsage.rss() > limitBytes) process.exit(137);
  }, 100).unref();

  // Espera a que el mensaje salga antes de seguir: si no, lo hecho se junta en la memoria del proceso
  // mientras el servidor guarda lo anterior.
  const send = (message: M) =>
    new Promise<void>((resolve) => {
      process.send?.(message, undefined, undefined, () => resolve());
    });

  process.on('message', (job: J) => {
    run(job, send).catch(() => send(failed));
  });
  process.on('disconnect', () => process.exit(0));
}
