// El lector de códigos abierto, conectado a su modelo (pantallas de 03, § 2; 03 · R9; frame.md § 7.2): uno
// solo, montado en el marco, como en la vista de hoy. En la computadora, el diálogo «Escanear» (`Scanner`)
// con lo que pasa con el celular y la caja para tipear; en el celular, la cámara a pantalla completa
// (`Camera`): prendida, lo que ve; si la pidió la computadora o se apagó, la pregunta de abrirla; sin
// cámara, que no se puede y cómo darle permiso. La caja para tipear está siempre (R9.3). En el celular,
// atrás la cierra. Lo que dice cada estado y qué hace cada cosa lo da el modelo del lector.
import { type ScannerModel, useScanner } from '../../../../modules/frame/model.ts';
import { useBackStep } from '../../../../platform/view/back-step.ts';
import type { Words } from '../../../../platform/view/words.ts';
import { addShapes } from '../../ui/icon/Icon.tsx';
import { linkShapes } from '../../ui/icon/link-shapes.tsx';
import { Camera, type CamOff } from '../phone/Camera.tsx';
import { CameraFeed } from './CameraFeed.tsx';
import { Scanner, type ScannerState } from './Scanner.tsx';

addShapes({ 'plug-zap': linkShapes['plug-zap'], unlink: linkShapes.unlink });

const typingOf = (model: ScannerModel) => ({
  label: model.texts.typing.label,
  value: model.typed,
  onInput: model.type,
  onSend: model.send,
});

// Lo que la computadora ofrece en el aviso: reanudar el espejo o vincular el celular (R9.6).
function actionOf(model: ScannerModel) {
  const t = model.texts;
  const { actions } = model.view;
  if (actions.includes('resume'))
    return { label: t.resume, icon: 'plug-zap' as const, onPress: model.resume };
  if (actions.includes('link'))
    return { label: t.link, icon: 'qr-code' as const, onPress: model.link };
  return undefined;
}

// Cada estado de la computadora con su dibujo: leyendo con el celular es el pedido propio o el del celular
// que la computadora mira; sin celular, solo la caja.
const onComputer: Partial<Record<ScannerModel['view']['state'], ScannerState>> = {
  remote: 'reading',
  watching: 'reading',
  waiting: 'waiting',
  paused: 'paused',
  unlinked: 'unlinked',
};

function OnComputer({ model }: { model: ScannerModel }) {
  const t = model.texts;
  return (
    <Scanner
      title={t.title}
      state={onComputer[model.view.state] ?? 'typing'}
      // En la computadora, cada estado dice lo suyo, largo (00 · R3).
      says={(model.says as Words).long}
      action={actionOf(model)}
      typing={{ ...typingOf(model), invalid: model.invalid ? t.typing.invalid : undefined }}
      close={{ label: t.close, onPress: model.close }}
    />
  );
}

// Sin la cámara prendida: la pregunta de abrirla, o por qué no se puede.
function offOf(model: ScannerModel): CamOff | undefined {
  const { state } = model.view;
  if (state === 'asked')
    return {
      icon: model.askedIcon,
      title: model.askedTitle,
      lines: [],
      open: { label: model.texts.asked.open, onPress: model.openCamera },
    };
  if (state === 'blocked')
    return {
      icon: 'camera-off',
      title: model.camera.unavailable,
      // Sin cámara, el modelo siempre dice cómo darle permiso en este navegador (R9.4).
      lines: [model.help as string],
    };
  return undefined;
}

function OnPhone({ model }: { model: ScannerModel }) {
  useBackStep(model.close);
  const t = model.texts;
  const feed = model.view.state === 'camera' && (
    <CameraFeed onCode={model.read} onFail={model.cameraFailed} onEnd={model.cameraEnded} />
  );
  return (
    <Camera
      title={t.title}
      close={t.close}
      onClose={model.close}
      feed={feed}
      hint={t.tip}
      off={offOf(model)}
      typing={{
        ...typingOf(model),
        send: t.typing.send,
        error: model.invalid ? t.typing.invalid : undefined,
      }}
    />
  );
}

export function OpenScanner() {
  const model = useScanner();
  if (!model.open) return null;
  return model.phone ? <OnPhone model={model} /> : <OnComputer model={model} />;
}
