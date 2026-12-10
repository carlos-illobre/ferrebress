// La cinta de la 1.5 (R4.11; maqueta desktop/audit-tape y phone/audit-tape): el día como una grabación,
// a pantalla completa y encima del menú. Arriba el día, cuántas acciones tiene y los siete días de su
// semana con sus colores; en el medio el tablero; abajo los controles y, como un subtítulo, la acción
// del cabezal. Se pasa con ← →, los botones, arrastrando o deslizando en el celular, y «Reproducir el
// día» la recorre sola.
import type { AuditDay } from '@ferrebress/shared/contracts/audit-log';
import {
  dayTitle,
  shortDateOf,
  type TapeState,
  tapeShows,
  texts,
  useAuditLogContext,
  useTapeLayer,
  useTapeScreen,
} from '../../../../modules/audit-log/model.ts';
import { useBackStep } from '../../../../platform/view/back-step.ts';
import { Button } from '../../ui/button/Button.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import { DetailBody } from '../Detail.tsx';
import { TapeBoard } from './TapeBoard.tsx';
import './tape.css';
// Lo del celular, después del tablero: lo pisa.
import './vertical.css';

// La mezcla de colores de un día, en una barrita.
function Mix({ total, amber, red }: { total: number; amber: number; red: number }) {
  return (
    <span class="mix" aria-hidden="true">
      <b style={{ flex: Math.max(total - amber - red, 0) }} />
      {amber > 0 && <b class="amber" style={{ flex: amber }} />}
      {red > 0 && <b class="red" style={{ flex: red }} />}
    </span>
  );
}

function Week({ day, load }: { day: AuditDay; load: (date: string) => unknown }) {
  return (
    <div class="week">
      {day.week.map((one) => (
        <button
          key={one.date}
          type="button"
          class={`wday${one.date === day.date ? ' is-current' : ''}`}
          aria-pressed={one.date === day.date}
          onClick={() => load(one.date)}
        >
          <span class="wd">
            {one.date === day.today ? texts.total.today : shortDateOf(`${one.date}T15:00:00Z`)}
          </span>
          <b class="wn num">{one.total}</b>
          <Mix {...one} />
        </button>
      ))}
    </div>
  );
}

function Controls({ tape }: { tape: TapeState }) {
  const { play, index, steps, go } = tape;
  const step = (way: 'previous' | 'next') => (
    <button
      type="button"
      class="btn btn-secondary btn-icon"
      data-arrow={way}
      aria-label={way === 'next' ? texts.nextAction : texts.previousAction}
      disabled={way === 'next' ? index >= steps.length - 1 : index <= 0}
      onClick={() => go(way === 'next' ? 1 : -1)}
    >
      <Icon name={way === 'next' ? 'chevron-right' : 'chevron-left'} />
    </button>
  );
  return (
    <div class="controls">
      {step('previous')}
      <span class="play" data-play="">
        <Button
          primary
          icon={play.playing ? 'pause' : 'play'}
          shortcut={{ screen: 'audit-tape', command: 'play' }}
          doing={texts.play}
          onPress={play.toggle}
        >
          {play.playing ? texts.pause : texts.play}
        </Button>
      </span>
      {step('next')}
      <span class="pos t-detail num">{texts.position(index + 1, steps.length)}</span>
    </div>
  );
}

function Recording({ tape, wide }: { tape: TapeState; wide: boolean }) {
  const shows = tapeShows(tape, wide);
  if (typeof shows === 'string') return <p class="tape-empty">{shows}</p>;
  if (!shows) return null;
  return (
    <>
      <TapeBoard {...shows} />
      <footer class="tape-foot">
        <Controls tape={tape} />
        {tape.currentDetail && (
          <div class="subtitle" aria-live="polite">
            <DetailBody lines={tape.currentDetail} />
          </div>
        )}
      </footer>
    </>
  );
}

export function Tape() {
  const log = useAuditLogContext();
  useBackStep(log.closeTape);
  const tape = useTapeScreen(log.wide, log.tape as { date: string; at?: string });
  const layer = useTapeLayer(log.wide, tape);
  const { day } = tape;
  return (
    <section class={`tape-layer${log.wide ? '' : ' vertical'}`} {...layer}>
      <header class="tape-top">
        <div class="tape-title">
          <span class="type-ico lg" aria-hidden="true">
            <Icon name="history" />
          </span>
          <span>
            <h1 class="t-section">{day ? dayTitle(day.date, day.today) : texts.title}</h1>
            <span class="t-detail">{texts.tapeLine(tape.events.length)}</span>
          </span>
        </div>
        {day && <Week day={day} load={(date) => tape.load(date)} />}
        <Button
          look="plain"
          icon="x"
          closes={!tape.isolated}
          doing={texts.close}
          onPress={log.closeTape}
        >
          {texts.close}
        </Button>
      </header>
      <Recording tape={tape} wide={log.wide} />
    </section>
  );
}
