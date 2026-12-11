// El módulo de los atajos de teclado (Zócalo 13; diseño keyboard-shortcuts.md): la puerta que prende el
// teclado con el permiso, las teclas que valen en toda la aplicación y sus nombres, y lo que eligió
// quien está adentro. Lo usan las capas del teclado (src/app/keyboard/) y el marco, que declara esas
// acciones; las ayudas y el manual, para decir las teclas de la persona o las de arranque.
export { appKeys, navigationCommands } from './app-keys.ts';
export { capturing, shortcutCatalog } from './catalog.ts';
export { followChoices } from './choices/follow.ts';
export { hearHash } from './choices/heard.ts';
export { keyboardGate, keyboardOn } from './gate.ts';
export { keyResolver, loadDefaultKeys as defaultKeys, resolverOf } from './key-texts.ts';
export { appKeyNames } from './texts.ts';
