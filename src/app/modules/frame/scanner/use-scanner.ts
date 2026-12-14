// La hoja del lector (pantallas de 03, § 2), sin pantallas: qué muestra según `scannerView`, lo que
// dice cada estado, la caja para tipear y lo que se toca. Una sola, montada en el marco; la abre
// cualquier pantalla que pida un código (platform/scanner/). Es del marco, no del vínculo: sin él, el
// lector es la caja para tipear y la cámara de este dispositivo; lo del otro dispositivo llega por
// `otherDevice`.
import { useEffect, useState } from 'preact/hooks';
import { permissionHelp } from '../../../platform/camera/permission.ts';
import { isPhone } from '../../../platform/device/device.ts';
import { otherDevice } from '../../../platform/peer/other.ts';
import { scanner as appScanner, type Scanner } from '../../../platform/scanner/scanner.ts';
import { scannerView } from '../../../platform/scanner/view.ts';
import { useScreen } from '../../../platform/screens.ts';
import { platformSettings } from '../../../platform/settings.ts';
import { useStore } from '../../../platform/store.ts';
import { scannerTexts } from './texts.ts';

// Lo tipeado y si no es un código; vuelve a empezar al cerrarse.
function useTyping(scanner: Scanner, open: boolean) {
  // local: cada lado tipea en su caja para su pedido o el del otro; lo que importa viaja al mandarlo.
  const [typed, setTyped] = useState('');
  // local: el aviso de lo tipeado en esta caja.
  const [invalid, setInvalid] = useState(false);
  useEffect(() => {
    if (open) return;
    setTyped('');
    setInvalid(false);
  }, [open]);
  return {
    typed,
    invalid,
    type(text: string) {
      setTyped(text);
      setInvalid(false);
    },
    send: () => setInvalid(!scanner.answer(typed)),
  };
}

export function useScanner(scanner: Scanner = appScanner, phone = isPhone()) {
  const local = useStore(scanner.state);
  const peer = useStore(otherDevice);
  const view = scannerView({ ...local, own: !!local.own, theirs: !!local.theirs, phone, peer });
  const open = view.state !== 'closed';
  const t = scannerTexts;
  const model = {
    view,
    open,
    phone,
    texts: t,
    // Lo que dice el estado sin la cámara, y el título de la pregunta: la de la computadora, o la
    // propia con la cámara apagada al ocultarse la pestaña.
    says: t.says[view.state as keyof typeof t.says],
    askedTitle: local.own ? t.title : t.asked.title,
    // Y su dibujo: la cámara propia, o la computadora que la pide.
    askedIcon: local.own ? ('camera' as const) : ('monitor' as const),
    typingMax: platformSettings.scanner.codeMax,
    camera: {
      title: t.title,
      tip: t.tip,
      unavailable: phone ? t.says.blocked.short : t.says.blocked.long,
      close: t.close,
    },
    ...useTyping(scanner, open),
    help: view.state === 'blocked' ? permissionHelp(navigator.userAgent) : undefined,
    // Lo que lee la cámara.
    read: (code: string) => void scanner.answer(code),
    close: () => scanner.close(),
    openCamera: () => scanner.openCamera(),
    cameraFailed: () => scanner.cameraFailed(),
    // Al ocultarse la pestaña se apaga la cámara y el pedido sigue; a los 2 minutos sin leer, se
    // cierra (R9.2).
    cameraEnded: (why: 'hidden' | 'idle') =>
      why === 'hidden' ? scanner.cameraOff() : scanner.close(),
    resume: () => peer.resume?.(),
    // Vincular abre el detalle del vínculo; el pedido se cierra, para no quedar debajo.
    link() {
      scanner.close();
      peer.link?.();
    },
  };
  useScreen('scanner', model, open);
  return model;
}

export type ScannerModel = ReturnType<typeof useScanner>;
