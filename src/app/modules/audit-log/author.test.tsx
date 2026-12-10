// El autor en la pestaña Quién hizo qué: «vía IA» con el nombre de la IA junto a quien lo hizo
// (Zócalo 05 · E67), su filtro aparte, solo con la parte de conectar una IA (R7.4, E66, E69), y lo
// hecho sin conexión con sus dos horas (E57).
import type { AuditView } from '@ferrebress/shared/contracts/audit-log';
import { fireEvent, screen, waitFor } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { startKeyboard } from '../../testing/keyboard/start.ts';
import {
  detail,
  events,
  first,
  one,
  openAuditLog,
  page,
  rows,
} from '../../views/basic/audit-log/audit-test-kit.tsx';
import { keyShown } from '../../views/basic/kit.ts';
import { offerViaAiFilter } from './index.ts';

const localTime = (time: string) => new Date(`2026-10-28T${time}:00-03:00`).toISOString();
const byAi: AuditView = {
  ...(events[2] as AuditView),
  id: '2026:7',
  at: localTime('12:30'),
  via: { kind: 'ai', name: 'Claude' },
};
// Hecho a las 10:15 sin conexión; llegó a las 12:40.
const offline: AuditView = {
  ...(events[2] as AuditView),
  id: '2026:6',
  at: localTime('10:15'),
  arrivedAt: localTime('12:40'),
};
const chip = (name: RegExp) => screen.getByRole('button', { name }) as HTMLElement;

describe('Quién hizo qué: «vía IA» y lo hecho sin conexión', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    offerViaAiFilter(false);
  });

  it('Zócalo 05 · E67 y 05 · E67: lo que pidió una IA lleva «vía IA» con su nombre junto a quien lo hizo, en la lista y en el detalle', async () => {
    openAuditLog({ [first]: { body: page({ events: [byAi, ...events] }) } });
    await screen.findByText('25 acciones');
    const [row, plain] = rows() as [HTMLElement, HTMLElement];
    expect(row.textContent).toContain('Ana Gómez');
    expect(one('via', row)?.textContent).toBe('vía IA · Claude');
    expect(one('via', plain)).toBeNull();
    fireEvent.click(row);
    expect(detail()).toContain('Ana Gómezvía IA · Claude');
  });

  it('Zócalo 05 · R7.4, E69: sin la parte de conectar una IA no hay filtro «Vía IA», ni aparte ni en «Tipo»', async () => {
    openAuditLog();
    await screen.findByText('25 acciones');
    expect(screen.queryByRole('button', { name: /Vía IA/ })).toBeNull();
    fireEvent.click(chip(/Tipo/));
    expect(screen.queryByRole('option', { name: 'Vía IA' })).toBeNull();
  });

  it('Zócalo 05 · R7.4, E66, E69: con la parte de conectar una IA, el botón «Vía IA» (Alt I) pide solo lo que hizo una IA, junto con los otros filtros', async () => {
    offerViaAiFilter();
    const stop = startKeyboard();
    const amber = '/api/audit-log?page=1&size=20&tone=amber';
    const both = `${amber}&via=ai`;
    const server = openAuditLog({
      [amber]: { body: page({ total: 4, pages: 1 }) },
      [both]: { body: page({ events: [byAi], total: 1, pages: 1 }) },
    });
    await screen.findByText('25 acciones');
    fireEvent.click(chip(/Tipo/));
    expect(screen.queryByRole('option', { name: 'Vía IA' })).toBeNull();
    fireEvent.click(screen.getByRole('option', { name: 'Rechazos y sin confirmar' }));
    await screen.findByText('4 acciones');
    const viaAi = chip(/Vía IA/);
    expect(viaAi.getAttribute('aria-pressed')).toBe('false');
    expect(keyShown(viaAi)).toBe('I');
    fireEvent.click(viaAi);
    await screen.findByText('1 acción');
    expect(server.sent.at(-1)?.path).toBe(both);
    expect(chip(/Vía IA/).getAttribute('aria-pressed')).toBe('true');
    fireEvent.keyDown(window, { key: 'i', code: 'KeyI', altKey: true });
    await screen.findByText('4 acciones');
    expect(server.sent.at(-1)?.path).toBe(amber);
    expect(chip(/Vía IA/).getAttribute('aria-pressed')).toBe('false');
    stop();
  });

  it('Zócalo 05 · E57: lo hecho sin conexión a las 10:15 que llegó a las 12:40 lleva la marca y las dos horas', async () => {
    openAuditLog({ [first]: { body: page({ events: [offline, ...events] }) } });
    await screen.findByText('25 acciones');
    const row = rows()[0] as HTMLElement;
    expect(row.textContent).toContain('10:15');
    expect(one('note', row)?.textContent).toBe('Hecho sin conexión');
    fireEvent.click(row);
    await waitFor(() =>
      expect(detail()).toContain('10:15 · Hecho sin conexión · llegó a las 12:40'),
    );
  });
});
