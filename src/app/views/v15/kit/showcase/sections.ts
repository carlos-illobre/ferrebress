// Las secciones de la página de muestra: una por componente de la biblioteca (diseño de los componentes,
// § 3 y § 7), con el paquete que la llena y dónde está la misma pieza en la maqueta, en la computadora y
// en el celular: la vitrina del kit (`common/index.html`, `common/phone.html`) o la pantalla donde
// aparece. Cada paquete de la biblioteca le pone a su sección la muestra (`sample`) y ajusta el lugar.
import { layerSections } from './layer-sections.ts';
import { desktop, kit, phone, phoneKit, type ShowcasePiece } from './places.ts';
import { ButtonSample, IconSample, KeySample } from './samples/buttons.tsx';
import { CheckSample, FieldSample } from './samples/fields.tsx';
import { ChipSample, PickButtonSample, SearchSample, SegmentedSample } from './samples/filters.tsx';
import {
  CountSample,
  FigureSample,
  LoadingSample,
  MoneySample,
  PillSample,
} from './samples/pieces.tsx';

const c1 = 'C1 (E1a.60)';
const c3 = 'C3 (E1a.62)';
const c4 = 'C4 (E1a.63)';
const c5 = 'C5 (E1a.64)';
const c6 = 'C6 (E1a.65)';
const c7 = 'C7 (E1a.66)';
const c8 = 'C8 (E1a.67)';
const c9a = 'C9a (E1a.68)';
const c9b = 'C9b (E1a.69)';

export type { Place, ShowcasePiece } from './places.ts';

export const sections: readonly ShowcasePiece[] = [
  {
    name: 'Icon',
    pack: c1,
    desktop: kit('svg.icon'),
    phone: phoneKit('svg.icon'),
    sample: IconSample,
  },
  {
    name: 'Button',
    pack: c1,
    desktop: kit('.btn.btn-primary'),
    phone: phoneKit('.btn.btn-primary'),
    sample: ButtonSample,
  },
  { name: 'Key, Hint', pack: c1, desktop: kit('.key'), sample: KeySample },
  {
    name: 'Pill, Pills',
    pack: c1,
    desktop: kit('.pill'),
    phone: phoneKit('.pills'),
    sample: PillSample,
  },
  {
    name: 'Count, Dot, Soon',
    pack: c1,
    desktop: kit('.count'),
    phone: phone('sale', '.count'),
    sample: CountSample,
  },
  {
    name: 'Thumb, Avatar, Tile, TypeIco, Meter',
    pack: c1,
    desktop: kit('.thumb'),
    phone: phone('users', '.tile'),
    sample: FigureSample,
  },
  {
    name: 'Skeleton, Spinner, ProgressNote',
    pack: c1,
    desktop: kit('.skeleton'),
    phone: phoneKit('.skeleton'),
    sample: LoadingSample,
  },
  {
    name: 'Money',
    pack: c1,
    desktop: desktop('sale', '.num:has(> .peso)'),
    phone: phone('sale', '.num:has(> .peso)'),
    sample: MoneySample,
  },
  ...layerSections,
  { name: 'AppFrame', pack: c3, desktop: desktop('sale', '.app') },
  { name: 'NoPermission', pack: `${c3} y ${c4}`, desktop: kit('.no-permission') },
  { name: 'Soon', pack: c3, desktop: desktop('soon', '.soon-page') },
  {
    name: 'Scanner',
    pack: `${c3} y ${c4}`,
    desktop: kit('.cam', '#g-scan'),
    phone: phoneKit('.cam', '[data-demo="scan"]'),
  },
  { name: 'PhoneFrame', pack: c4, phone: phone('sale', '.ph-app') },
  { name: 'ActionBar, BarRow', pack: c4, phone: phoneKit('.bar-row') },
  {
    name: 'Field, Input, Select, Textarea, InputGroup',
    pack: c5,
    desktop: kit('.field'),
    phone: phoneKit('.field:has(.input-group)'),
    sample: FieldSample,
  },
  {
    name: 'Check, Switch, Qty',
    pack: c5,
    desktop: kit('.check'),
    phone: phoneKit('.qty'),
    sample: CheckSample,
  },
  {
    name: 'Search',
    pack: c5,
    desktop: desktop('sale', '.search'),
    phone: phoneKit('.search:has(.in-btn)'),
    sample: SearchSample,
  },
  {
    name: 'Chip, Chips',
    pack: c5,
    desktop: kit('.chips'),
    phone: phoneKit('.chips'),
    sample: ChipSample,
  },
  {
    name: 'Segmented',
    pack: c5,
    desktop: kit('.segmented'),
    phone: phoneKit('.segmented'),
    sample: SegmentedSample,
  },
  {
    name: 'PickButton',
    pack: c5,
    phone: phoneKit('.pick-btn'),
    sample: PickButtonSample,
  },
  { name: 'Card', pack: c6, desktop: kit('.card'), phone: phoneKit('.card') },
  { name: 'SectionHead', pack: c6, desktop: kit('.group-head'), phone: phone('customer') },
  { name: 'Facts', pack: c6, desktop: kit('.facts'), phone: phone('sale', '.facts') },
  { name: 'Disclosure', pack: c6, desktop: kit('.disclosure'), phone: phoneKit('.disclosure') },
  { name: 'Notice', pack: c6, desktop: kit('.notice'), phone: phoneKit('.notice') },
  { name: 'Empty', pack: c6, desktop: kit('.empty'), phone: phoneKit('.empty') },
  { name: 'Table', pack: c6, desktop: kit('.table-wrap') },
  { name: 'PhoneList, PhoneItem', pack: c6, phone: phoneKit('.list') },
  {
    name: 'ListFoot, Pager',
    pack: c6,
    desktop: desktop('customers', '.list-foot'),
    phone: phone('customers', '.list-foot'),
  },
  { name: 'TopFilters', pack: c7, desktop: kit('.stat'), phone: phoneKit('.stat-pills') },
  {
    name: 'Kpis, Kpi, PeriodBar',
    pack: c7,
    desktop: desktop('overview', '.kpis'),
    phone: phoneKit('.kpis'),
  },
  {
    name: 'Steps, Track',
    pack: c7,
    desktop: desktop('close-register', '.steps'),
    phone: phoneKit('.steps'),
  },
  { name: 'ListTopBar', pack: c8, desktop: desktop('customers') },
  { name: 'Split, DetailPane', pack: c8, desktop: desktop('customers', '.split') },
  { name: 'SettingRow, Settings', pack: c8, desktop: desktop('administration', '.settings') },
  { name: 'Familia del depósito', pack: c9a, desktop: desktop('stock'), phone: phone('stock') },
  { name: 'Familia de Negocio', pack: c9a, desktop: desktop('overview'), phone: phone('overview') },
  {
    name: 'Familia de Ventas y Clientes',
    pack: c9b,
    desktop: desktop('customers'),
    phone: phone('customers'),
  },
  { name: 'Familia de Cobrar', pack: c9b, desktop: desktop('charge'), phone: phone('charge') },
  {
    name: 'Familia de las listas',
    pack: c9b,
    desktop: desktop('price-lists'),
    phone: phone('price-lists'),
  },
  { name: 'Familia de Mejoras', pack: c9b, desktop: desktop('tickets'), phone: phone('tickets') },
];
