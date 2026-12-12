// «La computadora quiere una foto», en el celular (v15-components.md § 4.5; maqueta, phone-frame.js
// `photoRequest`; 03 · R10): una hoja con para qué es, sacarla o elegirla de la galería y cancelar, uno
// debajo del otro. En el lugar, lo que pasa: la foto que no sirvió o no llegó (en rojo) o cuánto se mandó.
// Cada forma de elegirla abre la cámara o la galería del teléfono; lo que se eligió se le pasa a quien la
// pidió, que dice si sirve (`onFile`).
import { useRef } from 'preact/hooks';
import { classes } from '../../ui/classes.ts';
import { Meter } from '../../ui/figure/Meter.tsx';
import { addShapes, Icon } from '../../ui/icon/Icon.tsx';
import { phoneShapes } from '../../ui/icon/phone-shapes.tsx';
import { Sheet } from '../../ui/sheet/Sheet.tsx';

addShapes({ images: phoneShapes.images });

// `camera`: la cámara del teléfono, la acción principal; si no, la galería.
export type PhotoPick = { label: string; camera: boolean };

export type PhotoAskProps = {
  title: string;
  // Para qué es, debajo del título.
  detail?: string | undefined;
  // Lo que pasa; `alert`, si algo salió mal.
  says?: string | undefined;
  alert?: boolean | undefined;
  // Mientras se manda: lo que dice y cuánto va, de 0 a 100.
  sending?: { label: string; percent: number } | undefined;
  picks: readonly PhotoPick[];
  // Los formatos que se pueden elegir.
  accept: string;
  // Antes de abrir la cámara o la galería, y lo que se eligió.
  onOpen: () => void;
  onFile: (file: File | undefined) => void;
  cancel: string;
  onClose: () => void;
};

function PickOne(props: { pick: PhotoPick } & Pick<PhotoAskProps, 'accept' | 'onOpen' | 'onFile'>) {
  const { pick } = props;
  const box = useRef<HTMLInputElement>(null); // vista: la caja de archivos, escondida
  return (
    <>
      <button
        type="button"
        class={classes('btn', pick.camera && 'btn-dark', 'lg')}
        onClick={() => {
          props.onOpen();
          box.current?.click();
        }}
      >
        <Icon name={pick.camera ? 'camera' : 'images'} />
        {pick.label}
      </button>
      <input
        ref={box}
        type="file"
        accept={props.accept}
        capture={pick.camera ? 'environment' : undefined}
        hidden
        onChange={(event) => {
          const input = event.currentTarget;
          props.onFile(input.files?.[0]);
          input.value = '';
        }}
      />
    </>
  );
}

function State({ says, alert, sending }: Pick<PhotoAskProps, 'says' | 'alert' | 'sending'>) {
  if (sending)
    return (
      <div class="fade-in" role="status">
        <div class="row-flex" style={{ justifyContent: 'space-between', marginBottom: '8px' }}>
          <b>{sending.label}</b>
          <span class="num t-detail">{`${sending.percent} %`}</span>
        </div>
        <Meter part={sending.percent / 100} />
      </div>
    );
  if (!says) return null;
  if (!alert)
    return (
      <p class="t-detail" role="status" style={{ margin: 0 }}>
        {says}
      </p>
    );
  return (
    <div class="notice error fade-in" role="alert">
      <Icon name="circle-alert" />
      <div class="grow">{says}</div>
    </div>
  );
}

export function PhotoAsk(props: PhotoAskProps) {
  const { picks, cancel, onClose } = props;
  return (
    <Sheet
      title={props.title}
      icon="monitor"
      onClose={onClose}
      stackFoot
      foot={
        <>
          {picks.map((pick) => (
            <PickOne key={pick.label} pick={pick} {...props} />
          ))}
          <button type="button" class="btn btn-plain" data-close="" onClick={onClose}>
            {cancel}
          </button>
        </>
      }
    >
      <div class="stack-lg">
        {props.detail && (
          <p class="t-body" style={{ margin: 0 }}>
            {props.detail}
          </p>
        )}
        <div>
          <State {...props} />
        </div>
      </div>
    </Sheet>
  );
}
