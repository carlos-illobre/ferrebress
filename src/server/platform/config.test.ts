import { describe, expect, it } from 'vitest';
import { ConfigError, readConfig } from './config.ts';

const valid = {
  ENVIRONMENT: 'testing',
  VERSION: 'abc123',
  PORT: '3000',
  PUBLIC_ORIGIN: 'https://ferrebress-pruebas.duckdns.org',
  DATABASE_URL: 'postgres://db/ferrebress',
  AUDIT_PATH: '/data/audit',
  FILES_PATH: '/data/files',
  GOOGLE_CLIENT_ID: 'cliente.apps.googleusercontent.com',
  GOOGLE_ISSUER: 'https://accounts.google.com',
  GOOGLE_JWKS_URL: 'https://www.googleapis.com/oauth2/v3/certs',
  GOOGLE_SCRIPT_URL: 'https://accounts.google.com/gsi/client',
  TRUSTED_PROXY: '172.20.0.2',
  IMAGES_URL: 'http://images:3100',
  BUSINESS_TIME_ZONE: 'America/Argentina/Buenos_Aires',
  SECRETS_KEY: Buffer.alloc(32, 1).toString('base64'),
};

describe('la configuración del .env', () => {
  it('se lee completa', () => {
    expect(readConfig(valid)).toMatchObject({ ENVIRONMENT: 'testing', PORT: 3000 });
  });

  it('si falta una variable, dice su nombre y nunca un valor', () => {
    const { DATABASE_URL: _, ...missing } = valid;
    const error = (() => {
      try {
        readConfig({ ...missing, PORT: 'x' });
      } catch (thrown) {
        return thrown as Error;
      }
    })();
    expect(error).toBeInstanceOf(ConfigError);
    expect(error?.message).toContain('DATABASE_URL');
    expect(error?.message).toContain('PORT');
    expect(error?.message).not.toContain('postgres://');
  });

  it('la zona horaria del negocio tiene que existir', () => {
    expect(readConfig(valid).BUSINESS_TIME_ZONE).toBe('America/Argentina/Buenos_Aires');
    expect(() => readConfig({ ...valid, BUSINESS_TIME_ZONE: 'Marte/Olympus' })).toThrow(
      /BUSINESS_TIME_ZONE/,
    );
  });

  it.each(['testing', 'production'])('con %s no acepta un emisor de Google de prueba', (env) => {
    const fake = { ...valid, ENVIRONMENT: env, GOOGLE_ISSUER: 'https://emisor-de-prueba.local' };
    expect(() => readConfig(fake)).toThrow(/GOOGLE_ISSUER/);
    const script = { ...valid, ENVIRONMENT: env, GOOGLE_SCRIPT_URL: 'https://otro.local/gsi.js' };
    expect(() => readConfig(script)).toThrow(/GOOGLE_SCRIPT_URL/);
  });

  it('en las pruebas de punta a punta acepta el emisor de prueba, solo con la base en memoria', () => {
    const e2e = { ...valid, ENVIRONMENT: 'e2e', GOOGLE_ISSUER: 'http://localhost:9000' };
    expect(readConfig({ ...e2e, DATABASE_URL: 'memory://' }).GOOGLE_ISSUER).toBe(
      'http://localhost:9000',
    );
    expect(() => readConfig({ ...e2e, DATABASE_URL: 'postgres://u:p@db/x' })).toThrow(
      /DATABASE_URL tiene que ser memory/,
    );
  });

  it('la persona de las pruebas de punta a punta solo vale en ese ambiente (02, § 7)', () => {
    const first = { E2E_FIRST_ADMIN_EMAIL: 'admin@example.com' };
    const e2e = { ...valid, ...first, ENVIRONMENT: 'e2e', DATABASE_URL: 'memory://' };
    expect(readConfig(e2e).E2E_FIRST_ADMIN_EMAIL).toBe('admin@example.com');
    expect(() => readConfig({ ...valid, ...first })).toThrow(/solo vale con ENVIRONMENT=e2e/);
  });

  it('en pruebas y en producción, las imágenes van en su contenedor (ADR-023)', () => {
    const { IMAGES_URL: _, ...without } = valid;
    expect(() => readConfig(without)).toThrow(/falta IMAGES_URL/);
    expect(() => readConfig({ ...without, ENVIRONMENT: 'production' })).toThrow(/falta IMAGES_URL/);
    const e2e = { ...without, ENVIRONMENT: 'e2e', DATABASE_URL: 'memory://' };
    expect(readConfig(e2e).IMAGES_URL).toBeUndefined();
  });

  it('SECRETS_KEY es obligatoria y son 32 bytes en base64, sin decir su valor (ADR-030)', () => {
    const { SECRETS_KEY: _, ...without } = valid;
    expect(() => readConfig(without)).toThrow(/SECRETS_KEY/);
    for (const bad of [Buffer.alloc(16, 1).toString('base64'), 'no es base64 de 32 bytes!!']) {
      const error = (() => {
        try {
          readConfig({ ...valid, SECRETS_KEY: bad });
        } catch (thrown) {
          return thrown as Error;
        }
      })();
      expect(error?.message).toContain('SECRETS_KEY');
      expect(error?.message).not.toContain(bad);
    }
  });

  it('SECRETS_KEY_OLD es optativa, con la misma forma y distinta de la nueva', () => {
    const old = Buffer.alloc(32, 2).toString('base64');
    expect(readConfig(valid).SECRETS_KEY_OLD).toBeUndefined();
    expect(readConfig({ ...valid, SECRETS_KEY_OLD: old }).SECRETS_KEY_OLD).toBe(old);
    expect(() => readConfig({ ...valid, SECRETS_KEY_OLD: 'corta' })).toThrow(/SECRETS_KEY_OLD/);
    expect(() => readConfig({ ...valid, SECRETS_KEY_OLD: valid.SECRETS_KEY })).toThrow(
      /SECRETS_KEY_OLD tiene que ser distinta/,
    );
  });
});
