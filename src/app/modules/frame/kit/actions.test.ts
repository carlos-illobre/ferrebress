import { describe, expect, it } from 'vitest';
import { groupActions } from './actions.ts';

const titlesAndIds = (groups: ReturnType<typeof groupActions<{ id: string; group?: string }>>) =>
  groups.map((one) => [one.title, one.actions.map((action) => action.id)]);

describe('las opciones de «Otras cosas», por grupos (Zócalo 00 · R2.14)', () => {
  it('con más de un grupo y más de tres opciones, las agrupa con su título, en el orden en que aparecen', () => {
    const actions = [
      { id: 'Actualizar', group: 'Acciones' },
      { id: 'Solo con stock', group: 'Filtros' },
      { id: 'Dar de alta', group: 'Acciones' },
      { id: 'Borrar', group: 'Acciones' },
    ];
    expect(titlesAndIds(groupActions(actions))).toEqual([
      ['Acciones', ['Actualizar', 'Dar de alta', 'Borrar']],
      ['Filtros', ['Solo con stock']],
    ]);
  });

  it('con pocas opciones, o con un solo grupo, van en una sola lista sin título', () => {
    expect(titlesAndIds(groupActions([{ id: 'A', group: 'Filtros' }, { id: 'B' }]))).toEqual([
      ['', ['A', 'B']],
    ]);
    const oneGroup = ['A', 'B', 'C', 'D'].map((id) => ({ id, group: 'Acciones' }));
    expect(titlesAndIds(groupActions(oneGroup))).toEqual([['', ['A', 'B', 'C', 'D']]]);
  });
});
