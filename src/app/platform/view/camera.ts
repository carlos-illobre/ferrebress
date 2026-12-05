// Leer un código con la cámara (01 · R2.4, 03 · R1.3): la vista pone el video y recibe el texto que
// se leyó. Parte del contrato de las vistas (ADR-019).
export type { ScanKind } from '../camera/detectors.ts';
export { scan } from '../camera/scanner.ts';
