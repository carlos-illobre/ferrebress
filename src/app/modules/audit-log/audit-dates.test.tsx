// La fecha de Quién hizo qué en botones juntos (05 · R4.5; maqueta, «segmented period»): Hoy, Ayer, Esta
// semana, Este mes y Elegir, a la vista en la computadora y en la hoja de «Fecha» en el celular.
import { fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { first, one, openAuditLog, page } from '../../views/basic/audit-log/audit-test-kit.tsx';

const button = (name: RegExp) => screen.getByRole('button', { name }) as HTMLElement;
const pressed = (name: RegExp) => button(name).getAttribute('aria-pressed');

describe('la fecha en botones', () => {
  it('audit-log-R4.5, R4.2: al abrir ninguna va elegida; tocar la elegida saca la fecha', async () => {
    const week = '/api/audit-log?page=1&size=20&range=week&summary=1&strip=1';
    const server = openAuditLog({ [week]: { body: page() } });
    await screen.findByText('25 acciones');
    for (const name of [/^Hoy$/, /^Ayer$/, /^Esta semana$/, /^Este mes$/, /Elegir/])
      expect(pressed(name)).toBe('false');
    fireEvent.click(button(/^Esta semana$/));
    await waitFor(() => expect(server.sent.at(-1)?.path).toBe(week));
    expect(pressed(/^Esta semana$/)).toBe('true');
    fireEvent.click(button(/^Esta semana$/));
    await waitFor(() => expect(server.sent.at(-1)?.path).toBe(first));
    expect(pressed(/^Esta semana$/)).toBe('false');
  });

  it('audit-log-R4.5: «Elegir» abre el desde y el hasta, y tocarlo de nuevo los cierra sin pedir nada', async () => {
    const server = openAuditLog();
    await screen.findByText('25 acciones');
    const sent = server.sent.length;
    fireEvent.click(button(/Elegir/));
    expect(one('pickDates')).toBeTruthy();
    expect(pressed(/Elegir/)).toBe('true');
    fireEvent.click(button(/Elegir/));
    expect(one('pickDates')).toBeNull();
    expect(pressed(/Elegir/)).toBe('false');
    expect(server.sent).toHaveLength(sent);
  });

  it('audit-log-R4.5: en el celular, la hoja de «Fecha» tiene los botones y se cierra al elegir', async () => {
    const week = '/api/audit-log?page=1&size=10&range=week&summary=1';
    const days = '/api/audit-log?page=1&size=10&from=2026-10-20&until=2026-10-28&summary=1';
    const server = openAuditLog({ [week]: { body: page() }, [days]: { body: page() } }, true);
    await screen.findByText('25 acciones');
    const dates = () => button(/Fecha/);
    expect(dates().textContent).toContain('Todo');
    expect(screen.queryByRole('button', { name: /^Hoy$/ })).toBeNull();
    // Tocar la caja de nuevo cierra la hoja sin elegir.
    fireEvent.click(dates());
    expect(dates().getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(dates());
    expect(dates().getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(dates());
    fireEvent.click(button(/^Esta semana$/));
    await waitFor(() => expect(server.sent.at(-1)?.path).toBe(week));
    expect(dates().getAttribute('aria-expanded')).toBe('false');
    expect(dates().textContent).toContain('Esta semana');
    fireEvent.click(dates());
    fireEvent.click(button(/Elegir/));
    const form = one('pickDates') as HTMLFormElement;
    const [from] = within(form).getAllByDisplayValue('2026-10-28');
    fireEvent.input(from as HTMLElement, { target: { value: '2026-10-20' } });
    fireEvent.submit(form);
    await waitFor(() => expect(server.sent.at(-1)?.path).toBe(days));
    expect(dates().getAttribute('aria-expanded')).toBe('false');
    expect(dates().textContent).toContain('2026-10-20 – 2026-10-28');
  });
});
