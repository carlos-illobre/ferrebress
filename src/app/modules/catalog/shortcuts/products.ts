// Los atajos de Catálogo → Productos y la ficha (07 · pantallas 1 y 2; diseño de la aplicación de 07,
// § 4): los cinco márgenes rápidos (con Alt, que no se escribe: Mayús + 2 es la comilla, E37), la caja
// del margen, las opciones de la unidad y del IVA, «Reintentar» (la ficha o la lista), «Así se calcula»,
// el lector (Alt + E, la de toda la aplicación: para la caja del código si el cursor está en ella; si
// no, para la búsqueda, salvo mientras se elige a qué producto cargarle un código), la caja del código
// de barras y la foto (Ctrl + V no es un atajo: es pegar, photos/use-paste.ts). La búsqueda se alcanza
// con «/» y los productos se recorren con ↑ ↓ (la navegación). Las teclas de arranque están en keys.ts.
import { defineShortcuts } from '@ferrebress/keyboard';
import type { Products } from '../products/use-products.ts';
import { catalogTexts } from '../texts.ts';

// El margen rápido de esa tecla, si hay un producto elegido (si se puede cambiar, lo decide la ficha).
const quick = (n: number) => ({
  run: (model: Products) => {
    const option = model.product.lines?.quick[n];
    return !!option && !!model.product.setMargin(option.margin);
  },
  name: `Margen rápido ${n + 1}`,
});

export const shortcuts = defineShortcuts<Products>('catalog-products', {
  // La ficha que no llegó o, si no, la lista.
  retry: {
    run: (model) => {
      if (model.product.loadFailed) model.product.retryProduct();
      else if (model.failed || !model.live) model.retry();
      else return false;
      return true;
    },
    name: catalogTexts.retry,
  },
  quick1: quick(0),
  quick2: quick(1),
  quick3: quick(2),
  quick4: quick(3),
  quick5: quick(4),
  margin: {
    run: (model) => model.product.canMargin && model.goTo('margin'),
    name: catalogTexts.margin,
  },
  unit: { run: (model) => !!model.product.shown && model.goTo('unit'), name: catalogTexts.unit },
  vat: { run: (model) => !!model.product.shown && model.goTo('vat'), name: catalogTexts.vat },
  scan: {
    run: (model) => {
      if (model.inBarcode) model.product.scanBarcode();
      else if (model.canScan) model.scan();
      return true;
    },
    name: catalogTexts.scan,
  },
  barcode: {
    run: (model) => model.product.canData && model.goTo('barcode'),
    name: catalogTexts.barcode,
  },
  // La foto: Enter elige un archivo (R8.11).
  photo: { run: (model) => model.product.canPhoto && model.goTo('photo'), name: 'Foto' },
  // F1 se queda con la tecla en esta pantalla aunque no haya nada que plegar: así no abre la ayuda
  // del navegador.
  how: {
    run: (model) => {
      if (model.product.lines?.how) model.toggleHow();
      return true;
    },
    name: catalogTexts.howCost,
  },
});
