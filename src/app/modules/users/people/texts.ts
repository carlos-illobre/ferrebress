// Los textos de la pestaña Usuarios de la 1.5 (maqueta v15 desktop/users y phone/users): la lista, sus
// filtros y la tarjeta de una persona. Aparte de los de la vista básica (texts.ts), que dibuja otra
// maqueta. Cuando la maqueta dice algo distinto en el celular, va `narrow`.

import type { Way } from '@ferrebress/shared/contracts/users';
import { fixedRoleTexts } from '../fixed-roles.ts';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const peopleTexts = {
  search: 'Buscá por nombre o correo',
  searchNarrow: 'Nombre o correo',
  searchLabel: 'Buscar a una persona',
  clearSearch: 'Borrar',
  filters: { all: 'Todas', active: 'Activas', off: 'De baja' },
  roleLabel: 'Filtrar por rol',
  allRoles: 'Todos los roles',
  // Lo que pide una regla y la maqueta no dibuja (constitución XV): plegado.
  never: 'Sin entrar aún',
  neverFilter: 'Ver solo las que no entraron',
  groups: { active: 'Activas', off: 'Dadas de baja' },
  list: 'Personas',
  you: 'Vos',
  off: 'De baja',
  noName: 'Sin nombre',
  noNameNarrow: 'Sin nombre: se ve el correo',
  offSince: (date: string) => `De baja desde el ${date}`,
  sessions: 'Sesiones abiertas',
  phones: 'Celulares con huella',
  nobody: 'Nadie coincide',
  clearFilters: 'Sacar los filtros',
  searched: (text: string) => `«${text}»`,
  // En el celular.
  find: 'Buscar usuario',
  show: 'Mostrar',
  role: 'Rol',
  found: (n: number) => plural(n, 'persona', 'personas'),
  see: 'Ver',
};

export const personTexts = {
  choose: 'Elegí a alguien de la lista',
  back: 'Usuarios',
  active: 'Activa',
  off: 'Dada de baja',
  offNarrow: 'De baja',
  never: 'Todavía no entró',
  acts: {
    rename: 'Cambiar el nombre',
    email: 'Cambiar el correo',
    delete: 'Borrar',
    deactivate: 'Dar de baja',
    activate: 'Dar de alta',
    roles: 'Cambiar los roles',
  },
  more: 'Más acciones de la persona',
  // Por qué una opción del «…» del celular está apagada, y lo de abajo de «Borrar».
  disabled: {
    email: 'Ya entró: su cuenta queda atada',
    self: 'A vos te da de baja otra persona',
    sole: 'Es el único Superadministrador',
  },
  deleteSmall: 'Nunca entró: desaparece del todo',
  // Cada aviso, en una línea; el porqué, en «?».
  notes: {
    outranks: {
      line: 'Tiene permisos que vos no tenés',
      title: 'Permisos',
      why: 'No le podés cambiar el nombre ni el correo, darla de baja ni cortarle sesiones.',
    },
    sole: {
      line: 'Único Superadministrador: no se corta ni se da de baja',
      title: 'El único Superadministrador',
      why: `${fixedRoleTexts.soleSuperadminNote}. Para cortarle las sesiones, quitarle el celular o darlo de baja, primero dale el rol a otra persona.`,
    },
    off: {
      title: 'Dada de baja',
      why: 'No entra: ve el mismo mensaje que una cuenta no autorizada. Conserva sus roles y vuelve con ellos si la das de alta; sus celulares con huella, no.',
    },
    never: {
      line: 'Todavía no entró · avisale por fuera',
      lineNarrow: 'Todavía no entró · avisale vos',
      title: 'Todavía no entró',
      why: 'No le llega ningún correo: avisale vos. Mientras tanto se le puede cambiar el correo, o borrarla si fue un alta equivocada.',
    },
  },
  whyLabel: 'Por qué',
  ok: 'Entendido',
  roles: 'Roles',
  // La propia lleva a Configuración (02 · R5.1).
  mine: 'Tus sesiones y celulares',
  mineWhere: 'En Configuración',
  selfNote: 'A vos mismo te da de baja otra persona.',
  sessions: 'Sesiones abiertas',
  closeAll: 'Cerrar todas',
  close: 'Cerrar',
  noSessions: (off: boolean) => (off ? 'Se cerraron todas al darla de baja.' : 'Ninguna abierta.'),
  phones: 'Celulares con huella',
  remove: 'Quitar',
  removeTitle: 'Quitar un celular',
  removeWhy:
    'Cierra también su sesión y las de las computadoras que hizo entrar con su código, y le apaga «Trabajar sin conexión».',
  noPhones: (off: boolean, never: boolean) =>
    off
      ? 'Se quitaron al darla de baja: al volver, los vincula de nuevo.'
      : `Ninguno: entra con Google${never ? ' cuando entre por primera vez.' : '.'}`,
  loading: 'Buscando sus sesiones',
  // Cómo entró cada sesión (02 · R5.2), con su ícono.
  how: {
    google: 'Entró con Google',
    passkey: 'Entró con la huella',
    qr: 'Entró con el código QR',
    offline: 'Entró con la huella, sin conexión',
  } satisfies Record<Way, string>,
  howNarrow: {
    google: 'Google',
    passkey: 'Huella',
    qr: 'Código QR',
    offline: 'Huella, sin conexión',
  } satisfies Record<Way, string>,
  used: (since: string) => `último uso ${since}`,
  usedSession: (since: string) => `usada ${since}`,
  usedPhone: (since: string) => `usado ${since}`,
  neverUsed: 'sin usar todavía',
  linked: (date: string) => `Vinculado el ${date}`,
};
