import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatExact } from '@ferrebress/shared/money/format';
import { render, screen } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { Amount, mask } from './Amount.tsx';

const sheet = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'amount.css'), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\s+/g, ' ');

// El cuerpo de lo que está dentro de `@media screen { … }`: lo que se ve en la pantalla y no se imprime.
const onScreen = sheet.match(/@media screen \{(.*)\}\s*$/)?.[1] ?? '';
const outsideScreen = sheet.replace(/@media screen \{.*\}\s*$/, '');

describe('la pieza del importe (Zócalo 00 · R1.13; frame.md § 7.4)', () => {
  it('Zócalo 00 · E99: el sensible lleva «$ ••••» en su mismo lugar; los demás, solo el importe', () => {
    render(
      <p>
        <Amount amount={{ cents: 4_550_000n, sensitive: true }} format={formatExact} />
        <Amount amount={{ cents: 120_000n, sensitive: false }} format={formatExact} />
      </p>,
    );
    const cost = screen.getByText('$ 45.500,00');
    const covering = screen.getByText('$ ••••');
    expect(mask).toBe('$ ••••');
    expect(cost.className).toBe('amount-value');
    expect(covering.className).toBe('amount-mask');
    expect(covering.parentElement).toBe(cost.parentElement);
    expect(cost.parentElement?.className).toBe('amount');
    expect(cost.parentElement?.hasAttribute('data-sensitive')).toBe(true);
    const price = screen.getByText('$ 1.200,00');
    expect(price.className).toBe('amount');
    expect(price.hasAttribute('data-sensitive')).toBe(false);
    expect(price.childElementCount).toBe(0);
  });

  // Control previo del CSS: lo que se ve de verdad lo mira la captura del kit (E1a.34).
  it('Zócalo 00 · E99: con el ojo cerrado se tapa solo el sensible, en la misma letra y sin mover nada', () => {
    expect(onScreen).toContain(
      ':root[data-eye="hidden"] .amount[data-sensitive] > .amount-value { visibility: hidden; }',
    );
    expect(onScreen).toContain(
      ':root[data-eye="hidden"] .amount[data-sensitive] > .amount-mask { visibility: visible; }',
    );
    // Los dos en la misma celda: el ancho es el del más largo, tape o no.
    expect(outsideScreen).toContain('.amount { display: inline-grid; }');
    expect(outsideScreen).toContain('.amount > * { grid-area: 1 / 1; }');
    expect(outsideScreen).toContain('.amount-mask { visibility: hidden; }');
    expect(sheet).not.toMatch(/font|display: none/);
  });

  it('Zócalo 00 · E103: lo que el permiso no deja ver no llega, y el ojo abierto no lo muestra', () => {
    const { container } = render(<Amount amount={undefined} format={formatExact} />);
    expect(container.innerHTML).toBe('');
  });

  // Zócalo 00 · E104 (la planilla y el PDF) lo prueba el paquete que arme el primero con importes.
  it('lo impreso con el navegador sale completo, sin «$ ••••»: el CSS de imprimir no lee el ojo', () => {
    expect(outsideScreen).not.toContain('data-eye');
    expect(outsideScreen).not.toMatch(/amount-value[^{]*\{[^}]*visibility/);
  });
});
