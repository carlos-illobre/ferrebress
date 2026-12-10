// La foto para la computadora (pantallas de 03, § 3): en la computadora, la franja con lo que pasa con el
// celular; en el celular, la hoja con para qué es, sacarla o elegirla y por qué no sirve.
import { fireEvent, render, screen } from '@testing-library/preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mirror } from '../../../../platform/mirror/registry.ts';
import { peerFiles } from '../../../../platform/peer/files.ts';
import { otherDevice } from '../../../../platform/peer/other.ts';
import {
  photoRequest,
  watchPhotoRequest,
} from '../../../../platform/photo-request/photo-request.ts';
import { createStore } from '../../../../platform/store.ts';
import { startKeyboard } from '../../../../testing/keyboard/start.ts';
import { choose, fileBoxes } from './kit.tsx';
import { PhotoRequest } from './PhotoRequest.tsx';

const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) AppleWebKit/605 Mobile/15E148';
const ask = { nonce: 'a1b2c3d4e5f6g7h8', what: 'de Martillo carpintero', maxSide: 1200 };
let clock = 1;
const nothing = { ask: null, got: null, failed: null, camera: null, cancel: null };

// El pedido de la computadora, como llega por el espejo al celular.
const fromComputer = (value: Partial<typeof nothing> | { ask: typeof ask }) =>
  act(() =>
    mirror.receive([
      { k: 'photo-request.computer', v: { ...nothing, ...value }, c: clock++, l: true },
    ]),
  );

const start = () => watchPhotoRequest(createStore('ana'), (who) => who);
const strip = () => screen.queryByRole('region', { name: 'Foto con el celular' });

describe('la foto para la computadora', () => {
  let stop: () => void = () => undefined;
  afterEach(() => {
    act(() => photoRequest.close());
    act(() => stop());
    otherDevice.set({ kind: 'none' });
    peerFiles.set(undefined);
    vi.unstubAllGlobals();
  });

  it('03 · E59, R10.6: en la computadora, una franja según cómo está el celular; Esc con el foco adentro la cancela', () => {
    stop = start();
    otherDevice.set({ kind: 'connected' });
    render(<PhotoRequest />);
    expect(strip()).toBeNull();
    act(() => void photoRequest.open({ what: 'de Martillo', maxSide: 1200 }, () => undefined));
    expect(strip()?.textContent).toContain('Esperando la foto del celular…');
    // No es modal: la pantalla de atrás sigue andando.
    expect(screen.queryByRole('dialog')).toBeNull();
    act(() => otherDevice.set({ kind: 'away' }));
    expect(strip()?.textContent).toContain('Abrí Ferrebress en el celular: el pedido lo espera');
    const resume = vi.fn();
    act(() => otherDevice.set({ kind: 'paused', resume }));
    fireEvent.click(screen.getByRole('button', { name: 'Reanudar' }));
    expect(resume).toHaveBeenCalledOnce();
    const keys = startKeyboard();
    fireEvent.keyDown(screen.getByRole('button', { name: 'Reanudar' }), { key: 'Escape' });
    keys();
    expect(strip()).toBeNull();
  });

  it('03 · R10.6: sin celular vinculado ofrece vincularlo, y el pedido se cierra', () => {
    stop = start();
    const link = vi.fn();
    otherDevice.set({ kind: 'unlinked', link });
    render(<PhotoRequest />);
    act(() => void photoRequest.open({ what: 'de Martillo', maxSide: 1200 }, () => undefined));
    expect(strip()?.textContent).toContain('La foto se saca con la cámara del celular');
    fireEvent.click(screen.getByRole('button', { name: 'Vincular el celular' }));
    expect(link).toHaveBeenCalledOnce();
    expect(strip()).toBeNull();
  });

  it('03 · E59, E62, E64: en el celular, para qué es, la cámara avisa, la que no sirve lo dice y atrás la cancela', async () => {
    vi.stubGlobal('navigator', { userAgent: iphone });
    // El celular del vínculo.
    peerFiles.set({ side: 'phone', send: () => true, expect: () => undefined, vouch: () => ({}) });
    stop = start();
    otherDevice.set({ kind: 'connected' });
    render(<PhotoRequest />);
    fromComputer({ ask });
    const sheet = screen.getByRole('dialog', {
      name: 'La computadora quiere una foto de Martillo carpintero',
    });
    const sent: unknown[] = [];
    mirror.attach({ leader: false, over: 'direct', send: (patches) => sent.push(...patches) });
    const click = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => undefined);
    fireEvent.click(screen.getByRole('button', { name: 'Sacar la foto' }));
    expect(click).toHaveBeenCalledOnce();
    expect(sent).toContainEqual(
      expect.objectContaining({
        k: 'photo-request.phone',
        v: expect.objectContaining({ camera: ask.nonce }),
      }),
    );
    // La galería y la cámara aceptan lo mismo; la cámara pide la de atrás.
    const boxes = fileBoxes(sheet);
    expect(boxes.map((box) => box.getAttribute('accept'))).toEqual([
      'image/jpeg,image/png,image/webp',
      'image/jpeg,image/png,image/webp',
    ]);
    expect(boxes[0]?.getAttribute('capture')).toBe('environment');
    const text = new File(['hola'], 'nota.txt', { type: 'text/plain' });
    await act(async () => {
      choose(boxes[1] as HTMLInputElement, [text]);
    });
    await act(async () => undefined);
    expect(screen.getByRole('alert').textContent).toBe('Una foto JPEG, PNG o WebP');
    // Sin archivo (se cerró la galería), nada: sigue diciendo por qué no sirvió la de antes.
    choose(fileBoxes(screen.getByRole('dialog'))[1] as HTMLInputElement, []);
    await act(async () => undefined);
    expect(screen.getByRole('alert').textContent).toBe('Una foto JPEG, PNG o WebP');
    // Atrás la cancela, como «Cancelar».
    act(() => void dispatchEvent(new PopStateEvent('popstate')));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(sent).toContainEqual(
      expect.objectContaining({ v: expect.objectContaining({ cancel: ask.nonce }) }),
    );
    mirror.detach();
    click.mockRestore();
  });
});
