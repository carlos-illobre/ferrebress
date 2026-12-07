// Un botón que abre la elección de una foto (07 · R8.3, 03 · R10.2): con `camera`, la cámara propia del
// teléfono; si no, la galería o un archivo. La caja de archivos va escondida y se vacía al elegir, así
// la misma foto se puede elegir otra vez.
import type { ComponentChildren, Ref } from 'preact';
import { useRef } from 'preact/hooks';

export function PhotoPick(props: {
  label: string;
  accept: string;
  camera?: boolean;
  disabled?: boolean;
  className: string;
  buttonRef?: Ref<HTMLButtonElement> | undefined;
  // Antes de abrir la cámara o la galería.
  onOpen?: () => void;
  onFile: (file: File | undefined) => void;
  children?: ComponentChildren;
}) {
  // vista: la caja de archivos, escondida
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <button
        {...(props.buttonRef && { ref: props.buttonRef })}
        type="button"
        class={props.className}
        data-mark=""
        disabled={props.disabled}
        onClick={() => {
          props.onOpen?.();
          input.current?.click();
        }}
      >
        {props.label}
        {props.children}
      </button>
      <input
        ref={input}
        type="file"
        accept={props.accept}
        capture={props.camera ? 'environment' : undefined}
        hidden
        onChange={(event) => {
          const box = event.currentTarget;
          props.onFile(box.files?.[0]);
          box.value = '';
        }}
      />
    </>
  );
}
