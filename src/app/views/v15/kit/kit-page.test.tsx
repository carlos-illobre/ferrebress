import { fireEvent, render, screen, within } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { KitPage } from './KitPage.tsx';
import { paymentMethods } from './money-parts.tsx';

describe('la página de prueba del kit de la 1.5', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('frame.md § 7.10: muestra cada parte, los cuatro medios de pago junto a la acción principal y las señales', () => {
    render(<KitPage />);
    const parts = screen.getAllByRole('region').map((part) => part.getAttribute('aria-label'));
    expect(parts).toEqual(
      expect.arrayContaining(['Cobrar', 'Señales', 'Fondos', 'Botones y teclas', 'Importes']),
    );
    const charge = within(screen.getByRole('region', { name: 'Cobrar' }));
    for (const { label } of paymentMethods)
      expect(charge.getByRole('button', { name: new RegExp(label) })).toBeTruthy();
    expect(charge.getByRole('button', { name: /^Cobrar/ })).toBeTruthy();
    // Las piezas avisan lo que se toca; en la página no hace nada.
    fireEvent.click(charge.getByRole('button', { name: /Efectivo/ }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it.each([
    ['sheet', 'Cobrar'],
    ['dialog', '¿Borrar el producto?'],
  ] as const)('lo que se abre encima va solo, con su capa: %s', (layer, title) => {
    const app = document.createElement('div');
    app.id = 'app';
    document.body.append(app);
    render(<KitPage layer={layer} />, { container: app });
    expect(screen.getByRole('dialog', { name: title })).toBeTruthy();
  });

  it('la tostada, también sola', () => {
    render(<KitPage layer="toast" />);
    expect(screen.getByText('Aviso guardado')).toBeTruthy();
  });
});
