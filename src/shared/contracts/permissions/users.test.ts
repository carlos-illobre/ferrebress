import { describe, expect, it } from 'vitest';
import { usersPermissions } from './users.ts';

const explanation = (id: string) =>
  usersPermissions.find((permission) => permission.id === id)?.explanation;

describe('las explicaciones de los permisos de Usuarios (02 · R9.2; diseño de 02, § 25.4)', () => {
  it('«Ver las personas» ya no nombra las sesiones ni los celulares con huella, y sí «Sin permiso»', () => {
    expect(explanation('users.view')).not.toMatch(/sesi|huella/i);
    expect(explanation('users.view')).toMatch(/quién tiene cada permiso/);
  });

  it('«Cortar sesiones y huellas» suma verlas en la tarjeta de cada persona', () => {
    expect(explanation('users.cut')).toMatch(/^Ver las sesiones y los celulares con huella/);
  });

  it('«Administrar roles» suma el filtro por rol', () => {
    expect(explanation('roles.manage')).toMatch(/filtrar la lista por rol/);
  });
});
