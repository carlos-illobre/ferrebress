// La luz y la tarjeta de la conexión (Zócalo 00 · R4; frame.md § 7.5), sin HTML. La luz dice lo que
// contestó el servidor la última vez y lo que avisa el navegador, sin preguntar nada (R4.3, E23). La
// tarjeta se abre al tocar la luz y sola mientras hay algo pendiente o el vínculo la pide (`wantsCard`,
// device-link.md § 13); cerrada a mano, queda cerrada hasta que cambia el estado (E20, E68, E80).
import { useEffect, useState } from 'preact/hooks';
import { online } from '../../../platform/server/api.ts';
import { createStore, type Store, useStore } from '../../../platform/store.ts';
import { layoutTexts } from './texts.ts';

export type LightState = 'online' | 'sending' | 'offline';

// Si la tarjeta está abierta: `prev` es si la abrió la persona; `closedAt`, el estado en que la cerró.
export function cardOpen(
  prev: boolean,
  light: LightState,
  link: boolean,
  closedAt: LightState | undefined,
): boolean {
  if (closedAt === light) return false;
  return prev || light !== 'online' || link;
}

// Cuánto hay por enviar: lo da la fachada de `offline` (offline-b.md § 12) con `providePending`; hasta
// entonces, nada.
let pending: Store<number> = createStore(0);
export function providePending(store: Store<number> = createStore(0)) {
  pending = store;
}

const tones = { online: 'success', sending: 'urgent', offline: 'urgent' } as const;

export function useConnection(linkWantsCard = false) {
  const reach = useStore(online);
  const count = useStore(pending);
  const light: LightState = !reach ? 'offline' : count > 0 ? 'sending' : 'online';
  // local: la tarjeta abierta o cerrada a mano en este dispositivo; si se ve, lo decide `cardOpen`.
  const [hand, setHand] = useState<{ open: boolean; closedAt?: LightState }>({ open: false });
  useEffect(() => {
    if (hand.closedAt && hand.closedAt !== light) setHand({ open: hand.open });
  }, [light]);
  const open = cardOpen(hand.open, light, linkWantsCard, hand.closedAt);
  const words = layoutTexts.light[light](count);
  return {
    light,
    open,
    words,
    label: layoutTexts.connection(words.long),
    // Sin conexión y sin nada por enviar, apagada; con algo, ámbar.
    tone: light === 'offline' && count === 0 ? 'off' : tones[light],
    // Mientras envía, la ruedita en lugar del punto.
    spinning: light === 'sending',
    // En el celular la luz se ve solo si no está todo en línea (E20).
    onPhone: light !== 'online',
    toggle: () => setHand(open ? { open: false, closedAt: light } : { open: true }),
  };
}

export type Connection = ReturnType<typeof useConnection>;
