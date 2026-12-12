// Las secciones de cómo se arma una lista (C8, E1a.67) en la página de muestra, con dónde está cada pieza en
// la maqueta: la barra de arriba en Clientes (y en Anomalías del celular), el detalle al costado en Quién
// hizo qué y la tarjeta del detalle en Pedidos de clientes, y los ajustes en Administración (y la fila en la
// vitrina del celular).
import { desktop, phone, phoneKit, type ShowcasePiece } from './places.ts';
import { ListTopBarSample } from './samples/list-top-bars.tsx';
import { SettingsSample } from './samples/settings.tsx';
import { SplitCardSample, SplitPaneSample } from './samples/splits.tsx';

const c8 = 'C8 (E1a.67)';

export const listLayoutSections: readonly ShowcasePiece[] = [
  {
    name: 'ListTopBar',
    pack: c8,
    desktop: desktop('customers', '.toolbar'),
    phone: phone('anomalies', '.filters'),
    sample: ListTopBarSample,
  },
  {
    name: 'Split, DetailPane (pane)',
    pack: c8,
    desktop: desktop('audit-log', '.split'),
    sample: SplitPaneSample,
  },
  {
    name: 'Split, DetailPane (card)',
    pack: c8,
    desktop: desktop('customer-orders', '.split'),
    sample: SplitCardSample,
  },
  {
    name: 'SettingRow, Settings',
    pack: c8,
    desktop: desktop('administration', '.settings'),
    phone: phoneKit('.setting'),
    sample: SettingsSample,
  },
];
