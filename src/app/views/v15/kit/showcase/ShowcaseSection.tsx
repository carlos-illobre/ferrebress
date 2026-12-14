// Una sección de la página de muestra: el componente con sus datos de muestra y, al lado, la página de la
// maqueta donde está la misma pieza, en un marco del ancho del dispositivo y corrida hasta la pieza.
// «Ver el HTML» pone uno al lado del otro el HTML de los dos (diseño de los componentes, § 8.2): es para
// quien revisa, no es una prueba.
import type { RefObject } from 'preact';
import { useId, useRef, useState } from 'preact/hooks';
import { htmlText } from './html-text.ts';
import { scopeSheet } from './scope-sheet.ts';
import type { Place, ShowcasePiece } from './sections.ts';

const widths = { desktop: 1366, phone: 390 };
const heights = { desktop: 768, phone: 844 };
const devices = { desktop: 'la computadora', phone: 'el celular' };
const notThere =
  'La pieza no está a la vista en la maqueta: abrila en el marco y volvé a tocar «Ver el HTML».';

type SectionProps = {
  piece: ShowcasePiece;
  place: Place | undefined;
  device: 'desktop' | 'phone';
  // La dirección de una página de la maqueta, con el modo y la paleta; sin servidor de desarrollo, nada.
  src: ((page: string) => string) | undefined;
};

// Al cargar, el marco se corre hasta lo que abre la pieza o hasta la pieza, sin mover la página.
function reach(frame: HTMLIFrameElement, place: Place) {
  const target = place.near ?? place.piece;
  const at = target && (frame.contentDocument as Document).querySelector(target);
  const view = frame.contentWindow as Window;
  if (at) view.scrollTo(0, at.getBoundingClientRect().top + view.scrollY - 16);
}

function Code({ title, text }: { title: string; text: string }) {
  return (
    <figure class="kit-showcase-code" aria-label={title}>
      <figcaption class="t-label">{title}</figcaption>
      <pre>
        <code>{text}</code>
      </pre>
    </figure>
  );
}

// El marco con la maqueta, o por qué no está.
function Mockup(props: SectionProps & { frame: RefObject<HTMLIFrameElement | null> }) {
  const { piece, place, device, src } = props;
  if (!place) return <p class="t-detail">La maqueta no lo dibuja en {devices[device]}.</p>;
  if (!src) return <p class="t-detail">La maqueta se ve solo con el servidor de desarrollo.</p>;
  return (
    <div class="kit-showcase-frame">
      <iframe
        ref={props.frame}
        title={`La maqueta: ${piece.name}`}
        src={src(place.page)}
        width={widths[device]}
        height={heights[device]}
        loading="lazy"
        onLoad={(event) => reach(event.currentTarget, place)}
      />
    </div>
  );
}

export function ShowcaseSection({ piece, place, device, src }: SectionProps) {
  // vista: la muestra y el marco, de donde «Ver el HTML» lee lo dibujado.
  const sample = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  // vista: el HTML de los dos lados, a la vista mientras se compara.
  const [html, setHtml] = useState<[string, string]>();
  const compare = (shown: Place) => {
    if (html) return setHtml(undefined);
    const ours = sample.current
      ? htmlText([...sample.current.children])
      : 'Todavía no hay componente.';
    const page = (frame.current as HTMLIFrameElement).contentDocument as Document;
    const found = shown.piece ? page.querySelector(shown.piece) : null;
    setHtml([ours, found ? htmlText([found]) : notThere]);
  };
  const framed = place && src ? place : undefined;
  // La hoja de la familia, solo en la muestra de esta sección: las de dos familias definen distinto las
  // mismas clases (I11).
  const sheet = piece.sheets?.[device];
  const scope = useId();
  return (
    <section class="card kit-showcase-section" aria-label={piece.name}>
      <div class="card-head">
        <h2 class="t-section">{piece.name}</h2>
        {framed && (
          <button
            type="button"
            class="btn sm"
            aria-pressed={html !== undefined}
            onClick={() => compare(framed)}
          >
            Ver el HTML
          </button>
        )}
      </div>
      <div class="card-body kit-showcase-sides">
        {sheet && <style>{scopeSheet(sheet, `[data-sheet="${scope}"]`)}</style>}
        {piece.sample ? (
          <div ref={sample} class="kit-showcase-sample" data-sheet={sheet && scope}>
            {piece.sample()}
          </div>
        ) : (
          <p class="t-detail kit-showcase-sample">Todavía no está: lo hace {piece.pack}.</p>
        )}
        <Mockup piece={piece} place={place} device={device} src={src} frame={frame} />
      </div>
      {html && (
        <div class="card-body kit-showcase-html">
          <Code title="El componente" text={html[0]} />
          <Code title="La maqueta" text={html[1]} />
        </div>
      )}
    </section>
  );
}
