// «Para revisar», aparte y arriba de todo (08 · R6.4, E57; pantalla 3), y las filas con sus precios,
// que no quedan debajo de la entrada cuando la sesión se cierra (01 · R3.4).
import { act, fireEvent, screen, waitFor } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { sessionClosed } from '../../../platform/server/api.ts';
import { openReview, rows, rowsPath } from '../../../views/basic/price-lists/review/kit.tsx';

const button = (name: string | RegExp) => screen.getByRole('button', { name });

describe('para revisar', () => {
  afterEach(() => sessionClosed.set(undefined));

  it('price-lists-R6.4 y E57: «para revisar» aparte, arriba de todo; si son más, se ven todos con su filtro', async () => {
    openReview({ [`${rowsPath}?show=review`]: { body: { rows: [rows[0]], next: 'n' } } });
    expect(await screen.findByRole('heading', { name: 'Para revisar' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Todos' })).toBeTruthy();
    // El de arriba y el mismo en todos, cada uno con su cuenta.
    expect(screen.getAllByText('Mecha 6')).toHaveLength(2);
    fireEvent.click(button('Ver todos los para revisar'));
    expect(button('3 para revisar').getAttribute('aria-pressed')).toBe('true');
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Para revisar' })).toBeNull());
  });

  it('sign-in-R3.4: con la sesión cerrada, las filas con sus precios dejan de estar', async () => {
    openReview();
    expect(await screen.findByText('Mecha 6')).toBeTruthy();
    act(() => sessionClosed.set('expired'));
    await waitFor(() => expect(screen.queryByText('Mecha 6')).toBeNull());
  });
});
