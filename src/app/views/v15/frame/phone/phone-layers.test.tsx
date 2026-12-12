import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { appForEachTest, asPhone } from '../../../../testing/layers.ts';
import { NoPermission } from '../NoPermission/NoPermission.tsx';
import { Camera } from './Camera.tsx';
import { PhotoAsk } from './PhotoAsk.tsx';

const classOf = (element: Element | null | undefined) => element?.getAttribute('class');
const childClasses = (element: Element) => [...element.children].map(classOf);

describe('lo que se abre en el celular (C4, v15-components.md § 4.5)', () => {
  appForEachTest();

  it('NoPermission: en el celular, la puerta en una columna, las dos salidas a lo ancho y quién lo da, cerrado', () => {
    asPhone();
    const go = vi.fn();
    render(
      <NoPermission
        blocked={{
          screen: 'closures',
          title: 'No tenés permiso para ver los cierres',
          missing: 'Falta «Ver los cierres de caja».',
          why: 'Para controlar la caja.',
          goTo: { label: 'Ir a Vender', go },
          copy: vi.fn(),
          who: { summary: 'Te lo da Lucía', rows: [{ label: 'Te lo da', value: 'Lucía' }] },
        }}
      />,
    );
    const card = screen.getByRole('heading').parentElement as HTMLElement;
    expect(childClasses(card)).toEqual([
      'door',
      't-section',
      't-body',
      'btn btn-primary block',
      'btn block',
      'disclosure np-who',
    ]);
    fireEvent.click(screen.getByRole('button', { name: 'Ir a Vender' }));
    expect(go).toHaveBeenCalledOnce();
    expect((screen.getByText('Te lo da Lucía').parentElement as HTMLDetailsElement).open).toBe(
      false,
    );
  });

  it('PhotoAsk: para qué es, sacarla o elegirla y cancelar; lo elegido se avisa, y en el lugar lo que salió mal o cuánto se mandó', () => {
    const onOpen = vi.fn();
    const onFile = vi.fn();
    const onClose = vi.fn();
    const props = {
      title: 'La computadora quiere una foto',
      detail: 'De Martillo carpintero. Llega a la ficha que la pidió.',
      picks: [
        { label: 'Sacar la foto', camera: true },
        { label: 'Elegir de la galería', camera: false },
      ],
      accept: 'image/jpeg,image/png,image/webp',
      onOpen,
      onFile,
      cancel: 'Cancelar',
      onClose,
    };
    const { rerender } = render(
      <PhotoAsk {...props} says="Ese formato no se puede usar: sacala con la cámara" alert />,
    );
    const sheet = within(screen.getByRole('dialog', { name: 'La computadora quiere una foto' }));
    expect(sheet.getByText(props.detail)).toBeTruthy();
    expect(classOf(sheet.getByRole('alert'))).toBe('notice error fade-in');
    const camera = sheet.getByRole('button', { name: 'Sacar la foto' });
    expect(classOf(camera)).toBe('btn btn-dark lg');
    const box = camera.nextElementSibling as HTMLInputElement;
    const opened = vi.spyOn(box, 'click');
    fireEvent.click(camera);
    expect(onOpen).toHaveBeenCalledOnce();
    expect(opened).toHaveBeenCalledOnce();
    expect(box.getAttribute('capture')).toBe('environment');
    const photo = new File(['x'], 'foto.jpg', { type: 'image/jpeg' });
    Object.defineProperty(box, 'files', { value: [photo] });
    fireEvent.change(box);
    expect(onFile).toHaveBeenCalledWith(photo);
    expect(classOf(sheet.getByRole('button', { name: 'Elegir de la galería' }))).toBe('btn lg');
    fireEvent.click(sheet.getByRole('button', { name: 'Cancelar' }));
    expect(onClose).toHaveBeenCalled();
    rerender(<PhotoAsk {...props} sending={{ label: 'Mandando la foto…', percent: 60 }} />);
    expect(screen.getByRole('status').textContent).toBe('Mandando la foto…60 %');
    rerender(<PhotoAsk {...props} says="Conectando con la computadora…" />);
    expect(screen.getByRole('status').textContent).toBe('Conectando con la computadora…');
    rerender(<PhotoAsk {...props} />);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('Camera: cerrar, el título y la linterna; lo leído, sin cámara qué hacer, las formas de escanear y la caja, que manda lo escrito', async () => {
    const onClose = vi.fn();
    const onTorch = vi.fn();
    const onOpen = vi.fn();
    const onMode = vi.fn();
    const onInput = vi.fn();
    const onSend = vi.fn();
    const shown = {
      title: 'Escanear',
      close: 'Cerrar',
      onClose,
      torch: { label: 'Linterna', on: true, onPress: onTorch },
      hint: 'Apuntá al código de barras',
      modes: [
        { label: 'Uno', on: true, onPress: onMode },
        { label: 'De corrido', icon: 'scan-line' as const, on: false, onPress: onMode },
      ],
      log: { text: '2 lecturas · sigue abierta', count: true },
      typing: { label: 'O tipeá el código', send: 'Mandar', value: '779', onInput, onSend },
    };
    const { rerender } = render(
      <Camera {...shown} read={{ name: 'Martillo', sub: '7790001000017', count: '2' }} />,
    );
    const cam = screen.getByRole('dialog', { name: 'Escanear' });
    await waitFor(() => expect(classOf(cam)).toBe('cam is-in'));
    expect(childClasses(cam)).toEqual(['cam-top', 'cam-view', 'cam-bottom']);
    expect(childClasses(cam.children[1] as HTMLElement)).toEqual([
      'feed',
      'frame',
      'cam-read is-in',
      'cam-hint',
    ]);
    expect(within(cam).getAllByRole('status')[0]?.textContent).toBe('Martillo77900010000172');
    fireEvent.click(within(cam).getByRole('button', { name: 'Cerrar' }));
    fireEvent.click(within(cam).getByRole('button', { name: 'Linterna', pressed: true }));
    fireEvent.click(within(cam).getByRole('button', { name: 'De corrido', pressed: false }));
    fireEvent.input(within(cam).getByRole('searchbox'), { target: { value: '7790' } });
    fireEvent.click(within(cam).getByRole('button', { name: 'Mandar' }));
    fireEvent.submit(cam.lastElementChild as HTMLFormElement);
    expect([onClose, onTorch, onMode].map((fn) => fn.mock.calls.length)).toEqual([1, 1, 1]);
    expect(onInput).toHaveBeenCalledWith('7790');
    expect(onSend).toHaveBeenCalledTimes(2);
    rerender(
      <Camera
        {...shown}
        torch={undefined}
        read={{ name: 'Eso es un QR', error: true }}
        log={{ text: 'Suena o vibra con cada lectura', count: false }}
        typing={{ ...shown.typing, error: 'Un código de hasta 64 letras' }}
        off={{
          icon: 'camera-off',
          title: 'No se puede usar la cámara',
          lines: ['Chrome no tiene permiso. Para dárselo:'],
          steps: ['Tocá el candado.', 'Prendé «Cámara».'],
          open: { label: 'Abrir la cámara', onPress: onOpen },
        }}
      />,
    );
    expect(within(cam).queryByRole('button', { name: 'Linterna' })).toBeNull();
    expect(classOf(cam.children[1]?.children[2])).toBe('cam-read err is-in');
    expect(within(cam).getByRole('alert').textContent).toBe('Un código de hasta 64 letras');
    expect(within(cam).getAllByRole('listitem')).toHaveLength(2);
    act(() => within(cam).getByRole('button', { name: 'Abrir la cámara' }).click());
    expect(onOpen).toHaveBeenCalledOnce();
    rerender(<Camera {...shown} modes={undefined} log={undefined} read={undefined} />);
    expect(childClasses(cam.lastElementChild as HTMLElement)).toEqual(['search']);
    expect(classOf(cam.children[1]?.children[2])).toBe('cam-read');
  });
});
