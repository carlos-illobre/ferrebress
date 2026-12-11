// La navegación prendida (21 · R2; ADR-019): el motor es el paquete @ferrebress/keyboard, con las
// teclas que llevan la marca al menú y abren «Otras cosas», que son de las de toda la aplicación
// (R3.5). Se baja solo con la puerta abierta (index.ts).
import { startNavigation } from '@ferrebress/keyboard';
import { appKeys } from '../../modules/keyboard-shortcuts/index.ts';

export const start = () =>
  startNavigation({ toMenu: appKeys['app.menu'], toDots: appKeys['app.dots'] });
