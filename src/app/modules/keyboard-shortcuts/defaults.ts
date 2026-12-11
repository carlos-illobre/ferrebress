// Las teclas de arranque de toda la aplicación (Zócalo 13 · R5.9; diseño de keyboard-shortcuts, § 7.3):
// las de cada módulo (`shortcuts/keys.ts`, que se encuentran solas) con las que valen en toda la
// aplicación. Las usan la capa de los atajos y el manual abierto sin haber entrado (R6.2), que las pide
// a la fachada sin leer la sesión.
import { appKeys } from './app-keys.ts';

export const defaultKeys: Readonly<Record<string, string>> = Object.assign(
  {},
  appKeys,
  ...Object.values(
    import.meta.glob<{ keys: Record<string, string> }>('../*/shortcuts/keys.ts', { eager: true }),
  ).map((file) => file.keys),
);
