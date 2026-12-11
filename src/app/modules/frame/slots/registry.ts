// Los lugares con nombre (frame.md § 7.12; ADR-026): lo que un módulo pone en la pantalla de otro sin
// que una pantalla importe la otra. Quien pone algo lo registra con su `need`; quien ofrece el lugar pide
// lo de ese lugar que la persona puede ver, en el orden del registro. El lugar no pasa datos: solo el
// identificador de lo que se ve, y cada tarjeta trae lo suyo con su ruta y su permiso. Genérico: no
// conoce ningún lugar; la lista de los que existen la da la vista al arrancar y el catálogo de permisos,
// el armado (`checkSlots`).
import type { ComponentType } from 'preact';
import type { Words } from '../../../platform/view/words.ts';
import { permissionsIn } from '../registry/check.ts';
import type { TabNeed } from '../registry/types.ts';
import { meets, type Person } from '../registry/visible.ts';

export type SlotEntry = { slot: string; need: TabNeed };

// Lo que pone un módulo en la ficha de otro: su tarjeta, que recibe solo identificadores.
// biome-ignore lint/suspicious/noExplicitAny: cada lugar fija las props de sus tarjetas.
export type CardEntry<Props = any> = SlotEntry & { card: ComponentType<Props> };

// `administration.screens`: `jump` la pone entre los accesos directos; `count`, el campo de la cabecera
// con su número (administration.md § 13.5).
export type AdministrationScreen = SlotEntry & {
  slot: 'administration.screens';
  id: string;
  title: Words;
  screen: ComponentType;
  jump?: boolean;
  count?: { field: string };
};

// `administration.panels`: lo que va dentro de un grupo de Administración.
export type AdministrationPanel = SlotEntry & {
  slot: 'administration.panels';
  id: string;
  group: string;
  panel: ComponentType;
};

// `device-settings.sections`: `group: 'mine'` es «Lo tuyo»; `offline` dice si anda sin conexión.
export type SettingsSection = SlotEntry & {
  slot: 'device-settings.sections';
  id: string;
  title: Words;
  section: ComponentType;
  group: string;
  desktopOnly?: boolean;
  offline?: 'works' | 'needs-internet';
};

let registered: SlotEntry[] = [];

// Lo llama el `index.ts` de la carpeta del módulo en la vista, al arrancar.
export function registerSlot<Entry extends SlotEntry>(entry: Entry): void {
  registered = [...registered, entry];
}

// Lo de un lugar que la persona puede ver, en el orden en que se registró.
export const slotEntries = <Entry extends SlotEntry = CardEntry>(slot: string, person: Person) =>
  registered.filter((entry) => entry.slot === slot && meets(person, entry.need)) as Entry[];

// El arranque falla si un módulo puso algo en un lugar que nadie ofrece (un nombre mal escrito) o con un
// `need` que nombra un permiso que no está en el catálogo (assembly.md § 4).
export function checkSlots(offered: readonly string[], catalog: ReadonlySet<string>): void {
  const known = new Set(offered);
  const unknown = [...new Set(registered.map((entry) => entry.slot))].filter(
    (slot) => !known.has(slot),
  );
  if (unknown.length > 0)
    throw new Error(`Nadie ofrece los lugares ${unknown.map((slot) => `«${slot}»`).join(', ')}`);
  const missing = registered.flatMap((entry) =>
    permissionsIn(entry.need)
      .filter((id) => !catalog.has(id))
      .map((id) => `«${entry.slot}» pide «${id}»`),
  );
  if (missing.length > 0)
    throw new Error(`Permisos que no están en el catálogo: ${missing.join(', ')}`);
}

// Para las pruebas: olvida lo registrado.
export const forgetSlots = () => {
  registered = [];
};
