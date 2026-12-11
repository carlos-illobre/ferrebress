// La tecla que se ve siempre, sin Alt (maqueta, v15.css «.hint»): Enter o Esc al lado de lo que hacen. El
// texto lo da el modelo; no es parte del nombre del botón.
export function Hint({ children }: { children: string }) {
  return (
    <span class="hint" aria-hidden="true">
      {children}
    </span>
  );
}
