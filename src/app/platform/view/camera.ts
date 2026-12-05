// Leer un código con la cámara (01 · R2.4, 03 · R1.3): la vista pone el video y recibe el texto que
// se leyó. Parte del contrato de las vistas (ADR-019). Acá la cámara, que no sabe de qué aplicación
// es, toma los tiempos de Ferrebress: un cuadro cada 250 ms y apagada a los 2 minutos sin leer.
import { scan as scanWith } from '../camera/scan.ts';
import { platformSettings } from '../settings.ts';

export type { ScanKind } from '../camera/detectors.ts';

export const scan: typeof scanWith = (video, onText, onFail, options = {}) =>
  scanWith(video, onText, onFail, {
    everyMs: platformSettings.camera.scanEveryMs,
    idleMs: platformSettings.camera.openMaxMs,
    ...options,
  });
