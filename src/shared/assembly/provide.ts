// Le da a lo genérico el catálogo de permisos y el registro de los ajustes de la ferretería (T152;
// assembly.md § 6). El `main.ts` de cada lado lo importa primero, sin nombres: así corre antes que
// cualquier módulo, que los puede leer al cargarse. Las pruebas lo importan desde su `setup.ts`.
import { provideCatalog } from '../contracts/permissions/permission-catalog/provided-catalog.ts';
import { provideSettings } from '../contracts/settings/setting-registry/provided-settings.ts';
import { catalog, type PermissionId } from './permissions.ts';
import { settings } from './settings.ts';

// Lo genérico nombra los permisos y los ajustes por los tipos que le suma el armado. Con otro nombre:
// dentro de `declare module`, `PermissionId` y `settings` serían los de ese archivo. Están acá, en lo que
// importa cada `main.ts`, para que cada lado los vea.
type ShopPermissionId = PermissionId;
type ShopSettings = typeof settings;
declare module '../contracts/permissions/permission-catalog/provided-catalog.ts' {
  interface ProvidedPermissions {
    id: ShopPermissionId;
  }
}
declare module '../contracts/settings/setting-registry/provided-settings.ts' {
  interface ProvidedSettings {
    registry: ShopSettings;
  }
}

provideCatalog(catalog);
provideSettings(settings);
