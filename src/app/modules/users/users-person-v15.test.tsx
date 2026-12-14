// La tarjeta de una persona en Usuarios de la 1.5 (02 · R3 a R5, R7.11, R8.4, E85; maqueta desktop/users y
// phone/users): quién es, lo que se le puede hacer según quién mira, los avisos, sus roles y, según los
// permisos, sus sesiones y celulares o el camino a Configuración. Con el conductor de la 1.5.
import { fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { route } from '../../platform/router.ts';
import { access, all, devices, one, openPeople, row } from '../../views/v15/users/people-kit.tsx';

const card = () => within(one('card'));
const press = (name: string | RegExp) => fireEvent.click(card().getByRole('button', { name }));
// En la computadora, después de que abre sola la propia.
const choose = async (name: string, phone = false) => {
  await screen.findByText(phone ? 'Marcos Paz' : 'Tus sesiones y celulares');
  fireEvent.click(row(name));
};

describe('la tarjeta de Usuarios de la 1.5 en la computadora', () => {
  it('02 · R5.1: abre sola la propia, con «Vos», y sus sesiones y celulares llevan a Configuración', async () => {
    openPeople();
    await screen.findByText('Tus sesiones y celulares');
    expect(row('Lucía').getAttribute('aria-current')).toBe('true');
    expect(card().getByRole('heading', { level: 2 }).textContent).toBe('Lucía FerreyraVosActiva');
    expect(card().getByText('A vos mismo te da de baja otra persona.')).toBeTruthy();
    expect(card().queryByRole('button', { name: 'Dar de baja' })).toBeNull();
    expect(all('devices')).toHaveLength(0);
    fireEvent.click(one('mine'));
    expect(route.get().path).toBe('/device-settings');
  });

  it('02 · R3, R5.2 a R5.6: con «Cortar sesiones y huellas», sus sesiones y celulares, con «Cerrar» y «Quitar» sin confirmación', async () => {
    const server = openPeople({
      routes: {
        '/api/users/marcos/sessions/s1/close': { body: { closed: 1 } },
        '/api/users/marcos/phones/f1/cut': { body: { sessions: 0, passkey: false } },
      },
    });
    await choose('Marcos');
    await waitFor(() => expect(devices()).toHaveLength(4));
    expect(devices()).toEqual([
      'Chrome en Windows',
      'Chrome en Android',
      'Chrome en Android',
      'Safari en iPhone',
    ]);
    expect(card().getByText('Entró con Google')).toBeTruthy();
    expect(card().getByText('Roles · 1')).toBeTruthy();
    expect(card().getByText('Encargado')).toBeTruthy();
    for (const act of ['Cambiar el nombre', 'Dar de baja', 'Cambiar los roles', 'Cerrar todas'])
      expect(card().getByRole('button', { name: new RegExp(`^${act}`) })).toBeTruthy();
    expect(card().queryByRole('button', { name: /^Borrar/ })).toBeNull();
    fireEvent.click(card().getAllByRole('button', { name: 'Cerrar' })[0] as HTMLElement);
    await waitFor(() =>
      expect(server.bodies('/api/users/marcos/sessions/s1/close')).toHaveLength(1),
    );
    fireEvent.click(card().getAllByRole('button', { name: 'Quitar' })[0] as HTMLElement);
    await waitFor(() => expect(server.bodies('/api/users/marcos/phones/f1/cut')).toHaveLength(1));
    press(/^Cerrar todas/);
    press(/^Dar de baja/);
    press(/^Cambiar el nombre/);
  });

  it('02 · R8.4, E85: sin «Cortar sesiones y huellas», ni sus sesiones ni sus celulares, ni se piden, ni «Se perdió un celular»', async () => {
    const server = openPeople({ without: ['users.cut'] });
    await choose('Marcos');
    expect(card().getByText('marcos@example.com')).toBeTruthy();
    expect(card().getByText('Entró hace 3 días')).toBeTruthy();
    expect(card().getByText('Encargado')).toBeTruthy();
    expect(card().queryByText(/Sesiones abiertas/)).toBeNull();
    expect(card().queryByText(/Celulares con huella/)).toBeNull();
    expect(screen.queryByRole('button', { name: /Se perdió un celular/ })).toBeNull();
    expect(server.sent.map((one) => one.path)).not.toContain('/api/users/marcos/access');
  });

  it('02 · R4: la dada de baja lo dice, con su porqué, y «Dar de alta» la vuelve a activar', async () => {
    const back = { person: { id: 'gustavo', active: true } };
    const server = openPeople({ routes: { '/api/users/gustavo/activate': { body: back } } });
    await choose('Gustavo');
    expect(card().getByText(/^De baja desde el/)).toBeTruthy();
    expect(card().getByText('Dada de baja', { selector: '.pill' })).toBeTruthy();
    await waitFor(() =>
      expect(all('noDevices').map((one) => one.textContent)).toEqual([
        'Se cerraron todas al darla de baja.',
        'Se quitaron al darla de baja: al volver, los vincula de nuevo.',
      ]),
    );
    press(/^Dar de alta/);
    await waitFor(() =>
      expect(server.bodies('/api/users/gustavo/activate')).toEqual([{ version: 1 }]),
    );
  });

  it('02 · R3.7: a quien nunca entró se le puede cambiar el correo o borrarla, y no darla de baja', async () => {
    const server = openPeople({
      routes: { '/api/users/pedro/delete': { body: { removed: true } } },
    });
    await choose('pedro');
    expect(card().getByText('Todavía no entró · avisale por fuera')).toBeTruthy();
    expect(card().getByRole('button', { name: /^Cambiar el correo/ })).toBeTruthy();
    expect(card().queryByRole('button', { name: /^Dar de baja/ })).toBeNull();
    await waitFor(() =>
      expect(
        card().getByText('Ninguno: entra con Google cuando entre por primera vez.'),
      ).toBeTruthy(),
    );
    press(/^Borrar/);
    await waitFor(() => expect(server.bodies('/api/users/pedro/delete')).toEqual([{ version: 1 }]));
  });

  it('02 · R7.11: a quien tiene más permisos no se le hace nada, y el único Superadministrador no se corta', async () => {
    openPeople({
      routes: { '/api/users/hector/access': { body: { sessions: access.sessions, phones: [] } } },
    });
    await choose('Héctor');
    expect(card().getByText('Tiene permisos que vos no tenés')).toBeTruthy();
    expect(card().queryByText(/Único Superadministrador/)).toBeNull();
    expect(card().queryByRole('button', { name: /^Cambiar/ })).toBeNull();
    expect(card().queryByRole('button', { name: /^Dar de baja/ })).toBeNull();
    await waitFor(() => expect(devices()).toHaveLength(2));
    expect(card().queryByRole('button', { name: 'Cerrar' })).toBeNull();
  });

  it('02 · R5.7, R3.3: «Se perdió un celular» y «Autorizar a alguien», arriba', async () => {
    openPeople();
    await screen.findByText('Marcos Paz');
    fireEvent.click(screen.getByRole('button', { name: /^Se perdió un celular/ }));
    fireEvent.click(screen.getByRole('button', { name: /^Autorizar a alguien/ }));
  });

  it('sin «Administrar personas», ni autorizar ni cambiar nada', async () => {
    openPeople({ without: ['users.manage'] });
    await choose('Marcos');
    expect(screen.queryByRole('button', { name: /^Autorizar a alguien/ })).toBeNull();
    expect(card().queryByRole('button', { name: /^Cambiar el nombre/ })).toBeNull();
    expect(card().queryByRole('button', { name: /^Dar de baja/ })).toBeNull();
  });
});

describe('la tarjeta de Usuarios de la 1.5 en el celular', () => {
  const page = () => within(screen.getByRole('dialog'));

  it('02 · R3, R5: tocar a alguien abre su página; «‹ Usuarios» vuelve a la lista', async () => {
    const server = openPeople({
      phone: true,
      routes: { '/api/users/marcos/sessions/s1/close': { body: { closed: 1 } } },
    });
    await choose('Marcos', true);
    await waitFor(() => expect(devices()).toHaveLength(4));
    expect(page().getByText('Huella')).toBeTruthy();
    expect(page().getByRole('button', { name: /^Dar de baja/ })).toBeTruthy();
    fireEvent.click(page().getAllByRole('button', { name: 'Cerrar' })[0] as HTMLElement);
    await waitFor(() =>
      expect(server.bodies('/api/users/marcos/sessions/s1/close')).toHaveLength(1),
    );
    fireEvent.click(page().getAllByRole('button', { name: 'Quitar' })[0] as HTMLElement);
    // «Cerrar todas» pregunta encima de su página (E1a.48); «Cancelar» vuelve a la página.
    fireEvent.click(page().getByRole('button', { name: /^Cerrar todas/ }));
    const ask = await screen.findByRole('dialog', { name: /^¿Cerrar las/ });
    fireEvent.click(within(ask).getByRole('button', { name: /Cancelar/ }));
    await waitFor(() => expect(screen.getAllByRole('dialog')).toHaveLength(1));
    fireEvent.click(page().getByRole('button', { name: /Usuarios/ }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('02 · R3.5: el «…» dice lo que se le puede hacer y por qué no lo otro', async () => {
    openPeople({ phone: true });
    await choose('Marcos', true);
    fireEvent.click(page().getByRole('button', { name: 'Más acciones de la persona' }));
    const menu = within(await screen.findByRole('menu'));
    expect(menu.getByText('Ya entró: su cuenta queda atada')).toBeTruthy();
    fireEvent.click(menu.getByRole('menuitem', { name: /Dar de baja/ }));
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
  });

  it('02 · R5.1, R4: la propia lleva a Configuración; a la dada de baja no se le cambian los roles desde acá', async () => {
    openPeople({ phone: true });
    await choose('Lucía', true);
    expect(page().getByText('A vos mismo te da de baja otra persona.')).toBeTruthy();
    fireEvent.click(one('mine'));
    expect(route.get().path).toBe('/device-settings');
  });

  it('02 · R4: a la dada de baja, «Dar de alta» abajo, sin «Cambiar» los roles', async () => {
    openPeople({ phone: true });
    await choose('Gustavo', true);
    expect(page().getByRole('button', { name: /^Dar de alta/ })).toBeTruthy();
    expect(page().queryByRole('button', { name: /Cambiar los roles/ })).toBeNull();
    await waitFor(() => expect(all('noDevices')).toHaveLength(2));
    expect(page().queryByRole('button', { name: /^Cerrar todas/ })).toBeNull();
  });

  it('02 · R3.7: a quien nunca entró, avisarle; «Borrar» abajo', async () => {
    const server = openPeople({
      phone: true,
      routes: { '/api/users/pedro/delete': { body: { removed: true } } },
    });
    await choose('pedro', true);
    expect(page().getByText('Todavía no entró · avisale vos')).toBeTruthy();
    fireEvent.click(page().getByRole('button', { name: /^Borrar/ }));
    await waitFor(() => expect(server.bodies('/api/users/pedro/delete')).toHaveLength(1));
  });

  it('02 · R7.11: a quien tiene más permisos, sin el «…»; sus roles, con su descripción', async () => {
    openPeople({
      phone: true,
      routes: { '/api/users/hector/access': { body: { sessions: [], phones: [] } } },
    });
    await choose('Héctor', true);
    expect(page().getByText('Todo, también la clave de la IA')).toBeTruthy();
    expect(page().queryByRole('button', { name: 'Más acciones de la persona' })).toBeNull();
  });

  it('sin «Administrar personas», sin el «…» ni «Autorizar a alguien»', async () => {
    openPeople({ phone: true, without: ['users.manage'] });
    await choose('Marcos', true);
    expect(page().queryByRole('button', { name: 'Más acciones de la persona' })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Autorizar a alguien/ })).toBeNull();
  });

  it('02 · R8.4, E85: sin «Cortar sesiones y huellas», ni «Se perdió un celular» ni sus sesiones', async () => {
    openPeople({ phone: true, without: ['users.cut'] });
    await choose('Marcos', true);
    expect(all('lost')).toHaveLength(0);
    expect(page().queryByText(/Sesiones abiertas/)).toBeNull();
  });
});
