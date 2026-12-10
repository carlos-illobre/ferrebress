// Arma los módulos del servidor y los conecta entre sí (diseño de 02, § 3): personas recibe de entrar
// cuántas sesiones y celulares tiene cada una, y entrar recibe la fachada de personas. Quién hizo qué
// no depende de nadie: lee la auditoría. Lo usan
// main.ts y las pruebas, así lo que conecta se prueba.
import type { JWTVerifyGetKey } from 'jose';
import {
  createAdministrationModule,
  type SettingConfirmations,
} from './modules/administration/index.ts';
import { createAnomaliesModule } from './modules/anomalies/index.ts';
import { createAuditLogModule } from './modules/audit-log/index.ts';
import { createCatalogModule } from './modules/catalog/index.ts';
import { createDeviceLinkModule } from './modules/device-link/index.ts';
import { createKeyboardShortcutsModule } from './modules/keyboard-shortcuts/index.ts';
import { createPriceListsModule, type PriceListsOptions } from './modules/price-lists/index.ts';
import { createSignInModule } from './modules/sign-in/index.ts';
import { createUsersModule } from './modules/users/index.ts';
import { sleep } from './platform/clock.ts';

export type ModulesOptions = {
  // Las llaves de Google y cómo esperar el próximo código: las pruebas pasan las suyas.
  googleKeys?: JWTVerifyGetKey;
  wait?: (ms: number) => Promise<void>;
  // Los dueños de los ajustes que piden confirmar (el catálogo, el redondeo): las pruebas de
  // Administración pasan los suyos.
  confirmations?: SettingConfirmations;
  // Dónde están los lectores de un programador y los procesos lectores: las pruebas pasan los suyos.
  priceLists?: PriceListsOptions;
  // Si el catálogo achica la imagen de prueba al arrancar (ADR-023); sin decirlo, sí.
  checkImages?: boolean;
};

export function createModules(options: ModulesOptions = {}) {
  const users = createUsersModule({
    accessCounts: (userIds, asking) => signIn.accessCounts(userIds, asking),
  });
  // El catálogo recalcula los precios cuando cambia el redondeo y achica el logo del negocio con el
  // proceso de sus fotos; las pruebas de Administración pasan un recálculo de mentira. La cuenta del costo de un producto se la dan las listas.
  const catalog = createCatalogModule({
    costSourceOf: (productId) => priceLists.priceLists.costSourceOf(productId),
    settings: () => admin.administration.settings(),
    checkImages: options.checkImages ?? true,
  });
  const admin = createAdministrationModule({
    nameOf: (id) => users.users.nameOf(id),
    confirmations: options.confirmations ?? { roundingStep: catalog.recalculator },
    images: catalog.images,
  });
  const signIn = createSignInModule({
    users: users.users,
    settings: () => admin.administration.settings(),
    ...options,
  });
  // El vínculo espera con el mismo reloj que la entrada (sus códigos del QR se renuevan igual).
  const deviceLink = createDeviceLinkModule({
    wait: options.wait ?? sleep,
    pairingDays: () => admin.administration.settings().pairingDays,
  });
  const anomalies = createAnomaliesModule({ nameOf: (id) => users.users.nameOf(id) });
  const priceLists = createPriceListsModule(
    {
      catalog: catalog.catalog,
      anomalies: anomalies.anomalies,
      settings: () => admin.administration.settings(),
      nameOf: (id) => users.users.nameOf(id),
    },
    options.priceLists,
  );
  const modules = [
    ...[admin.module, users.module, signIn, createAuditLogModule(), deviceLink],
    ...[anomalies.module, catalog.module, priceLists.module, createKeyboardShortcutsModule()],
  ];
  return {
    modules,
    users: users.users,
    people: users.people,
    administration: admin.administration,
    anomalies: anomalies.anomalies,
    catalog: catalog.catalog,
    priceLists: priceLists.priceLists,
  };
}
