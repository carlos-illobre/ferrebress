import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fireEvent, render, screen } from '@testing-library/preact';
import { useState } from 'preact/hooks';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Tabs } from './Tabs.tsx';

const tabs = [
  { id: 'all', label: 'Todos' },
  { id: 'late', label: 'Vencido', count: 0 },
];

function Picker() {
  const [selected, setSelected] = useState('all');
  return <Tabs label="Facturas" tabs={tabs} selected={selected} onPick={setSelected} />;
}

describe('las pestañas de la 1.5', () => {
  afterEach(() => vi.restoreAllMocks());

  it('la píldora va a la elegida moviéndose solo con transform; su ancho cambia sin animarse', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.textContent === 'Todos' ? 4 : 90;
    });
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(80);
    render(<Picker />);
    const ink = screen.getByRole('tablist').lastElementChild as HTMLElement;
    expect(ink.style.transform).toBe('translateX(4px)');
    fireEvent.click(screen.getByRole('tab', { name: /Vencido/ }));
    expect(screen.getByRole('tab', { name: /Vencido/ }).getAttribute('aria-selected')).toBe('true');
    expect(ink.style.transform).toBe('translateX(90px)');
    expect(ink.style.left).toBe('');
    expect(ink.style.width).toBe('80px');
    const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'tabs.css'), 'utf8');
    const transitions = [...css.matchAll(/transition:\s*([^;]+);/g)].map((m) => m[1]);
    expect(transitions).toEqual(['transform var(--time-nav) var(--ease)', 'none']);
  });

  it('un selector muestra todas sus opciones con su número, también las que están en 0', () => {
    render(<Picker />);
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual(['Todos', 'Vencido0']);
  });

  it('sin ninguna elegida, la píldora no se ve', () => {
    render(<Tabs label="Facturas" tabs={tabs} selected="none" onPick={() => {}} />);
    expect((screen.getByRole('tablist').lastElementChild as HTMLElement).hidden).toBe(true);
  });
});
