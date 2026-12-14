// Los medios de pago como los dibuja la maqueta (charge.js: `METHODS`; 00 · R11.10): cada uno con su ícono
// y su clase (`m-cash`…), de donde charge.css y sc.css toman su color de palette.css. La computadora
// nombra además el color del medio en línea (`--c`, en un pago) y el punto de Ventas y Clientes con otra
// clase (`pay-cash`, sales-customers.css), donde débito y crédito son la tarjeta. Qué medio es lo dice el
// modelo; cómo se ve, la vista.
import type { IconName } from '../../../platform/view/icon-name.ts';

export type PayKind = 'cash' | 'debit' | 'credit' | 'transfer' | 'account' | 'balance';

type Look = { icon: IconName; color: string; dot: string };

const looks: Record<PayKind, Look> = {
  cash: { icon: 'banknote', color: 'cash', dot: 'pay-cash' },
  debit: { icon: 'credit-card', color: 'card', dot: 'pay-card' },
  credit: { icon: 'credit-card', color: 'card', dot: 'pay-card' },
  transfer: { icon: 'qr-code', color: 'transfer', dot: 'pay-transfer' },
  account: { icon: 'notebook-pen', color: 'account', dot: 'pay-account' },
  balance: { icon: 'wallet', color: 'credit-balance', dot: 'pay-balance' },
};

export const payLook = (kind: PayKind) => ({ ...looks[kind], kind: `m-${kind}` });
