// Antes de cada prueba de la aplicación: lo que dejó dibujado la anterior se borra, para que cada
// una empiece con la pantalla vacía. La zona del negocio es la de la ferretería, como la que trae
// /api/start en las pruebas. Lo que lo genérico recibe del armado llega primero, como en main.ts
// (assembly.md § 6).

import '../assembly/provide.ts';
import { setBusinessTimeZone } from '@ferrebress/shared/time/business';
import { cleanup } from '@testing-library/preact';
import { afterEach } from 'vitest';

afterEach(cleanup);

setBusinessTimeZone('America/Argentina/Buenos_Aires');
