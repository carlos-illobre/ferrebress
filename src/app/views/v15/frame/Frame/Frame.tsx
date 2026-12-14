// El marco de la 1.5 (00 · R1; frame.md § 7.2): en la computadora, el menú a la izquierda y la
// cabecera con la pantalla abierta; en el celular (menos de 900 px), el marco del celular (`PhoneFrame`)
// con la cabecera, la pantalla y la barra de abajo. La pantalla es la de la pestaña abierta, que se baja al abrirla; una pestaña que todavía no
// está dice «Próximamente». Sin conexión, lo que la necesita se pone gris, se lee y no se toca, y vuelve
// solo con la conexión (R4.4 a R4.6). Una dirección de una pestaña que la persona no ve dice «Sin
// permiso»; si se lo sacan con la pantalla abierta, «Ya no tenés permiso» (02 · R7.7, R7.8). Abajo
// van los avisos y, en el ambiente de pruebas, su marco (00 · R5, R9, R10); lo que se abre encima y las
// tostadas, en `LayerRoot`, con el lector de códigos y, en el celular, el pedido de foto de la computadora,
// uno solo de cada uno (03 · R9, R10). Se arma con la biblioteca del marco (`AppFrame` o `PhoneFrame`,
// `ScreenArea`, `OfflineBanner`, `TestFrame`), y la pantalla abierta pone sus botones en la cabecera
// (`ScreenActions`).
import type { ComponentChildren, ComponentType } from 'preact';
import { useState } from 'preact/hooks';
import {
  type Area,
  type NoPermission as Blocked,
  type Connection,
  type FrameInput,
  type FrameModel,
  layoutTexts,
  type ShownTab,
  texts,
  useConnection,
  useFrame,
  useNoLongerAllowed,
  useNoPermissionHere,
} from '../../../../modules/frame/model.ts';
import { useLazy } from '../../../../platform/view/lazy.ts';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { LayerRoot } from '../../ui/layer/LayerRoot.tsx';
import { AppFrame } from '../AppFrame/AppFrame.tsx';
import { BottomBar } from '../BottomBar/BottomBar.tsx';
import { ConnectionCard, Light } from '../ConnectionCard/ConnectionCard.tsx';
import { Header } from '../Header/Header.tsx';
import { BarSpot, HeaderSpot } from '../Header/ScreenActions.tsx';
import { NoLongerAllowed } from '../NoLongerAllowed/NoLongerAllowed.tsx';
import { NoPermission } from '../NoPermission/NoPermission.tsx';
import { Notices, NoticeToast } from '../Notices/Notices.tsx';
import { OfflineBanner } from '../OfflineBanner/OfflineBanner.tsx';
import { PhoneStatus } from '../PhoneStatus/PhoneStatus.tsx';
import { OpenPhotoAsk } from '../phone/OpenPhotoAsk.tsx';
import { PhoneFrame } from '../phone/PhoneFrame.tsx';
import { OpenScanner } from '../Scanner/OpenScanner.tsx';
import { ScreenArea } from '../ScreenArea/ScreenArea.tsx';
import { Side } from '../Side/Side.tsx';
import { Soon } from '../Soon/Soon.tsx';
import { TestFrame } from '../TestFrame/TestFrame.tsx';

// `testing`: el ambiente de pruebas. `link`: el indicador del vínculo, que pone el armado, en la tarjeta
// de la computadora y debajo del título en el celular, y si pide abrir la tarjeta (device-link.md § 13).
export type FrameProps = FrameInput & {
  testing?: boolean;
  link?: { wantsCard: boolean; desk: ComponentChildren; phone: ComponentChildren };
};

function SoonHere({ frame }: { frame: FrameModel }) {
  const exits = frame.exits.map((part) => ({
    id: part.id,
    icon: part.icon,
    label: part.name.short,
    go: () => frame.openPart(part),
  }));
  return <Soon title={layoutTexts.soonTitle} line={layoutTexts.soonLine} exits={exits} />;
}

function Loaded({ tab, frame }: { tab: ShownTab; frame: FrameModel }) {
  const Screen = useLazy<ComponentType>(tab.lazy);
  if (Screen === 'offline') return <SoonHere frame={frame} />;
  return Screen ? <Screen /> : null;
}

// Qué va en el área lo decide el modelo (`frame.area`); acá se elige el dibujo de cada caso.
function Shown({ area, frame }: { area: Area; frame: FrameModel }) {
  if (area.show === 'no-permission') return <NoPermission blocked={area.blocked} />;
  if (area.show === 'screen') return <Loaded key={area.tab.id} tab={area.tab} frame={frame} />;
  return <SoonHere frame={frame} />;
}

// La pantalla entra con su animación cada vez que cambia lo que se ve.
const areaKey = (area: Area) => (area.show === 'screen' ? area.tab.id : area.show);

function Work({ frame, area }: { frame: FrameModel; area: Area }) {
  const { off } = area;
  return (
    <>
      {off && <OfflineBanner text={texts.offlineOption} />}
      <ScreenArea key={areaKey(area)} label={texts.workArea} dim={off}>
        <Shown area={area} frame={frame} />
      </ScreenArea>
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
  // vista: el lugar de la cabecera donde la pantalla abierta pone sus botones (ScreenActions.tsx).
  const [spot, setSpot] = useState<HTMLElement | null>(null);
  // vista: la barra de abajo del celular, donde la pantalla abierta pone su acción principal.
  const [bar, setBar] = useState<HTMLElement | null>(null);
  const area = frame.area(blocked);
  const { title } = area;
  const work = (
    <HeaderSpot.Provider value={spot}>
      <BarSpot.Provider value={phone ? bar : null}>
        <Work frame={frame} area={area} />
      </BarSpot.Provider>
    </HeaderSpot.Provider>
  );
  if (phone)
    return (
      <PhoneFrame title={title} barSpot={setBar} nav={<BottomBar frame={frame} />}>
        <Header
          frame={frame}
          phone
          title={title}
          spot={setSpot}
          status={<PhoneStatus connection={connection} link={link?.phone} />}
        />
        {work}
      </PhoneFrame>
    );
  return (
    <AppFrame
      collapsed={frame.minimized}
      sidebar={
        <Side
          frame={frame}
          card={<ConnectionCard connection={connection} link={link?.desk} />}
          light={<Light connection={connection} letter={frame.letters.light} />}
        />
      }
    >
      <Header frame={frame} phone={false} title={title} spot={setSpot} />
      {work}
    </AppFrame>
  );
}

export function Frame(props: FrameProps) {
  const frame = useFrame(props);
  const connection = useConnection(props.link?.wantsCard);
  const blocked = useNoPermissionHere(props.person);
  const lost = useNoLongerAllowed(props.person);
  return (
    <LayerRoot closeLabel={texts.close} doneLabel={texts.wait.done} toasts={<NoticeToast />}>
      <Layout frame={frame} connection={connection} blocked={blocked} link={props.link} />
      {lost && <NoLongerAllowed lost={lost} />}
      <OpenScanner />
      <OpenPhotoAsk />
      <Notices />
      {props.testing && <TestFrame text={layoutTexts.testing} />}
    </LayerRoot>
  );
}
