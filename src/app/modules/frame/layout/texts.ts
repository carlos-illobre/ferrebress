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
} as const;
