import { describe, expect, it } from 'vitest';
import { catalog } from './permissions.ts';
import { fixedRoles, soleSuperadminNote } from './roles.ts';

describe('los roles fijos de la ferretería (02 · R8.2, R7.4)', () => {
  it('Vendedor es el único que pone la ferretería; Superadministrador y Administrador los pone users', () => {
    expect(fixedRoles.map((role) => [role.key, role.name])).toEqual([['seller', 'Vendedor']]);
  });

  it('R8.2: Vendedor tiene los siete permisos de quien atiende, cobra y cierra la caja, y nada más', () => {
    const [seller] = fixedRoles;
    expect(catalog.withIncluded(seller?.permissions ?? []).sort()).toEqual([
      'business-overview.cash-move',
      'business-overview.close-register',
      'customers.collect',
      'sales.on-account',
      'sales.returns',
      'sales.sell',
      'sales.today',
    ]);
  });

  it('R7.4: el texto del único Superadministrador nombra lo que solo él carga', () => {
    expect(soleSuperadminNote).toBe(
      'Es el único que puede cargar la clave de la IA y el certificado de ARCA',
    );
  });
});
