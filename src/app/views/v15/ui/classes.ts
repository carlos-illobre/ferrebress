// Las clases de la maqueta de una pieza, con las que van según su estado y sin las que no van: así cada
// componente escribe su lista una vez, en el orden de la maqueta.
export const classes = (...names: (string | false | undefined)[]) =>
  names.filter(Boolean).join(' ');
