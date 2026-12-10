// Lo que el teclado deja en la página, para las pruebas: lo marcado con las flechas y las letras a la
// vista mientras Alt está apretado. Aparte de start.ts, que baja las capas al importarlo.
export const markedId = () => document.querySelector('.marked')?.id;
export const keysShown = () => !!document.querySelector('.show-keys');
