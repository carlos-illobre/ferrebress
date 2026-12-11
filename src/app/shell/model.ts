// Lo que las vistas usan de la aplicación entera (ADR-019): su modelo, sin dibujo. Como el `model.ts` de
// cada módulo, es la única puerta de las vistas a esta carpeta (lo controla `pnpm imports`).
export { useApp } from './app.ts';
