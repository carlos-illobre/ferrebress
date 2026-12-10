import { describe, expect, it } from 'vitest';
import {
  formatCost,
  formatDebt,
  formatExact,
  formatPrice,
  formatQuantity,
  formatTableTotal,
} from './format.ts';

const pesos = (amount: number) => BigInt(Math.round(amount * 100));

describe('los formatos de precios, costos, deudas y cantidades', () => {
  it('app-E45: un importe lleva «$» y punto de miles; sin redondeo, con decimales', () => {
    expect(formatPrice(pesos(45500), 100_000)).toBe('$ 45.500');
    expect(formatPrice(pesos(45500), 1)).toBe('$ 45.500,00');
    expect(formatPrice(pesos(1201.4), 10)).toBe('$ 1.201,4');
  });

  it('app-E46: una cantidad con su unidad, abreviada igual en todas partes', () => {
    expect(formatQuantity(1.5, 'kg')).toBe('1,5 kg');
    expect(formatQuantity(3, 'un.')).toBe('3 un.');
    expect(formatQuantity(2, 'm')).toBe('2 m');
    expect(formatQuantity(0.5, 'L')).toBe('0,5 L');
    expect(formatQuantity(1234.125, 'kg')).toBe('1.234,125 kg');
    expect(formatQuantity(-2, 'm')).toBe('−2 m');
  });

  it('app-E88: un costo y un comprobante llevan siempre centavos, al centavo', () => {
    expect(formatCost(12_345_600_000n)).toBe('$ 12.345,60');
    expect(formatCost(1_648_725_000n)).toBe('$ 1.648,73');
    expect(formatCost(2_314_000_000n)).toBe('$ 2.314,00');
    expect(formatExact(pesos(12345.6))).toBe('$ 12.345,60');
  });

  it('app-E90: la deuda va entera con paso de $ 1 o más, y con los decimales del paso si es menor', () => {
    expect(formatDebt(pesos(45500), 100_000)).toBe('$ 45.500');
    expect(formatDebt(pesos(1201.35), 5)).toBe('$ 1.201,35');
    expect(formatDebt(pesos(45500), 100)).toBe('$ 45.500');
    expect(formatExact(pesos(1201.37))).toBe('$ 1.201,37');
  });

  it('app-E132: un precio o una deuda que no es múltiplo de lo que se muestra se redondea, la mitad para arriba', () => {
    expect(formatDebt(pesos(45500.7), 100_000)).toBe('$ 45.501');
    expect(formatDebt(pesos(45500.49), 100)).toBe('$ 45.500');
    expect(formatDebt(pesos(45500.5), 100)).toBe('$ 45.501');
    expect(formatPrice(pesos(1201.45), 10)).toBe('$ 1.201,5');
    expect(formatPrice(pesos(1201.44), 10)).toBe('$ 1.201,4');
    expect(formatDebt(pesos(-45500.5), 100)).toBe('−$ 45.501');
    expect(formatPrice(pesos(99.995), 100)).toBe('$ 100');
  });

  it('00 · R8.2: las tablas de totales van en pesos enteros, redondeados', () => {
    expect(formatTableTotal(pesos(45500.49))).toBe('$ 45.500');
    expect(formatTableTotal(pesos(45500.5))).toBe('$ 45.501');
    expect(formatTableTotal(pesos(-1200.5))).toBe('−$ 1.201');
    expect(formatTableTotal(0n)).toBe('$ 0');
  });
});
