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
import { stubMedia } from '../../../testing/media.ts';
import { genericMore, hardwareStoreParts } from '../../../testing/menu-registry/menus.ts';
import { Frame, type FrameProps } from './Frame/Frame.tsx';

// Lo que se lee de una opción: su texto sin lo que el lector de pantalla saltea (la letra del menú, los
// íconos), como la nombra quien la usa.
export const shownText = (element: Node): string =>
  [...element.childNodes]
    .map((child) =>
      child instanceof Element
        ? child.getAttribute('aria-hidden') === 'true'
          ? ''
          : shownText(child)
        : (child.textContent ?? ''),
    )
    .join('');

export type OpenFrame = {
  who: Person;
  phone?: boolean;
  worksOffline?: boolean;
  parts?: MenuPart[];
  more?: MoreOption[];
  // La dirección con la que se abre.
  path?: string;
  testing?: boolean;
  link?: FrameProps['link'];
};

export function openFrame({
  who,
  phone = false,
  worksOffline = false,
  parts = hardwareStoreParts,
  more = genericMore,
  path = '/',
  testing = false,
  link,
}: OpenFrame): { onSignOut: Mock; unmount: () => void; change: (other: Person) => void } {
  navigate(path, { replace: true });
  signedIn.set(who);
  stubMedia((query) => query.includes('max-width') && phone);
  provideMenu(parts, more);
  const onSignOut = vi.fn();
  const shown = (person: Person) => (
    <div id="app">
      <Frame
        person={person}
        worksOffline={worksOffline}
        onSignOut={onSignOut}
        testing={testing}
        {...(link && { link })}
      />
    </div>
  );
  const view = render(shown(who));
  // Le cambian los roles con la aplicación abierta (02 · R7.8).
  const change = (other: Person) => {
    signedIn.set(other);
    view.rerender(shown(other));
  };
  return { onSignOut, unmount: view.unmount, change };
}

const button = (name: string | RegExp, root: HTMLElement = document.body) =>
  within(root).getByRole('button', { name });

export const frameKit = {
  menu: () => screen.getByRole('navigation', { name: 'Menú' }),
  // Lo que dice cada botón del menú (o de la barra de abajo) que tiene texto: las partes con su marca, Más
  // y la persona.
  partNames: () => within(frameKit.menu()).getAllByRole('button').map(shownText).filter(Boolean),
  part: (name: string) => button(new RegExp(`^${name}`), frameKit.menu()),
  tapPart: (name: string) => fireEvent.click(frameKit.part(name)),
  isGrey: (name: string) => frameKit.part(name).getAttribute('aria-disabled') === 'true',
  title: () => screen.getByRole('heading', { level: 1 }).textContent,
  workArea: () => screen.getByRole('main', { name: 'Área de trabajo' }),
  workIsGrey: () => frameKit.workArea().inert,
  // La barra de la acción principal del celular, abajo.
  actionBar: () => document.querySelector('.ph-actionbar') as HTMLElement,
  // El aviso de «Sin conexión» lleva su nombre; la tostada, ninguno.
  offlineNotice: () => screen.queryByRole('status', { name: 'Sin conexión' })?.textContent ?? '',
  // El menú minimizado: solo íconos (E03b).
  minimizeButton: () => button(/el menú$/, frameKit.menu()),
  toggleMinimized: () => fireEvent.click(frameKit.minimizeButton()),
  isMinimized: () => frameKit.minimizeButton().getAttribute('aria-expanded') === 'false',
  themeButton: () => button(/^Modo (oscuro|claro)$/),
  eyeButton: () => button(/los importes$/),
  // El desplegable de «Sin permiso» (02 · R9.2): su resumen y lo que dice cada fila, o nada si no está.
  noPermissionWho: () => {
    const who = screen.queryByText(/^Te lo da/)?.closest('details');
    if (!who) return undefined;
    const said = (role: string) => within(who).getAllByRole(role).map(shownText);
    const values = said('definition');
    return {
      summary: (who.firstElementChild as HTMLElement).textContent,
      rows: Object.fromEntries(said('term').map((label, index) => [label, values[index]])),
    };
  },
  // Más: el menú flotante o la hoja.
  openMore: () => fireEvent.click(button(/^Más/, frameKit.menu())),
  moreOptions: () =>
    within(screen.getByRole('menu', { name: 'Más' }))
      .getAllByRole('menuitem')
      .map(shownText),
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
      .map(shownText),
  personOption: (name: string) =>
    within(screen.getByRole('menu', { name: 'Tu sesión' })).getByRole('menuitem', {
      name: new RegExp(`^${name}`),
    }),
  tabs: () => screen.queryAllByRole('tab').map(shownText),
  tapTab: (name: string | RegExp) => fireEvent.click(screen.getByRole('tab', { name })),
  selectedTab: () => screen.getByRole('tab', { selected: true }).textContent,
  tabsInMore: () =>
    within(screen.getByRole('menu', { name: 'Más' }))
      .getAllByRole('menuitem')
      .map(shownText),
  toast: () => screen.queryByRole('status', { name: '' })?.textContent ?? '',
  // El ambiente de pruebas: el cartel, que se lee, y la cinta de obra alrededor (00 · R10.1).
  testSign: () => screen.queryByRole('note')?.textContent ?? '',
  testTape: () => document.querySelector('[data-test-tape]') !== null,
  // Se espera a que baje la pantalla de la pestaña.
  settle: () => act(async () => {}),
};
