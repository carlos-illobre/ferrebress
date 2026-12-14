// «Con este cambio» (02 · pantalla 3; maqueta desktop/users y phone/users): los permisos que suma y los que
// pierde, los primeros por su nombre y «y N más». En la computadora, al costado, con los dos aunque
// alguno quede en «Nada» y con cuántos queda; en el celular, solo lo que cambia.
import { sheetTexts as t } from '../../../../modules/users/model.ts';
import { Pill } from '../../ui/pill/Pill.tsx';

type Side = { count: number; names: string[]; more: string | undefined };
export type Delta = { gain: Side; lose: Side; total: number };

const tones = { gain: 'success', lose: 'error' } as const;
const heads = { gain: t.gains, lose: t.loses };
const colors = { gain: 'var(--success-text)', lose: 'var(--error-text)' };

function Names({ side, kind, narrow }: { side: Side; kind: 'gain' | 'lose'; narrow: boolean }) {
  const size = narrow ? {} : ({ size: 'sm' } as const);
  return (
    <>
      {side.names.map((name) => (
        <Pill key={name} tone={tones[kind]} {...size}>
          {name}
        </Pill>
      ))}
      {side.more && <Pill {...size}>{side.more}</Pill>}
    </>
  );
}

function Wide({ side, kind }: { side: Side; kind: 'gain' | 'lose' }) {
  return (
    <div>
      <div class="t-label" style={`color:${colors[kind]};margin-bottom:6px`}>
        {heads[kind](side.count)}
      </div>
      {side.count ? (
        <div style="display:flex;flex-wrap:wrap;gap:4px">
          <Names side={side} kind={kind} narrow={false} />
        </div>
      ) : (
        <span class="t-muted">{t.nothing}</span>
      )}
    </div>
  );
}

function Narrow({ side, kind }: { side: Side; kind: 'gain' | 'lose' }) {
  if (!side.count) return null;
  return (
    <div>
      <div class="t-label" style={`color:${colors[kind]};margin:0 4px 6px`}>
        {heads[kind](side.count)}
      </div>
      <div class="delta">
        <Names side={side} kind={kind} narrow />
      </div>
    </div>
  );
}

export function Changes({ delta, narrow }: { delta: Delta; narrow?: boolean }) {
  if (narrow)
    return (
      <div class="stack">
        <Narrow side={delta.gain} kind="gain" />
        <Narrow side={delta.lose} kind="lose" />
      </div>
    );
  return (
    <div style="display:grid;gap:12px">
      <Wide side={delta.gain} kind="gain" />
      <Wide side={delta.lose} kind="lose" />
      <div class="t-detail">{t.leaves(delta.total)}</div>
    </div>
  );
}
