// El panel de las fotos de los productos (R12): el tamaño máximo del archivo que se sube, con qué
// cambia y su valor de arranque. Se escribe y se guarda al salir de la caja o con Enter, como los de las
// listas. Los tamaños en que se guarda una foto los fija el sistema.
import { groupOf, photoParts, texts } from '../../../../modules/administration/model.ts';
import { Heading } from '../Heading.tsx';
import { locked, type PanelProps } from '../look.ts';
import { NumberParts } from './Numbers.tsx';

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
