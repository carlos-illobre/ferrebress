// Las teclas en los textos (ADR-041): un texto nombra la acción con `[[pantalla.comando]]`, nunca la
// tecla, y elige entre dos formas con `{{con teclas||con el mouse}}`. `resolve` dice la tecla de una
// acción; sin `resolve` no hay teclado y vale la forma «con el mouse». Es parte del contrato de las
// vistas. No evalúa nada: las marcas son del repositorio y lo que inserta (la tecla, que puede elegir la
// persona) no se vuelve a leer como marca; el resultado se dibuja como texto, nunca como HTML.
export type KeyResolve = (command: string) => string | undefined;

const forms = /\{\{([^{}|]*)\|\|([^{}|]*)\}\}/g;
const marks = /\[\[([a-z0-9-]+(?:\.[a-zA-Z0-9-]+)+)\]\]/g;

export const keysInText = (text: string, resolve: KeyResolve | undefined): string =>
  text
    .replace(forms, (_, withKeys: string, withMouse: string) => (resolve ? withKeys : withMouse))
    .replace(marks, (_, command: string) => resolve?.(command) ?? '');
