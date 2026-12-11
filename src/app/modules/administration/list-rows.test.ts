// Qué panel se muestra con los ajustes que llegaron (06 · R23.4): el elegido si llegaron los suyos; si
// no, el primero que se ofrece, porque el servidor no manda lo que la persona no ve.
import type { Settings } from '@ferrebress/shared/contracts/administration';
import { describe, expect, it } from 'vitest';
import { initial } from '../../views/basic/administration/kit.tsx';
import { shownPanel } from './list-rows.ts';

const { roundingStep } = initial.settings;
const arrived = { roundingStep: roundingStep?.value } as Partial<Settings>;

describe('el panel que se muestra', () => {
  it('el elegido, si llegaron sus ajustes', () => {
    expect(shownPanel(arrived, 'roundingStep')).toBe('roundingStep');
  });

  it('si el elegido no llegó, el primero que se ofrece', () => {
    expect(shownPanel(arrived, 'session')).toBe('roundingStep');
  });
});
