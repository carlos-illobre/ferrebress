import { describe, expect, it } from 'vitest';
import { createPorts } from './ports.ts';

describe('los puertos hacia adelante (ADR-028)', () => {
  it('quien lo pide usa lo que dejó quien lo llena, aunque se cree después', () => {
    const ports = createPorts();
    const counts = ports.port<() => number>({ name: 'counts', asks: 'users', fills: 'sign-in' });
    const asking = () => counts.get()();
    counts.fill(() => 3);
    expect(asking()).toBe(3);
    expect(ports.unfilled()).toEqual([]);
  });

  it('dice cuáles quedaron sin llenar, con quién los pide y quién los llena', () => {
    const ports = createPorts();
    ports.port({ name: 'counts', asks: 'users', fills: 'sign-in' });
    ports.port({ name: 'costSourceOf', asks: 'catalog', fills: 'price-lists' }).fill(() => 1);
    expect(ports.unfilled()).toEqual([{ name: 'counts', asks: 'users', fills: 'sign-in' }]);
  });
});
