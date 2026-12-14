// Lo que ve la cámara del celular, dentro de `Camera` (pantallas de 03, § 2; 03 · R9.2): el video, que lee
// un código cada tanto con la plataforma (`scan`). El primero que sirve se le pasa a quien lo pidió y la
// cámara se apaga; si no se puede abrir, avisa (`onFail`), y al ocultarse la pestaña o pasar el tiempo sin
// leer, también (`onEnd`). La cámara se apaga al salir (constitución, XII, «La batería»).
import { useEffect, useRef } from 'preact/hooks';
import { scan } from '../../../../platform/view/camera.ts';
import './camera-feed.css';

export type CameraFeedProps = {
  onCode: (code: string) => void;
  onFail: () => void;
  onEnd: (why: 'hidden' | 'idle') => void;
};

export function CameraFeed({ onCode, onFail, onEnd }: CameraFeedProps) {
  const video = useRef<HTMLVideoElement>(null); // vista: el video donde se ve la cámara
  useEffect(() => {
    const scanning = scan(
      video.current as HTMLVideoElement,
      (code) => {
        void scanning.then((stop) => stop());
        onCode(code);
      },
      onFail,
      { kind: 'linear', onEnd },
    );
    return () => void scanning.then((stop) => stop());
  }, []);
  return <video ref={video} muted playsInline />;
}
