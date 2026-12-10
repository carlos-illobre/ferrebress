import { formatExact } from '@ferrebress/shared/money/format';
import { fireEvent, render, screen, waitFor } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { privateProps } from '../../../../platform/view/private.ts';
import { Amount } from '../../../../views/v15/ui/amount/Amount.tsx';
import { crash, reportCrash, watchCrashes } from './crash.ts';

// Como la de verdad, html-to-image recorre el árbol y deja afuera lo que el filtro descarta, con todo
// lo que tiene adentro. En lugar de una imagen devuelve el texto que habría dibujado.
vi.mock('html-to-image', () => ({
  toJpeg: vi.fn(async (root: Node, options: { filter: (node: Node) => boolean }) => {
    const drawn = (node: Node): string =>
      !options.filter(node)
        ? ''
        : node.nodeType === Node.TEXT_NODE
          ? `${node.textContent} `
          : [...node.childNodes].map(drawn).join('');
    return `data:text/plain,${encodeURIComponent(drawn(root))}`;
  }),
}));

const drawnText = (capture: string) => decodeURIComponent(capture.replace('data:text/plain,', ''));

// Una pantalla de muestra con lo de cada clase: lo público, un importe que pide «Ver costos», el
// proveedor y un cliente. Quien la mira tiene el permiso: igual se tapa (00 · R9.4).
function SampleScreen() {
  return (
    <main>
      <h1>Martillo carpintero</h1>
      <p>
        Precio <Amount amount={{ cents: 1_200_000n, sensitive: false }} format={formatExact} />
      </p>
      <p>
        Costo <Amount amount={{ cents: 745_000n, sensitive: true }} format={formatExact} private />
      </p>
      <p>
        Proveedor <span {...privateProps()}>Bulonera del Sur</span>
      </p>
      <button type="button">
        Cliente <span {...privateProps()}>Rosa Giménez</span>
      </button>
      <button type="button">Guardar</button>
    </main>
  );
}

afterEach(() => crash.set(undefined));

describe('lo privado en la captura (00 · R9.4; frame.md § 7.9)', () => {
  it('Zócalo 00 · E54: el aviso de «Algo salió mal» lleva la captura y los pasos, sin la sesión ni lo privado', async () => {
    render(<SampleScreen />);
    const stop = watchCrashes();
    fireEvent.click(screen.getByText('Guardar'));
    fireEvent.click(screen.getByText('Rosa Giménez'));
    stop();

    await reportCrash();
    await waitFor(() => expect(crash.get()?.capture).toBeDefined());
    const report = crash.get();

    expect(Object.keys(report ?? {}).sort()).toEqual(['at', 'capture', 'code', 'steps']);
    expect(report?.steps.map(({ what }) => what)).toEqual(['Tocó «Guardar»']);
    const drawn = drawnText(report?.capture ?? '');
    expect(drawn).toContain('Martillo carpintero');
    expect(drawn).toContain(formatExact(1_200_000n));
    for (const hidden of [formatExact(745_000n), '$ ••••', 'Bulonera del Sur', 'Rosa Giménez'])
      expect(drawn).not.toContain(hidden);
  });

  it('el importe marcado privado lleva la marca de la captura; el que no, no', () => {
    const { container } = render(
      <p>
        <Amount amount={{ cents: 100n, sensitive: false }} format={formatExact} private />
        <Amount amount={{ cents: 200n, sensitive: true }} format={formatExact} private />
        <Amount amount={{ cents: 300n, sensitive: true }} format={formatExact} />
      </p>,
    );
    const marked = [...container.querySelectorAll('.amount')].map((amount) =>
      amount.hasAttribute('data-private'),
    );
    expect(marked).toEqual([true, true, false]);
  });
});
