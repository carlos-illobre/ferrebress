import { act, renderHook } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { useNotice } from '../../platform/view/notify.ts';
import { fakeServer } from '../../testing/fake-server.ts';
import { keyOf, path, row, saved, shortcutsList } from '../../testing/keyboard-shortcuts/list.ts';
import { myChoices } from './choices/mine.ts';

describe('Configuración → Atajos de teclado: volver a como viene', () => {
  const list = shortcutsList();

  it('E36: «Guardar» cambiado a Alt + Y vuelve a Alt + G con «Volver a como viene» de su renglón', async () => {
    myChoices.set({ hash: 'h', choices: [{ command: 'role.save', combo: 'Alt+Y' }] });
    const model = list.model();
    const server = fakeServer({ [path]: saved([]) });
    expect(row(model, 'role.save').changed).toBe(true);
    model.restore('role.save');
    expect(row(model, 'role.save')).toMatchObject({ key: 'Alt + G', changed: false });
    await vi.waitFor(() => expect(server.bodies(path)).toEqual([{ choices: [] }]));
  });

  it('R5.9: una acción «Sin tecla» se ve sin tecla y vuelve a la suya con «Volver a como viene»', () => {
    myChoices.set({ hash: 'h', choices: [{ command: 'role.note', combo: null }] });
    const model = list.model();
    fakeServer({ [path]: saved([]) });
    expect(row(model, 'role.note')).toMatchObject({ key: null, changed: true });
    model.restore('role.note');
    expect(row(model, 'role.note')).toMatchObject({ key: 'Alt + N', changed: false });
  });

  it('E37: «Volver a como viene» para todos devuelve los tres, con «Deshacer» 5 segundos que los deja como los había elegido', async () => {
    const mine = [
      { command: 'role.duplicate', combo: 'Alt+K' },
      { command: 'role.save', combo: 'Alt+Y' },
      { command: 'users.authorize', combo: 'Alt+W' },
    ];
    myChoices.set({ hash: 'h', choices: mine });
    const model = list.model();
    const server = fakeServer({ [path]: [saved([]), saved(mine)] });
    const { result } = renderHook(() => useNotice());
    expect(model.screen.get().anyChanged).toBe(true);
    model.restoreAll();
    expect([
      keyOf(model, 'role.duplicate'),
      keyOf(model, 'role.save'),
      keyOf(model, 'users.authorize'),
    ]).toEqual(['Alt + U', 'Alt + G', 'Alt + Z']);
    expect(model.screen.get().anyChanged).toBe(false);
    await vi.waitFor(() => expect(result.current.notice?.action?.label).toBe('Deshacer'));
    expect(result.current.notice?.action?.ms).toBe(5000);
    act(() => result.current.act());
    expect(keyOf(model, 'role.save')).toBe('Alt + Y');
    await vi.waitFor(() =>
      expect(server.bodies(path)).toEqual([{ choices: [] }, { choices: mine }]),
    );
  });

  it('E38: con «Buscar» en Alt + G y «Guardar» en Alt + Y, «Volver a como viene» en «Guardar» dice «Alt + G ya es «Buscar»»', () => {
    myChoices.set({
      hash: 'h',
      choices: [
        { command: 'role.save', combo: 'Alt+Y' },
        { command: 'role.search', combo: 'Alt+G' },
      ],
    });
    const model = list.model();
    const server = fakeServer({});
    model.restore('role.save');
    expect(row(model, 'role.save').clash).toBe('Alt + G ya es «Buscar»');
    expect(server.sent).toEqual([]);
  });
});
