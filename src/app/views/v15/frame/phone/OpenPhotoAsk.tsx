// «La computadora quiere una foto», abierta en el celular y conectada a su modelo (pantallas de 03, § 3;
// 03 · R10; frame.md § 7.2): una sola hoja, montada en el marco, como en la vista de hoy. Para qué es, sacarla
// o elegirla, lo que pasa (lo que no sirvió o no llegó, o cuánto se mandó) y cancelar; atrás la cancela.
// En la computadora no se abre: la maqueta no dibuja su franja (la de la vista de hoy).
import { type PhotoRequestModel, usePhotoRequest } from '../../../../modules/frame/model.ts';
import { useBackStep } from '../../../../platform/view/back-step.ts';
import { PhotoAsk } from './PhotoAsk.tsx';

function Asked({ model }: { model: PhotoRequestModel }) {
  useBackStep(model.close);
  return (
    <PhotoAsk
      title={model.texts.asked}
      detail={model.view.what}
      says={model.says}
      alert={model.alert}
      sending={model.sending}
      picks={model.picks}
      accept={model.accept}
      onOpen={model.openingCamera}
      onFile={model.picked}
      cancel={model.closeLabel}
      onClose={model.close}
    />
  );
}

export function OpenPhotoAsk() {
  const model = usePhotoRequest();
  if (!model.open || !model.phone) return null;
  return <Asked model={model} />;
}
