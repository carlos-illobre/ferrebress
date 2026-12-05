// Un código en la búsqueda (07 · R7.5 a R7.7; diseño de 07b1, § 4): lo leído con el lector se escribe
// en la búsqueda, se pide sin esperar y, cuando llega su página, abre la ficha del único que lo tiene,
// deja la lista con varios o avisa que ninguno lo tiene. Enter hace lo mismo sin avisar. Escribir otra
// letra saca la marca. El modo de cargarlo a un producto se espeja: se busca por palabras y el que se
// elige (clic o Enter, no ↑ ↓) se queda con el código; si no se guarda, se dice y el modo sigue.
import type { ProductRow, ProductsPage } from '@ferrebress/shared/contracts/catalog';
import { useEffect, useState } from 'preact/hooks';
import { useMirrored } from '../../../platform/mirror/use-mirrored.ts';
import { notify } from '../../../platform/view/notify.ts';
import { changesOf } from '../product/changes.ts';
import { scanFor, searchPlace } from '../scanner/places.ts';
import { catalogSchemas } from '../schemas.ts';
import { catalogTexts as texts } from '../texts.ts';
import { type Asked, assignSchema, type Notice, noticeLines, outcomeOf } from './assign.ts';

// Lo leído o el Enter que espera su página: lo guarda la lista, que lo pide sin esperar.
export type Mark = { q: string; asked: Asked } | undefined;

export type ReadDeps = {
  mark: Mark;
  setMark: (mark: Mark) => void;
  q: string;
  setQ: (text: string) => void;
  // Lo buscado que ya se pidió, y su página, si ya llegó.
  askedQ: string;
  page: ProductsPage | undefined;
  // Con «Cambiar los datos de un producto» y con conexión.
  may: boolean;
  open: (id: string) => void;
  rows: readonly ProductRow[];
  changed: (row: ProductRow) => void;
  gone: () => void;
};

// Cargar el código del modo al producto elegido, con el código que se ve en su renglón.
function assignTo(deps: ReadDeps, id: string, code: string, done: () => void) {
  const row = deps.rows.find((one) => one.id === id);
  if (!row) return;
  const changes = changesOf({
    id,
    apply: (now) => {
      deps.changed(now);
      if (now.barcode !== code) return;
      done();
      deps.open(id);
    },
    say: (text) => text && notify(text, 'triangle-alert'),
    gone: deps.gone,
  });
  void changes.barcode({ barcode: row.barcode, manual: row.barcodeManual }, code);
}

function useAssign(deps: ReadDeps) {
  const [assign, setAssign] = useMirrored<string | null>('catalog.assign', null, assignSchema);
  // local: el producto marcado con ↑ ↓ mientras se elige, de quien elige
  const [candidate, setCandidate] = useState<string>();
  const end = () => {
    setAssign(null);
    setCandidate(undefined);
  };
  return {
    assign,
    candidate: assign ? candidate : undefined,
    start: (code: string) => {
      setAssign(code);
      deps.setQ('');
    },
    end,
    // Con el mouse (o el dedo) se carga al tocarlo; con ↑ ↓ solo se marca, y Enter lo carga.
    pick: (id: string, pointer: boolean) =>
      pointer && assign ? assignTo(deps, id, assign, end) : setCandidate(id),
    enter: () => assign && candidate && assignTo(deps, candidate, assign, end),
  };
}

export function useRead(deps: ReadDeps) {
  const { mark, setMark } = deps;
  // local: el aviso de lo leído, de quien lo leyó
  const [notice, setNotice] = useState<Notice>();
  const assign = useAssign(deps);
  useEffect(() => {
    if (!mark || !deps.page || deps.askedQ !== mark.q.trim()) return;
    setMark(undefined);
    const outcome = outcomeOf(deps.page, mark.q.trim(), mark.asked, deps.may);
    if (outcome && 'open' in outcome) deps.open(outcome.open);
    else if (outcome) setNotice(outcome.notice);
  }, [mark, deps.page, deps.askedQ]);
  const read = (code: string) => {
    if (assign.assign) return;
    const text = code.slice(0, catalogSchemas.max);
    deps.setQ(text);
    setNotice(undefined);
    setMark({ q: text, asked: 'read' });
  };
  const shown = notice && notice.code === deps.q.trim() ? notice : undefined;
  return {
    setQ: (text: string) => {
      setMark(undefined);
      deps.setQ(text.slice(0, catalogSchemas.max));
    },
    scan: () => scanFor(searchPlace, read),
    enter: () => (assign.assign ? assign.enter() : setMark({ q: deps.q, asked: 'enter' })),
    notice: shown && noticeLines(shown),
    assignCode: () => shown?.assign && assign.start(shown.assign),
    assigning: assign.assign ? texts.assigning(assign.assign) : undefined,
    cancelAssign: assign.end,
    candidate: assign.candidate,
    pick: assign.assign ? assign.pick : undefined,
  };
}
