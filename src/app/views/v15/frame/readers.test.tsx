import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { otherDevice } from '../../../platform/peer/other.ts';
import { photoRequest } from '../../../platform/photo-request/photo-request.ts';
import { scanner } from '../../../platform/scanner/scanner.ts';
import { administrator } from '../../../testing/person.ts';
import { openFrame } from './kit.tsx';

// La cámara de mentira: lee el código que diga la prueba o, si no hay, no se puede abrir.
const camera = vi.hoisted(() => ({ code: undefined as string | undefined }));
vi.mock('../../../platform/view/camera.ts', () => ({
  scan: (_video: unknown, onText: (text: string) => void, onFail: () => void) => {
    // Como la de verdad, lee después de abrirse.
    const { code } = camera;
    setTimeout(() => (code ? onText(code) : onFail()));
    return Promise.resolve(() => undefined);
  },
}));

const admin: Person = {
  userId: '0190a000-0000-7000-8000-000000000201',
  name: 'Lucía Ferreyra',
  email: 'lucia@example.com',
  ...administrator,
};

// El celular se reconoce por el navegador.
const onPhone = () => vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Android');

const asked = (stage: 'asked' | 'refused' | 'sending', more = {}) =>
  act(() =>
    photoRequest.state.set({
      own: undefined,
      theirs: {
        what: 'de Martillo carpintero',
        stage,
        refused: undefined,
        progress: undefined,
        ...more,
      },
    }),
  );

const typeCode = (box: HTMLElement, code: string) => {
  fireEvent.input(box, { target: { value: code } });
  fireEvent.submit(box.closest('form') as HTMLFormElement);
};

describe('el marco de la 1.5 abre el lector y el pedido de foto (03 · R9, R10)', () => {
  beforeEach(() => otherDevice.set({ kind: 'none' }));
  afterEach(() => {
    act(() => {
      scanner.close();
      scanner.close();
      photoRequest.state.set({ own: undefined, theirs: undefined });
    });
    otherDevice.set({ kind: 'none' });
    camera.code = undefined;
    vi.restoreAllMocks();
  });

  it('03 · R9.6, R9.3: en la computadora, sin celular, «Escanear» lo dice, ofrece vincularlo y lo tipeado va al lugar que lo pidió', () => {
    const link = vi.fn();
    otherDevice.set({ kind: 'unlinked', link });
    openFrame({ who: admin });
    const onCode = vi.fn();
    act(() => scanner.open('search', onCode));
    const dialog = screen.getByRole('dialog', { name: 'Escanear' });
    expect(dialog.textContent).toContain('El lector es la cámara del celular.');
    const box = within(dialog).getByRole('searchbox', { name: 'O escribí el código' });
    typeCode(box, 'x'.repeat(65));
    expect(dialog.textContent).toContain('Un código de hasta 64 letras, números o signos');
    typeCode(box, '7791234567890');
    expect(onCode).toHaveBeenCalledWith('7791234567890');
    expect(screen.queryByRole('dialog', { name: 'Escanear' })).toBeNull();
    act(() => scanner.open('search', onCode));
    fireEvent.click(screen.getByRole('button', { name: 'Vincular el celular' }));
    expect(link).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog', { name: 'Escanear' })).toBeNull();
  });

  it('03 · R9.5, R9.6: en la computadora, leyendo con el celular, con el espejo en pausa (que se reanuda) y sin vínculo, solo la caja', () => {
    const resume = vi.fn();
    openFrame({ who: admin });
    act(() => otherDevice.set({ kind: 'connected' }));
    act(() => scanner.open('search', vi.fn()));
    const said = () => screen.getByRole('dialog', { name: 'Escanear' }).textContent;
    expect(said()).toContain('Leyendo con el celular…');
    act(() => otherDevice.set({ kind: 'paused', resume }));
    expect(said()).toContain('El espejo está en pausa');
    fireEvent.click(screen.getByRole('button', { name: 'Reanudar' }));
    expect(resume).toHaveBeenCalledOnce();
    act(() => otherDevice.set({ kind: 'none' }));
    expect(said()).not.toContain('El espejo está en pausa');
    expect(screen.getByRole('searchbox', { name: 'O escribí el código' })).toBeTruthy();
  });

  it('03 · R9.5, R9.4: en el celular, la computadora quiere escanear; «Abrir la cámara» sin cámara dice que no se puede y la caja sigue', async () => {
    onPhone();
    openFrame({ who: admin, phone: true });
    act(() =>
      scanner.state.set({
        own: undefined,
        theirs: { nonce: 'n1', place: 'search' },
        camera: false,
        failed: false,
      }),
    );
    const camera = screen.getByRole('dialog', { name: 'Escanear' });
    expect(camera.textContent).toContain('La computadora quiere escanear');
    fireEvent.click(within(camera).getByRole('button', { name: 'Abrir la cámara' }));
    await waitFor(() => expect(camera.textContent).toContain('No se puede usar la cámara'));
    expect(within(camera).getByRole('searchbox', { name: 'O escribí el código' })).toBeTruthy();
    fireEvent.click(within(camera).getByRole('button', { name: 'Cerrar' }));
    expect(screen.queryByRole('dialog', { name: 'Escanear' })).toBeNull();
  });

  it('03 · R9.2, R9.3: en el celular, lo tipeado en la cámara va al lugar que lo pidió y la cierra', () => {
    onPhone();
    openFrame({ who: admin, phone: true });
    const onCode = vi.fn();
    act(() => scanner.open('search', onCode));
    const camera = screen.getByRole('dialog', { name: 'Escanear' });
    expect(camera.textContent).toContain('Apuntá al código de barras del artículo');
    typeCode(within(camera).getByRole('searchbox', { name: 'O escribí el código' }), ' ');
    expect(within(camera).getByRole('alert').textContent).toBe(
      'Un código de hasta 64 letras, números o signos',
    );
    typeCode(
      within(camera).getByRole('searchbox', { name: 'O escribí el código' }),
      '7791234567890',
    );
    expect(onCode).toHaveBeenCalledWith('7791234567890');
    expect(screen.queryByRole('dialog', { name: 'Escanear' })).toBeNull();
  });

  it('03 · R9.2: en el celular, lo que lee la cámara va al lugar que lo pidió y la cierra', async () => {
    onPhone();
    camera.code = '7791234567890';
    openFrame({ who: admin, phone: true });
    const onCode = vi.fn();
    act(() => scanner.open('search', onCode));
    await waitFor(() => expect(onCode).toHaveBeenCalledWith('7791234567890'));
    expect(screen.queryByRole('dialog', { name: 'Escanear' })).toBeNull();
  });

  it('03 · R10: en el celular, la computadora quiere una foto: para qué es, sacarla o elegirla, lo que salió mal, cuánto se mandó y cancelar', () => {
    onPhone();
    const close = vi.spyOn(photoRequest, 'close');
    openFrame({ who: admin, phone: true });
    asked('asked');
    const sheet = screen.getByRole('dialog', { name: 'La computadora quiere una foto' });
    expect(sheet.textContent).toContain('de Martillo carpintero');
    expect(within(sheet).getByRole('button', { name: 'Sacar la foto' })).toBeTruthy();
    expect(within(sheet).getByRole('button', { name: 'Elegir de la galería' })).toBeTruthy();
    asked('refused', { refused: 'heic' });
    expect(within(sheet).getByRole('alert').textContent).toBe(
      'Ese formato no se puede usar: sacala con la cámara',
    );
    asked('sending', { progress: { parts: 2, of: 5 } });
    expect(within(sheet).getByRole('status').textContent).toBe('Mandando la foto…40 %');
    fireEvent.click(within(sheet).getByRole('button', { name: 'Cancelar' }));
    expect(close).toHaveBeenCalled();
  });
});
