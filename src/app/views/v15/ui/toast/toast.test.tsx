import { fireEvent, render, screen, waitFor } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { asDesk, asPhone } from '../../../../testing/layers.ts';
import { Toast } from './Toast.tsx';

describe('la tostada de la 1.5 (C2, v15-components.md § 4.3)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('lo hecho: la tilde que se dibuja, el texto y «Deshacer», que avisa', async () => {
    asDesk();
    const undo = vi.fn();
    render(<Toast text="Quitaste «Cinta métrica»" ok undo={{ label: 'Deshacer', run: undo }} />);
    const toast = screen.getByRole('status');
    await waitFor(() => expect(toast.className).toBe('toast is-in'));
    expect([...toast.children].map((child) => child.className)).toEqual(['ok', '', 'btn sm']);
    expect(toast.querySelector('.ok svg')?.getAttribute('class')).toBe('icon-s');
    fireEvent.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(undo).toHaveBeenCalledOnce();
  });

  it('con un ícono, el tono del error y sus acciones; en el celular, la tilde con su clase', () => {
    asPhone();
    const retry = vi.fn();
    const { rerender } = render(
      <Toast
        text="No se pudo"
        icon="wifi-off"
        tone="error"
        actions={[
          { label: 'Reintentar', run: retry },
          { label: 'Ver', run: () => {} },
        ]}
      />,
    );
    expect(screen.getByRole('status').className).toContain('toast error');
    expect(screen.getByRole('status').firstElementChild?.getAttribute('class')).toBe('icon');
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(retry).toHaveBeenCalledOnce();
    rerender(<Toast text="Listo" ok />);
    expect(document.querySelector('.ok svg')?.getAttribute('class')).toBe('icon-s check-draw');
    rerender(<Toast text="Solo texto" />);
    expect(screen.getByRole('status').children).toHaveLength(1);
  });
});
