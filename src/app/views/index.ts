// La vista de hoy (ADR-019): cada vista es una carpeta de views/ que dibuja los mismos modelos, y main.ts
// baja la elegida. Esta es la básica; la 1.5 (`v15/index.tsx`) se elige con `?view=v15` (ADR-026).
export { BasicApp as App } from './basic/index.tsx';
