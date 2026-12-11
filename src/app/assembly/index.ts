// El armado de la aplicación (assembly.md § 3.3 y § 4; ADR-042): le da al marco el menú de la ferretería
// y controla los registros al arrancar. El control (el menú contra el catálogo de permisos, los roles
// fijos, las letras de la cabecera y los lugares con nombre) corre en desarrollo y en las pruebas: en
// producción ya pasó por la prueba de este armado. Solo `main.ts` y las pruebas importan esta carpeta.

import { checkRegistries } from '@ferrebress/shared/assembly/check';
import { headerFields } from '@ferrebress/shared/assembly/header-fields';
import { catalog } from '@ferrebress/shared/assembly/permissions';
import { fixedRoles } from '@ferrebress/shared/assembly/roles';
import { checkMenu } from '../modules/frame/registry/check.ts';
import {
  type MenuPart,
  type MoreOption,
  provideMenu,
  registeredMenu,
} from '../modules/frame/registry/registry.ts';
import { parts } from './menu.ts';
import { more } from './more.ts';

// `checkSlots`: el control de los lugares de la vista montada, después de que sus módulos registraron
// lo suyo (frame.md § 7.12), con el catálogo para los `need`; la vista de hoy no tiene lugares.
export type Assembly = {
  parts: readonly MenuPart[];
  more: readonly MoreOption[];
  checkSlots?: (catalog: ReadonlySet<string>) => void;
  check?: boolean;
};

export function assemble({ parts, more, checkSlots, check = import.meta.env.DEV }: Assembly) {
  provideMenu(parts, more);
  if (!check) return;
  checkRegistries({ catalog, fixedRoles, headerFields });
  const permissions = new Set<string>(catalog.permissions.map((one) => one.id));
  checkMenu(registeredMenu(), permissions);
  checkSlots?.(permissions);
}

// No baja ninguna pantalla: el menú guarda sus `import()` (assembly.md § 7).
export const assembleApp = (view: Pick<Assembly, 'checkSlots'> = {}) =>
  assemble({ parts, more, ...view });
