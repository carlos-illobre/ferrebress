// Los filtros de Quién hizo qué (05 · R4.5, R4.9): por persona, por fecha y por tipo, combinados, y
// los números del resumen que filtran.
import { fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { held } from '../../testing/fake-server.ts';
import { startKeyboard } from '../../testing/keyboard/start.ts';
import { all, one, openAuditLog, page, rows } from '../../views/basic/audit-log/audit-test-kit.tsx';
import { keyShown } from '../../views/basic/kit.ts';

const chip = (name: RegExp) => screen.getByRole('button', { name }) as HTMLElement;
// Un botón de la fecha (R4.5: Hoy, Ayer, Esta semana, Este mes y Elegir) y si está elegido.
const dateOn = (name: string | RegExp) =>
  chip(typeof name === 'string' ? new RegExp(`^${name}$`) : name).getAttribute('aria-pressed');

describe('los filtros de Quién hizo qué', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('audit-log-E33: tocar un nombre, una o dos veces, elige la acción y no filtra', async () => {
    const server = openAuditLog();
    await screen.findByText('25 acciones');
    const sent = server.sent.length;
    const name = one('person', rows()[2] as HTMLElement) as HTMLElement;
    fireEvent.click(name);
    fireEvent.dblClick(name);
    expect(rows()[2]?.getAttribute('aria-selected')).toBe('true');
    expect(screen.queryByRole('button', { name: 'Ana Gómez' })).toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(server.sent).toHaveLength(sent);
  });

  it('audit-log-E23, E31: «Hecho por» y «Hecho a» filtran, combinados, desde la página 1', async () => {
    const server = openAuditLog({
      '/api/audit-log?page=1&size=20&by=ana': { body: page({ total: 3, pages: 1 }) },
      '/api/audit-log?page=1&size=20&by=ana&to=martin': { body: page({ total: 1, pages: 1 }) },
    });
    await screen.findByText('25 acciones');
    fireEvent.click(chip(/Hecho por/));
    fireEvent.click(screen.getByRole('option', { name: /^Ana Gómez/ }));
    await screen.findByText('3 acciones');
    fireEvent.click(chip(/Hecho a/));
    fireEvent.click(screen.getByRole('option', { name: /^Martín Sosa/ }));
    await screen.findByText('1 acción');
    expect(server.sent.at(-1)?.path).toBe('/api/audit-log?page=1&size=20&by=ana&to=martin');
    expect(chip(/Hecho por/).textContent).toContain('Ana Gómez');
    expect(chip(/Hecho a/).textContent).toContain('Martín Sosa');
  });

  it('si se cambia el filtro antes de que llegue la respuesta, vale la del último', async () => {
    const late = held({ body: page({ total: 3, pages: 1 }) });
    openAuditLog({
      '/api/audit-log?page=1&size=20&by=ana': late.reply,
      '/api/audit-log?page=1&size=20&by=martin': { body: page({ total: 1, pages: 1 }) },
    });
    await screen.findByText('25 acciones');
    fireEvent.click(chip(/Hecho por/));
    fireEvent.click(screen.getByRole('option', { name: /^Ana Gómez/ }));
    fireEvent.click(chip(/Hecho por/));
    fireEvent.click(screen.getByRole('option', { name: /^Martín Sosa/ }));
    await screen.findByText('1 acción');
    late.release();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(screen.getByText('1 acción')).toBeTruthy();
    expect(chip(/Hecho por/).textContent).toContain('Martín Sosa');
  });

  it('audit-log-E35: con el teclado se llega a cada filtro, a las páginas y a cada fila', async () => {
    const stop = startKeyboard();
    openAuditLog();
    await screen.findByText('25 acciones');
    for (const [letter, name] of [
      ['P', /Hecho por/],
      ['A', /Hecho a/],
      ['T', /Tipo/],
    ] as const) {
      expect(keyShown(chip(name))).toBe(letter);
      fireEvent.keyDown(window, { key: letter.toLowerCase(), code: `Key${letter}`, altKey: true });
      expect(chip(name).getAttribute('aria-expanded')).toBe('true');
    }
    // La fecha va en botones: Alt + F abre el desde y el hasta.
    expect(keyShown(chip(/Elegir/))).toBe('F');
    fireEvent.keyDown(window, { key: 'f', code: 'KeyF', altKey: true });
    expect(dateOn(/Elegir/)).toBe('true');
    expect(one('pickDates')).toBeTruthy();
    stop();
    const pages = all('pageButton').map((one) => one.dataset.page);
    expect(pages.sort()).toEqual(['next', 'previous']);
    expect(all('markableRow')).toHaveLength(5);
  });

  it('audit-log-E19: anterior y siguiente; en la primera, «anterior» apagado', async () => {
    const server = openAuditLog({
      '/api/audit-log?page=2&size=20': { body: page({ page: 2 }) },
      '/api/audit-log?page=1&size=20': { body: page() },
    });
    await screen.findByText('página 1 de 2');
    expect((screen.getByRole('button', { name: 'Anterior' }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    await screen.findByText('página 2 de 2');
    expect((screen.getByRole('button', { name: 'Siguiente' }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Anterior' }));
    await screen.findByText('página 1 de 2');
    expect(server.sent.map((one) => one.path)).toContain('/api/audit-log?page=2&size=20');
  });

  it('audit-log-E35c, R4.9: los números del resumen filtran en su período, y tocar de nuevo saca el filtro', async () => {
    const amber = '/api/audit-log?page=1&size=20&range=today&tone=amber&summary=1&strip=1';
    const today = '/api/audit-log?page=1&size=20&range=today';
    const red = '/api/audit-log?page=1&size=20&range=today&tone=red';
    const server = openAuditLog({
      [amber]: { body: page({ total: 2, pages: 1 }) },
      [today]: { body: page({ total: 4, pages: 1 }) },
      [red]: { body: page({ total: 1, pages: 1 }) },
    });
    const refused = await screen.findByRole('button', { name: /Rechazos/ });
    fireEvent.click(refused);
    await screen.findByText('2 acciones');
    expect(refused.getAttribute('aria-pressed')).toBe('true');
    expect(chip(/Tipo/).textContent).toContain('Rechazos y sin confirmar');
    expect(dateOn('Hoy')).toBe('true');
    fireEvent.click(refused);
    await screen.findByText('4 acciones');
    fireEvent.click(screen.getByRole('button', { name: /Borró o sacó algo/ }));
    await screen.findByText('1 acción');
    fireEvent.click(one('number') as HTMLElement);
    await waitFor(() => expect(server.sent.at(-1)?.path).toBe(today));
  });

  it('audit-log-E25, E27, E28, E29, E30: los filtros, combinados, con las personas dadas de baja y borradas; si no hay nada, sacarlos', async () => {
    const yesterday = '/api/audit-log?page=1&size=20&range=yesterday&summary=1&strip=1';
    const roles = '/api/audit-log?page=1&size=20&range=yesterday&group=roles';
    const renamed = '/api/audit-log?page=1&size=20&range=yesterday&type=user.renamed';
    const nobody = '/api/audit-log?page=1&size=20&by=camila&range=yesterday&type=user.renamed';
    const server = openAuditLog({
      [yesterday]: { body: page() },
      [roles]: { body: page() },
      [renamed]: { body: page() },
      [nobody]: { body: page({ total: 0, pages: 1, events: [], days: {} }) },
      '/api/audit-log?page=1&size=20&summary=1&strip=1': { body: page() },
    });
    await screen.findByText('25 acciones');
    fireEvent.click(chip(/^Ayer$/));
    await waitFor(() => expect(dateOn('Ayer')).toBe('true'));
    expect(server.sent.at(-1)?.path).toBe(yesterday);
    fireEvent.click(chip(/Tipo/));
    fireEvent.click(screen.getByRole('option', { name: 'Roles' }));
    await waitFor(() => expect(chip(/Tipo/).textContent).toContain('Roles'));
    expect(server.sent.at(-1)?.path).toBe(roles);
    fireEvent.click(chip(/Tipo/));
    fireEvent.click(screen.getByRole('option', { name: 'Cambió el nombre de alguien' }));
    await waitFor(() => expect(chip(/Tipo/).textContent).toContain('Cambió el nombre'));
    expect(server.sent.at(-1)?.path).toBe(renamed);
    fireEvent.click(chip(/Hecho por/));
    expect(screen.getByRole('option', { name: /Lucía \(dada de baja\)/ })).toBeTruthy();
    expect(screen.getByRole('option', { name: 'Camila (borrada)' })).toBeTruthy();
    fireEvent.click(screen.getByRole('option', { name: 'Camila (borrada)' }));
    await screen.findByText('No hay acciones con esos filtros.');
    const clear = screen.getAllByRole('button', { name: /Sacar los filtros/ });
    fireEvent.click(clear.at(-1) as HTMLElement);
    await waitFor(() =>
      expect(server.sent.at(-1)?.path).toBe('/api/audit-log?page=1&size=20&summary=1&strip=1'),
    );
  });

  it('las opciones de cada filtro: todos, el sistema, alguien sin entrar y los días a mano', async () => {
    const days =
      '/api/audit-log?page=1&size=20&from=2026-10-20&until=2026-10-28&tone=red&summary=1&strip=1';
    const server = openAuditLog({
      '/api/audit-log?page=1&size=20&by=system': { body: page() },
      '/api/audit-log?page=1&size=20&by=outsider': { body: page() },
      '/api/audit-log?page=1&size=20': { body: page() },
      '/api/audit-log?page=1&size=20&tone=red': { body: page() },
      [days]: { body: page() },
    });
    await screen.findByText('25 acciones');
    for (const [filter, option, path] of [
      [/Hecho por/, 'El sistema', '/api/audit-log?page=1&size=20&by=system'],
      [/Hecho por/, 'Alguien sin entrar', '/api/audit-log?page=1&size=20&by=outsider'],
      [/Hecho por/, 'Todos', '/api/audit-log?page=1&size=20'],
      [/Tipo/, 'Lo que borra o saca', '/api/audit-log?page=1&size=20&tone=red'],
    ] as const) {
      fireEvent.click(chip(filter));
      fireEvent.click(screen.getByRole('option', { name: option }));
      await waitFor(() => expect(chip(filter).textContent).toContain(option));
      expect(server.sent.at(-1)?.path).toBe(path);
    }
    expect(chip(/Hecho por/).textContent).toContain('Todos');
    fireEvent.click(chip(/Elegir/));
    const form = one('pickDates') as HTMLFormElement;
    const [from, until] = within(form).getAllByDisplayValue('2026-10-28');
    fireEvent.input(from as HTMLElement, { target: { value: '2026-10-20' } });
    fireEvent.input(until as HTMLElement, { target: { value: '2026-10-28' } });
    fireEvent.submit(form);
    await waitFor(() => expect(server.sent.at(-1)?.path).toBe(days));
    expect(one('pickDates')).toBeNull();
    // Con días elegidos a mano, «Elegir» va elegido y ningún atajo.
    expect(dateOn(/Elegir/)).toBe('true');
    expect(dateOn('Hoy')).toBe('false');
    // Cerrar sin elegir.
    fireEvent.click(chip(/Hecho a/));
    fireEvent.click(screen.getByRole('button', { name: /Cerrar/ }));
    expect(screen.queryByRole('listbox', { name: 'Hecho a' })).toBeNull();
  });
});
