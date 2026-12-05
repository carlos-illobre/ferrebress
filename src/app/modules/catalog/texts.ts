// Los textos de Catálogo → Productos y de la ficha de un producto (07 · pantallas 1 y 2): largos en la
// computadora, que explican, y cortos en el celular, que dicen lo mismo (00 · R1.5).
import { shownDate } from '../../platform/time.ts';

const count = (n: number) => n.toLocaleString('es-AR');

export const catalogTexts = {
  search: { long: 'Buscar por descripción, código o marca', short: 'Buscar' },
  clearSearch: 'Vaciar la búsqueda',
  brand: 'Marca',
  anyBrand: 'Todas las marcas',
  clearBrand: 'Sacar la marca',
  noPrice: 'Sin precio',
  discontinued: 'Dados de baja',
  products: (n: number) => (n === 1 ? '1 producto' : `${count(n)} productos`),
  withoutPrice: (n: number) => `${count(n)} sin precio`,
  discontinuedCount: (n: number) => (n === 1 ? '1 dado de baja' : `${count(n)} dados de baja`),
  // La lista vacía (pantalla 1).
  emptyCatalog: {
    long: 'Todavía no hay productos: salen de las listas de precios de los proveedores.',
    short: 'Todavía no hay productos: salen de las listas.',
  },
  goToLists: 'Ir a Listas',
  noResults: 'Ningún producto con eso.',
  clearFilters: 'Sacar los filtros',
  more: 'Ver más',
  moreFailed: 'No se pudieron traer más productos.',
  loading: 'Cargando los productos…',
  loadFailed: 'No se pudieron traer los productos.',
  retry: 'Reintentar',
  offline: (at: string) => ({
    long: `Sin conexión: es lo último que se vio, a las ${at}. Con conexión se puede buscar y cambiar.`,
    short: `Sin conexión · ${at}`,
  }),
  // Cada renglón y la ficha (R2.4).
  states: { 'no-price': 'sin precio', 'no-cost': 'sin costo' },
  marginOf: (margin: number) => `${count(margin)} %`,
  noMargin: 'sin margen',
  // La ficha (pantalla 2).
  sheet: 'Ficha del producto',
  choose: 'Elegí un producto',
  back: 'Productos',
  // El nombre de la lista y de su lugar, para quien no ve la pantalla.
  list: 'Productos',
  code: 'Código',
  barcode: 'Código de barras',
  noBarcode: 'Sin código de barras',
  unit: 'Unidad',
  vat: 'IVA',
  vatManual: 'puesto a mano',
  price: 'Precio de venta',
  margin: 'Margen',
  otherMargin: 'Otro margen, de 1 a 10.000',
  closeMargin: 'Volver a la búsqueda',
  saveMargin: 'Guardar el margen',
  removeMargin: 'Sacar el margen',
  cost: 'Costo',
  supplier: 'Proveedor',
  noSupplier: 'Sin proveedor',
  openList: 'Ver la lista',
  fromList: (date: string) => `De la lista del ${shownDate(date)}`,
  gone: 'Dado de baja',
  goneSince: (date: string) => `Dado de baja desde la lista del ${shownDate(date)}`,
  goneWithSupplier: 'Dado de baja: su proveedor se dio de baja',
  howCost: 'Así se calcula',
  steps: {
    margin: (margin: number, amount: string) => `× (1 + ${count(margin)} %) = ${amount}`,
    vat: (vat: string, amount: string) => `× (1 + IVA ${vat} %) = ${amount}, sin redondear`,
    rounded: (step: string, amount: string) => `Redondeado a ${step}: ${amount}`,
  },
  // Guardar (R1.4, R1.5, R2.7).
  saved: {
    margin: (value: string) => `Margen: ${value}`,
    unit: (value: string) => `Unidad: ${value}`,
    vat: (value: string) => `IVA: ${value}`,
  },
  undo: 'Deshacer',
  invalidMargin: 'Un número entero de 1 a 10.000',
  changed: (value: string) => `Lo cambió otra persona recién: ahora dice ${value}`,
  listApplying: 'Se está aplicando una lista de este proveedor: probá en un momento',
  missing: (permission: string) => `Falta el permiso «${permission}».`,
  notFound: 'Este producto ya no está.',
  tooMany: 'Muchos pedidos seguidos: esperá un momento.',
  failed: 'No se pudo guardar. Probá de nuevo.',
  productFailed: 'No se pudo traer el producto.',
};
