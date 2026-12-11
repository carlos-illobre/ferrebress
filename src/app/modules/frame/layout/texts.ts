// Los textos del marco de la 1.5 que no tenía el de hoy (texts.ts): el ojo, el sol y la luna, «Avisar»,
// la tira con «Más» y «Próximamente», con las palabras de la maqueta (common/frame.js y phone-frame.js).
import type { Words } from '../../../platform/view/words.ts';

export const layoutTexts = {
  // Zócalo 00 · R1.13: su nombre dice qué hace.
  eye: { hide: 'Ocultar los importes', show: 'Mostrar los importes' },
  // Zócalo 00 · R11.2: su nombre dice a qué modo lleva.
  theme: { toDark: 'Modo oscuro', toLight: 'Modo claro' },
  report: 'Avisar',
  reportDetail: 'Un error o una mejora',
  // Lo que dice «Avisar» mientras Mejoras y errores no está (lo trae tickets).
  reportSoon: { long: 'Avisar · pronto. Todavía no está.', short: 'Avisar · pronto.' } as Words,
  person: 'Tu sesión',
  // La tira de pestañas (Zócalo 00 · R1.11): «Más» al final, con la abierta si es una de las de «Más».
  tabsMore: 'Más',
  tabsMoreLine: (part: string) => `Las pestañas de ${part} que no entran`,
  tabsOpen: 'Abierta',
  screenDots: 'Otras cosas',
  soonTitle: 'Próximamente',
  soonLine: 'Esta pantalla todavía no está en la versión 1.5.',
  // La luz (Zócalo 00 · R4.1): a la vista, lo corto; en la tarjeta y en su nombre, lo largo.
  light: {
    online: (): Words => ({ long: 'En línea · todo enviado', short: 'En línea' }),
    sending: (): Words => ({ long: 'Enviando…', short: 'Enviando…' }),
    offline: (count: number): Words => ({
      long: `Sin conexión · ${count} por enviar`,
      short: 'Sin conexión',
    }),
  },
  connection: (said: string) => `La conexión: ${said}`,
  // «Sin permiso» (Zócalo 02 · R7.7): qué falta, con su porqué en la «?».
  missing: (permission: string) => `Falta «${permission}».`,
  why: 'Para qué sirve',
  understood: 'Entendido',
  // «Ya no tenés permiso» (R7.8): la cuenta hasta la primera opción.
  leavingIn: (seconds: number, first: string) => `En ${seconds} s vas a ${first}`,
  // El ambiente de pruebas: el cartel de la cinta de obra (00 · R10.1).
  testing: 'Ambiente de prueba · nada de esto es real',
} as const;
