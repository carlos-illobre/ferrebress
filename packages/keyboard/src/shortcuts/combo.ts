// Una combinación de teclas escrita igual en el mapa y al apretarla: «Alt+R», «Ctrl+Shift+F», «/».
// Las letras y los números salen de la tecla física (event.code), así andan con cualquier
// distribución del teclado y con Alt, que en algunas cambia la letra.
const modifiers = ['Ctrl', 'Alt', 'Shift', 'Meta'] as const;

export function comboOf(event: KeyboardEvent): string {
  const physical = /^(Key|Digit)(.)$/.exec(event.code);
  const key = physical ? (physical[2] as string) : event.key;
  const held = modifiers.filter((name) => event[`${name.toLowerCase()}Key` as 'altKey']);
  return [...held, key.length === 1 ? key.toUpperCase() : key].join('+');
}

// Lo que se muestra de una combinación sobre el botón: sin Alt, que es la de todos (21 · R3.2).
export const shownKey = (combo: string) => combo.replace(/^Alt\+/, '');

// Las teclas de dos palabras, que no se arreglan solo con la primera letra en mayúscula.
const multiWordKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown'];

const canonicalKey = (key: string) =>
  key.length === 1
    ? key.toUpperCase()
    : (multiWordKeys.find((name) => name.toLowerCase() === key.toLowerCase()) ??
      key.charAt(0).toUpperCase() + key.slice(1).toLowerCase());

// La misma combinación escrita de cualquier modo («shift+alt+o»), en la forma única de comboOf. Es
// lo que comparan el servidor y la aplicación, así una tecla elegida vale igual en los dos.
export function normalizeCombo(combo: string): string {
  const plus = combo.endsWith('+');
  const parts = (plus ? combo.slice(0, -1) : combo).split('+').filter(Boolean);
  const key = plus ? '+' : canonicalKey(parts.pop() ?? '');
  const held = modifiers.filter((name) =>
    parts.some((part) => part.toLowerCase() === name.toLowerCase()),
  );
  return [...held, key].join('+');
}
