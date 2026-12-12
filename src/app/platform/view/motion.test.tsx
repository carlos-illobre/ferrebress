import { render, screen, waitFor } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { useEntered } from './motion.ts';

function Layer() {
  return <p>{useEntered() ? 'adentro' : 'entrando'}</p>;
}

describe('lo que entra a la vista', () => {
  it('se dibuja primero como antes de entrar y, dos cuadros después, como queda', async () => {
    render(<Layer />);
    expect(screen.getByText('entrando')).toBeTruthy();
    await waitFor(() => expect(screen.getByText('adentro')).toBeTruthy());
  });

  it('al desmontarse antes de entrar no queda nada pendiente', () => {
    const { unmount } = render(<Layer />);
    unmount();
    expect(screen.queryByText('adentro')).toBeNull();
  });
});
