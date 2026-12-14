// Los nombres de las acciones que valen en toda la aplicación (21 · R3.5), para la lista de los
// atajos: dicen lo mismo que el botón de cada una.
export const appKeyNames = {
  menu: 'Ir al menú',
  dots: 'Otras cosas',
  mode: 'Cambiar el modo claro u oscuro',
  amounts: 'Tapar o mostrar los importes',
  report: 'Avisar',
  scan: 'Escanear',
};

// Los textos de Configuración → Atajos de teclado (21 · R5; la maqueta de la 1.5).
export const listTexts = {
  // El título de la sección en Configuración.
  title: 'Atajos de teclado',
  appGroup: 'En toda la aplicación',
  more: 'Más',
  // Las pantallas que no están en el menú (los avisos del marco, una hoja suelta).
  otherScreens: 'Otras pantallas',
  search: 'Buscá una acción o una tecla',
  searchLabel: 'Buscar un atajo',
  nothing: (term: string) => `Ningún atajo con «${term}»`,
  waiting: 'Apretá la tecla nueva',
  noKey: 'Sin tecla',
  // El cero se dice entero, que no se confunda con la O («Alt + 0 (cero)»).
  zero: '0 (cero)',
  // La línea chica de abajo de una acción que la necesita.
  details: { 'app.scan': 'Donde la pantalla lo ofrece' } as Readonly<Record<string, string>>,
  browser: 'Esa tecla la usa el navegador; elegí otra',
  navigation: 'Esa tecla es para moverse',
  clash: (key: string, name: string) => `${key} ya es «${name}»`,
  swap: 'Cambiarlas de lugar',
  cancel: 'Cancelar',
  restore: 'Volver a como viene',
  // Lo que dice «Volver a como viene» de un renglón al dejar el puntero encima.
  restoreTo: (key: string) => `Vuelve a ${key}`,
  restoredAll: 'Volvieron todos a como vienen',
  undo: 'Deshacer',
  offline: 'Sin conexión: los atajos andan, pero se cambian con conexión',
  failed: 'No se pudo cambiar el atajo. Probá de nuevo.',
  lostPermission: 'Ya no tenés «Atajos de teclado»: no se cambió.',
  help: 'Tocá una acción y apretá la tecla nueva: queda en el momento, en todas tus computadoras. Esc la deja como estaba. Las flechas, Enter, Esc y Tab no se cambian. No va a Quién hizo qué.',
  helpTitle: 'Cambiar un atajo',
  // El nombre de la «?».
  helpLabel: 'Cómo se cambia',
  ok: 'Entendido',
};
