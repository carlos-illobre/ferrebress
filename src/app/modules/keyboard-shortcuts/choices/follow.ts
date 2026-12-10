// Lo que eligió quien está adentro, al día (Zócalo 13 · R5.7, R5.8; diseño de keyboard-shortcuts, § 3 y
// § 6): arranca con la copia del dispositivo, que anda sin conexión, y la vuelve a bajar solo cuando la
// huella `k` de una respuesta no es la de la copia: así un cambio hecho en otra computadora llega con el
// próximo pedido, sin recargar y sin temporizador. Si la bajada no llega, se intenta con la próxima
// respuesta que contesta bien.
import type { MyShortcuts, ShortcutChoice } from '@ferrebress/shared/contracts/keyboard-shortcuts';
import { api, lastReply } from '../../../platform/server/api.ts';
import { person } from '../../sign-in/index.ts';
import { savedChoices } from './copy.ts';
import { heardHash } from './heard.ts';

const path = '/api/me/shortcuts';

export function followChoices(onChoices: (choices: readonly ShortcutChoice[]) => void): () => void {
  // Quién está adentro; `null` antes de mirar la primera vez, para avisar siempre al arrancar.
  let who: string | undefined | null = null;
  let mine: MyShortcuts | undefined;
  // La huella por la que se bajó (o se está bajando), para no pedirla dos veces aunque la respuesta
  // traiga otra más nueva.
  let asked: string | undefined;

  async function download(userId: string, hash: string) {
    asked = hash;
    const reply = await api<MyShortcuts>(path);
    // Lo que llega tarde de una persona que ya salió, o con todo apagado, no es de quien está.
    if (who !== userId) return;
    if (!reply.ok) {
      asked = undefined;
      return;
    }
    mine = reply.data;
    savedChoices.set(userId, mine);
    onChoices(mine.choices);
  }

  function sync() {
    const userId = person.get()?.userId;
    if (userId !== who) {
      who = userId;
      asked = undefined;
      mine = userId === undefined ? undefined : savedChoices.get(userId);
      onChoices(mine?.choices ?? []);
    }
    const hash = heardHash.get();
    if (who && hash !== undefined && hash !== mine?.hash && hash !== asked)
      void download(who, hash);
  }

  sync();
  const stops = [person.subscribe(sync), heardHash.subscribe(sync), lastReply.subscribe(sync)];
  return () => {
    for (const stop of stops) stop();
    // Lo que se estaba bajando ya no es de nadie.
    who = null;
  };
}
