// Le da a lo genérico de la aplicación lo que pone la ferretería (T152; assembly.md § 6): lo compartido
// (el catálogo de permisos y los ajustes) y el texto del único Superadministrador para Usuarios.
// `main.ts` lo importa primero, sin nombres, así corre antes que cualquier módulo; las pruebas, desde
// `testing/setup.ts`.
import '@ferrebress/shared/assembly/provide';
import { soleSuperadminNote } from '@ferrebress/shared/assembly/roles';
import { provideFixedRoleTexts } from '../modules/users/fixed-roles.ts';

provideFixedRoleTexts({ soleSuperadminNote });
