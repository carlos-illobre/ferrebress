// El módulo de los atajos de teclado (Zócalo 13; diseño keyboard-shortcuts.md): la puerta que prende el
// teclado con el permiso, las teclas que valen en toda la aplicación y sus nombres. Lo usan las capas
// del teclado (src/app/keyboard/) y el marco, que declara esas acciones.
export { appKeys, navigationCommands } from './app-keys.ts';
export { keyboardGate, keyboardOn } from './gate.ts';
export { appKeyNames } from './texts.ts';
