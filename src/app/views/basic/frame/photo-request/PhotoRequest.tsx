// La foto para la computadora (pantallas de 03, § 3): en el celular, a pantalla completa, para qué es,
// sacarla o elegirla y cómo va; en la computadora, una franja que no tapa la pantalla que la pidió, con
// lo que pasa con el celular. Esc la cancela cuando tiene el foco; en el celular, también atrás. Se monta una vez, en el marco.
import { type PhotoRequestModel, usePhotoRequest } from '../../../../modules/frame/model.ts';
import { useBackStep } from '../../../../platform/view/back-step.ts';
import { Button } from '../../ui/button/Button.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import { PhotoPick } from '../../ui/photo-pick/PhotoPick.tsx';
import { Sheet } from '../../ui/sheet/Sheet.tsx';
import './photo-request.css';

function Says({ model }: { model: PhotoRequestModel }) {
  if (!model.says) return null;
  return (
    <p class="photo-request-says" role={model.alert ? 'alert' : 'status'}>
      {model.says}
    </p>
  );
}

function Picks({ model }: { model: PhotoRequestModel }) {
  const t = model.texts;
  return (
    <div class="photo-request-picks">
      <PhotoPick
        label={t.camera}
        accept={model.accept}
        camera
        className="button button-action button-large"
        onOpen={model.openingCamera}
        onFile={model.picked}
      />
      <PhotoPick
        label={t.gallery}
        accept={model.accept}
        className="button button-common button-large"
        onOpen={model.openingCamera}
        onFile={model.picked}
      />
    </div>
  );
}

function Actions({ model }: { model: PhotoRequestModel }) {
  const t = model.texts;
  return (
    <div class="photo-request-actions">
      {model.resume && (
        <Button look="action" icon="plug-zap" doing={t.resume} onPress={model.resume}>
          {t.resume}
        </Button>
      )}
      {model.link && (
        <Button look="action" icon="qr-code" doing={t.link} onPress={model.link}>
          {t.link}
        </Button>
      )}
      <Button look="plain" closes doing={model.closeLabel} onPress={model.close}>
        {model.closeLabel}
      </Button>
    </div>
  );
}

function OnPhone({ model }: { model: PhotoRequestModel }) {
  // Atrás la cancela, como «Cancelar».
  useBackStep(model.close);
  return (
    <Sheet title={model.title} onClose={model.close} className="photo-request">
      <h2>{model.title}</h2>
      <Says model={model} />
      {model.picks && <Picks model={model} />}
      <Actions model={model} />
    </Sheet>
  );
}

function OnComputer({ model }: { model: PhotoRequestModel }) {
  return (
    <section class="photo-request-strip" aria-label={model.title} data-region="">
      <Icon name="smartphone" />
      <Says model={model} />
      <Actions model={model} />
    </section>
  );
}

export function PhotoRequest() {
  const model = usePhotoRequest();
  if (!model.open) return null;
  return model.phone ? <OnPhone model={model} /> : <OnComputer model={model} />;
}
