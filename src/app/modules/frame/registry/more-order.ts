// Más, en el orden de Zócalo 00 · R1.2, sin Extensiones, que no se construye en esta etapa (ADR-026): el
// marco tiene esta lista y cada módulo genérico registra su opción con uno de estos identificadores.
export const moreOrder = [
  'processes',
  'tickets',
  'users',
  'deviceSettings',
  'administration',
  'manual',
] as const;

export const isMoreOption = (id: string) => (moreOrder as readonly string[]).includes(id);
