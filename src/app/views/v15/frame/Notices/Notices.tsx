// Los avisos del marco de la 1.5 (maqueta, common/frame.js, «La versión nueva», «Algo salió mal»;
// 00 · R5, R7.3, R9; frame.md § 7.7), con los modelos de hoy: la espera con su avance, «Hay una versión
// nueva» con «Actualizar» y la cruz, el bloqueo de «Hay que actualizar», «Algo salió mal» con lo que se
// manda en su «?», las tostadas y el aviso de «Sin conexión» en cada paso de lo que se abre encima.
import {
  layoutTexts,
  texts,
  useCrash,
  useOffline,
  useUpdateRequired,
  useVersionNotice,
  useWaitNotice,
} from '../../../../modules/frame/model.ts';
import { useNotice } from '../../../../platform/view/notify.ts';
import { formatTime } from '../../../../platform/view/time.ts';
import { Button } from '../../ui/button/Button.tsx';
import { Dialog } from '../../ui/dialog/Dialog.tsx';
import { HelpQ } from '../../ui/help/HelpQ.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import { ProgressWait } from '../../ui/progress-wait/ProgressWait.tsx';
import { Toast } from '../../ui/toast/Toast.tsx';
import './notices.css';

function WaitNotice() {
  const shown = useWaitNotice();
  if (!shown) return null;
  return (
    <div class="wait-float">
      <ProgressWait doing={shown.doing} done={shown.done ? texts.wait.done : undefined} />
    </div>
  );
}

function VersionNotice() {
  const notice = useVersionNotice();
  if (!notice.shown) return null;
  const t = texts.update;
  return (
    <section class="version-notice" role="status" aria-label={t.title}>
      <Icon name="sparkles" />
      <span class="grow">{t.title}</span>
      <Button doing={t.updating} size="sm" look="primary" onPress={notice.update}>
        {t.now}
      </Button>
      <button type="button" class="close-x" aria-label={t.notNow} onClick={notice.later}>
        <Icon name="x" size="s" />
      </button>
    </section>
  );
}

function UpdateBlock() {
  const { required, update } = useUpdateRequired();
  if (!required) return null;
  const t = texts.update;
  return (
    <Dialog title={t.requiredTitle} size="sm">
      <div class="update-block">
        <span class="head-icon">
          <Icon name="refresh-cw" size="l" />
        </span>
        <HelpQ label={t.requiredTitle} body={t.requiredDetail.long} ok={layoutTexts.understood} />
        <Button doing={t.updating} size="lg" look="primary" onPress={update}>
          {t.now}
        </Button>
      </div>
    </Dialog>
  );
}

function CrashDialog() {
  const { shown, close, report } = useCrash();
  if (!shown) return null;
  const t = texts.crash;
  return (
    <Dialog
      title={t.title}
      size="sm"
      foot={
        <>
          <HelpQ label={t.contents} body={t.privacy.long} ok={layoutTexts.understood} />
          <span class="spacer" />
          <Button doing={t.goOn} look="plain" closes onPress={close}>
            {t.goOn}
          </Button>
          <Button doing={t.reported} look="primary" onPress={report}>
            {t.report}
          </Button>
        </>
      }
    >
      <p class="crash-detail">{t.detail.long}</p>
      <p class="quiet">{t.code(shown.code, formatTime(shown.at))}</p>
    </Dialog>
  );
}

export function Notices() {
  return (
    <>
      <WaitNotice />
      <VersionNotice />
      <UpdateBlock />
      <CrashDialog />
    </>
  );
}

// El aviso al pie que pidió la lógica (platform/view/notify.ts), en su forma corta, con su botón si trae
// uno: va en las tostadas de `LayerRoot`.
export function NoticeToast() {
  const { notice, act } = useNotice();
  if (!notice) return null;
  const { words, icon, action } = notice;
  return (
    <Toast text={words.short} icon={icon} actions={action && [{ label: action.label, run: act }]} />
  );
}

// Sin conexión, en cada paso de un recorrido abierto encima (00 · R3.5; 14 · E148): lo pone cada
// paso, arriba, y se ve sin tocar nada.
export function OfflineStep() {
  if (!useOffline()) return null;
  return (
    <div class="offline-step" role="status" aria-label={texts.offlineOption}>
      <Icon name="wifi-off" />
      {texts.offlineOption}
    </div>
  );
}
