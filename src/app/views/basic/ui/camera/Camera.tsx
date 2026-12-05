// La cámara que lee un código, a pantalla completa con su marco (diseño de 01, § 10; de 03, § 13; de
// 07b1, § 5): un QR para la entrada y el vínculo, o el código de un artículo para el lector, con el
// marco ancho y bajo. Lo que lee se le pasa a `read`, que dice si es un código que le sirve; al
// primero que sirve, se apaga y avisa. Si no hay cámara o no dan permiso, lo dice (o avisa a
// `onFail`, si quien la usa lo dice a su modo). El botón atrás del celular la cierra, y se cierra sola
// al ocultarse la pestaña o a los 2 minutos sin leer (o avisa a `onEnd`, si quien la usa decide otra
// cosa: el lector apaga la cámara al ocultarse y deja el pedido abierto). Debajo, lo que se le pase (la caja para tipear).
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { useBackStep } from '../../../../platform/view/back-step.ts';
import { type ScanKind, scan } from '../../../../platform/view/camera.ts';
import { Icon } from '../icon/Icon.tsx';
import './camera.css';

export type CameraTexts = { title: string; tip: string; unavailable: string; close: string };

type Props = {
  texts: CameraTexts;
  read: (text: string) => string | undefined;
  onCode: (code: string) => void;
  onClose: () => void;
  kind?: ScanKind;
  onFail?: () => void;
  // Se apagó sola (la pestaña se ocultó, o pasó el tiempo sin leer); si no se dice, se cierra.
  onEnd?: (why: 'hidden' | 'idle') => void;
  children?: ComponentChildren;
};

export function Camera({
  texts,
  read,
  onCode,
  onClose,
  kind = 'qr',
  onFail,
  onEnd = onClose,
  children,
}: Props) {
  // vista: el video donde se ve la cámara.
  const video = useRef<HTMLVideoElement>(null);
  // vista: si la cámara no se pudo abrir, para decirlo en su lugar.
  const [failed, setFailed] = useState(false);
  useBackStep(onClose);

  useEffect(() => {
    const scanning = scan(
      video.current as HTMLVideoElement,
      (text) => {
        const code = read(text);
        if (!code) return;
        void scanning.then((stop) => stop());
        onCode(code);
      },
      () => (onFail ? onFail() : setFailed(true)),
      { kind, onEnd },
    );
    return () => void scanning.then((stop) => stop());
  }, []);

  return (
    <section
      class={`camera camera-${kind}`}
      role="dialog"
      aria-modal="true"
      aria-label={texts.title}
      data-layer=""
    >
      <video ref={video} class="camera-video" muted playsInline />
      <p class="camera-tip">{failed ? texts.unavailable : texts.tip}</p>
      <div class="camera-frame" aria-hidden="true">
        <i class="scanline" />
      </div>
      {children}
      <button
        type="button"
        class="camera-close"
        aria-label={texts.close}
        data-close=""
        onClick={onClose}
      >
        <Icon name="x" size="large" />
      </button>
    </section>
  );
}
