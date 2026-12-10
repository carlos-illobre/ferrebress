// El conductor de Quién hizo qué en la 1.5 (ADR-019, ADR-026): la pestaña montada con el servidor de
// mentira y cómo está armado su HTML. Las pruebas de los escenarios son las de la vista básica: el
// proyecto app-v15 de vitest cambia el conductor básico por este (src/app/vitest.v15.config.ts).
import { mountAuditLog, partsOf } from '../../../modules/audit-log/scenario-kit.tsx';
import type { Reply } from '../../../testing/fake-server.ts';
import { AuditLog } from './AuditLog.tsx';

export {
  ana,
  events,
  first,
  firstPhone,
  martin,
  now,
  page,
  people,
} from '../../../modules/audit-log/scenario-kit.tsx';

// `phone`: como en lo angosto, de a 10 y con el detalle en una hoja.
export function openAuditLog(routes: Record<string, Reply | Reply[]> = {}, phone = false) {
  return mountAuditLog(
    <div id="app" data-layer="">
      <AuditLog />
    </div>,
    routes,
    phone,
  );
}

const parts = {
  screen: '.audit',
  ledger: '.log-days',
  strip: '.strip',
  pager: '.pager',
  detail: '.detail-pane',
  detailBody: '.dp',
  dayTitle: '.log-day h2',
  icon: '.type-ico',
  note: '.offline-note',
  via: '.via-ai',
  nestedBold: '.log-row b b',
  person: '.who:not(.is-outsider)',
  outsider: '.who.is-outsider',
  newRow: '.log-row[data-new]',
  selectedRow: '.log-row[aria-selected="true"]',
  markableRow: '.log-row[data-mark]',
  number: '.stat',
  newTick: '.strip-track i[data-new]',
  pageButton: '[data-page]',
  pickDates: '.custom-dates',
  scrim: '.sheet-backdrop',
  tape: '.tape-layer',
  verticalTape: '.tape-layer.vertical',
  tapeClose: '.tape-layer [data-close]',
  subtitle: '.subtitle',
  rail: '.strip-track',
  activeLine: '.link-a.is-head',
  lane: '.lane-name',
  dot: '.dot-a',
  offDot: '.dot-a.is-dim',
  board: '.tape-main',
  track: '.lanes',
  tapeDay: '.wday',
} as const;
type Part = keyof typeof parts;

export const { one, all, rowById } = partsOf<Part>(
  parts,
  (id) => `.log-row[data-id="${CSS.escape(id)}"]`,
);
export const rows = () => all('markableRow');
export const detail = () => one('detailBody')?.textContent ?? '';
// La lista de acciones, que se desplaza.
export const ledger = () => one('ledger') as HTMLElement;
