// Las secciones de las familias de ventas, cobrar, listas y mejoras (C9b, E1a.69) en la página de muestra,
// cada una con la hoja de su familia en cada dispositivo (§ 8.3) y dónde está su pieza en la maqueta:
// Cobrar en `charge`; Ventas y Clientes en `quotes`, `today-sales`, `customers` y `to-remember`; las
// listas en `price-lists` y `price-list-review`; Mejoras en `ticket`, `tickets` y `all-tickets`. Las
// piezas que se ven solo al abrir algo (lo que le pasó, las opciones de un cambio, la página de un
// detalle) se abren en el marco.
import chargeDesk from '../../../mockup/desktop/charge/charge.css?raw';
import salesDesk from '../../../mockup/desktop/customers/sales-customers.css?raw';
import listsDesk from '../../../mockup/desktop/price-lists/lists.css?raw';
import ticketsDesk from '../../../mockup/desktop/tickets/tickets.css?raw';
import chargePhone from '../../../mockup/phone/charge/charge.css?raw';
import salesPhone from '../../../mockup/phone/customers/sc.css?raw';
import listsPhone from '../../../mockup/phone/price-lists/lists.css?raw';
import ticketsPhone from '../../../mockup/phone/tickets/tickets.css?raw';
import { desktop, phone, type ShowcasePiece } from '../places.ts';
import { ChargeTotalSample, CoverageSample, PayMethodSample, PaySample } from './charge.tsx';
import {
  ChoiceSample,
  HistorySample,
  PayDotSample,
  PhoneDetailSample,
  SaleDetailSample,
} from './customers.tsx';
import { PriceListsTopSample, ReviewRowSample } from './price-lists.tsx';
import { SalesListSample } from './sales-list.tsx';
import { TicketFiltersSample, TicketHeadSample, TicketRowSample } from './tickets.tsx';

const c9b = 'C9b (E1a.69)';
const charge = { desktop: chargeDesk, phone: chargePhone };
// Las pantallas de Ventas y Clientes cargan también la de Cobrar, y las de Mejoras del celular la de las
// listas, en el orden de la maqueta.
const sales = { desktop: `${salesDesk}\n${chargeDesk}`, phone: `${chargePhone}\n${salesPhone}` };
const lists = { desktop: listsDesk, phone: listsPhone };
const tickets = { desktop: ticketsDesk, phone: `${listsPhone}\n${ticketsPhone}` };

export const salesFamilySections: readonly ShowcasePiece[] = [
  {
    name: 'PayMethod, PayMethods, PayTitle (Cobrar)',
    pack: c9b,
    desktop: desktop('charge', '.methods'),
    phone: phone('charge', '.ch-methods'),
    sample: PayMethodSample,
    sheets: charge,
  },
  {
    name: 'ChargeTotal (Cobrar)',
    pack: c9b,
    desktop: desktop('charge', '.charge-sum'),
    phone: phone('charge', '.ch-total'),
    sample: ChargeTotalSample,
    sheets: charge,
  },
  {
    name: 'Pay, Change (Cobrar)',
    pack: c9b,
    desktop: desktop('charge', '.pays'),
    phone: phone('charge', '.ch-pays'),
    sample: PaySample,
    sheets: charge,
  },
  {
    name: 'Coverage (Cobrar)',
    pack: c9b,
    desktop: desktop('charge', '.coverage'),
    phone: phone('charge', '.coverage'),
    sample: CoverageSample,
    sheets: charge,
  },
  {
    name: 'MiniLines, Kv (Ventas y Clientes)',
    pack: c9b,
    desktop: desktop('quotes', '.detail-body'),
    phone: phone('customer', '.sc-box'),
    sample: SaleDetailSample,
    sheets: sales,
  },
  {
    name: 'PayDot, PayDots (Ventas y Clientes)',
    pack: c9b,
    desktop: desktop('today-sales', '.mp'),
    phone: phone('today-sales', '.mps'),
    sample: PayDotSample,
    sheets: sales,
  },
  {
    name: 'History (Ventas y Clientes)',
    pack: c9b,
    desktop: desktop('today-sales', '.history'),
    phone: phone('customer', '.history'),
    sample: HistorySample,
    sheets: sales,
  },
  {
    name: 'Choice (Ventas y Clientes)',
    pack: c9b,
    desktop: desktop('today-sales', '.choice'),
    phone: phone('not-sold', '.choice'),
    sample: ChoiceSample,
    sheets: sales,
  },
  {
    name: 'DetailHead, PageFoot, ScCount (Ventas y Clientes)',
    pack: c9b,
    phone: phone('to-remember', '.pf'),
    sample: PhoneDetailSample,
    sheets: sales,
  },
  {
    name: 'La biblioteca con la hoja de Ventas y Clientes',
    pack: c9b,
    desktop: desktop('customers', '.toolbar'),
    phone: phone('customers', '.sc-count'),
    sample: SalesListSample,
    sheets: sales,
  },
  {
    name: 'ReviewRow, ReviewGroup (las listas)',
    pack: c9b,
    phone: phone('price-list-review', '.rv-row'),
    sample: ReviewRowSample,
    sheets: lists,
  },
  {
    name: 'La biblioteca con la hoja de las listas',
    pack: c9b,
    desktop: desktop('price-lists', '.pl-top'),
    phone: phone('price-lists', '.pl-stats'),
    sample: PriceListsTopSample,
    sheets: lists,
  },
  {
    name: 'TicketHead, TicketType, TicketBlocks (Mejoras)',
    pack: c9b,
    desktop: desktop('ticket', '.tkt-head'),
    phone: phone('ticket', '.tkt-head'),
    sample: TicketHeadSample,
    sheets: tickets,
  },
  {
    name: 'TicketRow, TicketSummary (Mejoras)',
    pack: c9b,
    desktop: desktop('tickets', '.tk tbody tr'),
    phone: phone('tickets', '.tk-row'),
    sample: TicketRowSample,
    sheets: tickets,
  },
  {
    name: 'La biblioteca con la hoja de Mejoras',
    pack: c9b,
    desktop: desktop('all-tickets', '.tk'),
    phone: phone('all-tickets', '.pl-stats'),
    sample: TicketFiltersSample,
    sheets: tickets,
  },
];
