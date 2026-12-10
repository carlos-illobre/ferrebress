// Los atajos de la pantalla de un proveedor (08 · pantalla 4): uno para cada parte, subir una lista,
// agregar un descuento, mover el elegido con Alt ↑ ↓ y reintentar sin conexión.
import { defineShortcuts } from '@ferrebress/keyboard';
import type { Part, Supplier } from '../supplier/supplier.ts';
import { supplierTexts } from '../supplier/texts.ts';

const show = (model: Supplier, part: Part) => model.parts.includes(part) && model.choose(part);
const editingTerms = (model: Supplier) => model.part === 'terms' && model.editable;

const texts = supplierTexts;
const part = (which: Part) => ({
  run: (model: Supplier) => show(model, which),
  name: texts.parts[which],
});
// El descuento elegido, un lugar más arriba o más abajo.
const move = (step: 1 | -1, name: string) => ({
  run: (model: Supplier) =>
    editingTerms(model) &&
    !!model.chosenDiscount &&
    void model.moveDiscount(model.chosenDiscount, step),
  name,
});

export const shortcuts = defineShortcuts<Supplier>('price-lists-supplier', {
  retry: { run: (model) => (model.failed || !model.live) && model.retry(), name: texts.retry },
  data: part('data'),
  terms: part('terms'),
  lists: part('lists'),
  items: part('items'),
  upload: { run: (model) => model.canUpload && model.pick(), name: texts.upload },
  addDiscount: {
    run: (model) => editingTerms(model) && !model.adding && model.startAdding(),
    name: texts.addDiscount,
  },
  up: move(-1, texts.up),
  down: move(1, texts.down),
});
