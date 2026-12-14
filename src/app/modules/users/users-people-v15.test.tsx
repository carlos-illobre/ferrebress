// La lista de Usuarios de la 1.5 (02 · R3.1, R3.2, R8.1; maqueta desktop/users y phone/users): los grupos,
// lo que dice cada renglón, el buscador, los filtros con sus cuentas, el filtro por rol, quienes no
// entraron y, sin nadie, «Sacar los filtros». Con el conductor de la 1.5.
import { fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import {
  all,
  groups,
  isPrivate,
  keyMarks,
  names,
  openPeople,
  row,
  search,
} from '../../views/v15/users/people-kit.tsx';

const type = (text: string) => fireEvent.input(search(), { target: { value: text } });
const chip = (name: RegExp) => screen.getByRole('button', { name });

describe('la lista de Usuarios de la 1.5', () => {
  it('02 · R3.1: la propia sola arriba con «Vos», después las activas y al final las dadas de baja, tachadas', async () => {
    openPeople();
    await screen.findByText('Marcos Paz');
    expect(groups()).toEqual([
      ['Vos', ['Lucía Ferreyra']],
      ['Activas', ['Héctor Medina', 'Marcos Paz', 'pedro@example.com']],
      ['Dadas de baja', ['Gustavo Ibáñez']],
    ]);
    expect(within(row('Lucía')).getByText('Vos')).toBeTruthy();
    expect(all('off').map((one) => one.textContent)).toEqual([expect.stringContaining('Gustavo')]);
    expect(within(row('Gustavo')).getByText('De baja')).toBeTruthy();
  });

  it('02 · R3.2, R5.1: cada renglón dice cuándo entró, o que todavía no, y cuántas sesiones y celulares tiene', async () => {
    openPeople();
    await screen.findByText('Marcos Paz');
    expect(row('Marcos').textContent).toContain('Entró hace 3 días');
    expect(row('Marcos').getAttribute('aria-current')).toBeNull();
    expect(row('pedro').textContent).toContain('Todavía no entró');
    expect(row('pedro').textContent).toContain('Sin nombre');
    expect(within(row('Marcos')).getByTitle('Sesiones abiertas').textContent).toBe(' 2');
    expect(within(row('Marcos')).getByTitle('Celulares con huella').textContent).toBe(' 1');
    expect(within(row('Héctor')).queryByTitle('Sesiones abiertas')).toBeNull();
  });

  it('02 · R3.1: el buscador, sin mayúsculas ni tildes, y Todas · Activas · De baja con sus cuentas', async () => {
    openPeople();
    await screen.findByText('Marcos Paz');
    type('HECTOR');
    expect(names()).toEqual(['Héctor Medina']);
    type('example.com');
    expect(names()).toHaveLength(5);
    type('');
    fireEvent.click(chip(/^De baja/));
    expect(names()).toEqual(['Gustavo Ibáñez']);
    fireEvent.click(chip(/^Activas/));
    expect(names()).toHaveLength(4);
    expect(chip(/^Todas/).textContent).toContain('5');
  });

  it('02 · R3.1: si nadie coincide, lo dice, y «Sacar los filtros» vuelve a todas', async () => {
    openPeople();
    await screen.findByText('Marcos Paz');
    fireEvent.click(chip(/^De baja/));
    type('marcos');
    expect(screen.getByText('Nadie coincide')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Sacar los filtros' }));
    expect(names()).toHaveLength(5);
    expect((search() as HTMLInputElement).value).toBe('');
  });

  it('02 · R3.1: quienes no entraron todavía, plegado, con su cuenta y su filtro', async () => {
    openPeople();
    await screen.findByText('Marcos Paz');
    const never = chip(/Ver solo las que no entraron/);
    expect(never.textContent).toContain('1');
    fireEvent.click(never);
    expect(names()).toEqual(['pedro@example.com']);
    fireEvent.click(never);
    expect(names()).toHaveLength(5);
  });

  it('02 · R8.1, E81: con «Administrar roles», el filtro por rol', async () => {
    openPeople();
    await screen.findByText('Marcos Paz');
    const role = screen.getByRole('combobox', { name: 'Filtrar por rol' });
    fireEvent.change(role, { target: { value: 'manager' } });
    expect(names()).toEqual(['Marcos Paz', 'pedro@example.com']);
    fireEvent.change(role, { target: { value: '' } });
    expect(names()).toHaveLength(5);
  });

  it('02 · R8.1: sin «Administrar roles», no hay filtro por rol', async () => {
    openPeople({ without: ['roles.manage'] });
    await screen.findByText('Marcos Paz');
    expect(screen.queryByRole('combobox', { name: 'Filtrar por rol' })).toBeNull();
  });

  it('T196: el buscador es privado y lleva las marcas del teclado', async () => {
    openPeople();
    await screen.findByText('Marcos Paz');
    expect(isPrivate(search())).toBe(true);
    expect(keyMarks(search())).toEqual(['autofocus', 'slash', 'clear']);
  });

  it('si la lista no llega, lo dice y deja reintentar', async () => {
    const server = openPeople({
      routes: { '/api/users': [{ status: 500, body: {} }, { body: { people: [], roles: [] } }] },
    });
    fireEvent.click(await screen.findByRole('button', { name: 'Reintentar' }));
    await waitFor(() => expect(server.bodies('/api/users')).toHaveLength(2));
  });
});

describe('la lista de Usuarios de la 1.5 en el celular', () => {
  it('02 · R3.1: las cuentas arriba filtran, y lo puesto se saca de un toque', async () => {
    openPeople({ phone: true });
    await screen.findByText('Marcos Paz');
    fireEvent.click(screen.getByRole('button', { name: /^De baja/ }));
    expect(names()).toEqual(['Gustavo Ibáñez']);
    fireEvent.click(screen.getByRole('button', { name: /^Todas/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Buscar usuario' }));
    const sheet = await screen.findByRole('dialog', { name: 'Buscar usuario' });
    fireEvent.input(within(sheet).getByRole('searchbox'), { target: { value: 'marcos' } });
    fireEvent.click(within(sheet).getByRole('button', { name: /^Encargado/ }));
    expect(within(sheet).getByText('1 persona')).toBeTruthy();
    fireEvent.click(within(sheet).getByRole('button', { name: 'Ver' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    fireEvent.click(screen.getByRole('button', { name: /«marcos»/ }));
    expect(names()).toEqual(['Marcos Paz', 'pedro@example.com']);
    fireEvent.click(screen.getByRole('button', { name: /^Encargado/ }));
    expect(names()).toHaveLength(5);
  });

  it('02 · R3.1: «Sacar los filtros» de la hoja vuelve a todas y la cierra; el filtro de quienes no entraron se saca afuera', async () => {
    openPeople({ phone: true });
    await screen.findByText('Marcos Paz');
    fireEvent.click(screen.getByRole('button', { name: 'Buscar usuario' }));
    const sheet = await screen.findByRole('dialog', { name: 'Buscar usuario' });
    fireEvent.click(within(sheet).getByRole('button', { name: 'De baja' }));
    fireEvent.click(within(sheet).getByRole('button', { name: /^Todos los roles/ }));
    fireEvent.click(within(sheet).getByRole('button', { name: 'Sacar los filtros' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(names()).toHaveLength(5);
    fireEvent.click(screen.getByRole('button', { name: 'Buscar usuario' }));
    const again = await screen.findByRole('dialog', { name: 'Buscar usuario' });
    fireEvent.click(within(again).getByRole('button', { name: /Ver solo las que no entraron/ }));
    fireEvent.click(within(again).getByRole('button', { name: 'Ver' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(names()).toEqual(['pedro@example.com']);
    fireEvent.click(screen.getByRole('button', { name: /^Sin entrar aún/ }));
    expect(names()).toHaveLength(5);
  });

  it('si nadie coincide, «Sacar los filtros»', async () => {
    openPeople({ phone: true });
    await screen.findByText('Marcos Paz');
    fireEvent.click(screen.getByRole('button', { name: 'Buscar usuario' }));
    const sheet = await screen.findByRole('dialog', { name: 'Buscar usuario' });
    fireEvent.input(within(sheet).getByRole('searchbox'), { target: { value: 'marcos' } });
    fireEvent.click(within(sheet).getByRole('button', { name: 'Borrar' }));
    expect(within(sheet).getByText('5 personas')).toBeTruthy();
    fireEvent.input(within(sheet).getByRole('searchbox'), { target: { value: 'zzz' } });
    fireEvent.click(within(sheet).getByRole('button', { name: 'Ver' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.getByText('Nadie coincide')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Sacar los filtros' }));
    expect(names()).toHaveLength(5);
  });

  it('02 · R8.1: sin «Administrar roles», la hoja no filtra por rol', async () => {
    openPeople({ phone: true, without: ['roles.manage'] });
    await screen.findByText('Marcos Paz');
    fireEvent.click(screen.getByRole('button', { name: 'Buscar usuario' }));
    const sheet = await screen.findByRole('dialog', { name: 'Buscar usuario' });
    expect(within(sheet).queryByRole('button', { name: /^Todos los roles/ })).toBeNull();
  });
});
