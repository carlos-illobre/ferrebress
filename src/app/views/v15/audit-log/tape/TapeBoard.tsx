// El tablero de la cinta (R4.11; maqueta 1.5, desktop/audit-tape «tape-main»): a la izquierda una fila
// por persona con cuántas acciones hizo, que se toca para aislarla; a la derecha sus carriles, con un
// punto por acción que lleva el cabezal ahí, la línea recta de quién a quién (la del cabezal, resaltada)
// y el cabezal. En el celular el tiempo va hacia abajo: las filas son columnas.
import type { AuditView } from '@ferrebress/shared/contracts/audit-log';
import {
  initials,
  lanesFor,
  type TapeBoardProps,
  tapeDragging,
  tapeGeometry,
  tapeLinks,
  texts,
  timeOf,
  visibleOf,
} from '../../../../modules/audit-log/model.ts';
import { privateProps } from '../../../../platform/view/private.ts';
import './board.css';

type Props = TapeBoardProps;

function Names({ lanes, isolated, isolate }: Pick<Props, 'lanes' | 'isolated' | 'isolate'>) {
  return (
    <div class="lanes-names">
      {lanes.map((lane) => (
        <button
          key={lane.id}
          type="button"
          class={`lane-name${isolated === lane.id ? ' is-iso' : ''}`}
          aria-label={texts.isolate(lane.name)}
          aria-pressed={isolated === lane.id}
          // Con alguien aislado, Escape primero lo suelta (R4.11).
          data-close={isolated === lane.id ? '' : undefined}
          data-mark=""
          {...privateProps()}
          onClick={() => isolate(lane.id)}
        >
          <span class="avatar">{initials(lane.name)}</span>
          <span class="ln-txt">
            <b>{lane.name}</b>
            <small>{texts.actions(lane.made)}</small>
          </span>
        </button>
      ))}
    </div>
  );
}

// Lo que la marca del cabezal y lo que apaga el aislar, sobre el color de su acción.
const looks = (event: AuditView, head: boolean, shown: boolean) =>
  `${event.tone}${head ? ' is-head' : ''}${shown ? '' : ' is-dim'}`;

export function TapeBoard(props: Props) {
  const { events, lanes, current, vertical } = props;
  const { where, lane } = tapeGeometry(events, lanes);
  const shown = new Set(visibleOf(events, props.isolated).map((event) => event.id));
  // En un lienzo de 1000 × 1000: el tiempo a lo largo y las filas a lo ancho.
  const at = (time: number, row: number) =>
    vertical ? `${row * 1000} ${time * 1000}` : `${time * 1000} ${row * 1000}`;
  return (
    <div
      class={`tape-main${props.isolated ? ' is-isolated' : ''}`}
      style={{ '--lanes': lanes.length }}
    >
      <Names lanes={lanes} isolated={props.isolated} isolate={props.isolate} />
      <div class="lanes" {...tapeDragging(props, where)}>
        {lanes.map((one) => (
          <span key={one.id} class="lane" aria-hidden="true" />
        ))}
        <svg class="links" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
          {tapeLinks(events).map(({ key, event, from, to }) => (
            <path
              key={key}
              class={`link-a ${looks(event, current?.id === event.id, shown.has(event.id))}`}
              d={`M${at(where(event), lane(from))} L${at(where(event), lane(to))}`}
            />
          ))}
        </svg>
        {events.map((event) => (
          <button
            key={event.id}
            type="button"
            class={`dot-a ${looks(event, current?.id === event.id, shown.has(event.id))}`}
            style={{ '--at': where(event), '--lane': lane(lanesFor(event).from) }}
            aria-label={timeOf(event.at)}
            onClick={() => props.move(event.id)}
          />
        ))}
        {current && <div class="head" style={{ '--at': where(current) }} aria-hidden="true" />}
      </div>
    </div>
  );
}
