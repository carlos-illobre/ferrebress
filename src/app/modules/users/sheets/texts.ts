// Los textos de lo que se abre encima de Usuarios en la 1.5 (maqueta desktop/users y phone/users): largos
// en la computadora, cortos en el celular (00 · R3). Los de la vista de hoy siguen en ../texts.ts.
import type { Words } from '../../../platform/view/words.ts';

const words = (long: string, short: string): Words => ({ long, short });
const same = (text: string): Words => ({ long: text, short: text });
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const sheetTexts = {
  cancel: 'Cancelar',
  enter: 'Enter',
  // Autorizar a alguien (R3.3).
  authorize: 'Autorizar a alguien',
  authorizeLead: words(
    'Entra con su cuenta de Google y puede lo que permitan sus roles',
    'Entra con Google y puede lo que den sus roles',
  ),
  authorizeYes: 'Autorizar',
  email: 'Correo de Google',
  emailPlaceholder: 'nombre@gmail.com',
  emailHelp: words(
    'De cualquier cuenta de Google, también la de la ferretería.',
    'De cualquier cuenta de Google.',
  ),
  name: 'Nombre',
  optional: 'opcional',
  namePlaceholder: 'Como lo llaman en el local',
  nameHelp: words(
    'Si lo dejás vacío, se usa el que trae Google cuando entre; hasta entonces, el correo.',
    'Vacío: el de Google cuando entre.',
  ),
  roles: 'Roles',
  rolesOptional: 'al menos uno, elegido a mano',
  noMail: words(
    'No le mandamos ningún correo: avisale vos que ya puede entrar con esa cuenta.',
    'No le llega ningún correo: avisale vos.',
  ),
  pickOne: same('Elegí al menos un rol: así nadie entra con más de lo que necesita.'),
  badEmail: words(
    'Eso no parece un correo: va como nombre@gmail.com o el de la ferretería',
    'Eso no es un correo: va como nombre@gmail.com',
  ),
  taken: (name: string, off: boolean) =>
    words(
      `Ese correo ya está cargado: es de ${name}${off ? ', dada de baja. Si vuelve, dala de alta.' : '.'}`,
      `Ya está cargado: es de ${name}${off ? ', de baja. Si vuelve, dala de alta.' : '.'}`,
    ),
  takenSomeone: same('Ese correo ya está cargado.'),
  // Los roles de una persona (02 · pantalla 3; R7.5, R7.14).
  rolesOf: (name: string) => `Los roles de ${name}`,
  rolesLead: words(
    'Puede todo lo que permite cualquiera de sus roles. Vale desde su próximo pedido, sin volver a entrar.',
    'Vale desde su próximo pedido',
  ),
  canDo: (name: string) => `¿Qué puede hacer ${name}?`,
  saveRoles: 'Guardar los roles',
  withChange: 'Con este cambio',
  noChange: 'Todavía no cambiaste nada.',
  gains: (n: number) => `Suma ${n}`,
  loses: (n: number) => `Pierde ${n}`,
  nothing: 'Nada',
  leaves: (n: number) => `Queda con ${n} permisos.`,
  more: (n: number) => `y ${n} más`,
  permissions: (n: number) => plural(n, 'permiso', 'permisos'),
  closedWhy: 'Lo da y lo saca solo quien lo tiene',
  closedGive: 'Lo da solo quien lo tiene',
  selfWhy: 'Te lo saca otra persona que lo tenga',
  like: 'Igual que alguien',
  noDescription: 'Sin descripción',
  chosen: (n: number) => (n === 0 ? 'ninguno' : `${n} elegido${n > 1 ? 's' : ''}`),
  canNow: 'Lo que puede',
  of: (has: number, all: number) => `${has} de ${all}`,
  noCopy: (role: string) => `«${role}» no se copia: lo da solo quien lo tiene`,
  keepOne: same('Tiene que quedar con al menos un rol. Para que no pueda nada, dala de baja.'),
  ownLoss: (permission: string) =>
    words(
      `No te podés sacar «${permission}»: lo tiene que hacer otra persona.`,
      `No te podés sacar «${permission}»: lo hace otra persona.`,
    ),
  // Cambiar el nombre (R3.4, R3.5) y el correo (R3.6).
  rename: 'Cambiar el nombre',
  nameEmpty: (never: boolean) =>
    never
      ? same('Vacío: se ve el correo')
      : words('Vacío: el que trae Google', 'Vacío: el de Google'),
  nameSeen: words(
    'Se ve en toda la aplicación; Google no lo pisa.',
    'Se ve en toda la aplicación. Google nunca lo pisa.',
  ),
  save: 'Guardar',
  changeEmail: 'Cambiar el correo',
  emailWhile: words(
    'Se puede mientras no haya entrado nunca. Después, su cuenta queda atada.',
    'Mientras no haya entrado nunca.',
  ),
  saveEmail: words('Guardar el correo', 'Guardar'),
  // Dar de baja (R4.1) y «Cerrar todas» (R5.4).
  deactivate: (name: string) => `¿Dar de baja a ${name}?`,
  deactivateLead: words('La saca de todo, desde su próximo pedido', 'La saca de todo'),
  offSessions: (n: number) =>
    words(
      `Se cierran sus ${plural(n, 'sesión', 'sesiones')}: cada dispositivo vuelve a la entrada con «Tu sesión se cerró desde otro dispositivo».`,
      `Se cierran sus ${plural(n, 'sesión', 'sesiones')}.`,
    ),
  offPhones: (n: number) =>
    same(
      `Se le quita la huella de ${plural(n, 'celular', 'celulares')}, y con eso «Trabajar sin conexión».`,
    ),
  offEntry: words('Ya no entra: ve el mismo mensaje que una cuenta no autorizada.', 'Ya no entra.'),
  offKeeps: words(
    'Sigue en la lista, como dada de baja, con sus roles: si la das de alta, vuelve con ellos.',
    'Sigue en la lista, con sus roles: si vuelve, vuelve con ellos.',
  ),
  keep: 'No, dejarla',
  deactivateYes: 'Dar de baja',
  closeAll: (n: number) => `¿Cerrar las ${n} sesiones?`,
  closeAllLead: (self: boolean) =>
    words(
      `Cada dispositivo vuelve a la entrada con su próximo pedido. Sirve para un celular robado del que no sabés cuál es la sesión.${self ? ' La de esta computadora sigue abierta.' : ''}`,
      `Cada dispositivo vuelve a la entrada. Sirve si no sabés cuál es la del celular robado.${self ? ' La de este celular sigue abierta.' : ''}`,
    ),
  closeAllYes: (n: number) => `Cerrar las ${n}`,
  // «Se perdió un celular» (R5.7).
  lost: 'Se perdió un celular',
  lostLead: words(
    'Corta todo lo de ese celular de un toque: sus sesiones, las computadoras que hizo entrar y su huella',
    'Corta sus sesiones y su huella',
  ),
  whose: '¿De quién es?',
  whoseNote: 'Están solo las personas con algún celular para cortar.',
  which: '¿Cuál?',
  whoFirst: 'Elegí primero de quién es.',
  phones: (n: number) => plural(n, 'celular', 'celulares'),
  openSession: (n: number) => (n === 1 ? 'sesión abierta' : `${n} sesiones abiertas`),
  withPrint: 'con huella',
  willCut: 'Se corta, sin confirmación',
  cutSession: (device: string, n: number) =>
    n === 1
      ? words(`La sesión abierta en ${device}: vuelve a la entrada.`, `La sesión de ${device}.`)
      : same(`Sus ${n} sesiones abiertas, también las de las computadoras que hizo entrar.`),
  cutPrint: words(
    'Su huella: deja de entrar con ella, de aprobar computadoras y de trabajar sin conexión.',
    'Su huella y «Trabajar sin conexión».',
  ),
  cut: 'Cortar',
  cutDone: (device: string) => `Cortaste ${device}`,
  cutOf: (device: string, owner: string) => `Cortaste ${device} de ${owner}`,
  from: (owner: string) => `De ${owner}`,
  closedSessions: (device: string, n: number) =>
    n === 1
      ? `Se cerró la sesión de ${device}.`
      : `Se cerraron ${n} sesiones, también las de las computadoras que hizo entrar con su código.`,
  removedPrint: 'Se le quitó la huella y «Trabajar sin conexión».',
  logged: 'Queda en Quién hizo qué. Si aparece, se vincula de nuevo.',
  done: 'Listo',
  nobody: 'Nadie tiene un celular con una sesión abierta ni con huella.',
};
