// Una hoja de familia que vale solo dentro de una parte de la página de muestra (diseño de los
// componentes, § 8.3 y § 5, I11): las hojas de dos familias definen distinto las mismas clases (`.split`,
// `.steps`, `.method`), y cada sección muestra su pieza con la suya. Va dentro de `@scope`, salvo las
// animaciones con nombre (`@keyframes`), que no valen ahí y no chocan.
const keyframes = /@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g;

export function scopeSheet(sheet: string, root: string): string {
  const named = sheet.match(keyframes) ?? [];
  return [...named, `@scope (${root}) {\n${sheet.replace(keyframes, '')}\n}`].join('\n');
}
