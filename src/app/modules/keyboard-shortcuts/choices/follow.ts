// Lo que eligió quien está adentro, al día (Zócalo 13 · R5.7, R5.8; diseño de keyboard-shortcuts, § 3 y
// § 6): arranca con la copia del dispositivo, que anda sin conexión, y la vuelve a bajar solo cuando la
// huella `k` de una respuesta no es la de la copia: así un cambio hecho en otra computadora llega con el
// próximo pedido, sin recargar y sin temporizador. Si la bajada no llega, se intenta con la próxima
// respuesta que contesta bien. Lo que cambia la lista de Configuración llega por el mismo `myChoices`,
// y mientras el servidor no lo contesta, su huella no hace bajar nada.
import type { ShortcutChoice } from '@ferrebress/shared/contracts/keyboard-shortcuts';
import { lastReply } from '../../../platform/server/api.ts';
import { person } from '../../sign-in/index.ts';
import { shortcutsApi } from '../api.ts';
import { savedChoices } from './copy.ts';
import { heardHash } from './heard.ts';
import { myChoices, sending } from './mine.ts';

export function followChoices(onChoices: (choices: readonly ShortcutChoice[]) => void): () => void {
  // Quién está adentro; `null` antes de mirar la primera vez, para avisar siempre al arrancar.
  let who: string | undefined | null = null;
  // La huella por la que se bajó (o se está bajando), para no pedirla dos veces aunque la respuesta
  // traiga otra más nueva.
  let asked: string | undefined;

  async function download(userId: string, hash: string) {
    asked = hash;
    const reply = await shortcutsApi.mine();
    // Lo que llega tarde de una persona que ya salió, o con todo apagado, no es de quien está.
    if (who !== userId) return;
    if (!reply.ok) {
      asked = undefined;
      return;
    }
    savedChoices.set(userId, reply.data);
    myChoices.set(reply.data);
  }

  function sync() {
    const userId = person.get()?.userId;
    if (userId !== who) {
      who = userId;
      asked = undefined;
      myChoices.set(userId === undefined ? undefined : savedChoices.get(userId));
    }
    const hash = heardHash.get();
    const quiet = sending.get() > 0 || hash === myChoices.get()?.hash || hash === asked;
    if (who && hash !== undefined && !quiet) void download(who, hash);
  }

  const tell = () => onChoices(myChoices.get()?.choices ?? []);
  sync();
  tell();
  const heard = [person, heardHash, lastReply, sending] as {
    subscribe(listener: () => void): () => void;
  }[];
  const stops = [myChoices.subscribe(tell), ...heard.map((store) => store.subscribe(sync))];
  return () => {
    for (const stop of stops) stop();
    // Lo que se estaba bajando ya no es de nadie.
    who = null;
  };
}
