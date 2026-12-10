// Los filtros (R4.5; maqueta 1.5, desktop/audit-log «filters»): hecho por, hecho a, fecha y tipo, cada
// uno con su rótulo arriba y su caja con lo elegido, que abre la lista encima; con su tecla en la
// computadora. «Vía IA», aparte y solo con la parte de conectar una IA, se prende y se apaga (R7.4).
// «Sacar los filtros» vuelve a mostrar todo.
import type { AuditPage } from '@ferrebress/shared/contracts/audit-log';
import { useState } from 'preact/hooks';
import {
  hasFilters,
  optionsOf,
  shownValue,
  texts,
  useAuditLogContext,
  type Which,
} from '../../../modules/audit-log/model.ts';
import { privateProps } from '../../../platform/view/private.ts';
import { Button } from '../ui/button/Button.tsx';
import { Icon } from '../ui/icon/Icon.tsx';
import { KeyHint } from '../ui/key-hint/KeyHint.tsx';
import './filters.css';

// Los días a mano, desde y hasta, que viajan al aplicarlos.
function Days({ done }: { done: () => void }) {
  const log = useAuditLogContext();
  const today = (log.page as AuditPage).today;
  // vista: los dos días a medio elegir.
  const [days, setDays] = useState({ from: today, until: today });
  const day = (side: 'from' | 'until') => (
    <label class="field">
      <span class="label">{texts[side]}</span>
      <input
        class="input"
        type="date"
        value={days[side]}
        max={today}
        onInput={(e) => setDays({ ...days, [side]: e.currentTarget.value })}
      />
    </label>
  );
  const wrong = !days.from || !days.until || days.from > days.until;
  return (
    <form
      class="custom-dates"
      onSubmit={(e) => {
        e.preventDefault();
        done();
        void log.filter({ dates: days });
      }}
    >
      {day('from')}
      {day('until')}
      <button type="submit" class="btn btn-secondary" disabled={wrong}>
        {texts.apply}
      </button>
    </form>
  );
}

function Choices({ which }: { which: Which }) {
  const log = useAuditLogContext();
  return (
    <div class="f-pop card" data-layer="" role="listbox" aria-label={texts[which]}>
      <button type="button" class="f-pop-close" data-close="" onClick={log.closeFilter}>
        <Icon name="x" size="small" />
        {texts.close}
      </button>
      <div class="f-pop-list" {...privateProps()}>
        {optionsOf(which, log.filters, log.people).map((option) => (
          <button
            key={option.label}
            type="button"
            role="option"
            aria-selected={option.chosen}
            class={`f-option${option.inner ? ' is-inner' : ''}`}
            data-mark=""
            onClick={() => {
              log.closeFilter();
              void log.filter(option.change);
            }}
          >
            {option.label}
            {option.detail && <small class="t-detail">{option.detail}</small>}
          </button>
        ))}
      </div>
      {which === 'dates' && <Days done={log.closeFilter} />}
    </div>
  );
}

function Field({ which }: { which: Which }) {
  const log = useAuditLogContext();
  const open = log.openFilter === which;
  const value = shownValue(which, log.filters, log.people);
  return (
    <div class={`field f-${which}`}>
      <span class="label" id={`f-${which}-label`}>
        {texts[which]}
      </span>
      <button
        type="button"
        class={`select${value ? ' is-set' : ''}`}
        aria-labelledby={`f-${which}-label f-${which}-value`}
        aria-expanded={open}
        data-mark=""
        onClick={() => log.toggleFilter(which)}
      >
        <span id={`f-${which}-value`} {...privateProps()}>
          {value ?? (which === 'dates' ? texts.allDates : texts.all)}
        </span>
        <KeyHint screen="audit-log" command={which} />
      </button>
      {open && (
        <>
          <div class="f-pop-scrim" onClick={log.closeFilter} aria-hidden="true" />
          <Choices which={which} />
        </>
      )}
    </div>
  );
}

export function Filters() {
  const log = useAuditLogContext();
  return (
    <div class="filters">
      <Field which="by" />
      <Field which="to" />
      <Field which="dates" />
      <Field which="kind" />
      {log.viaAi && (
        <button
          type="button"
          class={`btn btn-small f-ai${log.viaAi.on ? ' is-on' : ''}`}
          aria-pressed={log.viaAi.on}
          data-mark=""
          onClick={log.viaAi.toggle}
        >
          <Icon name="sparkles" size="small" />
          {texts.viaAi}
          <KeyHint screen="audit-log" command="viaAi" />
        </button>
      )}
      {hasFilters(log.filters) && (
        <Button
          look="plain"
          size="small"
          icon="x"
          shortcut={{ screen: 'audit-log', command: 'clearFilters' }}
          doing={texts.clearFilters}
          onPress={log.clear}
        >
          {texts.clearFilters}
        </Button>
      )}
    </div>
  );
}
