// El lector de Ferrebress (03 · R9; diseño de 07b1, § 5): el de la plataforma (create.ts) con lo de esta
// aplicación: el celular se reconoce por el navegador, el otro está conectado según el vínculo
// (`otherDevice`, que llena device-link), un código tiene hasta 64 caracteres y un pedido espera 10
// minutos. Arranca una sola vez, con la aplicación.
import { isPhone } from '../device/device.ts';
import { otherDevice } from '../peer/other.ts';
import { route } from '../router.ts';
import { platformSettings } from '../settings.ts';
import { createScanner, type ScannerDeps } from './create.ts';

export type { Scanner, ScannerLocal } from './create.ts';

export const appScannerDeps: ScannerDeps = {
  phone: isPhone,
  connected: () => otherDevice.get().kind === 'connected',
  path: route,
  codeMax: platformSettings.scanner.codeMax,
  waitMs: platformSettings.scanner.waitMs,
};

export const scanner = createScanner(appScannerDeps);
export const watchScanner = () => scanner.start();
