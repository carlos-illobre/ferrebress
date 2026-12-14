// Las secciones de la familia del depósito (C9a, E1a.68) en la página de muestra, con dónde está cada pieza en
// la maqueta: los grupos y los renglones en Fallados, lo tildado en Para comprar, el número grande en Deuda
// con proveedores, los importes en una compra, las letras en Conteos, el buscador con resultados en Recibir
// mercadería y las barras en Stock.
import { desktop, phone, type ShowcasePiece } from './places.ts';
import {
  AbcSample,
  AccountLinesSample,
  DepotGroupSample,
  DepotHeroSample,
  DepotProductSample,
} from './samples/families/depot.tsx';
import {
  DepotActionBarSample,
  DepotTopSample,
  ResultsSample,
  SelectionBarSample,
} from './samples/families/depot-bars.tsx';

const c9a = 'C9a (E1a.68)';

export const depotSections: readonly ShowcasePiece[] = [
  {
    name: 'ListTopBar (dp-top)',
    pack: c9a,
    desktop: desktop('stock', '.dp-top'),
    sample: DepotTopSample,
  },
  {
    name: 'DepotGroup',
    pack: c9a,
    desktop: desktop('faulty', '.dp-group'),
    phone: phone('faulty', '.dp-group'),
    sample: DepotGroupSample,
  },
  {
    name: 'DepotProduct, DepotQty',
    pack: c9a,
    desktop: desktop('faulty', 'tr[data-row]'),
    phone: phone('stock', '.dp-row'),
    sample: DepotProductSample,
  },
  {
    name: 'SelectionBar',
    pack: c9a,
    desktop: desktop('to-buy', '.dp-selbar'),
    phone: phone('stock', '.dp-ab'),
    sample: SelectionBarSample,
  },
  {
    name: 'DepotHero',
    pack: c9a,
    desktop: desktop('suppliers-debt', '.dp-hero-n'),
    phone: phone('suppliers-debt', '.dp-hero'),
    sample: DepotHeroSample,
  },
  {
    name: 'Results',
    pack: c9a,
    desktop: desktop('receive-goods', '.dp-find'),
    sample: ResultsSample,
  },
  {
    name: 'AccountLines',
    pack: c9a,
    desktop: desktop('purchase', '.acc'),
    phone: phone('purchase', '.acc'),
    sample: AccountLinesSample,
  },
  {
    name: 'Abc, AbcSplit',
    pack: c9a,
    desktop: desktop('counts', '.abc-split'),
    phone: phone('counts', '.abc-split'),
    sample: AbcSample,
  },
  {
    name: 'DepotActionBar',
    pack: c9a,
    phone: phone('stock', '.dp-ab'),
    sample: DepotActionBarSample,
  },
];
