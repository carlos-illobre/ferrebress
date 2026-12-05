// La hoja del lector (pantallas de 03, § 2): en la computadora, lo que pasa con el celular y la caja;
// en el celular, la pregunta de la computadora, la cámara y, si no se puede usar, cómo darle permiso.
import { fireEvent, render, screen } from '@testing-library/preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { mirror } from '../../../../platform/mirror/registry.ts';
import { scannerPeer } from '../../../../platform/scanner/peer.ts';
import { scanner, watchScanner } from '../../../../platform/scanner/scanner.ts';
import { online } from '../../../../platform/server/api.ts';
import { Scanner } from './Scanner.tsx';

const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) AppleWebKit/605 Mobile/15E148';
const ask = { nonce: 'a1b2c3d4e5f6g7h8', place: 'catalog.search' };
let clock = 1;

// El pedido de la computadora, como llega por el espejo al celular.
const fromComputer = (value: { ask: typeof ask | null }) =>
  act(() =>
    mirror.receive([
      { k: 'scanner.computer', v: { answer: null, cancel: null, ...value }, c: clock++, l: true },
    ]),
  );

// El botón espera lo que hace antes de soltarse: se tipea y se espera.
async function typeCode(text: string) {
  fireEvent.input(screen.getByLabelText('O escribí el código'), { target: { value: text } });
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Usar el código' }));
  });
}

// La cámara del celular, que lee esos códigos (ninguno: no lee nada).
function phoneCamera(codes: string[]) {
  const track = { stop: vi.fn() };
  vi.stubGlobal('navigator', {
    userAgent: iphone,
    mediaDevices: { getUserMedia: vi.fn(async () => ({ getTracks: () => [track] })) },
  });
  vi.stubGlobal(
    'BarcodeDetector',
    class {
      static getSupportedFormats = async () => [
        ...['qr_code', 'ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39'],
      ];
      detect = async () => codes.map((rawValue) => ({ rawValue, format: 'ean_13' }));
    },
  );
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  const was = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'srcObject');
  Object.defineProperty(HTMLMediaElement.prototype, 'srcObject', { set() {}, configurable: true });
  onTestFinished(() => {
    Object.defineProperty(HTMLMediaElement.prototype, 'srcObject', was as PropertyDescriptor);
  });
  return track;
}

const hide = (hidden: boolean) => {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
  document.dispatchEvent(new Event('visibilitychange'));
};

describe('la hoja del lector', () => {
  let stop: () => void = () => undefined;
  afterEach(() => {
    act(() => stop());
    scannerPeer.set({ kind: 'none' });
    vi.unstubAllGlobals();
  });

  it('device-link-E49: en la computadora sin el vínculo, se tipea y se usa', async () => {
    stop = watchScanner();
    render(<Scanner />);
    expect(screen.queryByRole('dialog')).toBeNull();
    const got: string[] = [];
    act(() => scanner.open('catalog.search', (code) => got.push(code)));
    expect(screen.getByRole('dialog').textContent).toContain('Escribí el código del artículo.');
    await typeCode('a‮b');
    expect(screen.getByText('Un código de hasta 64 letras, números o signos')).toBeTruthy();
    // Enter en la caja manda lo tipeado, como el botón.
    const box = screen.getByLabelText('O escribí el código') as HTMLInputElement;
    fireEvent.input(box, { target: { value: '7790001000017' } });
    fireEvent.submit(box.form as HTMLFormElement);
    expect(got).toEqual(['7790001000017']);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('device-link-E53, E56: sin celular ofrece vincularlo; en pausa, reanudar', () => {
    stop = watchScanner();
    const link = vi.fn();
    const resume = vi.fn();
    scannerPeer.set({ kind: 'unlinked', link });
    render(<Scanner />);
    act(() => scanner.open('catalog.search', () => undefined));
    expect(screen.getByRole('dialog').textContent).toContain('El lector es la cámara del celular');
    fireEvent.click(screen.getByRole('button', { name: 'Vincular el celular' }));
    expect(link).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).toBeNull();
    act(() => scannerPeer.set({ kind: 'paused', resume }));
    act(() => scanner.open('catalog.search', () => undefined));
    fireEvent.click(screen.getByRole('button', { name: 'Reanudar' }));
    expect(resume).toHaveBeenCalledOnce();
    act(() => scannerPeer.set({ kind: 'connected' }));
    expect(screen.getByRole('dialog').textContent).toContain('Leyendo con el celular…');
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('device-link-E52, E50: el celular abre la cámara recién con el toque; sin permiso, dice cómo darlo', async () => {
    vi.stubGlobal('navigator', { userAgent: iphone });
    stop = watchScanner();
    render(<Scanner />);
    fromComputer({ ask });
    expect(screen.getByRole('dialog').textContent).toContain('La computadora quiere escanear');
    // Sin cámara en el navegador: lo dice, con cómo darle permiso, y deja tipear.
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Abrir la cámara' }));
    });
    await act(async () => undefined);
    expect(screen.getByRole('dialog').textContent).toContain('No se puede usar la cámara');
    expect(screen.getByRole('dialog').textContent).toContain('Ajustes → Safari');
    // Lo tipeado le contesta a la computadora, por el espejo.
    const sent: unknown[] = [];
    mirror.attach({ leader: false, over: 'direct', send: (patches) => sent.push(...patches) });
    await typeCode('7790001000017');
    mirror.detach();
    expect(sent).toContainEqual(
      expect.objectContaining({
        k: 'scanner.phone',
        v: expect.objectContaining({ answer: { nonce: ask.nonce, code: '7790001000017' } }),
      }),
    );
    expect(screen.queryByRole('dialog')).toBeNull();
    // Cancelar un pedido de la computadora lo cierra.
    fromComputer({ ask: { ...ask, nonce: 'z1b2c3d4e5f6g7h8' } });
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('device-link-E47, E51: en el celular, sin internet, la cámara lee un código y se cierra', async () => {
    phoneCamera(['7790001000017']);
    online.set(false);
    onTestFinished(() => online.set(true));
    stop = watchScanner();
    render(<Scanner />);
    const got: string[] = [];
    act(() => scanner.open('catalog.search', (code) => got.push(code)));
    expect(screen.getByLabelText('Escanear').className).toContain('camera-products');
    await vi.waitFor(() => expect(got).toEqual(['7790001000017']));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('device-link-R9.2: al ocultarse la pestaña, la cámara se apaga y el pedido sigue', async () => {
    const track = phoneCamera([]);
    stop = watchScanner();
    render(<Scanner />);
    act(() => scanner.open('catalog.search', () => undefined));
    await vi.waitFor(() => expect(screen.getByLabelText('Escanear').className).toContain('camera'));
    await act(async () => hide(true));
    hide(false);
    expect(track.stop).toHaveBeenCalled();
    expect(screen.getByRole('dialog').textContent).toContain('Escanear');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir la cámara' }));
    expect(screen.getByLabelText('Escanear').className).toContain('camera-products');
  });

  it('device-link-E57: a los 2 minutos sin leer, la cámara se apaga y el lector se cierra', async () => {
    vi.useFakeTimers();
    onTestFinished(() => void vi.useRealTimers());
    const track = phoneCamera([]);
    stop = watchScanner();
    render(<Scanner />);
    act(() => scanner.open('catalog.search', () => undefined));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2 * 60_000);
    });
    expect(track.stop).toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
