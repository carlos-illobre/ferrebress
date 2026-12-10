// Los ajustes para todos de la ferretería (ADR-042; diseño de 06, § 13.2): junta lo que declara cada
// módulo y fija los grupos, con su tecla, en el orden de la pantalla: los ocho de la ferretería antes de
// los cuatro de Zócalo (06 · R1.3). El de la IA no se lista: lo muestra la pantalla IA. Si algo no
// cierra, falla al arrancar.
import { administrationSettings } from '../contracts/settings/administration.ts';
import { catalogSettings } from '../contracts/settings/catalog.ts';
import { deviceLinkSettings } from '../contracts/settings/device-link.ts';
import { priceListsSettings } from '../contracts/settings/price-lists.ts';
import { createSettingRegistry } from '../contracts/settings/setting-registry/create-setting-registry.ts';
import { signInSettings } from '../contracts/settings/sign-in.ts';

export const settings = createSettingRegistry(
  [
    ...catalogSettings,
    ...priceListsSettings,
    ...signInSettings,
    ...deviceLinkSettings,
    ...administrationSettings,
  ],
  [
    { id: 'prices', name: 'Precios', letter: 'R' },
    { id: 'lists', name: 'Listas de precios', letter: 'L' },
    { id: 'sell', name: 'Vender', letter: 'V' },
    { id: 'invoice', name: 'La factura', letter: 'F' },
    { id: 'warehouse', name: 'Depósito', letter: 'D' },
    { id: 'purchases', name: 'Compras', letter: 'C' },
    { id: 'customers', name: 'Clientes', letter: 'T' },
    { id: 'cash', name: 'Caja y negocio', letter: 'J' },
    { id: 'business', name: 'El negocio', letter: 'N' },
    { id: 'access', name: 'Acceso', letter: 'S' },
    { id: 'offline', name: 'Sin conexión', letter: 'X' },
    { id: 'tickets', name: 'Mejoras y procesos', letter: 'M' },
    { id: 'ai', name: 'IA', letter: 'A', listed: false },
  ],
);

export type SettingKey = (typeof settings.settings)[number]['id'];
