// Qué pastillas con número se ven (Zócalo 00 · R3.7): la que vale 0 no, salvo la elegida, que se sigue
// viendo hasta que se la suelte. Lo decide el modelo de cada pantalla con esta función, así la pieza solo
// dibuja lo que recibe y otra vista no tiene que repetir la regla.
export const shownFilters = <Filter extends { id: string; count: number }>(
  filters: readonly Filter[],
  selected: string | undefined,
): Filter[] => filters.filter((filter) => filter.count > 0 || filter.id === selected);
