// Los atajos de Catálogo → Listas (08 · pantalla 1): subir una lista, dar de alta un proveedor y
// reintentar sin conexión. El buscador se alcanza con «/» y los proveedores se recorren con las
// flechas (la navegación).
import { defineShortcuts } from '@ferrebress/keyboard';
import type { Suppliers } from '../suppliers/suppliers.ts';
import { suppliersTexts } from '../suppliers/texts-suppliers.ts';
import { uploadsTexts } from '../uploads/texts.ts';

export const shortcuts = defineShortcuts<Suppliers>('price-lists-suppliers', {
  retry: {
    run: (model) => (model.failed || !model.live) && model.retry(),
    name: suppliersTexts.retry,
  },
  add: {
    run: (model) => model.canAdd && !model.adding && model.startAdding(),
    name: suppliersTexts.add,
  },
  upload: { run: (model) => model.canUpload && model.pick(), name: uploadsTexts.upload },
});
