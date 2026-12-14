// Buscar un rol (02 · R7.12; diseño de 02, § 20): por su nombre o su descripción, el nombre de sus
// permisos o el nombre o el correo de alguien activo que lo tiene, sin mayúsculas ni tildes. Todo en
// la aplicación, con lo que ya está cargado. El texto de cada rol se arma una vez por lista, no en
// cada tecla; con él se dice también por qué coincidió un rol.
import { catalog } from '@ferrebress/shared/contracts/permissions/permission-catalog/provided-catalog';
import type { RoleRow } from '@ferrebress/shared/contracts/roles';
import type { PersonRow } from '@ferrebress/shared/contracts/users';
import { plain } from '../../../platform/text.ts';
import { activeHolders } from './paths.ts';
import { rolesTexts as t } from './texts.ts';

// Un nombre como se ve y, al lado, el texto en que se busca.
type Found = { name: string; text: string };

export type SearchEntry = {
  role: RoleRow;
  // El nombre y la descripción; sus permisos; quienes lo tienen; y todo junto.
  own: string;
  permissions: Found[];
  holders: Found[];
  text: string;
};

export type SearchIndex = SearchEntry[];

const found = (name: string, ...words: string[]): Found => ({
  name,
  text: plain([name, ...words].join('\n')),
});

export function searchIndex(roles: RoleRow[], people: PersonRow[]): SearchIndex {
  return roles.map((role) => {
    const own = plain(`${role.name}\n${role.description ?? ''}`);
    const permissions = role.permissions.map((id) => found(catalog.permissionOf(id).name));
    const holders = activeHolders(people, role.id).map((one) => found(one.displayName, one.email));
    const text = [own, ...[...permissions, ...holders].map((one) => one.text)].join('\n');
    return { role, own, permissions, holders, text };
  });
}

export const matchingRoles = (index: SearchIndex, query: string): SearchIndex => {
  const wanted = plain(query.trim());
  return index.filter((one) => one.text.includes(wanted));
};

export const filterRoles = (index: SearchIndex, query: string): RoleRow[] =>
  matchingRoles(index, query).map((one) => one.role);

// Por qué coincidió (la 1.5): por el nombre o la descripción se ve solo; si no, el primer permiso o la
// primera persona que coincide («Da «Vender»», «Lo tiene Marcos Paz»).
export function whyOf(entry: SearchEntry, query: string): string | undefined {
  const wanted = plain(query.trim());
  const hit = (one: Found) => one.text.includes(wanted);
  if (entry.own.includes(wanted)) return undefined;
  const permission = entry.permissions.find(hit);
  if (permission) return t.gives(permission.name);
  const holder = entry.holders.find(hit);
  return holder ? t.heldBy(holder.name) : undefined;
}
