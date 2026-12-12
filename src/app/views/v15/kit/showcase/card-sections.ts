// Las secciones de las tarjetas, las listas y los avisos (C6, E1a.65) en la página de muestra, con dónde está
// cada pieza en la maqueta. La tabla es solo de la computadora y la lista de renglones, solo del celular; la
// vitrina de la computadora dibuja el vacío con la forma vieja (I5): la del celular ya es la unificada.
import { desktop, kit, phone, phoneKit, type ShowcasePiece } from './places.ts';
import {
  CardSample,
  DisclosureSample,
  EmptySample,
  FactsSample,
  NoticeSample,
  SectionHeadSample,
} from './samples/cards.tsx';
import { ListFootSample, PhoneListSample, TableSample } from './samples/lists.tsx';

const c6 = 'C6 (E1a.65)';

export const cardSections: readonly ShowcasePiece[] = [
  {
    name: 'Card',
    pack: c6,
    desktop: kit('.card-head'),
    phone: phoneKit('.card'),
    sample: CardSample,
  },
  {
    name: 'SectionHead',
    pack: c6,
    desktop: kit('.group-head'),
    phone: phone('cash-register', '.section-title'),
    sample: SectionHeadSample,
  },
  {
    name: 'Facts',
    pack: c6,
    desktop: kit('.facts'),
    phone: phone('sale', '.facts'),
    sample: FactsSample,
  },
  {
    name: 'Disclosure',
    pack: c6,
    desktop: kit('.disclosure'),
    phone: phoneKit('.disclosure'),
    sample: DisclosureSample,
  },
  {
    name: 'Notice',
    pack: c6,
    desktop: kit('.notice'),
    phone: phoneKit('.notice'),
    sample: NoticeSample,
  },
  {
    name: 'Empty',
    pack: c6,
    desktop: kit('.empty'),
    phone: phoneKit('.empty'),
    sample: EmptySample,
  },
  { name: 'Table', pack: c6, desktop: kit('.table-wrap'), sample: TableSample },
  {
    name: 'PhoneList, PhoneItem',
    pack: c6,
    phone: phoneKit('.list:has(.item)'),
    sample: PhoneListSample,
  },
  {
    name: 'ListFoot, Pager',
    pack: c6,
    desktop: desktop('customers', '.list-foot'),
    phone: phone('audit-log', '.pager'),
    sample: ListFootSample,
  },
];
