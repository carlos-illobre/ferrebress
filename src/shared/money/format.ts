// Cómo se escribe cada tipo de importe y de cantidad (00 · R8). Está en `shared` porque depende del
// paso de redondeo de Administración (06 · R3.6) y lo usan la aplicación y las planillas. Puras: las
// fechas y las horas no van acá, son de `platform/time.ts`.
import type { Unit } from '../contracts/catalog.ts';
import { centsText, formatPesos, priceText } from './money.ts';

// Un precio de venta, con los decimales del paso: «$ 45.500», o «$ 45.500,00» sin redondeo. Lo que no es
// múltiplo de esos decimales se redondea, la mitad para arriba, como las tablas de totales (E132).
export const formatPrice = (cents: bigint, stepCents: number): string =>
  priceText(cents, stepCents);

// Un costo o un importe de comprobante de compra: siempre con centavos, los millonésimos llevados
// al centavo, la mitad para arriba (08 · R3.4, como `formatPesos` de `money.ts`).
export const formatCost = (micros: bigint): string => formatPesos(micros);

// Una deuda o un total: pesos enteros con paso de $ 1 o más; si no, los decimales del paso, redondeado
// como un precio (E132). Hoy la regla es la del precio; tiene nombre propio porque R8.2 los trata como
// dos clases de importe, y así cada pantalla dice cuál muestra.
export const formatDebt = formatPrice;

// El total que se cobra y la deuda con proveedores: los centavos que tengan.
export const formatExact = (cents: bigint): string => centsText(cents);

// Las tablas de totales en pantalla: pesos enteros (la mitad para arriba); la planilla lleva centavos.
export const formatTableTotal = (cents: bigint): string => priceText(cents, 100);

// «1,5 kg», «3 un.»: hasta tres decimales, sin ceros de más, con la abreviatura que da `catalog`.
export function formatQuantity(quantity: number, unit: Unit): string {
  const [whole = '0', fraction = ''] = Math.abs(quantity).toFixed(3).replace(/0+$/, '').split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const sign = quantity < 0 ? '−' : '';
  return `${sign}${grouped}${fraction ? `,${fraction}` : ''} ${unit}`;
}
