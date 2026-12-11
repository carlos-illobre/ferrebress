// La 1.5 entera (ADR-026): la composición que monta `main.ts` cuando el dispositivo la eligió en el
// ambiente de pruebas. Trae su hoja de arranque (los tokens, el modo oscuro y las paletas) y, con la
// sesión confirmada, el marco con el menú que registró el armado; el marco pone los avisos y, fuera de
// producción, la cinta de obra. La entrada, el manual y los diálogos de la 1.5 llegan con sus módulos
// (E1b): sin sesión, `main.ts` monta la vista de hoy. Los lugares con nombre los registra la vista de
// cada módulo al importarse; `checkOfferedSlots` los controla al armar.
import './styles/index.css';
import { useWorksOffline } from '../../modules/sign-in/model.ts';
import { useApp } from '../../shell/model.ts';
import { Frame } from './frame/index.ts';
import './keyboard-shortcuts/index.ts';

export { checkOfferedSlots } from './slots/names.ts';

export function V15App() {
  const app = useApp();
  const worksOffline = useWorksOffline(app.who);
  if (!app.start || !app.who) return null;
  return (
    <Frame
      person={app.who}
      worksOffline={worksOffline}
      testing={app.testing}
      onSignOut={app.leave}
    />
  );
}
