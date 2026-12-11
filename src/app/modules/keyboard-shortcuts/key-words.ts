// Cómo se dice una tecla en la pantalla y en los textos («Alt + Mayús + O», «↓», «Esc»), a partir de la
// forma que deja normalizeCombo («Alt+Shift+O»). La usan la lista de Configuración y las teclas en las
// ayudas y el manual, así dicen lo mismo.
const words: Record<string, string> = {
  Shift: 'Mayús',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Escape: 'Esc',
  ' ': 'Espacio',
  PageUp: 'RePág',
  PageDown: 'AvPág',
  Backspace: 'Retroceso',
  Delete: 'Supr',
  Home: 'Inicio',
  End: 'Fin',
  '-': '−',
};

export function keyWords(combo: string): string {
  const plus = combo.endsWith('+');
  const parts = (plus ? combo.slice(0, -1) : combo).split('+').filter(Boolean);
  return [...parts, ...(plus ? ['+'] : [])].map((part) => words[part] ?? part).join(' + ');
}
