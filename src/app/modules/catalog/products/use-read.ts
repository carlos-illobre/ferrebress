// Un código en la búsqueda (07 · R7.5 a R7.7; diseño de 07b1, § 4): lo leído con el lector se escribe
// en la búsqueda, se pide sin esperar y, cuando llega su página, abre la ficha del único que lo tiene,
// deja la lista con varios o avisa que ninguno lo tiene. Enter hace lo mismo sin avisar. Escribir otra
// letra saca la marca. El modo de cargarlo a un producto se espeja: se busca por palabras y el que se
// elige (clic o Enter, no ↑ ↓) se queda con el código; si no se guarda, se dice y el modo sigue.
import type { ProductRow, ProductsPage } from '@ferrebress/shared/contracts/catalog';
import { useEffect, useRef, useState } from 'preact/hooks';
import { useMirrored } from '../../../platform/mirror/use-mirrored.ts';
import { scannerPeer } from '../../../platform/scanner/peer.ts';
import { scanner } from '../../../platform/scanner/scanner.ts';
import { useStore } from '../../../platform/store.ts';
import { notify } from '../../../platform/view/notify.ts';
import { changesOf } from '../product/changes.ts';
import { searchPlace } from '../scanner/places.ts';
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

// Cargar el código del modo al producto elegido, con el código que se ve en su renglón. Devuelve
// cuándo terminó, para no mandar otro mientras tanto.
async function assignTo(deps: ReadDeps, id: string, code: string, done: () => void) {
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
  await changes.barcode({ barcode: row.barcode, manual: row.barcodeManual }, code);
}

// El modo espejado se usa si se empezó acá o si el otro dispositivo está conectado: con el vínculo
// cortado o en pausa, lo que dejó el otro no deja cargar nada (diseño de 07b1, § 8).
function useAssignCode() {
  const [shared, setShared] = useMirrored<string | null>('catalog.assign', null, assignSchema);
  // local: el código que puso este dispositivo
  const [mine, setMine] = useState<string | null>(null);
  const connected = useStore(scannerPeer).kind === 'connected';
  const assign = shared !== null && (shared === mine || connected) ? shared : null;
  const set = (code: string | null) => {
    setMine(code);
    setShared(code);
  };
  return [assign, set] as const;
}

function useAssign(deps: ReadDeps) {
  const [assign, setAssign] = useAssignCode();
  // local: el producto marcado con ↑ ↓ mientras se elige, de quien elige
  const [candidate, setCandidate] = useState<string>();
  // local: mientras se guarda uno, no se manda otro
  const saving = useRef(false);
  const end = () => {
    setAssign(null);
    setCandidate(undefined);
  };
  const assignOne = (id: string | undefined) => {
    if (!assign || !id || saving.current) return;
    saving.current = true;
    void assignTo(deps, id, assign, end).finally(() => {
      saving.current = false;
    });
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
    choose: assignOne,
    mark: setCandidate,
    enter: () => assignOne(candidate),
  };
}

export function useRead(deps: ReadDeps) {
  const { mark, setMark } = deps;
  // local: el aviso de lo leído, de quien lo leyó
  const [notice, setNotice] = useState<Notice>();
  const assign = useAssign(deps);
  // local: el modo de ahora, para lo leído por un lector que se abrió antes de empezarlo
  const assigning = useRef(false);
  assigning.current = !!assign.assign;
  useEffect(() => {
    if (!mark || !deps.page || deps.askedQ !== mark.q.trim()) return;
    setMark(undefined);
    const outcome = outcomeOf(deps.page, mark.q.trim(), mark.asked, deps.may);
    if (outcome && 'open' in outcome) deps.open(outcome.open);
    else if (outcome) setNotice(outcome.notice);
  }, [mark, deps.page, deps.askedQ]);
  const read = (code: string) => {
    if (assigning.current) return;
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
    // Mientras se elige a qué producto cargarle un código, no se escanea otro.
    canScan: !assign.assign,
    scan: () => scanner.open(searchPlace, read),
    enter: () => (assign.assign ? assign.enter() : setMark({ q: deps.q, asked: 'enter' })),
    notice: shown && noticeLines(shown),
    assignCode: () => shown?.assign && assign.start(shown.assign),
    assigning: assign.assign ? texts.assigning(assign.assign) : undefined,
    cancelAssign: assign.end,
    candidate: assign.candidate,
    // Mientras se elige: elegir con el puntero lo carga y marcar con ↑ ↓ lo marca.
    picking: !!assign.assign,
    choose: assign.choose,
    mark: assign.mark,
  };
}
