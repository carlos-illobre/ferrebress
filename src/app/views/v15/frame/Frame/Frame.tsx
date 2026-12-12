// El marco de la 1.5 (00 · R1; frame.md § 7.2): en la computadora, el menú a la izquierda y la
// cabecera con la pantalla abierta; en el celular (menos de 900 px), el marco del celular (`PhoneFrame`)
// con la cabecera, la pantalla y la barra de abajo. La pantalla es la de la pestaña abierta, que se baja al abrirla; una pestaña que todavía no
// está dice «Próximamente». Sin conexión, lo que la necesita se pone gris, se lee y no se toca, y vuelve
// solo con la conexión (R4.4 a R4.6). Una dirección de una pestaña que la persona no ve dice «Sin
// permiso»; si se lo sacan con la pantalla abierta, «Ya no tenés permiso» (02 · R7.7, R7.8). Abajo
// van los avisos y, en el ambiente de pruebas, su marco (00 · R5, R9, R10); lo que se abre encima y las
// tostadas, en `LayerRoot`.
import type { ComponentChildren, ComponentType } from 'preact';
import {
  type Area,
  type NoPermission as Blocked,
  type Connection,
  type FrameInput,
  type FrameModel,
  type ShownTab,
  texts,
  useConnection,
  useFrame,
  useNoLongerAllowed,
  useNoPermissionHere,
} from '../../../../modules/frame/model.ts';
import { useLazy } from '../../../../platform/view/lazy.ts';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { Icon } from '../../ui/icon/Icon.tsx';
import { LayerRoot } from '../../ui/layer/LayerRoot.tsx';
import { BottomBar } from '../BottomBar/BottomBar.tsx';
import { ConnectionCard, Light } from '../ConnectionCard/ConnectionCard.tsx';
import { Header } from '../Header/Header.tsx';
import { NoLongerAllowed } from '../NoLongerAllowed/NoLongerAllowed.tsx';
import { NoPermission } from '../NoPermission/NoPermission.tsx';
import { Notices, NoticeToast } from '../Notices/Notices.tsx';
import { PhoneStatus } from '../PhoneStatus/PhoneStatus.tsx';
import { PhoneFrame } from '../phone/PhoneFrame.tsx';
import { Side } from '../Side/Side.tsx';
import { Soon } from '../Soon/Soon.tsx';
import { TestRibbon } from '../TestRibbon/TestRibbon.tsx';
import './frame.css';

// `testing`: el ambiente de pruebas. `link`: el indicador del vínculo, que pone el armado, en la tarjeta
// de la computadora y debajo del título en el celular, y si pide abrir la tarjeta (device-link.md § 13).
export type FrameProps = FrameInput & {
  testing?: boolean;
  link?: { wantsCard: boolean; desk: ComponentChildren; phone: ComponentChildren };
};

function Loaded({ tab, frame }: { tab: ShownTab; frame: FrameModel }) {
  const Screen = useLazy<ComponentType>(tab.lazy);
  if (Screen === 'offline') return <Soon frame={frame} />;
  return Screen ? <Screen /> : null;
}

// Qué va en el área lo decide el modelo (`frame.area`); acá se elige el dibujo de cada caso.
function Shown({ area, frame }: { area: Area; frame: FrameModel }) {
  if (area.show === 'no-permission') return <NoPermission blocked={area.blocked} />;
  if (area.show === 'screen') return <Loaded key={area.tab.id} tab={area.tab} frame={frame} />;
  return <Soon frame={frame} />;
}

function Work({ frame, area }: { frame: FrameModel; area: Area }) {
  const { off } = area;
  return (
    <>
      {off && (
        <div class="offline-banner" role="status" aria-label={texts.offlineOption}>
          <Icon name="wifi-off" />
          {texts.offlineOption}
        </div>
      )}
      <main
        class={off ? 'screen is-offline-dim' : 'screen'}
        aria-label={texts.workArea}
        inert={off}
      >
        <Shown area={area} frame={frame} />
      </main>
    </>
  );
}

function Layout({
  frame,
  connection,
  blocked,
  link,
}: {
  frame: FrameModel;
  connection: Connection;
  blocked: Blocked | undefined;
  link: FrameProps['link'];
}) {
  const phone = useNarrow();
  const area = frame.area(blocked);
  const { title } = area;
  if (phone)
    return (
      <PhoneFrame title={title} nav={<BottomBar frame={frame} />}>
        <Header
          frame={frame}
          phone
          title={title}
          status={<PhoneStatus connection={connection} link={link?.phone} />}
        />
        <Work frame={frame} area={area} />
      </PhoneFrame>
    );
  return (
    <div class={frame.minimized ? 'app is-collapsed' : 'app'} data-layer="">
      <Side
        frame={frame}
        card={<ConnectionCard connection={connection} link={link?.desk} />}
        light={<Light connection={connection} letter={frame.letters.light} />}
      />
      <div class="main">
        <Header frame={frame} phone={false} title={title} />
        <Work frame={frame} area={area} />
      </div>
    </div>
  );
}

export function Frame(props: FrameProps) {
  const frame = useFrame(props);
  const connection = useConnection(props.link?.wantsCard);
  const blocked = useNoPermissionHere(props.person);
  const lost = useNoLongerAllowed(props.person);
  return (
    <LayerRoot closeLabel={texts.close} toasts={<NoticeToast />}>
      <Layout frame={frame} connection={connection} blocked={blocked} link={props.link} />
      {lost && <NoLongerAllowed lost={lost} />}
      <Notices />
      {props.testing && <TestRibbon />}
    </LayerRoot>
  );
}
