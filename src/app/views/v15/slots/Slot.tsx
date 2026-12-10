// El lugar con nombre en una pantalla (frame.md § 7.12): dibuja, en el orden del registro, las tarjetas
// que la persona puede ver. Quien ofrece el lugar no sabe quién pone algo, y le pasa solo los
// identificadores de lo que se ve: cada tarjeta trae lo suyo con su ruta y su permiso.
import { slotEntries } from '../../../modules/frame/model.ts';
import { person } from '../../../modules/sign-in/model.ts';
import { useStore } from '../../../platform/store.ts';
import type { SlotName } from './names.ts';

type SlotProps = { name: SlotName; props: Readonly<Record<string, string>> };

export function Slot({ name, props }: SlotProps) {
  const cards = slotEntries(name, useStore(person));
  return (
    <>
      {cards.map(({ card: Card }, index) => (
        <Card key={index} {...props} />
      ))}
    </>
  );
}
