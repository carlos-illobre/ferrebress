// La letra con Alt de la 1.5 (maqueta, v15.css «La tecla»; v15-components.md § 4.1): `span.key`, escondida
// hasta que el teclado la pide. `screen` es la de una acción de la pantalla, que se ve mientras se aprieta
// Alt (21 · R3.2); `menu`, la letra sola de una opción del menú, que se ve con la marca en él (21 · R2.7);
// `groups`, la de una lista con letras propias, que muestra la hoja de su pantalla.
// No es parte del nombre de lo que marca: el lector de pantalla la saltea. En el celular no hay teclas
// (00 · R2): quien la pone no la dibuja ahí.
import './keyboard.css';

export type KeyScope = 'screen' | 'menu' | 'groups';

export function Key({
  letter,
  scope = 'screen',
}: {
  letter: string | undefined;
  scope?: KeyScope;
}) {
  if (!letter) return null;
  return (
    <span class="key" data-scope={scope} aria-hidden="true">
      {letter.toUpperCase()}
    </span>
  );
}
