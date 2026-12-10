// El buscador grande de la 1.5, con «Escanear» al lado: un formulario, así Enter manda lo escrito (Zócalo
// 00 · R2.16). Avisa cada cambio de lo escrito; esperar antes de buscar y abrir el lector son del modelo
// (`scanner.open`). Lo de buscar con una foto lo pone quien lo tiene, en `photo`.
import type { ComponentChildren } from 'preact';
import { addShapes, Icon } from '../icon/Icon.tsx';
import { peopleShapes } from '../icon/people-shapes.tsx';
import './search-top.css';

addShapes({ search: peopleShapes.search });

export type SearchTopProps = {
  label: string;
  query: string;
  onInput: (text: string) => void;
  onSubmit?: () => void;
  scan?: { label: string; onScan: () => void; disabled?: boolean } | undefined;
  photo?: ComponentChildren;
};

export function SearchTop({ label, query, onInput, onSubmit, scan, photo }: SearchTopProps) {
  return (
    <search>
      <form
        class="search-top"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit?.();
        }}
      >
        <label class="search-box">
          <Icon name="search" />
          <input
            type="search"
            aria-label={label}
            placeholder={label}
            value={query}
            onInput={(event) => onInput(event.currentTarget.value)}
          />
          {photo}
        </label>
        {scan && (
          <button type="button" class="scan-btn" disabled={scan.disabled} onClick={scan.onScan}>
            <Icon name="scan-barcode" />
            {scan.label}
          </button>
        )}
      </form>
    </search>
  );
}
