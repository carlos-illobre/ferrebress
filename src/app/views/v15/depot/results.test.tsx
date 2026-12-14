import { fireEvent, render, screen } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { Results } from './Results.tsx';

const html = (container: Element) =>
  container.innerHTML.replace(
    /<svg[^>]*class="([^"]*)"[^>]*>.*?<\/svg>/g,
    '<svg class="$1"></svg>',
  );

const search = <input aria-label="Sumá un renglón" />;

describe('el buscador con resultados del depósito (C9a, v15-components.md § 4.12)', () => {
  it('Results: lo encontrado con el marcado, la nota al pie, y elegir uno con el mouse sin sacarle el cursor al buscador', () => {
    const pick = vi.fn();
    const { container } = render(
      <Results
        label="Productos"
        found={[
          {
            key: 'tape',
            name: 'Cinta métrica 5 m',
            meta: 'Stanley · ST-5M',
            marked: true,
            end: '$ 6.800',
          },
          { key: 'sup', name: 'Dar de alta «Cintas»', meta: 'Proveedor nuevo', icon: 'user-plus' },
        ]}
        onPick={pick}
        none="Ningún producto."
        foot={{ icon: 'info', text: '¿No está? Sumalo «sin producto».' }}
      >
        {search}
      </Results>,
    );
    expect(html(container)).toBe(
      '<div class="dp-find"><input aria-label="Sumá un renglón"><div class="results is-open" role="listbox" aria-label="Productos">' +
        '<div class="result is-marked" role="option" aria-selected="true" tabindex="-1"><span class="thumb"><svg class="icon"></svg></span><div style="min-width: 0;"><div class="name">Cinta métrica 5 m</div><div class="meta">Stanley · ST-5M</div></div><span>$ 6.800</span></div>' +
        '<div class="result" role="option" aria-selected="false" tabindex="-1"><span class="thumb"><svg class="icon"></svg></span><div style="min-width: 0;"><div class="name">Dar de alta «Cintas»</div><div class="meta">Proveedor nuevo</div></div><span></span></div>' +
        '<div class="results-foot"><svg class="icon-s"></svg>¿No está? Sumalo «sin producto».</div></div></div>',
    );
    const option = screen.getByRole('option', { name: /Dar de alta/ });
    expect(fireEvent.mouseDown(option)).toBe(false);
    expect(pick).toHaveBeenCalledWith('sup');
  });

  it('Results: sin nada encontrado lo dice, y sin lista está cerrado y escondido', () => {
    const { container, rerender } = render(
      <Results label="Productos" found={[]} onPick={vi.fn()} none="Ningún producto con «xx».">
        {search}
      </Results>,
    );
    expect(html(container)).toBe(
      '<div class="dp-find"><input aria-label="Sumá un renglón"><div class="results is-open" role="listbox" aria-label="Productos"><div class="results-empty"><svg class="icon"></svg>Ningún producto con «xx».</div></div></div>',
    );
    rerender(
      <Results label="Productos" onPick={vi.fn()} none="Ningún producto.">
        {search}
      </Results>,
    );
    expect(container.innerHTML).toBe(
      '<div class="dp-find"><input aria-label="Sumá un renglón"><div class="results" role="listbox" aria-label="Productos" aria-hidden="true"></div></div>',
    );
  });
});
