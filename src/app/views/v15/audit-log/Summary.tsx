// El resumen (R4.9; maqueta 1.5, desktop/audit-log «summary»): tres tarjetas, cuántas acciones hubo en
// el período, cuántos rechazos y cuánto borró o sacó, que también filtran; el color queda en el ícono
// y el número. En la computadora, la tira del día: una raya por acción, en su hora y con su color, que
// abre la cinta en la más cercana a donde se tocó (R4.11).
import type { StripMark } from '@ferrebress/shared/contracts/audit-log';
import {
  stripPick,
  stripScale,
  summaryDay,
  texts,
  useAuditLogContext,
} from '../../../modules/audit-log/model.ts';
import { formatHourOfDay } from '../../../platform/view/time.ts';
import { placeOn } from '../../../platform/view/touch/pointer.ts';
import { Icon } from '../ui/icon/Icon.tsx';
import { Stat } from '../ui/stat/Stat.tsx';
import './summary.css';

function Strip({ strip, today }: { strip: StripMark[]; today: string }) {
  const log = useAuditLogContext();
  if (strip.length === 0) return null;
  const { place, hours } = stripScale(strip.map((mark) => mark.at));
  const open = (event: MouseEvent) => {
    const track = (event.currentTarget as HTMLElement).querySelector('.strip-track') as Element;
    log.openTape(summaryDay(log.filters.dates, today), stripPick(strip, placeOn(event, track)).id);
  };
  return (
    <button type="button" class="strip card" aria-label={texts.stripOpen} onClick={open}>
      <span class="strip-head">
        <b>{log.period}</b>
        <span class="t-detail">{texts.stripTitle}</span>
        <span class="strip-cta">
          <Icon name="play" size="s" />
          {texts.seeDay}
        </span>
      </span>
      <span class="strip-track" aria-hidden="true">
        {strip.map((mark) => (
          <i
            key={mark.id}
            class={mark.tone}
            data-new={log.fresh.has(mark.id) ? '' : undefined}
            style={{ left: `${place(mark.at) * 100}%` }}
          />
        ))}
      </span>
      <span class="strip-ticks" aria-hidden="true">
        {hours.map((hour) => (
          <span key={hour}>{formatHourOfDay(hour)}</span>
        ))}
      </span>
    </button>
  );
}

export function Summary({ today }: { today: string }) {
  const log = useAuditLogContext();
  const { summary, strip } = log.summary;
  if (!summary) return null;
  return (
    <div class="summary">
      <Stat
        className="stat-total"
        icon="history"
        label={log.period}
        value={summary.total}
        onPress={() => log.byTone(undefined)}
      />
      <Stat
        tone="urgent"
        icon="shield-alert"
        label={texts.refused}
        value={summary.amber}
        selected={log.toneOn('amber')}
        onPress={() => log.byTone('amber')}
      />
      <Stat
        tone="error"
        icon="trash-2"
        label={texts.removed}
        value={summary.red}
        selected={log.toneOn('red')}
        onPress={() => log.byTone('red')}
      />
      {log.wide && strip && <Strip strip={strip} today={today} />}
    </div>
  );
}
