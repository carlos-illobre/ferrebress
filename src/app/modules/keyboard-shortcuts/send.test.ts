import { renderHook } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { online } from '../../platform/server/api.ts';
import { useNotice } from '../../platform/view/notify.ts';
import { fakeServer, held } from '../../testing/fake-server.ts';
import {
  alt,
  keyOf,
  path,
  row,
  saved,
  shortcutsList,
} from '../../testing/keyboard-shortcuts/list.ts';
import { person } from '../sign-in/index.ts';
import { myChoices } from './choices/mine.ts';

describe('Configuración → Atajos de teclado: mandar el cambio', () => {
  const list = shortcutsList();

  it('sin conexión al mandar el cambio, vuelve a como estaba y avisa', async () => {
    fakeServer({ [path]: 'offline' });
    const { result } = renderHook(() => useNotice());
    const model = list.model();
    model.wait('role.save');
    alt('Y');
    await vi.waitFor(() => expect(keyOf(model, 'role.save')).toBe('Alt + G'));
    expect(result.current.notice?.words.long).toBe('No se pudo cambiar el atajo. Probá de nuevo.');
  });

  it('R5.8: sin conexión, la lista se ve gris con «Sin conexión» y no se puede cambiar', () => {
    const model = list.model();
    const server = fakeServer({});
    online.set(false);
    expect(model.screen.get()).toMatchObject({
      offline: true,
      offlineText: 'Sin conexión: los atajos andan, pero se cambian con conexión',
    });
    model.wait('role.save');
    alt('Y');
    model.restore('role.save');
    model.restoreAll();
    expect(row(model, 'role.save')).toMatchObject({ key: 'Alt + G', waiting: false });
    expect(server.sent).toEqual([]);
  });

  it('si el PUT falla, vuelve a como estaba y avisa «No se pudo cambiar el atajo»', async () => {
    fakeServer({ [path]: { status: 500, body: { error: 'unexpected' } } });
    const { result } = renderHook(() => useNotice());
    const model = list.model();
    model.wait('role.save');
    alt('Y');
    expect(keyOf(model, 'role.save')).toBe('Alt + Y');
    await vi.waitFor(() => expect(keyOf(model, 'role.save')).toBe('Alt + G'));
    expect(result.current.notice?.words.long).toBe('No se pudo cambiar el atajo. Probá de nuevo.');
  });

  it('sin el permiso, el PUT vuelve atrás y dice que ya no lo tiene', async () => {
    fakeServer({ [path]: { status: 403, body: { error: 'forbidden' } } });
    const { result } = renderHook(() => useNotice());
    const model = list.model();
    model.wait('role.save');
    alt('Y');
    await vi.waitFor(() => expect(keyOf(model, 'role.save')).toBe('Alt + G'));
    expect(result.current.notice?.words.long).toBe(
      'Ya no tenés «Atajos de teclado»: no se cambió.',
    );
  });

  it('con dos cambios seguidos, vale la respuesta del último, aunque la del primero llegue después', async () => {
    const first = held(saved([{ command: 'role.save', combo: 'Alt+Y' }]));
    const last = [
      { command: 'role.duplicate', combo: 'Alt+K' },
      { command: 'role.save', combo: 'Alt+Y' },
    ];
    fakeServer({ [path]: [first.reply, saved(last)] });
    const model = list.model();
    model.wait('role.save');
    alt('Y');
    model.wait('role.duplicate');
    alt('K');
    await vi.waitFor(() => expect(myChoices.get()?.hash).toBe('h-2'));
    first.release();
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(myChoices.get()?.hash).toBe('h-2');
    expect(keyOf(model, 'role.duplicate')).toBe('Alt + K');
  });

  it('lo que contesta el servidor cuando ya entró otra persona no se aplica', async () => {
    const answer = held(saved([{ command: 'role.save', combo: 'Alt+Y' }]));
    fakeServer({ [path]: answer.reply });
    const model = list.model();
    model.wait('role.save');
    alt('Y');
    person.set(undefined);
    myChoices.set(undefined);
    answer.release();
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(myChoices.get()).toBeUndefined();
  });
});
