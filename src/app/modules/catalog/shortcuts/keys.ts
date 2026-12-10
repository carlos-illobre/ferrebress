// Los atajos de arranque de Catálogo → Productos y la ficha (Zócalo 13 · R3, R4.1; 07 · pantallas), como
// los deja normalizeCombo. Escanear no está: es Alt + E, la de toda la aplicación (R3.5), que hace el
// «scan» de esta pantalla. La foto va con H, como en la maqueta elegida, porque Alt + O es el modo
// claro u oscuro en toda la aplicación.
export const keys: Record<string, string> = {
  'catalog-products.retry': 'Alt+R',
  'catalog-products.quick1': 'Alt+1',
  'catalog-products.quick2': 'Alt+2',
  'catalog-products.quick3': 'Alt+3',
  'catalog-products.quick4': 'Alt+4',
  'catalog-products.quick5': 'Alt+5',
  'catalog-products.margin': 'Alt+M',
  'catalog-products.unit': 'Alt+U',
  'catalog-products.vat': 'Alt+I',
  'catalog-products.how': 'F1',
  'catalog-products.barcode': 'Alt+K',
  'catalog-products.photo': 'Alt+H',
};
