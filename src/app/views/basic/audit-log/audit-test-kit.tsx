// El conductor de Quién hizo qué en la vista básica (ADR-019): la pestaña montada con el servidor de
// mentira y cómo está armado su HTML. Los datos y el montaje son los de todas las vistas.
import { mountAuditLog, partsOf } from '../../../modules/audit-log/scenario-kit.tsx';
import type { Reply } from '../../../testing/fake-server.ts';
import { Toasts } from '../ui/toast/Toast.tsx';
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
export const openAuditLog = (routes: Record<string, Reply | Reply[]> = {}, phone = false) =>
  mountAuditLog(
    <>
      <div id="app" data-layer="">
        <AuditLog />
      </div>
      <Toasts />
    </>,
    routes,
    phone,
  );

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

export const { one, all, rowById } = partsOf<Part>(
  parts,
  (id) => `.audit-row[data-id="${CSS.escape(id)}"]`,
);
