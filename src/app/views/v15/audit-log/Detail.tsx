// El detalle de una acción (R4.7; maqueta 1.5, desktop/audit-log «detail-pane»): su tipo arriba, qué
// pasó, cuándo y quién, a quién, qué cambió (lo tapado, «$ •••») y desde dónde. En la computadora va
// fijo al costado de la lista; en el celular, en una hoja (AuditLog.tsx). La cinta usa el mismo cuerpo
// como subtítulo.
import { type DetailLines, texts } from '../../../modules/audit-log/model.ts';
import { privateProps } from '../../../platform/view/private.ts';
import { Hidden } from '../ui/hidden/Hidden.tsx';
import { Author, Person, TypeIcon, Words } from './Pieces.tsx';
import './detail.css';

type Shown = DetailLines['changes'][number]['before'];

// La marca de la acción en los colores del kit: rojo lo que borra o saca, ámbar lo que hay que revisar.
const pillOf = { red: 'error', amber: 'urgent', plain: '' } as const;

const Value = ({ value }: { value: Shown }) =>
  typeof value === 'string' ? value : <Hidden label={value.hidden} />;

function Changes({ lines }: { lines: DetailLines }) {
  if (lines.changes.length === 0) return null;
  return (
    <section class="dp-section">
      <h3 class="t-label">{texts.changed}</h3>
      <dl class="facts changes">
        {lines.changes.map((change) => (
          <div key={change.field} class="fact">
            <dt>{change.label}</dt>
            <dd>
              <s class="t-muted">
                <Value value={change.before} />
              </s>
              {' → '}
              <b>
                <Value value={change.after} />
              </b>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

// Desde dónde (05 · R2.6): el tipo de dispositivo, su nombre de ese momento, el navegador y la dirección.
function From({ lines }: { lines: DetailLines }) {
  return (
    <section class="dp-section">
      <h3 class="t-label">{texts.from_where}</h3>
      <dl class="facts" {...privateProps()}>
        {lines.where.map(([name, value]) => (
          <div key={name} class="fact">
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {lines.browserNote && <p class="t-detail">{texts.browserNote}</p>}
    </section>
  );
}

export function DetailBody({ lines }: { lines: DetailLines }) {
  const { event } = lines;
  return (
    <div class="dp" {...privateProps()}>
      <header class="dp-head">
        <TypeIcon event={event} icon={lines.icon} large />
        <p class={`dp-says tone-${event.tone}`}>
          <Author actor={event.actor} via={lines.via} /> <Words said={lines.said} />
        </p>
        {lines.pill && <span class={`pill ${pillOf[event.tone]}`}>{lines.pill}</span>}
      </header>
      <div class="dp-body">
        <p class="dp-when">{lines.when}</p>
        {lines.targets.length > 0 && (
          <section class="dp-section">
            <h3 class="t-label">{texts.whom}</h3>
            <ul class="dp-whom">
              {lines.targets.map((target) => (
                <li key={`${target.kind}:${target.id}`}>
                  {target.kind === 'person' ? <Person person={target} /> : target.name}
                </li>
              ))}
            </ul>
          </section>
        )}
        <Changes lines={lines} />
        <From lines={lines} />
        {event.truncated && <p class="t-detail">{texts.truncated}</p>}
      </div>
    </div>
  );
}
