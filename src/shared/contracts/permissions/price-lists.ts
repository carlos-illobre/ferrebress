// Los permisos de las listas de precios (08 · R1.2, R10.14, R17.2), en el grupo Catálogo. «Lectores
// generados por IA» incluye «IA»: el lector lo escribe la IA (02 · R9.2).
import type { PermissionDef } from './permission-catalog/create-permission-catalog.ts';

export const priceListsPermissions = [
  {
    id: 'price-lists.costs',
    group: 'catalog',
    name: 'Ver costos',
    explanation:
      'Ver cómo cobra cada proveedor, sus listas, los costos con su explicación y los productos de cada proveedor, y bajar el archivo original de una lista.',
    includes: [],
  },
  {
    id: 'price-lists.suppliers',
    group: 'catalog',
    name: 'Administrar proveedores',
    explanation:
      'Dar de alta, cambiar, dar de baja y reactivar un proveedor, y cambiar cómo cobra. Incluye «Ver costos».',
    includes: ['price-lists.costs'],
  },
  {
    id: 'price-lists.load',
    group: 'catalog',
    name: 'Cargar listas',
    explanation:
      'Subir una lista, aplicarla y descartarla; con «Otros formatos y ofertas», también cargar, cambiar y anular ofertas. Incluye «Ver costos».',
    includes: ['price-lists.costs'],
  },
  {
    id: 'price-lists.ai-chat',
    group: 'catalog',
    name: 'Chatear con la IA',
    explanation:
      'Contestarle a la IA y escribirle mientras lee una lista; hace falta además «Cargar listas». Incluye «Lectores generados por IA».',
    includes: ['price-lists.ai-readers'],
  },
  {
    id: 'price-lists.ai-readers',
    group: 'catalog',
    name: 'Lectores generados por IA',
    explanation:
      'Que la IA lea una planilla que ningún lector reconoce y escriba su lector. Incluye «IA».',
    includes: ['ai.use'],
  },
  {
    id: 'price-lists.formats',
    group: 'catalog',
    name: 'Otros formatos y ofertas',
    explanation: 'Cargar listas en PDF, y cargar, cambiar y anular ofertas.',
    includes: [],
  },
  {
    id: 'price-lists.own',
    group: 'catalog',
    name: 'Productos propios y combos',
    explanation: 'La lista propia, los productos propios, los combos y los servicios.',
    includes: [],
  },
  {
    id: 'price-lists.dollars',
    group: 'catalog',
    name: 'Productos en dólares',
    explanation: 'Las listas en dólares, lo que se vende en dólares y la cotización del dólar.',
    includes: [],
  },
] as const satisfies readonly PermissionDef[];
