import { describe, expect, it } from 'vitest';
import { createPermissionCatalog, type PermissionDef } from './create-permission-catalog.ts';

const groups = [
  { id: 'first', name: 'Primero' },
  { id: 'second', name: 'Segundo' },
];

const def = (id: string, includes: string[] = [], more: Partial<PermissionDef> = {}) => ({
  id,
  group: 'first',
  name: id,
  explanation: `Deja ${id}`,
  includes,
  ...more,
});

describe('el catálogo de permisos (ADR-027)', () => {
  it('cierra las inclusiones, también las encadenadas', () => {
    const catalog = createPermissionCatalog(
      [def('a.one', ['a.two']), def('a.two', ['a.three']), def('a.three')],
      {
        groups,
      },
    );
    expect(catalog.permissionOf('a.one').includes).toEqual(['a.two', 'a.three']);
    expect(catalog.withIncluded(['a.one'])).toEqual(['a.one', 'a.three', 'a.two']);
    expect(catalog.withIncluded(['a.three'])).toEqual(['a.three']);
  });

  it('pone los permisos en el orden de los grupos y, dentro de cada uno, en el de la lista', () => {
    const catalog = createPermissionCatalog(
      [def('b.one', [], { group: 'second' }), def('a.one'), def('a.two')],
      { groups },
    );
    expect(catalog.permissions.map((one) => one.id)).toEqual(['a.one', 'a.two', 'b.one']);
    expect(catalog.groups.map((one) => one.name)).toEqual(['Primero', 'Segundo']);
  });

  it('dentro de un grupo con su orden, los pone en ese orden aunque los declaren módulos distintos', () => {
    const catalog = createPermissionCatalog(
      [def('a.one'), def('a.two'), def('b.one', [], { group: 'second' }), def('c.one')],
      { groups, order: { first: ['a.two', 'c.one', 'a.one'] } },
    );
    expect(catalog.permissions.map((one) => one.id)).toEqual(['a.two', 'c.one', 'a.one', 'b.one']);
  });

  it('reconoce los identificadores del catálogo y nada más', () => {
    const catalog = createPermissionCatalog([def('a.one')], { groups });
    expect(catalog.isPermission('a.one')).toBe(true);
    expect(catalog.isPermission('a.other')).toBe(false);
    expect(catalog.isPermission(3)).toBe(false);
  });

  it('suma la inclusión que declara quien la necesita sobre un permiso de otro módulo', () => {
    const catalog = createPermissionCatalog([def('a.one'), def('b.one')], {
      groups,
      extends: { 'a.one': ['b.one'] },
    });
    expect(catalog.permissionOf('a.one').includes).toEqual(['b.one']);
  });

  describe('falla al arrancar si algo no cierra', () => {
    const create =
      (defs: PermissionDef[], extra: Record<string, string[]> = {}) =>
      () =>
        createPermissionCatalog(defs, { groups, extends: extra });

    it('un identificador repetido', () => {
      expect(create([def('a.one'), def('a.one')])).toThrow('«a.one» está repetido');
    });

    it('una inclusión a uno que no existe', () => {
      expect(create([def('a.one', ['a.ghost'])])).toThrow(
        '«a.one» incluye «a.ghost», que no existe',
      );
    });

    it('una inclusión de otro módulo sobre uno que no existe', () => {
      expect(create([def('a.one')], { 'a.ghost': ['a.one'] })).toThrow(
        '«a.ghost» recibe inclusiones y no existe',
      );
    });

    it('un ciclo, aunque sea encadenado', () => {
      expect(
        create([def('a.one', ['a.two']), def('a.two', ['a.three']), def('a.three', ['a.one'])]),
      ).toThrow('ciclo: a.one → a.two → a.three → a.one');
    });

    it('un permiso sin superadmin que incluye uno con superadmin, directo', () => {
      expect(create([def('a.one', ['a.key']), def('a.key', [], { superadmin: true })])).toThrow(
        '«a.one» no es del Superadministrador e incluye «a.key», que sí',
      );
    });

    it('un permiso sin superadmin que incluye uno con superadmin, encadenado', () => {
      expect(
        create([
          def('a.one', ['a.two']),
          def('a.two', ['a.key']),
          def('a.key', [], { superadmin: true }),
        ]),
      ).toThrow('«a.one» no es del Superadministrador e incluye «a.key», que sí');
    });

    it('un permiso de un grupo que no está declarado', () => {
      expect(create([def('a.one', [], { group: 'ghost' })])).toThrow(
        '«a.one» es del grupo «ghost», que no está',
      );
    });

    it('el orden de un grupo que no nombra a cada uno de sus permisos una vez', () => {
      const ordered = (order: string[]) => () =>
        createPermissionCatalog([def('a.one'), def('a.two')], { groups, order: { first: order } });
      expect(ordered(['a.one'])).toThrow(
        'el orden de «first» no nombra una vez a cada uno de sus permisos',
      );
      expect(ordered(['a.one', 'a.two', 'a.one'])).toThrow('el orden de «first»');
      expect(ordered(['a.one', 'a.two', 'b.one'])).toThrow('el orden de «first»');
    });
  });
});
