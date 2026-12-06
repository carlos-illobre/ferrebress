// El panel de los ajustes de las listas de precios (R8): seis números en tres partes (al ver qué
// cambia, al subir y los archivos), con los números de cualquier panel (Numbers.tsx).
import { groupOf, listParts, texts } from '../../../../modules/administration/model.ts';
import { Heading } from '../Heading.tsx';
import { locked, type PanelProps } from '../look.ts';
import { NumberParts } from './Numbers.tsx';

export function ListsPanel({ view, settings }: PanelProps) {
  return (
    <>
      <Heading
        group={groupOf.lists}
        icon="file-text"
        title={texts.lists.title}
        subtitle={texts.lists.subtitle}
        locked={locked(view)}
      />
      <NumberParts view={view} settings={settings} parts={listParts} />
    </>
  );
}
