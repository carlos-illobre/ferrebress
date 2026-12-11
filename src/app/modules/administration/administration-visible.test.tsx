// Administración con solo los ajustes que la persona ve (06 · R23.4): el servidor manda los suyos y la
// pantalla muestra esos, sin los grupos que quedan vacíos.
import { screen } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { initial, openAdministration, seller, tab } from '../../views/basic/administration/kit.tsx';

describe('Administración, con lo que ve cada uno', () => {
  it('06 · R23.4: sin «Administración completa» llegan solo los ajustes que ve, y la pantalla muestra esos', async () => {
    const { roundingStep, quickMargins, business } = initial.settings;
    const visible = { ...initial, settings: { roundingStep, quickMargins, business } };
    openAdministration(
      { '/api/administration': { body: visible } },
      { ...seller, permissions: ['settings.change'] },
    );
    expect(await screen.findByRole('tab', { name: /Redondeo.*\$ 1\.000/ })).toBeTruthy();
    expect(tab(/Márgenes rápidos.*300 a 25 %/)).toBeTruthy();
    expect(tab(/Zona horaria.*14:30/)).toBeTruthy();
    expect(
      screen.queryByRole('tab', { name: /Tiempo sin uso|Días del vínculo|Fotos|Revisar/ }),
    ).toBeNull();
    expect(screen.queryByText('Listas de precios')).toBeNull();
    expect(screen.queryByText('Acceso')).toBeNull();
  });
});
