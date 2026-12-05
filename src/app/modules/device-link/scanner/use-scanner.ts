// La hoja del lector (pantallas de 03, § 2), sin pantallas: qué muestra según `scannerView`, la caja
// para tipear y lo que se toca. Una sola, montada en el marco; la abre cualquier pantalla que pida
// un código (platform/scanner/).
import { useEffect, useState } from 'preact/hooks';
import { isPhone } from '../../../platform/device/device.ts';
import { scannerPeer } from '../../../platform/scanner/peer.ts';
import { scanner as appScanner, type Scanner } from '../../../platform/scanner/scanner.ts';
import { scannerView } from '../../../platform/scanner/view.ts';
import { useScreen } from '../../../platform/screens.ts';
import { useStore } from '../../../platform/store.ts';
import { permissionHelp, scannerTexts } from './texts.ts';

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
  const peer = useStore(scannerPeer);
  const view = scannerView({ ...local, own: !!local.own, theirs: !!local.theirs, phone, peer });
  const open = view.state !== 'closed';
  const model = {
    view,
    open,
    phone,
    texts: scannerTexts,
    ...useTyping(scanner, open),
    help: view.state === 'blocked' ? permissionHelp(navigator.userAgent) : undefined,
    // Lo que lee la cámara.
    read: (code: string) => void scanner.answer(code),
    close: () => scanner.close(),
    openCamera: () => scanner.openCamera(),
    cameraFailed: () => scanner.cameraFailed(),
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
