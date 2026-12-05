// Cómo darle permiso a la cámara en cada navegador (03 · R9.4), que la hoja del lector dice cuando no
// se puede usar.
import { describe, expect, it } from 'vitest';
import { permissionHelp } from './permission.ts';

describe('el permiso de la cámara', () => {
  it('device-link-R9.4: cómo dar permiso a la cámara, según el navegador', () => {
    const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) AppleWebKit/605 Mobile/15E148';
    expect(permissionHelp(iphone)).toContain('Ajustes → Safari');
    expect(permissionHelp('Mozilla/5.0 (Macintosh) Version/17.0 Safari/605')).toContain('Safari');
    expect(permissionHelp('Mozilla/5.0 (Android 14; Mobile; rv:120.0) Firefox/120.0')).toContain(
      'sacá el bloqueo',
    );
    expect(
      permissionHelp('Mozilla/5.0 (Linux; Android 14) Chrome/120.0 Mobile Safari/537'),
    ).toContain('«Permisos»');
    expect(permissionHelp('Otro')).toContain('ajustes del navegador');
  });
});
