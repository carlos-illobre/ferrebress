// La entrada del proceso lector (ADR-021): recibe un trabajo por vez y cuenta lo que pasa, con el tope
// de memoria del grupo (platform/workers/child.ts). Mientras SheetJS abre un Excel la memoria no se
// mira: ahí el tope es el índice del ZIP (zip.ts). Queda fuera de la cobertura: la lógica está en
// job.ts, que se prueba en el mismo proceso.
import { serveJobs } from '../../../platform/workers/child.ts';
import { runJob } from './job.ts';
import type { Job, JobMessage } from './messages.ts';

serveJobs<Job, JobMessage>(runJob, { type: 'failed', reason: 'damaged' });
