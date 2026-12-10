// Los atajos de arranque que valen en toda la aplicación (Zócalo 13 · R3.5), escritos como los deja
// normalizeCombo. Ninguna pantalla usa una de estas teclas para otra cosa: lo controla keys.test.ts de
// la capa de los atajos. Llevar la marca al menú y abrir «Otras cosas» son de la navegación; los demás,
// comandos de la pantalla «app» (o de la de arriba, si tiene uno con ese nombre, como escanear).
export const appKeys = {
  'app.menu': 'Alt+0',
  'app.dots': 'Alt+.',
  'app.mode': 'Alt+O',
  'app.amounts': 'Alt+Shift+O',
  'app.report': 'Alt+Shift+A',
  'app.scan': 'Alt+E',
} as const;

// Los de la navegación, que no son comandos de ninguna pantalla.
export const navigationCommands: readonly string[] = ['app.menu', 'app.dots'];
