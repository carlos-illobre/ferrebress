// «Actualizar solo» (R4.6, R4.12; maqueta 1.5, desktop/audit-log «auto-box»): el ícono de actualizar y
// la llave en una caja, con lo que gasta esta pantalla debajo en letra chica; y «3 nuevas», el botón
// oscuro arriba de la lista, que lleva a la página 1 con lo nuevo marcado.
import {
  liveSwitchProps,
  newOnesWaiting,
  texts,
  useAuditLogContext,
} from '../../../modules/audit-log/model.ts';
import { kbPerMinute } from '../../../platform/view/meter.ts';
import { Switch } from '../ui/check/Switch.tsx';
import { Icon } from '../ui/icon/Icon.tsx';
import { ShortcutKey } from '../ui/key/ShortcutKey.tsx';

export function NewOnes() {
  const { live, newOnes, showNew } = useAuditLogContext();
  const waiting = newOnesWaiting(live, newOnes);
  if (!waiting) return null;
  return (
    <button
      type="button"
      class="btn sm new-banner"
      title={texts.newOnesHint}
      data-mark=""
      onClick={showNew}
    >
      <Icon name="arrow-up" size="s" />
      <span>{texts.newOnes(waiting)}</span>
      <ShortcutKey screen="audit-log" command="newOnes" />
    </button>
  );
}

export function LiveSwitch() {
  const { live, online } = useAuditLogContext();
  if (!live.shown) return null;
  return (
    <div class="auto-box">
      <button class={`auto-toggle${live.on ? ' is-on' : ''}`} {...liveSwitchProps(live, online)}>
        <Icon name="refresh-cw" />
        <Switch on={live.on} />
        <ShortcutKey screen="audit-log" command="live" />
      </button>
      <p class="kb-meter" id="audit-live-rate" title={texts.liveRate}>
        {kbPerMinute(live.rate)}
      </p>
    </div>
  );
}
