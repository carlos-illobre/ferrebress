// Lo que todavía carga (maqueta, v15.css «.skeleton»): un bloque lavanda con un brillo que pasa, del alto,
// el ancho y el radio que le da la maqueta en línea. `inline`, el de un renglón (`span`).
export type SkeletonProps = {
  height: string;
  width?: string;
  radius?: string;
  inline?: boolean;
};

export function Skeleton({ height, width, radius, inline }: SkeletonProps) {
  const style = { height, width, borderRadius: radius };
  return inline ? (
    <span class="skeleton" style={style} aria-hidden="true" />
  ) : (
    <div class="skeleton" style={style} aria-hidden="true" />
  );
}
