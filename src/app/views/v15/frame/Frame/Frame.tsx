// El marco de la 1.5 (Zócalo 00 · R1; frame.md § 7.2): en la computadora, el menú a la izquierda y la
// cabecera con la pantalla abierta; en el celular (menos de 900 px), la cabecera, la pantalla y la barra
// de abajo. La pantalla es la de la pestaña abierta, que se baja al abrirla; una pestaña que todavía no
// está dice «Próximamente». Sin conexión, lo que la necesita se pone gris, se lee y no se toca, y vuelve
// solo con la conexión (R4.4 a R4.6).
import type { ComponentType } from 'preact';
import {
  type FrameInput,
  type FrameModel,
  type ShownTab,
  texts,
  useFrame,
} from '../../../../modules/frame/model.ts';
import { useLazy } from '../../../../platform/view/lazy.ts';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { Icon } from '../../ui/icon/Icon.tsx';
import { BottomBar } from '../BottomBar/BottomBar.tsx';
import { Header } from '../Header/Header.tsx';
import { Side } from '../Side/Side.tsx';
import { Soon } from '../Soon/Soon.tsx';
import './frame.css';

export type FrameProps = FrameInput;

function Loaded({ tab, frame }: { tab: ShownTab; frame: FrameModel }) {
  const Screen = useLazy<ComponentType>(tab.lazy);
  if (Screen === 'offline') return <Soon frame={frame} />;
  return Screen ? <Screen /> : null;
}

function Work({ frame }: { frame: FrameModel }) {
  const tab = frame.current;
  const off = !!tab?.off;
  return (
    <>
      {off && (
        <div class="offline-banner" role="status">
          <Icon name="wifi-off" />
          {texts.offlineOption}
        </div>
      )}
      <main
        class={off ? 'screen is-offline-dim' : 'screen'}
        aria-label={texts.workArea}
        inert={off}
      >
        {tab && !tab.soon ? (
          <Loaded key={tab.id} tab={tab} frame={frame} />
        ) : (
          <Soon frame={frame} />
        )}
      </main>
    </>
  );
}

export function Frame(props: FrameProps) {
  const frame = useFrame(props);
  const phone = useNarrow();
  const title = frame.current?.name.short ?? '';
  if (phone)
    return (
      <div class="ph-app">
        <div class="ph-scroll">
          <Header frame={frame} phone title={title} />
          <Work frame={frame} />
        </div>
        <BottomBar frame={frame} />
      </div>
    );
  return (
    <div class={frame.minimized ? 'app is-collapsed' : 'app'}>
      <Side frame={frame} />
      <div class="main">
        <Header frame={frame} phone={false} title={title} />
        <Work frame={frame} />
      </div>
    </div>
  );
}
