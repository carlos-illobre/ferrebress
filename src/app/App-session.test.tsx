// La sesión que venció con la aplicación cerrada (00 · R9.4): al abrir, el servidor ya no la conoce y
// el aviso guardado de «Algo salió mal», que era de la persona anterior, se borra.
import 'fake-indexeddb/auto';
import { render, screen, waitFor } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { person } from './modules/sign-in/session.ts';
import { ana, googleFrame, startReply } from './modules/sign-in/sign-in-test-kit.ts';
import { store } from './platform/device/storage.ts';
import { navigate } from './platform/router.ts';
import { sessionClosed } from './platform/server/api.ts';
import { fakeServer } from './testing/fake-server.ts';
import { withoutCatalog } from './testing/menu.ts';
import { App } from './views/index.ts';

vi.mock('./views/basic/users/index.ts', () => ({ UsersSlot: () => null }));
withoutCatalog();

describe('la aplicación al abrir con la sesión vencida', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    sessionClosed.set(undefined);
    person.set(undefined);
    localStorage.clear();
  });

  it('app-R9.4: el aviso guardado de «Algo salió mal» se borra', async () => {
    navigate('/', { replace: true });
    googleFrame();
    person.set(ana);
    store('crash-report', { code: 'F-1234', at: 0, steps: [] });
    fakeServer({ '/api/start': startReply() });
    render(<App />);
    expect(await screen.findByRole('region', { name: 'Entrar' })).toBeTruthy();
    await waitFor(() => expect(localStorage.getItem('crash-report')).toBeNull());
  });
});
