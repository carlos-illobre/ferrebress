// Lo que la lista de Configuración → Atajos de teclado le da a su vista (ADR-019) y lo que recuerda
// mientras está abierta: qué se busca, qué renglón espera la tecla nueva, qué no se pudo elegir y qué
// choca.
export type ShortcutRow = {
  command: string;
  name: string;
  // Una línea chica debajo del nombre («Donde la pantalla lo ofrece»).
  detail?: string;
  // La tecla como se dice («Alt + G»); nula es «Sin tecla» (21 · R5.9).
  key: string | null;
  changed: boolean;
  // «Vuelve a Alt + G»: la tecla de arranque, en «Volver a como viene» del renglón.
  restoreTo: string;
  waiting: boolean;
  // Por qué no se pudo elegir la tecla apretada (R5.5).
  note?: string;
  // «Alt + B ya es «Buscar»», con «Cambiarlas de lugar» o «Cancelar» (R5.4).
  clash?: string;
};
export type ShortcutGroup = { title: string; rows: ShortcutRow[] };
export type ShortcutsScreen = {
  groups: ShortcutGroup[];
  term: string;
  offline: boolean;
  offlineText: string;
  // «Ningún atajo con …», cuando el buscador no encuentra nada.
  empty: string | undefined;
  anyChanged: boolean;
};

// Una tecla elegida que ya usa otra acción, esperando «Cambiarlas de lugar» o «Cancelar».
export type Change = { command: string; combo: string; other: string };
export type ListState = {
  term: string;
  waiting?: string | undefined;
  note?: { command: string; text: string } | undefined;
  pending?: Change | undefined;
};
