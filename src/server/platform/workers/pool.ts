// Un grupo de procesos hijos para el trabajo que no se le confía al servidor (ADR-021, ADR-023): abrir
// lo que manda otro. Unos pocos procesos vivos que se reusan, cada uno con un trabajo por vez; los demás
// esperan en la cola. Arrancan sin el entorno del servidor (la clave de la base no llega). Uno que
// muere, se pasa de memoria (child.ts) o no dice nada por mucho tiempo se termina y se reemplaza, y su
// trabajo termina con el mensaje `crashed`. Cancelar un trabajo que corre termina su proceso: así
// seguro no sigue. No sabe qué trabajo hace: lo dicen la entrada del proceso y sus mensajes.
import { type ChildProcess, fork } from 'node:child_process';

export type PoolOptions<M> = {
  // La entrada del proceso: un archivo que llama a `serveJobs` (child.ts).
  entry: URL;
  processes: number;
  // El tope de memoria de cada proceso, en MB: de todo el proceso y del motor de JavaScript.
  memoryMb: number;
  heapMb: number;
  // Cuánto puede pasar sin que el proceso diga nada antes de darlo por colgado.
  stallMs: number;
  // Si un mensaje termina el trabajo, y el último mensaje de un trabajo cuyo proceso murió.
  ends: (message: M) => boolean;
  crashed: M;
};

type Task<J, M> = { job: J; onMessage: (message: M) => void; finish: () => void };
type Worker<J, M> = { child: ChildProcess; task?: Task<J, M> | undefined; timer?: NodeJS.Timeout };
type Events<J, M> = {
  received(worker: Worker<J, M>, message: M): void;
  died(worker: Worker<J, M>): void;
};

// Un proceso nuevo, sin el entorno del servidor.
function spawn<J, M>(options: PoolOptions<M>, events: Events<J, M>): Worker<J, M> {
  const child = fork(options.entry, [String(options.memoryMb)], {
    env: {},
    execArgv: [`--max-old-space-size=${options.heapMb}`],
    serialization: 'advanced',
    stdio: ['ignore', 'ignore', 'inherit', 'ipc'],
  });
  const worker: Worker<J, M> = { child };
  child.on('message', (message: M) => events.received(worker, message));
  child.on('exit', () => events.died(worker));
  return worker;
}

// Si no dice nada en el plazo, se lo termina: queda como muerto.
function watch<J, M>(worker: Worker<J, M>, stallMs: number) {
  clearTimeout(worker.timer);
  worker.timer = setTimeout(() => worker.child.kill('SIGKILL'), stallMs);
}

// Termina el trabajo de un proceso, con o sin un último aviso.
function release<J, M>(worker: Worker<J, M>, last?: M) {
  clearTimeout(worker.timer);
  const task = worker.task;
  worker.task = undefined;
  if (last !== undefined) task?.onMessage(last);
  task?.finish();
}

export function createWorkerPool<J, M>(options: PoolOptions<M>) {
  const queue: Task<J, M>[] = [];
  const workers: Worker<J, M>[] = [];
  let closed = false;

  const next = () => {
    for (const worker of workers) {
      if (worker.task || queue.length === 0) continue;
      worker.task = queue.shift() as Task<J, M>;
      worker.child.send(worker.task.job as never);
      watch(worker, options.stallMs);
    }
  };
  const events: Events<J, M> = {
    // Un proceso habla solo mientras tiene un trabajo.
    received(worker, message) {
      (worker.task as Task<J, M>).onMessage(message);
      if (!options.ends(message)) return watch(worker, options.stallMs);
      release(worker);
      next();
    },
    // Murió o se lo terminó: su trabajo queda cortado, y otro ocupa su lugar.
    died(worker) {
      clearTimeout(worker.timer);
      workers.splice(workers.indexOf(worker), 1);
      if (closed) return;
      workers.push(spawn(options, events));
      release(worker, options.crashed);
      next();
    },
  };
  for (let i = 0; i < options.processes; i++) workers.push(spawn(options, events));

  return {
    run: (job: J, onMessage: (message: M) => void) =>
      enqueue({ queue, workers, next }, job, onMessage),
    // Cuántos esperan en la cola, y los procesos vivos: para mirar el servidor.
    waiting: () => queue.length,
    processIds: () => workers.map((worker) => worker.child.pid as number),
    close() {
      closed = true;
      for (const worker of workers) worker.child.kill('SIGKILL');
    },
  };
}

// Corre un trabajo; lo que va pasando llega a `onMessage`. `cancel` lo saca de la cola o termina su
// proceso, sin avisar nada más.
function enqueue<J, M>(
  pool: { queue: Task<J, M>[]; workers: Worker<J, M>[]; next: () => void },
  job: J,
  onMessage: (message: M) => void,
) {
  const { promise: finished, resolve: finish } = Promise.withResolvers<void>();
  const task: Task<J, M> = { job, onMessage, finish };
  pool.queue.push(task);
  pool.next();
  return {
    finished,
    cancel() {
      task.onMessage = () => {};
      const waiting = pool.queue.indexOf(task);
      if (waiting >= 0) {
        pool.queue.splice(waiting, 1);
        task.finish();
      }
      pool.workers.find((worker) => worker.task === task)?.child.kill('SIGKILL');
    },
  };
}

export type WorkerPool<J, M> = ReturnType<typeof createWorkerPool<J, M>>;
