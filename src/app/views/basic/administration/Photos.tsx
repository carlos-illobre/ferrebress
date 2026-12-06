// El panel de las fotos de los productos (R12): el tamaño máximo del archivo y los dos tamaños en que
// se guarda, la foto grande y la miniatura, cada uno con qué cambia y su valor de arranque. Se
// escriben y se guardan al salir de la caja o con Enter, como los de las listas.
import { groupOf, photoParts, texts } from '../../../modules/administration/model.ts';
import { Heading } from './Heading.tsx';
import { NumberParts } from './Lists.tsx';
import { locked, type PanelProps } from './look.ts';

export function PhotosPanel({ view, settings }: PanelProps) {
  return (
    <>
      <Heading
        group={groupOf.photos}
        icon="image"
        title={texts.photos.title}
        subtitle={texts.photos.subtitle}
        locked={locked(view)}
      />
      <NumberParts view={view} settings={settings} parts={photoParts} />
    </>
  );
}
