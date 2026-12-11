// Los textos de Administración (capítulo 06): largos en la computadora, que explican, y cortos en el
// celular, que dicen lo mismo (00 · R1.5).
import {
  type SettingKey,
  settingKeys,
  settingList,
} from '@ferrebress/shared/contracts/administration';

type Words = { long: string; short: string };
type Labels = Partial<Record<string, string>>;

export type Panel =
  | 'roundingStep'
  | 'quickMargins'
  | 'lists'
  | 'zone'
  | 'session'
  | 'pairingDays'
  | 'entry'
  | 'photos';

export const panels: Panel[] = [
  'roundingStep',
  'quickMargins',
  'lists',
  'zone',
  'session',
  'pairingDays',
  'entry',
  'photos',
];

export const groupOf: Record<Panel, string> = {
  roundingStep: 'Precios',
  quickMargins: 'Precios',
  lists: 'Listas de precios',
  zone: 'Negocio',
  session: 'Acceso',
  pairingDays: 'Acceso',
  entry: 'Acceso',
  photos: 'Catálogo',
};

// El nombre de cada ajuste es el que declara su módulo (settings/<module>.ts).
export const names = {
  ...(Object.fromEntries(settingKeys.map((key) => [key, settingList[key].name])) as Record<
    SettingKey,
    string
  >),
  zone: 'Zona horaria',
};

export { what } from './what.ts';

// Las pantallas que se abren desde Administración (06 · pantalla 1).
export const pagesTexts = {
  title: 'También en Administración',
  anomalies: { name: 'Anomalías', detail: 'Lo que alguien tiene que mirar' },
  readers: { name: 'Lectores', detail: 'Los que entienden la planilla de cada proveedor' },
  files: { name: 'Archivos de listas', detail: 'Los originales de las listas subidas' },
};

// Lo que dice la 1.5, por grupos (maqueta final, desktop/administration y phone/administration).
export const groupTexts = {
  groups: 'Grupos',
  settings: 'Los ajustes',
  forAll: {
    long: 'Vale para todos · se guarda al cambiarlo',
    short: 'Valen para todos',
    help: 'Lo que se fija acá vale para todos los dispositivos, desde su próximo pedido al servidor. Cada ajuste se guarda al cambiarlo y se puede deshacer unos segundos.',
  },
  readOnly: 'Solo para ver: cambiarlos pide «Cambiar los ajustes»',
  back: 'Atrás',
  jumps: 'Administración',
  // El acceso que vuelve a los ajustes desde otra pantalla de Administración (R1.10).
  settingsJump: { long: 'Ajustes', short: 'Ajustes' },
  zone: {
    name: 'Zona horaria del negocio',
    help: 'Se fijó al instalar y no se cambia desde acá: correría el día de las ventas y el cierre de la caja.',
  },
  // Lo que haría cada opción, plegado (§ 13.5): el desplegable de cada ajuste y la línea de su fila.
  previews: {
    rounding: 'Cuántos precios cambian',
    day: 'Un día en el mostrador',
    pairing: 'Hasta cuándo dura',
  },
  effect: (option: string, said: string) => `${option} · ${said}`,
  // Las unidades cortas de la maqueta, donde no son las de la vista básica; la que va aparte de sus
  // opciones; y lo que dice cada grupo en la lista del celular.
  units: { googleAttempts: 'por min', passkeyAttempts: 'por min' } as Labels,
  suffixes: { offlineHours: 'horas' } as Labels,
  lines: {
    rounding: (step: string) => `Redondeo ${step}`,
    margins: (margins: string) => `márgenes ${margins} %`,
    review: (percent: number) => `revisar desde ${percent} %`,
    idle: (minutes: number) => `Sin uso ${minutes} min`,
    offline: (hours: number) => `sin conexión ${hours} h`,
  },
  margin: (n: number) => `Margen rápido ${n}`,
  key: (n: number) => `Tecla ${n}`,
  business: {
    missing: 'Falta cargarlo',
    legalName: { label: 'Razón social', hint: 'Como figura en ARCA' },
    name: { label: 'Nombre de fantasía', hint: 'Lo que dice el cartel' },
    address: { label: 'Domicilio', hint: 'Calle, número y localidad' },
    vatCondition: { label: 'Condición frente al IVA', hint: 'Elegila' },
    pointOfSale: { label: 'Punto de venta', hint: 'De 1 a 99.999' },
    phone: { label: 'Teléfono', hint: '11 5555-0100' },
    logo: 'Logo',
    chooseLogo: 'Elegir el logo',
    changeLogo: 'Cambiar',
  },
  ok: 'Entendido',
};

export const texts = {
  title: 'Administración',
  groups: groupTexts.groups,
  back: 'Más',
  forAll: { long: 'Lo que se fija acá vale para todos', short: 'Vale para todos' },
  loading: 'Cargando los ajustes…',
  loadFailed: 'No se pudieron traer los ajustes.',
  retry: 'Reintentar',
  offline: (at: string) => ({
    long: `Sin conexión: es lo último que se vio, a las ${at}. Con conexión se puede cambiar.`,
    short: `Sin conexión · ${at}`,
  }),
  neverSeen: 'Hace falta conexión',
  neverSeenDetail: 'Los ajustes están en el servidor y este dispositivo todavía no los vio.',
  hint: 'Pasá por una opción para ver su efecto',
  // Sin el permiso (R1.2, E02): qué falta y quién lo tiene.
  noPermission: (roles: string) =>
    `Para cambiar algo hace falta «Cambiar los ajustes»${roles ? `: lo tiene ${roles}` : ''}.`,
  lostPermission: 'Ya no tenés «Cambiar los ajustes»: no se guardó.',
  saved: (name: string, value: string) => `${name}: ${value}`,
  undo: 'Deshacer',
  changedBy: (who: string, value: string) =>
    `Lo cambió ${who || 'otra persona'} recién: ahora vale ${value}.`,
  repeated: (margin: number) => `Ya hay un margen rápido de ${margin} %.`,
  invalid: {
    quickMargins: 'Va un entero entre 1 y 10.000.',
    pairingDays: 'Entre 1 y 365 días.',
    range: (min: string, max: string) => `Va un entero entre ${min} y ${max}.`,
  },
  failed: 'No se pudo guardar. Probá de nuevo.',
  rounding: {
    title: 'Redondeo para arriba',
    subtitle: 'Un precio escrito a mano no se toca.',
    now: (step: string) => `Con ${step}`,
    ifChosen: (step: string) => `Si elegís ${step}`,
    prices: (n: string) => `${n} precios`,
    change: (n: string) => `Cambian ${n}`,
    noChange: 'No cambia ninguno',
    none: 'Sin',
    choose: 'Elegí el paso · debajo, cuántos precios cambian',
    initial: 'de arranque',
    current: 'Ahora',
    showToday: 'Así quedan hoy',
    showWith: (step: string) => `Así quedan con ${step}`,
    calculated: (price: string) => `Calculado ${price}`,
    noPrices: 'Todavía no hay precios: este es un ejemplo.',
    example: 'Un precio calculado',
    confirmTitle: (step: string) =>
      step === 'Sin redondeo'
        ? '¿Dejar los precios sin redondeo?'
        : `¿Redondear para arriba a ${step}?`,
    confirmDetail:
      'Se recalculan ahora todos los precios de venta guardados. El precio escrito a mano no se toca.',
    changing: (n: string, total: string) => `${n} de ${total} precios cambian`,
    confirm: (n: string) => `Cambiar ${n} precios`,
    cancel: 'Cancelar',
    recalcFailed: 'No se pudo recalcular: no cambió ningún precio.',
    later: 'Ahora no',
  },
  margins: {
    title: 'Márgenes rápidos',
    subtitle: 'Se ordenan solos; cambiarlos no toca ningún producto.',
    touch: 'Tocá un número para cambiarlo',
    key: (n: number) => `Margen de la tecla ${n}`,
    sells: 'Vende a',
    unit: '%',
    // Un costo de ejemplo, para ver a cuánto vende cada tecla con el redondeo de ahora.
    example: (cost: string, step: string) => `Con un costo de ${cost} y el redondeo de ${step}`,
  },
  zone: {
    title: 'Zona horaria del negocio',
    subtitle: 'Se fijó al instalar y es la misma para todos.',
    nowIn: 'Ahora en el negocio',
    says: 'Las ventas de hoy van de 0:00 a 23:59 de esta hora, vea quien vea la pantalla.',
    locked: 'Se cambia solo al instalar',
  },
  session: {
    title: 'Tiempos de la sesión',
    subtitle: 'Valen desde ese momento para todas las sesiones, también las abiertas.',
    shorter: 'Más corto',
    longer: 'Más largo',
    at: (time: string) => `a las ${time}`,
    day: 'Un día en el mostrador',
    closesAtLunch: (time: string) =>
      `Se fue a almorzar a las 12:10: la sesión se cierra a las ${time} y a las 13:30 entra de nuevo.`,
    staysAtLunch: 'Se fue a almorzar a las 12:10 y volvió a las 13:30: sigue adentro.',
    endsWhileOpen: (time: string) =>
      `Entró a las 8:00: a las ${time} entra de nuevo, aunque la esté usando.`,
    endsAfterClosing: (time: string) =>
      `Entró a las 8:00: el tope llega a las ${time}, después de cerrar.`,
  },
  lists: {
    title: 'Listas de precios',
    subtitle:
      'Valen desde la lista siguiente que se sube; una que ya está en espera se vuelve a mirar con los valores nuevos.',
    review: 'Al ver qué cambia',
    upload: 'Al subir una lista',
    files: 'Los archivos',
    type: 'Escribí el número; se guarda al salir de la caja',
    initial: (value: string) => `De arranque, ${value}`,
  },
  entry: {
    title: 'La entrada',
    subtitle:
      'Valen desde el próximo intento, sin cortar ninguna sesión; un celular sin conexión sigue con las horas que tenía hasta su próximo pedido.',
    attempts: 'Los intentos',
  },
  photos: {
    title: 'Fotos de los productos',
    subtitle:
      'El archivo más grande que se acepta. La foto se guarda achicada, del tamaño justo para la ficha y la lista: el original no se guarda.',
    upload: 'Al poner una foto',
  },
  pairing: {
    title: 'Días del vínculo',
    subtitle: 'Vale para todos los vínculos, también los que ya existen.',
    expires: 'Si hoy se espejan por última vez, vence el',
    howMany: 'Cuántos días',
    days: 'días',
    weeks: 'Cada cuadrito, una semana',
  },
  units: {
    minutes: (n: number) => `${n} min`,
    hours: (n: number) => `${n} h`,
    perMinute: (n: number) => `${n} por minuto`,
    perHour: (n: number) => `${n} por hora`,
    days: (n: number) => `${n} días`,
    percent: (n: number) => `${n} %`,
    mb: (n: string) => `${n} MB`,
    rows: (n: string) => `${n} filas`,
  },
};

export type { Words };
