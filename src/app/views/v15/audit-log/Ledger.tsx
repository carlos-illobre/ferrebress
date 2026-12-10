// La lista (R4.2 a R4.4; maqueta 1.5, desktop/audit-log «log-wrap»): las columnas Hora, Quién y Qué
// pasó, de la más nueva a la más vieja, agrupada por día con su cantidad; cada acción con el ícono de
// su tipo, la hora (y la fecha si no es de hoy), quién, qué pasó y el dispositivo, con su color, y la
// marca de lo hecho sin conexión (E09). Recorrerla con el teclado cambia el detalle (E35d). Abajo,
// «47 acciones · página 1 de 3» con anterior y siguiente.
import { useRef } from 'preact/hooks';
import {
  type RowLines,
  texts,
  useAuditLogContext,
  useLedgerScroll,
} from '../../../modules/audit-log/model.ts';
import { useMarkedId } from '../../../platform/view/page.ts';
import { Icon } from '../ui/icon/Icon.tsx';
import { Author, TypeIcon, Words } from './Pieces.tsx';
import './ledger.css';

function Row({ row }: { row: RowLines }) {
  const log = useAuditLogContext();
  const { event, device, note } = row;
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Espacio y Enter sobre el renglón los maneja la navegación del teclado (ADR-019), no la vista.
    <div
      role="option"
      tabIndex={-1}
      aria-selected={log.selected === event.id}
      class={`log-row audit-${event.tone}`}
      data-mark=""
      data-id={event.id}
      data-new={log.fresh.has(event.id) ? '' : undefined}
      onClick={() => log.select(event.id)}
    >
      <TypeIcon event={event} icon={row.icon} />
      <span class="when num">
        {row.time}
        {row.date && <span class="t-detail">{row.date}</span>}
      </span>
      <span class="by">
        <Author actor={event.actor} via={row.via} />
      </span>
      <Words said={row.said} />
      <span class="dev">
        {device && <Icon name={device.phone ? 'smartphone' : 'monitor'} size="small" />}
        {note && (
          <span class="pill urgent offline-note">
            <Icon name="cloud-off" size="small" />
            {note}
          </span>
        )}
      </span>
    </div>
  );
}

export function Ledger() {
  const log = useAuditLogContext();
  useMarkedId(log.select);
  // vista: la lista, para saber si está arriba de todo.
  const list = useRef<HTMLDivElement>(null);
  useLedgerScroll(list);
  return (
    <div class="log-wrap">
      <div class="log-head" aria-hidden="true">
        <span />
        <span>{texts.time}</span>
        <span>{texts.who}</span>
        <span>{texts.what}</span>
      </div>
      <div class="log-days" role="listbox" aria-label={texts.title} ref={list}>
        {log.days.map((day) => (
          <section key={day.date} class="log-day">
            <h2 class="t-label">
              <span>{day.title}</span>
              <span class="t-detail">{day.count}</span>
            </h2>
            {day.rows.map((row) => (
              <Row key={row.event.id} row={row} />
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}

function Turn({ to, disabled }: { to: 'previous' | 'next'; disabled: boolean }) {
  const log = useAuditLogContext();
  const page = log.pager?.page as number;
  return (
    <button
      type="button"
      class="btn btn-secondary btn-small"
      aria-label={texts[to]}
      data-page={to}
      disabled={disabled}
      onClick={() => log.goTo(to === 'next' ? page + 1 : page - 1)}
    >
      {to === 'previous' && <Icon name="chevron-left" size="small" />}
      <span class="pg-word">{texts[to]}</span>
      {to === 'next' && <Icon name="chevron-right" size="small" />}
    </button>
  );
}

export function Pager() {
  const { pager } = useAuditLogContext();
  if (!pager) return null;
  return (
    <nav class="pager" aria-label={pager.of}>
      <span class="pg-total t-detail">
        <span>{pager.total}</span>
        {' · '}
        <span>{pager.of}</span>
      </span>
      <Turn to="previous" disabled={pager.first} />
      <Turn to="next" disabled={pager.last} />
    </nav>
  );
}
