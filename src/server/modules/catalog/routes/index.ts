// Las rutas del catálogo (diseño de 07, § 3, y de 07b2a, § 3): buscar y ver, cambiar un producto y su
// foto.
import { registerChangeRoutes } from './changes.ts';
import { type CatalogDependencies, createRoutesContext } from './context.ts';
import { registerPhotoRoutes } from './photo.ts';
import { registerProductRoutes } from './products.ts';

export function registerRoutes(deps: CatalogDependencies): void {
  const ctx = createRoutesContext(deps);
  registerProductRoutes(ctx);
  registerChangeRoutes(ctx);
  registerPhotoRoutes(ctx);
}
