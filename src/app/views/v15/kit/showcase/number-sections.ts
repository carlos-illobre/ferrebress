// Las secciones de los números (C7, E1a.66) en la página de muestra, con dónde está cada pieza en la
// maqueta: los números de arriba en la vitrina de la computadora y en Quién hizo qué del celular, la píldora
// en las listas de precios, los de Negocio en `overview` y en la vitrina del celular, y los pasos en
// `close-register` (la forma vieja, I9) y en la vitrina del celular.
import { desktop, kit, phone, phoneKit, type ShowcasePiece } from './places.ts';
import { KpiSample, StatPillSample, StatSample, StepsSample } from './samples/numbers.tsx';

const c7 = 'C7 (E1a.66)';

export const numberSections: readonly ShowcasePiece[] = [
  {
    name: 'Stat, Stats',
    pack: c7,
    desktop: kit('.stat'),
    phone: phone('audit-log', '.au-stats'),
    sample: StatSample,
  },
  {
    name: 'StatPill',
    pack: c7,
    desktop: desktop('price-lists', '.pl-stat'),
    phone: phone('price-lists', '.pl-stat'),
    sample: StatPillSample,
  },
  {
    name: 'Kpis, Kpi, PeriodBar',
    pack: c7,
    desktop: desktop('overview', '.kpis'),
    phone: phoneKit('.kpis'),
    sample: KpiSample,
  },
  {
    name: 'Steps, Track',
    pack: c7,
    desktop: desktop('close-register', '.steps'),
    phone: phoneKit('.steps'),
    sample: StepsSample,
  },
];
