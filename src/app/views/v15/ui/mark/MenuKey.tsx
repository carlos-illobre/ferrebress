// La letra sola de una opción de un menú (21 · R2.7, R2.9), con la tecla de ui/key: la elige el modelo;
// se ve solo mientras la marca del teclado está en ese menú (mark.css). La dibuja el CSS desde
// data-letter, así no se suma al texto de la opción ni la lee el lector de pantalla.
import '../key/key.css';
import './mark.css';

export function MenuKey({ letter }: { letter: string | undefined }) {
  if (!letter) return null;
  return <span class="key menu-key" data-letter={letter.toUpperCase()} aria-hidden="true" />;
}
