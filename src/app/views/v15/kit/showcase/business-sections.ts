// Las secciones de la familia de Negocio (C9a, E1a.68) en la página de muestra, con dónde está cada pieza en
// la maqueta: casi todas en Cómo va el negocio (`overview`), la tarjeta con tabla en Ventas
// (`business-sales`). La carga y la barra del período de la computadora no tienen par en el celular: allá son
// del kit (`PeriodBar`).
import { desktop, phone, type ShowcasePiece } from './places.ts';
import {
  BusinessBarSample,
  BusinessKpiSample,
  BusinessLoadingSample,
  FiguresSample,
  WordsSample,
} from './samples/families/business.tsx';
import { ChartCardSample, TableCardSample } from './samples/families/business-cards.tsx';

const c9a = 'C9a (E1a.68)';

export const businessSections: readonly ShowcasePiece[] = [
  {
    name: 'BusinessBar, StampHead',
    pack: c9a,
    desktop: desktop('overview', '.biz-bar'),
    sample: BusinessBarSample,
  },
  {
    name: 'Kpi (Negocio)',
    pack: c9a,
    desktop: desktop('overview', '.kpis'),
    phone: phone('overview', '.kpis'),
    sample: BusinessKpiSample,
  },
  {
    name: 'TableCard',
    pack: c9a,
    desktop: desktop('business-sales', '.tcard'),
    phone: phone('business-sales', '.bz-card'),
    sample: TableCardSample,
  },
  {
    name: 'ChartCard',
    pack: c9a,
    desktop: desktop('overview', '.chart-card'),
    phone: phone('overview', '.bz-card'),
    sample: ChartCardSample,
  },
  {
    name: 'Figures',
    pack: c9a,
    desktop: desktop('overview', '.figs'),
    phone: phone('overview', '.bz-rows'),
    sample: FiguresSample,
  },
  {
    name: 'Words',
    pack: c9a,
    desktop: desktop('overview', '.words'),
    phone: phone('overview', '.bz-words'),
    sample: WordsSample,
  },
  {
    name: 'BusinessLoading',
    pack: c9a,
    desktop: desktop('overview'),
    phone: phone('overview'),
    sample: BusinessLoadingSample,
  },
];
