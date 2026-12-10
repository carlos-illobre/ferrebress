// El conductor del marco de la 1.5 para las pruebas (ADR-019): abre el marco con un menú registrado, en la
// computadora o en el celular, y sabe dónde está cada cosa. Busca por rol, nombre y texto, así las
// pruebas de los escenarios no tocan el HTML.
import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { act, fireEvent, render, screen, within } from '@testing-library/preact';
import { type Mock, vi } from 'vitest';
import { provideMenu } from '../../../modules/frame/registry/registry.ts';
import type { MenuPart, MoreOption } from '../../../modules/frame/registry/types.ts';
import { person as signedIn } from '../../../modules/sign-in/model.ts';
import { navigate } from '../../../platform/router.ts';
import { useNotice } from '../../../platform/view/notify.ts';
import { stubMedia } from '../../../testing/media.ts';
import { genericMore, hardwareStoreParts } from '../../../testing/menu-registry/menus.ts';
import { Toast } from '../ui/toast/Toast.tsx';
import { Frame } from './Frame/Frame.tsx';

function Notices() {
  const { notice, act: onAct } = useNotice();
  return <Toast notice={notice} onAct={onAct} />;
}

export type OpenFrame = {
  who: Person;
  phone?: boolean;
  worksOffline?: boolean;
  parts?: MenuPart[];
  more?: MoreOption[];
  // La dirección con la que se abre.
  path?: string;
};

export function openFrame({
  who,
  phone = false,
  worksOffline = false,
  parts = hardwareStoreParts,
  more = genericMore,
  path = '/',
}: OpenFrame): { onSignOut: Mock; unmount: () => void } {
  navigate(path, { replace: true });
  signedIn.set(who);
  stubMedia((query) => query.includes('max-width') && phone);
  provideMenu(parts, more);
  const onSignOut = vi.fn();
  const view = render(
    <div id="app">
      <Frame person={who} worksOffline={worksOffline} onSignOut={onSignOut} />
      <section aria-label="Avisos">
        <Notices />
      </section>
    </div>,
  );
  return { onSignOut, unmount: view.unmount };
}

const button = (name: string | RegExp, root: HTMLElement = document.body) =>
  within(root).getByRole('button', { name });

export const frameKit = {
  menu: () => screen.getByRole('navigation', { name: 'Menú' }),
  // Lo que dice cada botón del menú (o de la barra de abajo) que tiene texto: las partes con su marca, Más
  // y la persona.
  partNames: () =>
    within(frameKit.menu())
      .getAllByRole('button')
      .map((one) => one.textContent)
      .filter(Boolean),
  part: (name: string) => button(new RegExp(`^${name}`), frameKit.menu()),
  tapPart: (name: string) => fireEvent.click(frameKit.part(name)),
  isGrey: (name: string) => frameKit.part(name).getAttribute('aria-disabled') === 'true',
  title: () => screen.getByRole('heading', { level: 1 }).textContent,
  workArea: () => screen.getByRole('main', { name: 'Área de trabajo' }),
  workIsGrey: () => frameKit.workArea().inert,
  // Los avisos de abajo van aparte: el de «Sin conexión» es el estado que no está entre ellos.
  notices: () => screen.getByRole('region', { name: 'Avisos' }),
  offlineNotice: () =>
    screen.queryAllByRole('status').find((one) => !frameKit.notices().contains(one))?.textContent ??
    '',
  // El menú minimizado: solo íconos (E03b).
  minimizeButton: () => button(/el menú$/, frameKit.menu()),
  toggleMinimized: () => fireEvent.click(frameKit.minimizeButton()),
  isMinimized: () => frameKit.minimizeButton().getAttribute('aria-expanded') === 'false',
  themeButton: () => button(/^Modo (oscuro|claro)$/),
  eyeButton: () => button(/los importes$/),
  // Más: el menú flotante o la hoja.
  openMore: () => fireEvent.click(button(/^Más/, frameKit.menu())),
  moreOptions: () =>
    within(screen.getByRole('menu', { name: 'Más' }))
      .getAllByRole('menuitem')
      .map((one) => one.textContent),
  chooseInMore: (name: string) =>
    fireEvent.click(
      within(screen.getByRole('menu', { name: 'Más' })).getByRole('menuitem', {
        name: new RegExp(`^${name}`),
      }),
    ),
  // El menú de la persona: en la computadora, al tocar su nombre; en el celular, en Más.
  openPerson: (name: string) => fireEvent.click(button(new RegExp(`^${name}`), frameKit.menu())),
  personOptions: () =>
    within(screen.getByRole('menu', { name: 'Tu sesión' }))
      .getAllByRole('menuitem')
      .map((one) => one.textContent),
  personOption: (name: string) =>
    within(screen.getByRole('menu', { name: 'Tu sesión' })).getByRole('menuitem', {
      name: new RegExp(`^${name}`),
    }),
  tabs: () => screen.queryAllByRole('tab').map((one) => one.textContent),
  tapTab: (name: string | RegExp) => fireEvent.click(screen.getByRole('tab', { name })),
  selectedTab: () => screen.getByRole('tab', { selected: true }).textContent,
  tabsInMore: () =>
    within(screen.getByRole('menu', { name: 'Más' }))
      .getAllByRole('menuitem')
      .map((one) => one.textContent),
  toast: () => within(frameKit.notices()).queryByRole('status')?.textContent ?? '',
  // Se espera a que baje la pantalla de la pestaña.
  settle: () => act(async () => {}),
};
