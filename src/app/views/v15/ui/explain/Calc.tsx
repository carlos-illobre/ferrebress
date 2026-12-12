// La cuenta de un número (00 · R8.1; v15-components.md § 4.2; maqueta, `FB.explain`): un renglón por cada
// parte, con su rótulo y su valor, el total abajo con una raya y una nota chica. En la computadora va en el
// menú flotante, con su título arriba (`div.pad.calc`); en el celular, en una hoja que lleva el título
// (`div.calc`). Los valores llegan ya escritos por el modelo.
export type CalcLine = {
  label: string;
  value: string;
  // El tono del renglón en el celular (`sur`, un recargo).
  tone?: string | undefined;
};

export type CalcProps = {
  title: string;
  lines: readonly CalcLine[];
  total?: CalcLine | undefined;
  note?: string | undefined;
};

function Line({ line, total }: { line: CalcLine; total?: boolean }) {
  const classes = ['line', total && 'total', line.tone].filter(Boolean).join(' ');
  return (
    <div class={classes}>
      <span>{line.label}</span>
      <span class="num">{line.value}</span>
    </div>
  );
}

function Lines({ lines, total }: CalcProps) {
  return (
    <>
      {lines.map((line) => (
        <Line key={line.label} line={line} />
      ))}
      {total && <Line line={total} total />}
    </>
  );
}

// En el menú flotante de la computadora.
export function DeskCalc(props: CalcProps) {
  return (
    <div class="pad calc">
      <div class="t-label" style={{ color: 'var(--ink)', marginBottom: '4px' }}>
        {props.title}
      </div>
      <Lines {...props} />
      {props.note && (
        <div class="t-detail" style={{ marginTop: '4px' }}>
          {props.note}
        </div>
      )}
    </div>
  );
}

// En la hoja del celular, que lleva el título.
export function PhoneCalc(props: CalcProps) {
  return (
    <>
      <div class="calc">
        <Lines {...props} />
      </div>
      {props.note && (
        <div class="t-detail" style={{ margin: '12px 0 0' }}>
          {props.note}
        </div>
      )}
    </>
  );
}
