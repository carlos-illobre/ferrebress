// La navegación prendida (Zócalo 13 · R2; ADR-019): el motor es el paquete @ferrebress/keyboard, con la
// tecla que lleva la marca al menú, que es de las de toda la aplicación (R3.5). Se baja solo con la
// puerta abierta (index.ts).
import { startNavigation } from '@ferrebress/keyboard';
import { appKeys } from '../../modules/keyboard-shortcuts/index.ts';

export const start = () => startNavigation({ toMenu: appKeys['app.menu'] });
