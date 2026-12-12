// Qué ve cada persona del menú registrado (frame.md § 7.1; 00 · R1.3, R1.4, R1.8, R12.1): reglas
// puras, iguales en el celular y en la computadora. Una pestaña sin el permiso no está, sin hueco ni
// «Pronto»; una parte o una opción de Más se ve si le queda alguna pestaña; lo que no tiene dirección
// todavía no existe y dice «Pronto».
import { can, type Need } from '@ferrebress/shared/contracts/can';
import type { Menu, MenuPart, MenuTab, TabNeed } from './types.ts';

export type Person = { permissions: readonly string[] } | undefined;

// Si la persona cumple un `need`: el del menú y el de los lugares con nombre (slots/).
export const meets = (person: Person, need: TabNeed) =>
  need === 'session' ? person !== undefined : can(person, need as Need);

const allows = (person: Person, tab: MenuTab) => meets(person, tab.need);

export const isSoon = (tab: MenuTab) => tab.path === undefined;

const visible = <P extends MenuPart>(groups: readonly P[], person: Person): P[] =>
  groups.flatMap((group) => {
    const tabs = group.tabs.filter((tab) => allows(person, tab));
    return tabs.length > 0 ? [{ ...group, tabs }] : [];
  });

export const menuFor = (menu: Menu, person: Person): Menu => ({
  parts: visible(menu.parts, person),
  more: visible(menu.more, person),
});

const openable = (groups: readonly MenuPart[]) =>
  groups.flatMap((group) => group.tabs).find((tab) => !isSoon(tab));

// La primera opción, del menú que ve la persona (R1.4): la primera pestaña que existe de las partes,
// después las de Más sin lo que se abre encima; sin ninguna, Configuración, que no pide permiso. No
// depende de lo último que se usó.
export const firstTab = (menu: Menu): MenuTab | undefined =>
  openable(menu.parts) ??
  openable(menu.more.filter((option) => !option.over)) ??
  menu.more.find((option) => option.id === 'deviceSettings')?.tabs[0];

// La pestaña de una dirección: la que la tiene como suya, también con algo más adentro; si varias la
// contienen, la de la dirección más larga (/users/roles es de Roles, no de Usuarios). Lo que se abre
// encima (el manual) no cuenta: la pantalla de abajo sigue. Una dirección que no es de ninguna da
// `undefined` y el marco abre la primera opción, nunca algo armado con ella.
const under = (path: string, own: string) => path === own || path.startsWith(`${own}/`);
const longest = (one: MenuTab | undefined, other: MenuTab) =>
  one && (one.path as string).length >= (other.path as string).length ? one : other;
export const tabAt = (menu: Menu, path: string): MenuTab | undefined =>
  [...menu.parts, ...menu.more.filter((option) => !option.over)]
    .flatMap((group) => group.tabs)
    .filter((tab) => tab.path !== undefined && under(path, tab.path))
    .reduce<MenuTab | undefined>(longest, undefined);
