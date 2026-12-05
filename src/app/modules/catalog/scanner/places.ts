// La parte del catálogo del lector (03 · R9; diseño de 07b1, § 5): sus lugares, la búsqueda y la caja
// del código de un producto. El lector no sabe qué son: solo los devuelve con lo leído.
import { scanner } from '../../../platform/scanner/scanner.ts';

export const searchPlace = 'catalog.search';
export const barcodePlace = (id: string) => `catalog.barcode:${id}`;

// Un solo pedido por pantalla: uno nuevo cierra el anterior (platform/scanner/).
export const scanFor = (place: string, onCode: (code: string) => void) =>
  scanner.open(place, onCode);
