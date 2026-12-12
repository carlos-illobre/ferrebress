// Las secciones del marco del celular (C4) en la página de muestra: el aparato con su cabecera, sus
// pestañas y su menú de abajo, la barra de la acción principal, «Sin permiso», la hoja que pide una foto y
// la cámara, con su muestra y dónde está cada una en la maqueta (lo que depende del estado, en su pantalla,
// para elegirlo en «Estados»).

import { phone, phoneKit, type ShowcasePiece } from './places.ts';
import {
  ActionBarSample,
  CameraSample,
  PhoneFrameSample,
  PhoneNoPermissionSample,
  PhotoAskSample,
} from './samples/phone-frame.tsx';

const c4 = 'C4 (E1a.63)';

export const phoneFrameSections: readonly ShowcasePiece[] = [
  {
    name: 'PhoneFrame, PhHead, PhCompact, PhTabs, PhNav, StatusPill',
    pack: c4,
    phone: phone('sale', '.ph-app'),
    sample: PhoneFrameSample,
  },
  { name: 'ActionBar, BarRow', pack: c4, phone: phoneKit('.bar-row'), sample: ActionBarSample },
  {
    name: 'PhoneNoPermission',
    pack: c4,
    phone: phone('register-closings', '.no-permission'),
    sample: PhoneNoPermissionSample,
  },
  { name: 'PhotoAsk', pack: c4, phone: phone('sale', '.sheet'), sample: PhotoAskSample },
  {
    name: 'Camera',
    pack: c4,
    phone: phoneKit('.cam', '[data-demo="scan"]'),
    sample: CameraSample,
  },
];
