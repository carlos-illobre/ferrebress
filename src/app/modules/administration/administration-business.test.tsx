// Los datos del negocio en Administración de la 1.5 (06 · R16.2, E67; administration.md § 13.10), con el
// servidor de mentira: sin cargar lo dicen, con la condición frente al IVA de la lista y el logo, y se
// guardan cuando están todos.
import { act, fireEvent, screen, waitFor } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FakeRequest } from '../../testing/fake-request.ts';
import {
  forgetSamples,
  openAdministration,
} from '../../views/v15/administration/admin-test-kit.tsx';

describe('Administración en la 1.5, los datos del negocio', () => {
  afterEach(forgetSamples);

  it('06 · R16.2, E67: sin cargar, los datos del negocio dicen «Falta cargarlo», con la condición frente al IVA de la lista y «Elegir el logo»', async () => {
    openAdministration();
    fireEvent.click(await screen.findByRole('radio', { name: /^El negocio/ }));
    expect(await screen.findByText('Falta cargarlo')).toBeTruthy();
    const vat = screen.getByRole('combobox', { name: 'Condición frente al IVA' });
    expect([...(vat as HTMLSelectElement).options].map((one) => one.textContent)).toEqual([
      'Elegila',
      'Responsable inscripto',
      'Monotributista',
      'Exento',
    ]);
    expect(screen.getByText('Elegir el logo')).toBeTruthy();
    expect(screen.getByText('Buenos Aires ·')).toBeTruthy();
  });

  it('06 · R16.2: los datos del negocio se guardan cuando están todos, con el logo que se subió', async () => {
    const logo = 'a'.repeat(64);
    const saved = {
      legalName: 'Ferretería Del Barrio SRL',
      name: '',
      address: 'Av. Siempreviva 1234',
      vatCondition: 'registered',
      pointOfSale: 3,
      phone: '11 5555-0100',
      logo,
    };
    const server = openAdministration({
      routes: {
        '/api/administration/settings/business': { body: { value: saved, version: 1 } },
      },
    });
    fireEvent.click(await screen.findByRole('radio', { name: /^El negocio/ }));
    const type = (name: string, value: string) => {
      const box = screen.getByRole('textbox', { name }) as HTMLInputElement;
      box.value = value;
      fireEvent.focusOut(box);
    };
    type('Razón social', saved.legalName);
    type('Domicilio', saved.address);
    type('Punto de venta', '3');
    type('Teléfono', saved.phone);
    fireEvent.change(screen.getByRole('combobox', { name: 'Condición frente al IVA' }), {
      target: { value: 'registered' },
    });
    expect(server.bodies('/api/administration/settings/business')).toEqual([]);
    vi.stubGlobal('XMLHttpRequest', FakeRequest);
    const file = new File(['png'], 'logo.png', { type: 'image/png' });
    fireEvent.change(screen.getByLabelText('Elegir el logo'), { target: { files: [file] } });
    expect(FakeRequest.last.path).toBe('/api/administration/business/logo');
    await act(() => FakeRequest.last.answer(200, { logo }));
    await waitFor(() =>
      expect(server.bodies('/api/administration/settings/business')).toEqual([
        { value: saved, version: 0 },
      ]),
    );
    expect(await screen.findByText('Cambiar')).toBeTruthy();
    await waitFor(() => expect(screen.queryByText('Falta cargarlo')).toBeNull());
  });
});
