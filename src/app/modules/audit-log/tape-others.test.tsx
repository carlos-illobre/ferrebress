// La cinta del celular con muchas personas (05 · R4.11, E63): las seis con más acciones y «Otras N», que
// se abre y se vuelve a juntar. Corre con las dos vistas.
import type { AuditDay } from '@ferrebress/shared/contracts/audit-log';
import { fireEvent, screen, waitFor } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { all, events, openAuditLog } from '../../views/basic/audit-log/audit-test-kit.tsx';

// Diez personas: la primera con diez acciones, la segunda con nueve, y así.
const busy = Array.from({ length: 10 }, (_, person) =>
  Array.from({ length: 10 - person }, (_, n) => ({
    ...(events[3] as (typeof events)[number]),
    id: `2026:${person}-${n}`,
    at: `2026-10-28T1${person % 10}:${String(10 + n).padStart(2, '0')}:00.000Z`,
    tone: 'plain' as const,
    targets: [],
    actor: { kind: 'person' as const, id: `p${person}`, name: `Persona ${person}` },
  })),
).flat();
const day: AuditDay = {
  date: '2026-10-28',
  today: '2026-10-28',
  week: [{ date: '2026-10-28', total: busy.length, amber: 0, red: 0 }],
  events: busy,
};
const names = () => all('lane').map((lane) => lane.textContent?.match(/Persona \d|Otras \d/)?.[0]);
const lane = (name: RegExp) => screen.getByRole('button', { name }) as HTMLElement;

async function openPhoneTape() {
  openAuditLog({ '/api/audit-log/day?date=2026-10-28': { body: day } }, true);
  const see = (await screen.findByRole('button', { name: /Ver el día/ })) as HTMLButtonElement;
  await waitFor(() => expect(see.disabled).toBe(false));
  fireEvent.click(see);
  await waitFor(() => expect(all('lane')).toHaveLength(7));
}

describe('la cinta del celular con muchas personas', () => {
  it('audit-log-E63: las seis con más acciones y «Otras 4»; tocarla las separa y de nuevo las junta', async () => {
    await openPhoneTape();
    const six = [0, 1, 2, 3, 4, 5].map((n) => `Persona ${n}`);
    expect(names()).toEqual([...six, 'Otras 4']);
    expect(lane(/Otras 4/).getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(lane(/Otras 4/));
    expect(names()).toEqual([...six, 'Otras 4', ...[6, 7, 8, 9].map((n) => `Persona ${n}`)]);
    expect(lane(/Otras 4/).getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(lane(/Otras 4/));
    expect(names()).toEqual([...six, 'Otras 4']);
  });

  it('audit-log-R4.11: aislar vale también para una persona de «Otras»', async () => {
    await openPhoneTape();
    fireEvent.click(lane(/Otras 4/));
    fireEvent.click(lane(/Persona 9/));
    expect(lane(/Persona 9/).getAttribute('aria-pressed')).toBe('true');
    // Juntadas de nuevo, sigue aislada: se ve solo lo suyo.
    fireEvent.click(lane(/Otras 4/));
    expect(all('offDot')).toHaveLength(busy.length - 1);
  });
});
