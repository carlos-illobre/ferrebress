// Los números de las pantallas del catálogo (diseño de la aplicación de 07, § 1 y § 3), en un solo
// lugar: los usan el modelo y sus pruebas.
export const catalogSettings = {
  // La espera después de la última letra, y con el elegido quieto antes de pedir su ficha.
  settleMs: 150,
  // Cuántos renglones llegan solos al ver el último; después, «Ver más» cada tantos.
  autoRows: 500,
  // Cuánto dura «Deshacer» (R1.4, R2.7).
  undoMs: 5000,
  // Cuántas letras entran en «Otro margen»: las de 10.000, el más alto (R2.1), y una de más para que lo
  // que se pase se diga y no se corte.
  marginLetters: 6,
  // El lado más largo de la foto que manda el celular (R8.12): el servidor guarda 800.
  photoRequestSide: 1200,
};
