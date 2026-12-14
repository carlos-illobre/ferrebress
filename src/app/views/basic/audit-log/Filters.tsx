// Los filtros de la lista (R4.5): hecho por, hecho a, fecha y tipo, que se combinan; cada uno abre su
// lista encima, con su tecla en la computadora. La fecha va en botones juntos: a la vista en la
// computadora y, en el celular, en la hoja de su botón. «Vía IA», aparte y solo con la parte de conectar una
// IA, se prende y se apaga (R7.4). «Sacar los filtros» vuelve a mostrar todo.
import type { AuditPage } from '@ferrebress/shared/contracts/audit-log';
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import {
  datesChosen,
  hasFilters,
  optionsOf,
  shownValue,
  texts,
  useAuditLogContext,
  type Which,
} from '../../../modules/audit-log/model.ts';
import { useShortcutHints } from '../../../platform/view/shortcut-hints.ts';
import { Button } from '../ui/button/Button.tsx';
import { Icon } from '../ui/icon/Icon.tsx';
import './Filters.css';
import { privateProps } from '../../../platform/view/private.ts';

// Elegir los días a mano: desde y hasta.
function PickDates() {
  const log = useAuditLogContext();
  // Los filtros se ven con la lista ya traída.
  const today = (log.page as AuditPage).today;
  // vista: el período a medio elegir; viaja al aplicarlo.
  const [from, setFrom] = useState(today);
  // vista: el período a medio elegir; viaja al aplicarlo.
  const [until, setUntil] = useState(today);
  return (
    <form
      class="audit-pick-dates"
      onSubmit={(event) => {
        event.preventDefault();
        log.pickDays({ from, until });
      }}
    >
      <label>
        {texts.from}
        <input
          type="date"
          value={from}
          max={today}
          onInput={(e) => setFrom(e.currentTarget.value)}
        />
      </label>
      <label>
        {texts.until}
        <input
          type="date"
          value={until}
          max={today}
          onInput={(e) => setUntil(e.currentTarget.value)}
        />
      </label>
      <button type="submit" class="button button-common" disabled={!datesChosen(from, until)}>
        {texts.apply}
      </button>
    </form>
  );
}

// Hoy, Ayer, Esta semana, Este mes y Elegir, que abre el desde y el hasta.
function DateButtons() {
  const log = useAuditLogContext();
  const keys = useShortcutHints('audit-log');
  return (
    <>
      <div class="audit-dates">
        {log.dateButtons.map((button) => (
          <button
            key={button.value}
            type="button"
            class={button.selected ? 'audit-chip on' : 'audit-chip'}
            aria-pressed={button.selected}
            data-mark=""
            onClick={() => log.chooseDates(button.value)}
          >
            {button.label}
            {button.value === 'pick' && keys.dates && <kbd>{keys.dates}</kbd>}
          </button>
        ))}
      </div>
      {log.pickingDates && <PickDates />}
    </>
  );
}

function Pop({ which, close }: { which: Which; close: () => void }) {
  const log = useAuditLogContext();
  return (
    <>
      <div class="audit-pop-scrim" onClick={close} aria-hidden="true" />
      <div class="audit-pop" data-layer="" role="listbox" aria-label={texts[which]}>
        <button type="button" class="audit-pop-close" data-close="" onClick={close}>
          <Icon name="x" size="small" />
          {texts.close}
        </button>
        {which === 'dates' ? (
          <DateButtons />
        ) : (
          <div class="audit-pop-list" {...privateProps()}>
            {optionsOf(which, log.filters, log.people).map((option) => (
              <button
                key={option.label}
                type="button"
                role="option"
                aria-selected={option.chosen}
                class={option.inner ? 'audit-option inner' : 'audit-option'}
                data-mark=""
                onClick={() => {
                  close();
                  void log.filter(option.change);
                }}
              >
                <span>{option.label}</span>
                {option.detail && <small>{option.detail}</small>}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function Chip({ which, children }: { which: Which; children: ComponentChildren }) {
  const log = useAuditLogContext();
  const keys = useShortcutHints('audit-log');
  const open = log.openFilter === which;
  const value = shownValue(which, log.filters, log.people);
  return (
    <div class="audit-chip-wrap">
      <button
        type="button"
        class={value ? 'audit-chip on' : 'audit-chip'}
        aria-expanded={open}
        data-mark=""
        onClick={() => log.toggleFilter(which)}
      >
        {children}
        <b {...privateProps()}>{value ?? (which === 'dates' ? texts.allDates : texts.all)}</b>
        {keys[which] && <kbd>{keys[which]}</kbd>}
      </button>
      {open && <Pop which={which} close={log.closeFilter} />}
    </div>
  );
}

export function Filters() {
  const log = useAuditLogContext();
  const keys = useShortcutHints('audit-log');
  return (
    <div class="audit-filters">
      <Chip which="by">{texts.by}</Chip>
      <Chip which="to">{texts.to}</Chip>
      {log.wide ? <DateButtons /> : <Chip which="dates">{texts.dates}</Chip>}
      <Chip which="kind">{texts.kind}</Chip>
      {log.viaAi && (
        <button
          type="button"
          class={log.viaAi.on ? 'audit-chip on' : 'audit-chip'}
          aria-pressed={log.viaAi.on}
          data-mark=""
          onClick={log.viaAi.toggle}
        >
          <Icon name="sparkles" size="small" />
          {texts.viaAi}
          {keys.viaAi && <kbd>{keys.viaAi}</kbd>}
        </button>
      )}
      {hasFilters(log.filters) && (
        <Button
          look="plain"
          size="small"
          icon="x"
          keyHint={keys.clearFilters}
          doing={texts.clearFilters}
          onPress={log.clear}
        >
          {texts.clearFilters}
        </Button>
      )}
    </div>
  );
}
