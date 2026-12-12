// Las secciones de las capas (C2) en la página de muestra: la ayuda «?», el número que se explica y lo que
// se abre encima, con su muestra y dónde está cada una en la maqueta.

import { desktop, kit, phone, phoneKit, type ShowcasePiece } from './places.ts';
import { DotsSample, ExplainSample, HelpSample } from './samples/floating.tsx';
import {
  DialogSample,
  DrawerSample,
  LayerRootSample,
  PopoverSample,
  ToastSample,
} from './samples/layers.tsx';
import { MenusSample, PageSample, SheetSample } from './samples/phone-layers.tsx';

const c2 = 'C2 (E1a.61)';

export const layerSections: readonly ShowcasePiece[] = [
  {
    name: 'HelpQ',
    pack: c2,
    desktop: kit('.help-q'),
    phone: phoneKit('.help-q'),
    sample: HelpSample,
  },
  {
    name: 'LayerRoot',
    pack: c2,
    desktop: desktop('sale', '.layer-root'),
    phone: phone('sale', '.layer-root'),
    sample: LayerRootSample,
  },
  { name: 'Dialog', pack: c2, desktop: kit('.dialog', '#g-dialog'), sample: DialogSample },
  { name: 'Drawer', pack: c2, desktop: kit('.drawer', '#g-drawer'), sample: DrawerSample },
  {
    name: 'Popover, MenuList',
    pack: c2,
    desktop: kit('.popover', '#g-pop'),
    sample: PopoverSample,
  },
  {
    name: 'DotsMenu',
    pack: c2,
    desktop: desktop('sale', '.dots'),
    phone: phone('sale', '[data-act="screen-more"]'),
    sample: DotsSample,
  },
  {
    name: 'Toast',
    pack: c2,
    desktop: kit('.toast', '#g-toast'),
    phone: phoneKit('.toast', '[data-demo="toast"]'),
    sample: ToastSample,
  },
  {
    name: 'Explain, Calc',
    pack: c2,
    desktop: kit('.explain'),
    phone: phoneKit('.explain', '[data-demo="explain"]'),
    sample: ExplainSample,
  },
  {
    name: 'Sheet',
    pack: c2,
    phone: phoneKit('.sheet', '[data-demo="sheet"]'),
    sample: SheetSample,
  },
  {
    name: 'MenuSheet, PickFrom, Choose, AskQty',
    pack: c2,
    phone: phoneKit('.sheet', '[data-demo="menu"]'),
    sample: MenusSample,
  },
  { name: 'Page', pack: c2, phone: phoneKit('.page', '[data-demo="page"]'), sample: PageSample },
];
