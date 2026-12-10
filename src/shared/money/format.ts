// Cómo se escribe cada tipo de importe y de cantidad (00 · R8). Está en `shared` porque depende del
// paso de redondeo de Administración (06 · R3.6) y lo usan la aplicación y las planillas. Puras: las
// fechas y las horas no van acá, son de `platform/time.ts`.
import type { Unit } from '../contracts/catalog.ts';
import { centsText, formatPesos, priceText } from './money.ts';

// Un precio de venta, con los decimales del paso: «$ 45.500», o «$ 45.500,00» sin redondeo.
export const formatPrice = (cents: bigint, stepCents: number): string =>
  priceText(cents, stepCents);

// Un costo o un importe de comprobante de compra: siempre centavos, y nunca se redondea de más.
export const formatCost = (micros: bigint): string => formatPesos(micros);

// Una deuda o un total: pesos enteros con paso de $ 1 o más; si no, los decimales del paso.
export const formatDebt = (cents: bigint, stepCents: number): string => priceText(cents, stepCents);

// El total que se cobra y la deuda con proveedores: los centavos que tengan.
export const formatExact = (cents: bigint): string => centsText(cents);

// Las tablas de totales en pantalla: pesos enteros (la mitad para arriba); la planilla lleva centavos.
export function formatTableTotal(cents: bigint): string {
  const absolute = cents < 0n ? -cents : cents;
  const rounded = ((absolute + 50n) / 100n) * 100n;
  return priceText(cents < 0n ? -rounded : rounded, 100);
}

// «1,5 kg», «3 un.»: hasta tres decimales, sin ceros de más, con la abreviatura que da `catalog`.
export function formatQuantity(quantity: number, unit: Unit): string {
  const [whole = '0', fraction = ''] = Math.abs(quantity).toFixed(3).replace(/0+$/, '').split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const sign = quantity < 0 ? '−' : '';
  return `${sign}${grouped}${fraction ? `,${fraction}` : ''} ${unit}`;
}
