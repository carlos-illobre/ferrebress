// La muestra del marco de la computadora (C3): el marco entero (el menú, la tarjeta de la conexión, la
// cabecera, las pestañas, lo que avisa arriba y la pantalla), agrandado y minimizado, como lo dibuja la
// maqueta (common/frame.js). Las demás piezas del marco están en frame-pieces.tsx.
import type { ComponentChildren } from 'preact';
import { AppFrame } from '../../../frame/AppFrame/AppFrame.tsx';
import { Logo } from '../../../frame/brand/Logo.tsx';
import { HeaderBar } from '../../../frame/Header/HeaderBar.tsx';
import { OfflineBanner } from '../../../frame/OfflineBanner/OfflineBanner.tsx';
import { ScreenArea } from '../../../frame/ScreenArea/ScreenArea.tsx';
import { NavPart, PersonButton, Sidebar } from '../../../frame/Sidebar/Sidebar.tsx';
import { ConnLight, StatusCard, StatusLine } from '../../../frame/StatusCard/StatusCard.tsx';
import { Tabs } from '../../../frame/Tabs/Tabs.tsx';
import { Button } from '../../../ui/button/Button.tsx';
import { Count } from '../../../ui/pill/Count.tsx';
import { Soon as SoonMark } from '../../../ui/pill/Soon.tsx';
import { none } from '../../sample.ts';

const parts = [
  { icon: 'shopping-cart', label: 'Vender', active: true, letter: 'V' },
  { icon: 'banknote', label: 'Caja', letter: 'J' },
  { icon: 'tags', label: 'Catálogo', mark: <Count>3</Count>, letter: 'C' },
  { icon: 'warehouse', label: 'Depósito', letter: 'D' },
  { icon: 'chart-column', label: 'Negocio', closed: true, mark: <SoonMark>Pronto</SoonMark> },
] as const;

function Card() {
  return (
    <StatusCard label="La conexión: Sin conexión · 2 por enviar">
      <StatusLine
        lamp={{ tone: 'urgent' }}
        text="Sin conexión · 2 por enviar"
        letter="S"
        onPress={none}
      />
      <StatusLine
        can={{ tone: 'urgent', line: 'knot' }}
        text="Por el servidor"
        sub="Moto G54 del mostrador"
        meter="1,8 KB/min"
        letter="E"
        onPress={none}
      />
    </StatusCard>
  );
}

function Person({ collapsed }: { collapsed: boolean }) {
  return (
    <PersonButton
      initials="LF"
      name="Lucía Ferreyra"
      roles={['Administrador']}
      open={false}
      collapsed={collapsed}
      letter="P"
      onPress={none}
    />
  );
}

function Light({ offline }: { offline: boolean }) {
  return (
    <ConnLight
      lamp={{ tone: offline ? 'urgent' : 'success' }}
      short={offline ? 'Sin conexión' : 'En línea'}
      label="La conexión"
      open={offline}
      letter="L"
      onPress={none}
    />
  );
}

function Menu({ collapsed, card }: { collapsed: boolean; card: boolean }) {
  return (
    <Sidebar
      label="Menú"
      collapsed={collapsed}
      logo={<Logo />}
      theme={null}
      collapse={{
        label: collapsed ? 'Agrandar el menú' : 'Minimizar el menú',
        onPress: none,
        letter: 'I',
      }}
      card={card && <Card />}
      person={<Person collapsed={collapsed} />}
      light={<Light offline={card} />}
    >
      {parts.map((part) => (
        <NavPart
          key={part.label}
          {...part}
          // Minimizado, como `Side/Marks`: solo el número.
          mark={'mark' in part && !(collapsed && part.label === 'Negocio') ? part.mark : undefined}
          collapsed={collapsed}
          onPress={none}
        />
      ))}
      <NavPart
        icon="ellipsis"
        label="Más"
        mark={<Count>1</Count>}
        menu={{ open: false }}
        collapsed={collapsed}
        onPress={none}
      />
    </Sidebar>
  );
}

// El marco ocupa su recuadro y no la ventana: lo fijo (la cinta, el bloqueo, el globo) queda adentro.
export function Box({ height, children }: { height: number; children: ComponentChildren }) {
  return (
    <div class="kit-showcase-app" style={{ height: `${height}px` }}>
      {children}
    </div>
  );
}

function Frame({ collapsed, offline }: { collapsed: boolean; offline: boolean }) {
  return (
    <Box height={560}>
      <AppFrame collapsed={collapsed} sidebar={<Menu collapsed={collapsed} card={offline} />}>
        <HeaderBar title="Ventas del día" crumb={{ label: 'Vender', href: '#', go: none }}>
          <Button
            doing="Ocultando"
            look="plain"
            icon="eye"
            label="Ocultar los importes"
            onPress={none}
          />
          <Button doing="Exportando" look="plain" size="sm" icon="file-spreadsheet" onPress={none}>
            Exportar
          </Button>
        </HeaderBar>
        <Tabs
          label="Vender"
          tabs={[
            { id: 'sale', label: 'Vender' },
            { id: 'today', label: 'Ventas del día' },
            { id: 'quotes', label: 'Presupuestos', count: 2 },
          ]}
          selected="today"
          onPick={none}
        />
        {offline && (
          <OfflineBanner text="Sin conexión · lo que ves es de las 11:32 y no se puede cambiar.">
            <Button doing="Buscando internet" size="sm" icon="refresh-cw" onPress={none}>
              Reintentar
            </Button>
          </OfflineBanner>
        )}
        <ScreenArea label="Área de trabajo" dim={offline}>
          <div class="card pad">La pantalla</div>
        </ScreenArea>
      </AppFrame>
    </Box>
  );
}

export function AppFrameSample() {
  return (
    <div class="kit-showcase-rows">
      <Frame collapsed={false} offline={false} />
      <Frame collapsed offline />
    </div>
  );
}
