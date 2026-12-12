// La cámara del celular, a pantalla completa (v15-components.md § 4.3 y § 4.5; maqueta, phone-frame.js
// `scanner`; pantallas de 03, § 2): arriba cerrar, el título y la linterna; en el medio lo que ve la cámara
// (`feed`, que pone quien la abre) con el recuadro y la raya, lo leído recién y cómo apuntar, o por qué no
// hay cámara (sin permiso, apagada o pedida por la computadora) y qué hacer; abajo, la forma de escanear,
// lo leído de corrido y la caja para escribir el código, que siempre está (03 · R9.3). Solo dibuja: lo que
// se lee y lo que se escribe lo decide quien la abre.
import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useRef } from 'preact/hooks';
import { classes } from '../../ui/classes.ts';
import { Tile } from '../../ui/figure/Tile.tsx';
import { auditLogShapes } from '../../ui/icon/audit-log-shapes.tsx';
import { addShapes, Icon, type IconName } from '../../ui/icon/Icon.tsx';
import { phoneShapes } from '../../ui/icon/phone-shapes.tsx';
import { layerClass, useLayer } from '../../ui/layer/useLayer.ts';
import { Search } from '../../ui/search/Search.tsx';

addShapes({ 'arrow-right': auditLogShapes['arrow-right'] });
addShapes(phoneShapes);

// Lo leído recién: el artículo, su línea chica y cuántos van, o el código que no sirve (`error`).
export type CamRead = { name: string; sub?: string; count?: string; error?: boolean };
// Sin cámara: por qué, qué hacer (los pasos para darle permiso) y, si se puede, abrirla.
export type CamOff = {
  icon: IconName;
  title: string;
  lines: readonly string[];
  steps?: readonly string[];
  open?: { label: string; onPress: () => void };
};
export type CamMode = { label: string; icon?: IconName; on: boolean; onPress: () => void };

export type CameraProps = {
  title: string;
  close: string;
  onClose: () => void;
  torch?: { label: string; on: boolean; onPress: () => void } | undefined;
  feed?: ComponentChildren;
  hint: string;
  read?: CamRead | undefined;
  off?: CamOff | undefined;
  // Las formas de escanear, una elegida (las mismas que `Segmented`, sin grupo con nombre).
  modes?: readonly CamMode[] | undefined;
  // Lo leído de corrido (`count`) o que suena con cada lectura.
  log?: { text: string; count: boolean } | undefined;
  typing: {
    label: string;
    send: string;
    value: string;
    onInput: (text: string) => void;
    onSend: () => void;
    error?: string | undefined;
  };
};

function Read({ read }: { read: CamRead | undefined }) {
  if (!read) return <div class="cam-read" />;
  return (
    <div class={classes('cam-read', read.error && 'err', 'is-in')} role="status">
      {read.error ? <Tile icon="circle-alert" tone="danger" /> : <Tile icon="circle-check" />}
      <div class="main">
        <div class="t-row">{read.name}</div>
        <div class="t-detail">{read.sub}</div>
      </div>
      {read.count && <span class="n num">{read.count}</span>}
    </div>
  );
}

function Off({ off }: { off: CamOff }) {
  return (
    <div class="cam-off">
      <Icon name={off.icon} size="xl" />
      <div class="t-section">{off.title}</div>
      {off.lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
      {off.steps && (
        <ol>
          {off.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      )}
      {off.open && (
        <button type="button" class="btn btn-primary lg" onClick={off.open.onPress}>
          <Icon name="camera" />
          {off.open.label}
        </button>
      )}
    </div>
  );
}

function Modes({ modes }: { modes: CameraProps['modes'] }) {
  if (!modes) return null;
  return (
    <div class="cam-modes">
      {modes.map((mode) => (
        <button
          key={mode.label}
          type="button"
          aria-pressed={mode.on}
          class={mode.on ? 'is-on' : undefined}
          onClick={mode.onPress}
        >
          {mode.icon && <Icon name={mode.icon} size="s" />}
          {mode.label}
        </button>
      ))}
    </div>
  );
}

function Bottom({ modes, log, typing }: Pick<CameraProps, 'modes' | 'log' | 'typing'>) {
  return (
    <form
      class="cam-bottom"
      onSubmit={(event) => {
        event.preventDefault();
        typing.onSend();
      }}
    >
      <Modes modes={modes} />
      {log && (
        <div class="cam-log" role="status">
          <Icon name={log.count ? 'circle-check' : 'vibrate'} size="s" />
          {log.text}
        </div>
      )}
      <Search
        label={typing.label}
        icon="keyboard"
        value={typing.value}
        onInput={typing.onInput}
        action={{ icon: 'arrow-right', label: typing.send, onPress: typing.onSend }}
      />
      {typing.error && (
        <div class="error-text" role="alert">
          {typing.error}
        </div>
      )}
    </form>
  );
}

export function Camera(props: CameraProps) {
  const box = useRef<HTMLElement>(null); // vista: la cámara, para dejar inerte lo de atrás
  const { top, entered } = useLayer(box);
  const { torch } = props;
  return createPortal(
    <section
      ref={box}
      class={layerClass(['cam'], entered)}
      role="dialog"
      aria-modal="true"
      aria-label={props.title}
      data-layer=""
    >
      <div class="cam-top">
        <button
          type="button"
          class="cam-btn"
          aria-label={props.close}
          data-close=""
          onClick={props.onClose}
        >
          <Icon name="x" size="l" />
        </button>
        <div class="ttl">{props.title}</div>
        {torch && (
          <button
            type="button"
            class={classes('cam-btn', torch.on && 'is-on')}
            aria-label={torch.label}
            aria-pressed={torch.on}
            onClick={torch.onPress}
          >
            <Icon name="flashlight" />
          </button>
        )}
      </div>
      <div class="cam-view">
        <div class="feed">{props.feed}</div>
        <div class="frame" aria-hidden="true">
          <span class="beam" />
        </div>
        <Read read={props.read} />
        <div class="cam-hint">{props.hint}</div>
        {props.off && <Off off={props.off} />}
      </div>
      <Bottom modes={props.modes} log={props.log} typing={props.typing} />
    </section>,
    top,
  );
}
