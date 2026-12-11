// El número de lo que hay para mirar (maqueta, v15.css «.count»; 00 · R1.9): en ámbar; `strong`, en el
// color de la acción.
export function Count({ children, strong }: { children: number | string; strong?: boolean }) {
  return <span class={strong ? 'count strong' : 'count'}>{children}</span>;
}
