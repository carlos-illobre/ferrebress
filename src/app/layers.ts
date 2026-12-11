// Las capas enchufables (ADR-020), que se encuentran solas: cada carpeta de keyboard/ con un index.ts que
// exporta start. Aparte de `main.ts` porque Vite sube la búsqueda con `eager` al principio del archivo
// que la tiene: en `main.ts` correría antes de lo que lo genérico recibe del armado (assembly.md § 6).
const found = import.meta.glob<{ start: () => unknown }>('./keyboard/*/index.ts', { eager: true });

export const keyboardLayers = Object.values(found);
