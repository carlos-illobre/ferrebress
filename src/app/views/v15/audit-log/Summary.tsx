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
import { Icon, type IconName } from '../ui/icon/Icon.tsx';
import './summary.css';

type Log = ReturnType<typeof useAuditLogContext>;
type Tone = 'amber' | 'red';

const periodOf = (dates: Log['filters']['dates']) =>
  !dates ? texts.total.today : 'range' in dates ? texts.total[dates.range] : texts.total.days;

const toneOn = (log: Log, tone: Tone) => {
  const kind = log.filters.kind;
  return !!kind && 'tone' in kind && kind.tone === tone;
};

type StatProps = {
  look: string;
  icon: IconName;
  label: string;
  value: number;
  pressed?: boolean;
  onPress: () => void;
};

function Stat({ look, icon, label, value, pressed, onPress }: StatProps) {
  return (
    <button
      type="button"
      class={`stat ${look}${pressed ? ' is-selected' : ''}`}
      aria-pressed={pressed}
      data-mark=""
      onClick={onPress}
    >
      <span class="ico" aria-hidden="true">
        <Icon name={icon} />
      </span>
      <span>
        <span class="label">{label}</span>
        <span class="value num">{value}</span>
      </span>
    </button>
  );
}

function Strip({ strip, today }: { strip: StripMark[]; today: string }) {
  const log = useAuditLogContext();
  if (strip.length === 0) return null;
  const { place, hours } = stripScale(strip.map((mark) => mark.at));
  const open = (event: MouseEvent) => {
    const track = (event.currentTarget as HTMLElement).querySelector('.strip-track') as Element;
    log.openTape(summaryDay(log.filters.dates, today), stripPick(strip, event, track).id);
  };
  return (
    <button type="button" class="strip card" aria-label={texts.stripOpen} onClick={open}>
      <span class="strip-head">
        <b>{periodOf(log.filters.dates)}</b>
        <span class="t-detail">{texts.stripTitle}</span>
        <span class="strip-cta">
          <Icon name="play" size="small" />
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
  const byTone = (tone: Tone) => () => log.byTone(toneOn(log, tone) ? undefined : tone);
  return (
    <div class="summary">
      <Stat
        look="stat-total"
        icon="history"
        label={periodOf(log.filters.dates)}
        value={summary.total}
        onPress={() => log.byTone(undefined)}
      />
      <Stat
        look="urgent"
        icon="shield-alert"
        label={texts.refused}
        value={summary.amber}
        pressed={toneOn(log, 'amber')}
        onPress={byTone('amber')}
      />
      <Stat
        look="error"
        icon="trash-2"
        label={texts.removed}
        value={summary.red}
        pressed={toneOn(log, 'red')}
        onPress={byTone('red')}
      />
      {log.wide && strip && <Strip strip={strip} today={today} />}
    </div>
  );
}
