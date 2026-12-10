// El registro del menú (frame.md § 7.1; ADR-028, punto 4): el marco es genérico y no nombra ninguna
// parte de la aplicación; quien la arma le da sus partes con `provideMenu(parts, more)`, y los módulos
// genéricos, sus opciones de Más. Más va siempre en el orden fijo de Zócalo 00 · R1.2, lo registre
// quien lo registre.
import { checkMenu } from './check.ts';
import { watchCounts } from './counts.ts';
import { moreOrder } from './more-order.ts';
import type { Menu, MenuPart, MoreOption } from './types.ts';

export type { Menu, MenuPart, MenuTab, MoreOption, TabNeed } from './types.ts';

const rank = (option: MoreOption) => moreOrder.indexOf(option.id as (typeof moreOrder)[number]);

let registered: Menu = { parts: [], more: [] };
let stopCounts = () => {};

// Lo llama el armado de la aplicación, una vez al arrancar. Falla si el registro está mal (check.ts):
// el arranque no sigue con un menú roto. Desde ahí se escuchan los campos de sus números (counts.ts).
export function provideMenu(parts: readonly MenuPart[], more: readonly MoreOption[]) {
  const menu = { parts, more: [...more].sort((one, other) => rank(one) - rank(other)) };
  checkMenu(menu);
  registered = menu;
  stopCounts();
  stopCounts = watchCounts(menu);
}

export const registeredMenu = (): Menu => registered;
