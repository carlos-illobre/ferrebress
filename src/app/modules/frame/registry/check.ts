// El control del registro del menú (frame.md § 7.1): un menú mal armado rompe el arranque y las pruebas,
// no la pantalla de alguien. Mira que cada `id` sea único en toda la aplicación (lo usan la dirección y
// los atajos), que una dirección no sea de dos pestañas, que la parte que nombra `pinnedBeside` exista,
// que Más tenga solo las opciones de 00 · R1.2 y, con el catálogo, que cada `need` nombre permisos que existen.
import { isMoreOption } from './more-order.ts';
import type { Menu, MenuTab, TabNeed } from './types.ts';

// Los permisos que nombra un `need`; lo usa también el control de los lugares (slots/registry.ts).
export const permissionsIn = (need: TabNeed): readonly string[] =>
  need === 'session'
    ? []
    : typeof need === 'string'
      ? [need]
      : [...(need.all ?? []), ...(need.any ?? [])];

const repeated = (values: readonly string[]) =>
  values.filter((value, index) => values.indexOf(value) !== index);

export function checkMenu(menu: Menu, catalog?: ReadonlySet<string>) {
  const groups = [...menu.parts, ...menu.more];
  const tabs: MenuTab[] = groups.flatMap((group) => [...group.tabs]);
  const partIds = new Set(menu.parts.map((part) => part.id));
  const problems = [
    ...repeated(groups.map((group) => group.id)).map((id) => `la parte «${id}» está repetida`),
    ...repeated(tabs.map((tab) => tab.id)).map((id) => `la pestaña «${id}» está repetida`),
    ...repeated(tabs.flatMap((tab) => (tab.path ? [tab.path] : []))).map(
      (path) => `la dirección ${path} está en dos pestañas`,
    ),
    ...menu.parts
      .filter((part) => part.pinnedBeside !== undefined && !partIds.has(part.pinnedBeside))
      .map((part) => `«${part.id}» se fija al lado de «${part.pinnedBeside}», que no existe`),
    ...menu.more
      .filter((option) => !isMoreOption(option.id))
      .map((option) => `Más no tiene la opción «${option.id}»`),
    ...(catalog
      ? tabs.flatMap((tab) =>
          permissionsIn(tab.need)
            .filter((id) => !catalog.has(id))
            .map((id) => `«${tab.id}» pide «${id}», que no está en el catálogo`),
        )
      : []),
  ];
  if (problems.length > 0) throw new Error(`El menú está mal armado: ${problems.join('; ')}.`);
}
