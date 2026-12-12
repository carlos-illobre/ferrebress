// Las secciones del marco de la computadora (C3) en la página de muestra: el marco con el menú, la cabecera,
// las pestañas y lo que avisa arriba, «Sin permiso», «Próximamente», la cinta, el bloqueo y el lector de
// códigos, con su muestra y dónde está cada uno en la maqueta.
import { desktop, kit, phoneKit, type ShowcasePiece } from './places.ts';
import { AppFrameSample } from './samples/frame.tsx';
import {
  BlockerSample,
  NoPermissionSample,
  ScannerSample,
  SoonSample,
  TestFrameSample,
} from './samples/frame-pieces.tsx';

const c3 = 'C3 (E1a.62)';

export const frameSections: readonly ShowcasePiece[] = [
  {
    name: 'AppFrame, Sidebar, StatusCard, Header, Tabs, ScreenArea, OfflineBanner',
    pack: c3,
    desktop: desktop('sale', '.app'),
    sample: AppFrameSample,
  },
  {
    name: 'NoPermission',
    pack: `${c3} y C4 (E1a.63)`,
    desktop: kit('.no-permission'),
    sample: NoPermissionSample,
  },
  { name: 'Soon', pack: c3, desktop: desktop('soon', '.soon-page'), sample: SoonSample },
  { name: 'TestFrame', pack: c3, desktop: desktop('sale', '.test-frame'), sample: TestFrameSample },
  { name: 'Blocker', pack: c3, desktop: desktop('sale', '.blocker'), sample: BlockerSample },
  {
    name: 'Scanner',
    pack: c3,
    desktop: kit('.dialog', '#g-scan'),
    sample: ScannerSample,
  },
];
