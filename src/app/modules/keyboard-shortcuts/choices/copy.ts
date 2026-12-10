// La copia de lo que eligió cada persona en este dispositivo (`localStorage` `shortcuts`, diseño de
// keyboard-shortcuts, § 2): lo último que se bajó, para que los atajos anden sin conexión (Zócalo 13 ·
// R5.8). Se valida al leer con la misma forma que la respuesta del servidor; lo roto se descarta.
import { shortcutsBody } from '@ferrebress/shared/contracts/keyboard-shortcuts';
import * as z from 'zod/mini';
import { byPerson } from '../../../platform/device/by-person.ts';
import { keyboardShortcutsSettings } from '../settings.ts';

const mine = z.strictObject({ hash: z.string(), choices: shortcutsBody.shape.choices });

export const savedChoices = byPerson('shortcuts', mine, keyboardShortcutsSettings.savedPeople);
