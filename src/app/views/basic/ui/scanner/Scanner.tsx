// El lector de códigos (pantallas de 03, § 2): en el celular, la cámara a pantalla completa o, si lo
// pidió la computadora, la pregunta de abrirla; en la computadora, una hoja con lo que pasa con el
// celular. Siempre con la caja para tipear (R9.3), salvo en la pregunta. Se monta una vez, en el marco.
import { type ScannerModel, useScanner } from '../../../../modules/device-link/model.ts';
import { Button } from '../button/Button.tsx';
import { Camera } from '../camera/Camera.tsx';
import { Say } from '../say/Say.tsx';
import { Sheet } from '../sheet/Sheet.tsx';
import './scanner.css';

function Typing({ model }: { model: ScannerModel }) {
  const t = model.texts.typing;
  return (
    <form
      class="scanner-typing"
      onSubmit={(event) => {
        event.preventDefault();
        model.send();
      }}
    >
      <label>
        <span>{t.label}</span>
        <input
          value={model.typed}
          onInput={(event) => model.type(event.currentTarget.value)}
          autoComplete="off"
          spellcheck={false}
          maxLength={80}
          aria-invalid={model.invalid}
          data-autofocus=""
        />
      </label>
      {model.invalid && <p class="scanner-invalid">{t.invalid}</p>}
      <Button look="action" doing={t.send} onPress={model.send}>
        {t.send}
      </Button>
    </form>
  );
}

function Asked({ model }: { model: ScannerModel }) {
  const t = model.texts.asked;
  return (
    <Sheet title={t.title} onClose={model.close} className="scanner">
      <h2>{t.title}</h2>
      <div class="scanner-foot">
        <Button look="plain" closes doing={t.cancel} onPress={model.close}>
          {t.cancel}
        </Button>
        <Button look="action" icon="scan-barcode" doing={t.open} onPress={model.openCamera}>
          {t.open}
        </Button>
      </div>
    </Sheet>
  );
}

function Actions({ model }: { model: ScannerModel }) {
  const t = model.texts;
  return (
    <>
      {model.view.actions.includes('resume') && (
        <Button look="action" icon="plug-zap" doing={t.resume} onPress={model.resume}>
          {t.resume}
        </Button>
      )}
      {model.view.actions.includes('link') && (
        <Button look="action" icon="qr-code" doing={t.link} onPress={model.link}>
          {t.link}
        </Button>
      )}
    </>
  );
}

// Sin la cámara: lo que pasa con el otro, lo que se puede hacer y la caja.
function Says({ model }: { model: ScannerModel }) {
  const t = model.texts;
  const says = t.says[model.view.state as keyof typeof t.says];
  return (
    <Sheet title={t.title} onClose={model.close} className="scanner">
      <h2>{t.title}</h2>
      <p class={`scanner-says scanner-${model.view.state}`}>
        <Say words={says} />
      </p>
      {model.help && <p class="scanner-help">{model.help}</p>}
      <Actions model={model} />
      <Typing model={model} />
      <div class="scanner-foot">
        <Button look="plain" closes doing={t.close} onPress={model.close}>
          {t.close}
        </Button>
      </div>
    </Sheet>
  );
}

export function Scanner() {
  const model = useScanner();
  const t = model.texts;
  if (model.view.state === 'closed') return null;
  if (model.view.state === 'asked') return <Asked model={model} />;
  if (model.view.state === 'camera')
    return (
      <Camera
        kind="products"
        texts={{ title: t.title, tip: t.tip, unavailable: t.says.blocked.long, close: t.close }}
        read={(text) => text}
        onCode={model.read}
        onClose={model.close}
        onFail={model.cameraFailed}
      >
        <Typing model={model} />
      </Camera>
    );
  return <Says model={model} />;
}
