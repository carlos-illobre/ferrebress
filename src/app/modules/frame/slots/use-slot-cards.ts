// Lo que la vista dibuja en un lugar con nombre (frame.md § 7.12): las tarjetas que la persona de la
// sesión puede ver, en el orden del registro. Vive en el modelo porque la vista no lee la sesión: solo
// llama a esto y dibuja lo que recibe.
import { useStore } from '../../../platform/store.ts';
import { person } from '../../sign-in/index.ts';
import { type CardEntry, slotEntries } from './registry.ts';

export const useSlotCards = (name: string): CardEntry[] => slotEntries(name, useStore(person));
