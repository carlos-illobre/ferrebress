// Una parte de la página del kit: su título y sus piezas en una tarjeta, con nombre para que la prueba
// de captura la encuentre y le saque la captura sola.
import type { ComponentChildren } from 'preact';

export function Part({ name, children }: { name: string; children: ComponentChildren }) {
  return (
    <section class="kit-part" aria-label={name}>
      <h2>{name}</h2>
      {children}
    </section>
  );
}
