// Guardar al elegir, sin botón «Guardar» (06 · R2.1, 07 · R1.4, 08 · R1.7): se manda el valor que se
// vio y el nuevo; si se guardó, un aviso con «Deshacer» durante un rato, que manda el cambio al revés;
// si no, quien lo usa dice por qué. Los avisos son uno a la vez: un cambio nuevo saca el «Deshacer»
// del anterior. No sabe de qué se trata: el valor puede ser lo que quien lo usa necesite (el IVA y si
// estaba puesto a mano, por ejemplo).
import type { ApiResult } from '../server/api.ts';
import { notify } from './notify.ts';
import type { Words } from './words.ts';

export type Refusal = Exclude<ApiResult<unknown>, { ok: true }>;

export type Choice<V, R> = {
  send: (before: V, value: V) => Promise<ApiResult<R>>;
  saved: (data: R) => void;
  refused: (refusal: Refusal) => void;
  // Lo que dice el aviso y su «Deshacer».
  words: Words | string;
  undo: { label: string; ms: number };
};

export async function saveChoice<V, R>(
  choice: Choice<V, R>,
  before: V,
  value: V,
  undoing = false,
): Promise<void> {
  const result = await choice.send(before, value);
  if (!result.ok) return choice.refused(result);
  choice.saved(result.data);
  if (undoing) return;
  notify(choice.words, 'check', {
    label: choice.undo.label,
    ms: choice.undo.ms,
    run: () => void saveChoice(choice, value, before, true),
  });
}
