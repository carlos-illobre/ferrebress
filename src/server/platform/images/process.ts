// La entrada del proceso de las fotos (ADR-023): sharp de a una foto y sin su caché, con el tope de
// memoria del grupo (platform/workers/child.ts). Queda fuera de la cobertura: la lógica está en
// job.ts, que se prueba en el mismo proceso.
import sharp from 'sharp';
import { serveJobs } from '../workers/child.ts';
import { type ImageJob, type ImageMessage, lockLoaders, runImageJob } from './job.ts';

sharp.concurrency(1);
sharp.cache(false);
lockLoaders();
serveJobs<ImageJob, ImageMessage>(runImageJob, { type: 'failed', reason: 'unreadable' });
