// La cinta (R4.11; maqueta users-who-did-what, variante 3, «La cinta»): un día como una grabación, a
// pantalla completa. Una fila por persona, un punto por acción y la línea de quién a quién; el
// cabezal, que se arrastra, se pasa con ← → o los botones, o recorre solo con «Reproducir el día»;
// tocar una fila aísla a esa persona. La acción del cabezal se lee abajo, como un subtítulo.
import type { AuditDay } from '@ferrebress/shared/contracts/audit-log';
import {
  shortDateOf,
  type TapeState,
  tapeShows,
  texts,
  useAuditLogContext,
  useTapeLayer,
  useTapeScreen,
} from '../../../modules/audit-log/model.ts';
import { useBackStep } from '../../../platform/view/back-step.ts';
import { useShortcutHints } from '../../../platform/view/shortcut-hints.ts';
import { Button } from '../ui/button/Button.tsx';
import { Icon } from '../ui/icon/Icon.tsx';
import { DetailBody } from './Detail.tsx';
import { TapeBoard } from './TapeBoard.tsx';
import './Tape.css';

function Week({ day, load }: { day: AuditDay; load: (date: string) => unknown }) {
  return (
    <div class="tape-week">
      {day.week.map((one) => (
        <button
          key={one.date}
          type="button"
          class="tape-day"
          aria-pressed={one.date === day.date}
          onClick={() => load(one.date)}
        >
          <span>
            {one.date === day.today ? texts.total.today : shortDateOf(`${one.date}T15:00:00Z`)}
          </span>
          <b>{one.total}</b>
          {one.red + one.amber > 0 && (
            <small class="tape-day-marks">
              {one.red > 0 && <i class="audit-red" />}
              {one.amber > 0 && <i class="audit-amber" />}
            </small>
          )}
        </button>
      ))}
    </div>
  );
}

function Controls({ tape }: { tape: TapeState }) {
  const { play, index, steps, go } = tape;
  const keys = useShortcutHints('audit-tape');
  return (
    <div class="tape-controls">
      <button
        type="button"
        class="tape-step"
        data-arrow="previous"
        aria-label={texts.previousAction}
        disabled={index <= 0}
        onClick={() => go(-1)}
      >
        <Icon name="skip-back" />
      </button>
      <span data-play="">
        <Button
          look="action"
          icon={play.playing ? 'pause' : 'play'}
          keyHint={keys.play}
          doing={texts.play}
          onPress={play.toggle}
        >
          {play.playing ? texts.pause : texts.play}
        </Button>
      </span>
      <button
        type="button"
        class="tape-step"
        data-arrow="next"
        aria-label={texts.nextAction}
        disabled={index >= steps.length - 1}
        onClick={() => go(1)}
      >
        <Icon name="skip-forward" />
      </button>
    </div>
  );
}

function Recording({ tape, wide }: { tape: TapeState; wide: boolean }) {
  const shows = tapeShows(tape, wide);
  if (typeof shows === 'string') return <p class="tape-message">{shows}</p>;
  if (!shows) return null;
  return (
    <>
      <TapeBoard {...shows} />
      <Controls tape={tape} />
      {tape.currentDetail && (
        <div class="tape-subtitle" aria-live="polite">
          <DetailBody lines={tape.currentDetail} />
        </div>
      )}
    </>
  );
}

export function Tape() {
  const log = useAuditLogContext();
  const tape = useTapeScreen(log.wide, log.tape as { date: string; at?: string });
  const layer = useTapeLayer(log.wide, tape);
  useBackStep(log.closeTape);
  return (
    <section class={log.wide ? 'tape' : 'tape vertical'} {...layer}>
      <header class="tape-top">
        <Button
          look="plain"
          icon="x"
          closes={!tape.isolated}
          doing={texts.close}
          onPress={log.closeTape}
        >
          {texts.close}
        </Button>
        <h1>{texts.title}</h1>
        {tape.day && <Week day={tape.day} load={(date) => tape.load(date)} />}
      </header>
      <Recording tape={tape} wide={log.wide} />
    </section>
  );
}
