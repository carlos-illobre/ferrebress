// Crea los módulos del servidor en el orden de la arquitectura («El orden y los dueños de los datos»;
// assembly.md § 3.2): cada uno recibe las fachadas de los que van antes, y lo que le pide a uno de
// después le llega por un puerto que este archivo llena cuando el otro ya existe (ADR-028). Junta también
// lo que registra cada uno en lo compartido, para el control del arranque (boot.ts). Lo usan main.ts y
// las pruebas, así lo que conecta se prueba.
import { headerFields } from '@ferrebress/shared/assembly/header-fields';
import { catalog as permissionCatalog } from '@ferrebress/shared/assembly/permissions';
import { fixedRoles } from '@ferrebress/shared/assembly/roles';
import type { CostSource } from '@ferrebress/shared/contracts/catalog';
import type { JWTVerifyGetKey } from 'jose';
import * as administration from '../modules/administration/index.ts';
import * as anomalies from '../modules/anomalies/index.ts';
import * as auditLog from '../modules/audit-log/index.ts';
import * as catalog from '../modules/catalog/index.ts';
import * as deviceLink from '../modules/device-link/index.ts';
import * as keyboardShortcuts from '../modules/keyboard-shortcuts/index.ts';
import * as priceLists from '../modules/price-lists/index.ts';
import * as signIn from '../modules/sign-in/index.ts';
import * as users from '../modules/users/index.ts';
import { sleep } from '../platform/clock.ts';
import type { Shrinker } from '../platform/images/images.ts';
import { createPorts } from './ports.ts';

export type ModulesOptions = {
  // Las llaves de Google y cómo esperar el próximo código: las pruebas pasan las suyas.
  googleKeys?: JWTVerifyGetKey;
  wait?: (ms: number) => Promise<void>;
  // Los dueños de los ajustes que piden confirmar (el catálogo, el redondeo): las pruebas de
  // Administración pasan los suyos.
  confirmations?: administration.SettingConfirmations;
  // Dónde están los lectores de un programador y los procesos lectores: las pruebas pasan los suyos.
  priceLists?: priceLists.PriceListsOptions;
  // Si el catálogo achica la imagen de prueba al arrancar (ADR-023); sin decirlo, sí.
  checkImages?: boolean;
};

// Lo que los módulos de antes le piden a los de después.
function forwardPorts() {
  const ports = createPorts();
  return {
    ports,
    // Cuántas sesiones y celulares tiene cada persona (diseño de 02, § 3).
    accessCounts: ports.port<users.AccessCounts>({
      name: 'accessCounts',
      asks: 'users',
      fills: 'sign-in',
    }),
    // El redondeo pide confirmar cuántos precios cambian, y el logo se achica con el proceso de las fotos.
    roundingStep: ports.port<administration.SettingConfirmation>({
      name: 'SettingConfirmations.roundingStep',
      asks: 'administration',
      fills: 'catalog',
    }),
    images: ports.port<() => Shrinker>({
      name: 'images',
      asks: 'administration',
      fills: 'catalog',
    }),
    // La cuenta del costo de un producto, que saben las listas.
    costSourceOf: ports.port<(productId: string) => Promise<CostSource | undefined>>({
      name: 'costSourceOf',
      asks: 'catalog',
      fills: 'price-lists',
    }),
  };
}

type Ahead = ReturnType<typeof forwardPorts>;

// Los genéricos, del 1 al 12 de la arquitectura.
function createGenerics(ahead: Ahead, options: ModulesOptions) {
  const people = users.create({
    accessCounts: (userIds, asking) => ahead.accessCounts.get()(userIds, asking),
  });
  const admin = administration.create({
    nameOf: (id) => people.users.nameOf(id),
    // Con el getter, Administración lee el dueño del redondeo cuando lo usa, ya lleno.
    confirmations: options.confirmations ?? {
      get roundingStep() {
        return ahead.roundingStep.get();
      },
    },
    images: () => ahead.images.get()(),
  });
  const settings = () => admin.administration.settings();
  const entry = signIn.create({ users: people.users, settings, ...options });
  // El vínculo espera con el mismo reloj que la entrada (sus códigos del QR se renuevan igual).
  const link = deviceLink.create({
    wait: options.wait ?? sleep,
    pairingDays: () => settings().pairingDays,
  });
  const found = anomalies.create({ nameOf: (id) => people.users.nameOf(id) });
  const modules = [people.module, admin.module, entry, link, auditLog.create(), found.module];
  return {
    modules: [...modules, keyboardShortcuts.create()],
    people,
    admin,
    entry,
    found,
    settings,
  };
}

// Los de la ferretería, después de los genéricos y en su orden.
function createOwn(
  ahead: Ahead,
  generics: ReturnType<typeof createGenerics>,
  options: ModulesOptions,
) {
  const { people, found, settings } = generics;
  // El catálogo recalcula los precios cuando cambia el redondeo y achica el logo del negocio con el
  // proceso de sus fotos; las pruebas de Administración pasan un recálculo de mentira.
  const products = catalog.create({
    costSourceOf: (productId) => ahead.costSourceOf.get()(productId),
    settings,
    checkImages: options.checkImages ?? true,
  });
  const lists = priceLists.create(
    {
      ...{ catalog: products.catalog, anomalies: found.anomalies, settings },
      nameOf: (id) => people.users.nameOf(id),
    },
    options.priceLists,
  );
  return { modules: [products.module, lists.module], products, lists };
}

export function createModules(options: ModulesOptions = {}) {
  const ahead = forwardPorts();
  const generics = createGenerics(ahead, options);
  const { products, lists, modules } = createOwn(ahead, generics, options);
  ahead.accessCounts.fill(generics.entry.accessCounts);
  ahead.roundingStep.fill(products.recalculator);
  ahead.images.fill(products.images);
  ahead.costSourceOf.fill((productId) => lists.priceLists.costSourceOf(productId));
  return {
    modules: [...generics.modules, ...modules],
    ports: ahead.ports,
    registries: { catalog: permissionCatalog, fixedRoles, headerFields },
    users: generics.people.users,
    people: generics.people.people,
    administration: generics.admin.administration,
    anomalies: generics.found.anomalies,
    catalog: products.catalog,
    priceLists: lists.priceLists,
  };
}

export type Assembled = ReturnType<typeof createModules>;
