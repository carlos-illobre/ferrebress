import { afterEach, describe, expect, it, vi } from 'vitest';
import { connectGoogleFrame } from './connect.ts';
import { startGoogleFrame } from './page/frame.ts';

const scriptUrl = 'https://accounts.google.com/gsi/client';

describe('la aplicación y el marco del botón de Google', () => {
  afterEach(() => vi.unstubAllGlobals());

  const from = (source: unknown, data: unknown, origin = location.origin) =>
    dispatchEvent(new MessageEvent('message', { data, origin, source: source as Window }));

  it('la aplicación le pide al marco que dibuje cuando está listo, y escucha solo a su marco', () => {
    const frame = document.createElement('iframe');
    const inside = { postMessage: vi.fn() };
    Object.defineProperty(frame, 'contentWindow', { value: inside });
    const events = { drawn: vi.fn(), credential: vi.fn() };
    const connection = connectGoogleFrame(frame, events);
    const show = {
      scriptUrl,
      clientId: 'c',
      nonce: 'n',
      width: 320,
      theme: 'filled_blue' as const,
    };
    connection.show(show);
    expect(inside.postMessage).not.toHaveBeenCalledWith(
      expect.objectContaining({ type: 'show' }),
      location.origin,
    );
    from({}, { type: 'ready' });
    from(inside, { type: 'ready' });
    expect(inside.postMessage).toHaveBeenCalledWith({ type: 'show', ...show }, location.origin);
    connection.show({ ...show, nonce: 'otro' });
    expect(inside.postMessage).toHaveBeenLastCalledWith(
      { type: 'show', ...show, nonce: 'otro' },
      location.origin,
    );
    from(inside, { type: 'drawn' });
    from(inside, { type: 'credential', credential: 'pase' });
    expect(events.drawn).toHaveBeenCalledOnce();
    expect(events.credential).toHaveBeenCalledWith('pase');
    connection.stop();
    from(inside, { type: 'drawn' });
    expect(events.drawn).toHaveBeenCalledOnce();
    const empty = connectGoogleFrame(document.createElement('iframe'), events);
    from(null, { type: 'ready' });
    empty.stop();
  });

  it('si el marco cargó antes de que la aplicación escuchara, se le pregunta y dibuja igual, una vez', () => {
    const app = { postMessage: vi.fn() };
    startGoogleFrame(document.createElement('div'), app as unknown as Window);
    app.postMessage.mockClear();
    const frame = document.createElement('iframe');
    const inside = { postMessage: vi.fn() };
    Object.defineProperty(frame, 'contentWindow', { value: inside });
    const connection = connectGoogleFrame(frame, { drawn: vi.fn(), credential: vi.fn() });
    const show = {
      scriptUrl,
      clientId: 'c',
      nonce: 'n',
      width: 320,
      theme: 'filled_blue' as const,
    };
    connection.show(show);
    expect(inside.postMessage).toHaveBeenCalledWith({ type: 'hello' }, location.origin);
    from(app, { type: 'hello' });
    expect(app.postMessage).toHaveBeenCalledWith({ type: 'ready' }, location.origin);
    from(inside, { type: 'ready' });
    from(inside, { type: 'ready' });
    const shows = inside.postMessage.mock.calls.filter(([message]) => message.type === 'show');
    expect(shows).toEqual([[{ type: 'show', ...show }, location.origin]]);
    connection.stop();
  });
});
