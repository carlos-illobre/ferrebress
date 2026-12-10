import { act, renderHook } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { person } from '../../sign-in/index.ts';
import { type CardEntry, forgetSlots, registerSlot } from './registry.ts';
import { useSlotCards } from './use-slot-cards.ts';

const card = () => null;
const signedIn = (...permissions: string[]) =>
  person.set({
    roles: [],
    permissions: permissions as never,
    rolesChangedBy: null,
    rolesChangedAt: null,
  } as never);

describe('las tarjetas de un lugar, para la vista (frame.md § 7.12, useSlotCards)', () => {
  afterEach(() => {
    forgetSlots();
    person.set(undefined);
  });

  it('da lo que la persona de la sesión puede ver, en el orden del registro, y cambia con ella', () => {
    registerSlot({ slot: 'sheet', need: 'stock.view', card, id: 'stock' });
    registerSlot({ slot: 'sheet', need: 'session', card, id: 'counts' });
    const ids = () => cards.result.current.map((one) => (one as CardEntry & { id: string }).id);
    const cards = renderHook(() => useSlotCards('sheet'));
    expect(ids()).toEqual([]);
    act(() => signedIn());
    expect(ids()).toEqual(['counts']);
    act(() => signedIn('stock.view'));
    expect(ids()).toEqual(['stock', 'counts']);
  });
});
