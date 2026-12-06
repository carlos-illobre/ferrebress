// Los atajos de Catálogo → Productos y la ficha (07 · pantallas 1 y 2; diseño de la aplicación de 07,
// § 4): los cinco márgenes rápidos (con Alt, que no se escribe: Mayús + 2 es la comilla, E37), la caja
// del margen, las opciones de la unidad y del IVA, «Reintentar» (la ficha o la lista), «Así se calcula»,
// el lector (Alt + E: para la caja del código si el cursor está en ella; si no, para la búsqueda, salvo
// mientras se elige a qué producto cargarle un código), la caja del código de barras (Alt + K) y la
// foto (Alt + O; Ctrl + V no es un atajo: es pegar, photos/use-paste.ts). La búsqueda se alcanza con «/»
// y los productos se recorren con ↑ ↓ (la navegación). Las teclas están en keyboard/shortcuts/keymap.ts.
import { defineShortcuts } from '@ferrebress/keyboard';
import type { Products } from '../products/use-products.ts';

// El margen rápido de esa tecla, si hay un producto elegido (si se puede cambiar, lo decide la ficha).
const quick = (n: number) => (model: Products) => {
  const option = model.product.lines?.quick[n];
  return !!option && !!model.product.setMargin(option.margin);
};

export const shortcuts = defineShortcuts<Products>('catalog-products', {
  // La ficha que no llegó o, si no, la lista.
  retry: (model) => {
    if (model.product.loadFailed) model.product.retryProduct();
    else if (model.failed || !model.live) model.retry();
    else return false;
    return true;
  },
  quick1: quick(0),
  quick2: quick(1),
  quick3: quick(2),
  quick4: quick(3),
  quick5: quick(4),
  margin: (model) => model.product.canMargin && model.goTo('margin'),
  unit: (model) => !!model.product.shown && model.goTo('unit'),
  vat: (model) => !!model.product.shown && model.goTo('vat'),
  scan: (model) => {
    if (model.inBarcode) model.product.scanBarcode();
    else if (model.canScan) model.scan();
    return true;
  },
  barcode: (model) => model.product.canData && model.goTo('barcode'),
  // La foto: Enter elige un archivo (R8.11).
  photo: (model) => model.product.canPhoto && model.goTo('photo'),
  // F1 se queda con la tecla en esta pantalla aunque no haya nada que plegar: así no abre la ayuda
  // del navegador.
  how: (model) => {
    if (model.product.lines?.how) model.toggleHow();
    return true;
  },
});
