import { describe, expect, it } from 'vitest';
import { groupActions } from './actions.ts';

type Item = { label: string; group?: string };
const titlesAndLabels = (groups: ReturnType<typeof groupActions<Item>>) =>
  groups.map((one) => [one.title, one.actions.map((action) => action.label)]);
const item = (label: string, group?: string): Item => ({ label, ...(group && { group }) });

describe('las opciones de «Otras cosas», por grupos (00 · R2.14)', () => {
  it('con más de un grupo y más de tres opciones, las agrupa con su título, en el orden en que aparecen', () => {
    const actions = [
      item('Actualizar', 'Acciones'),
      item('Solo con stock', 'Filtros'),
      item('Dar de alta', 'Acciones'),
      item('Borrar', 'Acciones'),
    ];
    expect(titlesAndLabels(groupActions(actions))).toEqual([
      ['Acciones', ['Actualizar', 'Dar de alta', 'Borrar']],
      ['Filtros', ['Solo con stock']],
    ]);
  });

  it('con pocas opciones, o con un solo grupo, van en una sola lista sin título', () => {
    expect(titlesAndLabels(groupActions([item('A', 'Filtros'), item('B')]))).toEqual([
      ['', ['A', 'B']],
    ]);
    const oneGroup = ['A', 'B', 'C', 'D'].map((label) => item(label, 'Acciones'));
    expect(titlesAndLabels(groupActions(oneGroup))).toEqual([['', ['A', 'B', 'C', 'D']]]);
  });

  it('21 · R2.9: cada opción lleva una letra de su nombre, distinta de las demás, en el orden en que se ve', () => {
    const actions = [
      item('Actualizar', 'Acciones'),
      item('Solo con stock', 'Filtros'),
      item('Dar de alta', 'Acciones'),
      item('Borrar', 'Acciones'),
    ];
    expect(
      groupActions(actions).flatMap((one) => one.actions.map((action) => action.letter)),
    ).toEqual(['a', 'd', 'b', 's']);
  });
});
