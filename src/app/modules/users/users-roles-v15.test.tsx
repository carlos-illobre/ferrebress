import { catalog } from '@ferrebress/shared/assembly/permissions';
import { fireEvent, screen, within } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { route } from '../../platform/router.ts';
import { isPrivate, keyMarks } from '../../views/v15/users/people-kit.tsx';
import { all, hasLock, openRoles, roleBox } from '../../views/v15/users/roles-list-kit.tsx';

const total = catalog.permissions.length;
const search = () => screen.getByRole('searchbox', { name: /Buscá por nombre/ });
const type = (text: string) => fireEvent.input(search(), { target: { value: text } });
const texts = (list: HTMLElement[]) => list.map((one) => one.textContent);
const opened = (name: string) => screen.queryByRole('button', { name: `Abrir «${name}»` }) !== null;

describe('la lista de roles de la 1.5 (02 · R7.12; maqueta desktop/roles y phone/roles)', () => {
  it('02 · R7.12: en la computadora, de cada rol su nombre, su descripción, cuántos permisos da de cuántos hay, cuántas personas lo tienen y quiénes', async () => {
    openRoles();
    expect(await screen.findByText('5 roles')).toBeTruthy();
    expect(all('rows')).toHaveLength(5);
    const admin = within(roleBox('Administrador'));
    expect(admin.getByText('Todo, salvo la clave de la IA y el certificado de ARCA')).toBeTruthy();
    expect(admin.getByText(`de ${total} permisos`)).toBeTruthy();
    expect(admin.getByText('persona')).toBeTruthy();
    expect(texts(all('faces', roleBox('Administrador')))).toEqual(['LF']);
    // Seis con Cajero: cuatro y «+2».
    expect(texts(all('faces', roleBox('Cajero')))).toEqual(['AG', 'BR', 'CS', 'DV', '+2']);
    expect(within(roleBox('Cajero')).getByText('Sin descripción')).toBeTruthy();
  });

  it('02 · R7.12, E60: quien está dada de baja no cuenta entre quienes lo tienen, y se dice cuántas hay', async () => {
    openRoles();
    await screen.findByText('5 roles');
    const buyer = within(roleBox('Comprador'));
    expect(buyer.getByText('personas · 1 de baja')).toBeTruthy();
    expect(buyer.getByText('Nadie')).toBeTruthy();
    expect(all('faces', roleBox('Comprador'))).toHaveLength(0);
  });

  it('02 · R7.4, R7.15: los roles fijos dicen «No se borra»; el del Superadministrador, con el candado', async () => {
    openRoles();
    await screen.findByText('5 roles');
    expect(texts(all('kept'))).toEqual(['No se borra', 'No se borra']);
    expect(all('kept', roleBox('Superadministrador')).map(hasLock)).toEqual([true]);
    expect(all('kept', roleBox('Administrador')).map(hasLock)).toEqual([false]);
  });

  it('02 · R7.12, E61: buscar por el nombre filtra mientras se escribe, sin decir por qué coincidió', async () => {
    openRoles();
    await screen.findByText('5 roles');
    type('ENCÁRGADO');
    expect(all('rows')).toHaveLength(1);
    expect(opened('Encargado')).toBe(true);
    expect(all('why')).toHaveLength(0);
    expect(screen.getByText('1 de 5 roles')).toBeTruthy();
    type('abre y cierra');
    expect(opened('Encargado')).toBe(true);
    expect(all('rows')).toHaveLength(1);
  });

  it('02 · R7.12, E61: buscar por un permiso o por una persona dice por qué coincidió', async () => {
    openRoles();
    await screen.findByText('5 roles');
    type('cortar sesiones');
    expect(within(roleBox('Encargado')).getByText('Da «Cortar sesiones y huellas»')).toBeTruthy();
    type('marcos@');
    expect(all('rows')).toHaveLength(1);
    expect(within(roleBox('Encargado')).getByText('Lo tiene Marcos Paz')).toBeTruthy();
  });

  it('T196: el buscador es privado (busca personas) y lleva las marcas del teclado', async () => {
    openRoles();
    await screen.findByText('5 roles');
    expect(isPrivate(search())).toBe(true);
    expect(keyMarks(search())).toEqual(['autofocus', 'slash', 'clear']);
  });

  it('02 · R7.12, E60: una persona dada de baja no hace coincidir su rol', async () => {
    openRoles();
    await screen.findByText('5 roles');
    type('gustavo');
    expect(all('rows')).toHaveLength(0);
  });

  it('02 · R7.12, E61: si nada coincide, lo dice y ofrece crear un rol con lo escrito como nombre', async () => {
    openRoles();
    await screen.findByText('5 roles');
    type('Repositor ');
    expect(screen.getByText('Ningún rol coincide con «Repositor»')).toBeTruthy();
    expect(screen.getByText('0 de 5 roles')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Crear el rol «Repositor»' }));
    expect(route.get().path).toBe('/users/roles/new');
    expect(route.get().state).toEqual({ name: 'Repositor' });
  });

  it('02 · R7.13: tocar un rol abre su pantalla', async () => {
    openRoles();
    fireEvent.click(await screen.findByRole('button', { name: 'Abrir «Encargado»' }));
    expect(route.get().path).toBe('/users/roles/manager');
  });

  it('02 · R7.13: «Nuevo rol» abre uno vacío', async () => {
    openRoles();
    fireEvent.click(await screen.findByRole('button', { name: /^Nuevo rol/ }));
    expect(route.get().path).toBe('/users/roles/new');
    expect(route.get().state).toEqual({});
  });

  it('la pantalla de un rol todavía no está en la 1.5: dice «Próximamente» y vuelve a la lista', async () => {
    openRoles({ path: '/users/roles/manager' });
    expect(await screen.findByText('Próximamente')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Volver a los roles' }));
    expect(route.get().path).toBe('/users/roles');
  });

  it('02 · R7.12: en el celular, una tarjeta por rol con sus dos números, hasta cinco iniciales y el buscador que se borra', async () => {
    openRoles({ phone: true });
    expect(await screen.findByText('5 roles')).toBeTruthy();
    expect(all('rows')).toHaveLength(0);
    expect(all('cards')).toHaveLength(5);
    expect(texts(all('faces', roleBox('Cajero')))).toEqual(['AG', 'BR', 'CS', 'DV', 'EL', '+1']);
    expect(within(roleBox('Administrador')).getByText(`de ${total} permisos`)).toBeTruthy();
    // En el celular el candado va en los dos fijos.
    expect(all('kept').map(hasLock)).toEqual([true, true]);
    expect(screen.getByPlaceholderText('Nombre, permiso o persona')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Borrar' })).toBeNull();
    type('cajero');
    expect(all('cards')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Borrar' }));
    expect(all('cards')).toHaveLength(5);
  });

  it('02 · R7.12, E61: en el celular, dice por qué coincidió y, sin coincidencias, lo dice y ofrece crear el rol; tocar la tarjeta lo abre', async () => {
    openRoles({ phone: true });
    await screen.findByText('5 roles');
    type('zapatos');
    expect(screen.getByText('Ningún rol coincide con «zapatos»')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Crear el rol «zapatos»' })).toBeTruthy();
    type('marcos');
    expect(within(roleBox('Encargado')).getByText('Lo tiene Marcos Paz')).toBeTruthy();
    type('');
    fireEvent.click(within(roleBox('Cajero')).getByText('Sin descripción'));
    expect(route.get().path).toBe('/users/roles/cashier');
  });

  it('02 · R7.12: si no llegan los roles, lo dice y deja reintentar', async () => {
    const server = openRoles({
      routes: { '/api/roles': [{ status: 500, body: { error: 'x' } }, { body: { roles: [] } }] },
    });
    expect(await screen.findByText('No se pudieron traer los roles.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByText('0 roles')).toBeTruthy();
    expect(server.sent.filter((one) => one.path === '/api/roles')).toHaveLength(2);
  });

  it('users.md § 22: abrir Roles trae las personas y los roles, y no pide la tarjeta de nadie', async () => {
    const server = openRoles();
    await screen.findByText('5 roles');
    expect(server.sent.map((one) => one.path).sort()).toEqual(['/api/roles', '/api/users']);
  });
});
