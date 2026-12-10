// Lo que comparten las pruebas de Quién hizo qué: acciones inventadas (correos @example.com) y la
// pestaña montada con un servidor de mentira, en la computadora o en el celular.
import type { AuditPage, AuditView } from '@ferrebress/shared/contracts/audit-log';
import { act, render } from '@testing-library/preact';
import { vi } from 'vitest';
import { realtime, type TopicHandler } from '../../../platform/realtime/channel.ts';
import { syncServerTime } from '../../../platform/server/clock.ts';
import { fakeServer, type Reply } from '../../../testing/fake-server.ts';
import { narrowOnly, stubMedia } from '../../../testing/media.ts';
import { Toasts } from '../ui/toast/Toast.tsx';
import { AuditLog } from './AuditLog.tsx';

export const now = Date.parse('2026-10-28T15:00:00Z');
const at = (time: string, day = '2026-10-28') => new Date(`${day}T${time}:00-03:00`).toISOString();
export const ana = { kind: 'person' as const, id: 'ana', name: 'Ana Gómez' };
export const martin = {
  kind: 'person' as const,
  id: 'martin',
  name: 'Martín',
  today: 'Martín Sosa',
};

const base = (
  id: string,
  time: string,
  type: string,
  more: Partial<AuditView> = {},
): AuditView => ({
  id,
  at: at(time),
  type,
  tone: 'plain',
  actor: ana,
  targets: [],
  changes: {},
  data: {},
  device: { phone: false, browser: 'chrome', os: 'windows', name: 'Caja 2' },
  ipAddress: '190.0.0.1',
  ...more,
});

export const events: AuditView[] = [
  base('2026:5', '11:52', 'user.roles-changed', {
    tone: 'red',
    targets: [martin],
    changes: { roles: { before: ['Cajero', 'Encargado'], after: ['Encargado'] } },
  }),
  base('2026:4', '11:31', 'sign-in.rejected', {
    tone: 'amber',
    actor: { kind: 'outsider', email: '<b>jefe</b>@example.com' },
    data: { reason: 'unknown' },
    device: { phone: true, os: 'android' },
  }),
  base('2026:3', '11:02', 'role.changed', {
    targets: [{ kind: 'role', id: 'r1', name: 'Encargado' }],
    changes: {
      permissions: { before: ['users.view', 'viejo.permiso'], after: [] },
      description: { before: null, after: 'Para el turno' },
      otra: { before: 'a', after: 'b' },
    },
    truncated: true,
  }),
  base('2026:2', '09:40', 'sign-in.offline-rejected', {
    tone: 'amber',
    actor: martin,
    deviceTime: at('08:55'),
    arrivedAt: at('09:40'),
  }),
  {
    ...base('2026:1', '19:00', 'session.ended', {
      actor: { kind: 'system' },
      data: { reason: 'idle' },
      targets: [
        { kind: 'person', id: 'pedro', today: 'Pedro' },
        { kind: 'person', id: 'nadie' },
      ],
    }),
    at: at('19:00', '2026-10-27'),
  },
];
delete (events[4] as Partial<AuditView>).device;
delete (events[4] as Partial<AuditView>).ipAddress;

export const page = (more: Partial<AuditPage> = {}): AuditPage => ({
  today: '2026-10-28',
  latest: '2025:0.2026:5',
  withToday: true,
  total: 25,
  page: 1,
  pages: 2,
  days: { '2026-10-28': 4, '2026-10-27': 21 },
  events,
  summary: { total: 4, amber: 2, red: 1 },
  strip: [
    { id: '2026:2', at: 9 * 3600 + 40 * 60, tone: 'amber' },
    { id: '2026:5', at: 11 * 3600 + 52 * 60, tone: 'red' },
  ],
  ...more,
});

export const people = {
  people: [
    { id: 'ana', name: 'Ana Gómez', email: 'ana@example.com', state: 'active' },
    { id: 'martin', name: 'Martín Sosa', email: 'martin@example.com', state: 'active' },
    { id: 'lucia', name: 'Lucía', email: 'lucia@example.com', state: 'deactivated' },
    { id: 'camila', name: 'Camila', state: 'deleted' },
  ],
};

export const first = '/api/audit-log?page=1&size=20&summary=1&strip=1';
export const firstPhone = '/api/audit-log?page=1&size=10&summary=1';

// El canal de mentira: quién escucha el tema de «Actualizar solo» y cómo mandarle un aviso.
function fakeChannel() {
  const listening = new Map<TopicHandler, string>();
  vi.spyOn(realtime, 'want').mockImplementation((token, handler) => {
    listening.set(handler, token);
    return () => void listening.delete(handler);
  });
  return {
    listening: () => [...listening.values()],
    notice: (data: object = {}) =>
      act(() => {
        for (const handler of [...listening.keys()]) handler.onEvent(data);
      }),
    refuse: (code: string) =>
      act(() => {
        for (const handler of [...listening.keys()]) handler.onRefused?.(code);
      }),
  };
}

// `phone`: como en lo angosto, de a 10 y con el detalle en una hoja.
export function openAuditLog(routes: Record<string, Reply | Reply[]> = {}, phone = false) {
  const channel = fakeChannel();
  syncServerTime(now);
  stubMedia((query) => phone && narrowOnly(query));
  const server = fakeServer({
    '/api/audit-log/people': { body: people },
    [first]: { body: page() },
    [firstPhone]: { body: (({ strip: _strip, ...rest }) => rest)(page()) },
    ...routes,
  });
  render(
    <>
      <div id="app" data-layer="">
        <AuditLog />
      </div>
      <Toasts />
    </>,
  );
  return { ...server, ...channel };
}

export const rows = () => [...document.querySelectorAll<HTMLElement>('.audit-row')];
export const detail = () => document.querySelector('.audit-detail-body')?.textContent ?? '';

// La lista de acciones, que se desplaza.
export const ledger = () => document.querySelector('.audit-ledger') as HTMLElement;

// Las partes de la pantalla que las pruebas miran y que no tienen rol ni texto propio: solo este
// conductor sabe cómo están armadas (ADR-019).
const parts = {
  screen: '.audit',
  strip: '.audit-strip',
  pager: '.audit-pager',
  detail: '.audit-detail',
  detailBody: '.audit-detail-body',
  dayTitle: '.audit-day h2',
  icon: '.audit-icon',
  note: '.audit-note',
  via: '.audit-via',
  nestedBold: '.audit-row b b',
  person: '.audit-person',
  outsider: '.audit-outsider',
  newRow: '.audit-row[data-new]',
  selectedRow: '.audit-row[aria-selected="true"]',
  markableRow: '.audit-row[data-mark]',
  number: '.audit-number',
  newTick: '.audit-tick[data-new]',
  pageButton: '[data-page]',
  pickDates: '.audit-pick-dates',
  scrim: '.sheet-scrim',
  tape: '.tape',
  verticalTape: '.tape.vertical',
  tapeClose: '.tape [data-close]',
  subtitle: '.tape-subtitle',
  rail: '.audit-rail',
  activeLine: '.tape-line.on',
  lane: '.tape-lane',
  dot: '.tape-dot',
  offDot: '.tape-dot.off',
  board: '.tape-board',
  track: '.tape-track',
  tapeDay: '.tape-day',
} as const;
type Part = keyof typeof parts;

export const one = (name: Part, root: ParentNode = document) =>
  root.querySelector<HTMLElement>(parts[name]);
export const all = (name: Part, root: ParentNode = document) => [
  ...root.querySelectorAll<HTMLElement>(parts[name]),
];
// El renglón de una acción, por su id.
export const rowById = (id: string) =>
  document.querySelector<HTMLElement>(`.audit-row[data-id="${CSS.escape(id)}"]`);
