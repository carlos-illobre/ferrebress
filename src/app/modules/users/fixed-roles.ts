// Lo que el armado de la ferretería pone sobre los roles fijos y muestra Usuarios, que es genérico
// (ADR-025, T152): el texto del único Superadministrador nombra lo de la ferretería (02 · R7.4). Llega
// desde `assembly/provide.ts`, que `main.ts` importa primero (assembly.md § 3.1).
import { provided } from '@ferrebress/shared/provided/provided';

export type FixedRoleTexts = { readonly soleSuperadminNote: string };

const held = provided<FixedRoleTexts>('el texto del único Superadministrador');

export const fixedRoleTexts = held.value;
export const provideFixedRoleTexts = held.provide;
