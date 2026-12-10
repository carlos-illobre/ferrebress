// Lo que la lista, el detalle y la cinta muestran de cada acción (maqueta 1.5, desktop/audit-log): el
// ícono de su tipo en su cuadrito de color (R4.10), quién la hizo con «vía IA» y su texto en trozos
// (R4.7). Todo como texto: un nombre con algo que parece código de página se ve tal cual (E38). Los
// datos de personas llevan privateProps: «Algo salió mal» no se los lleva.
import type { Piece } from '@ferrebress/shared/audit-log/index';
import type { ActorView, AuditView, TargetView } from '@ferrebress/shared/contracts/audit-log';
import { personLabel, texts } from '../../../modules/audit-log/model.ts';
import { privateProps } from '../../../platform/view/private.ts';
import { Hidden } from '../ui/hidden/Hidden.tsx';
import { Icon, type IconName } from '../ui/icon/Icon.tsx';
import './pieces.css';

export function TypeIcon({ event, icon, large }: { event: AuditView; icon: string; large?: true }) {
  return (
    <span class={`type-ico ${event.tone}${large ? ' lg' : ''}`} aria-hidden="true">
      <Icon name={icon as IconName} {...(!large && { size: 'small' as const })} />
    </span>
  );
}

// El nombre de una persona, con el de hoy al lado si cambió. Es solo texto: tocarlo es tocar la acción,
// no filtra (para eso están «Hecho por» y «Hecho a»).
export function Person({ person }: { person: TargetView }) {
  const label = personLabel(person);
  return (
    <span class="who" {...privateProps()}>
      {label.name}
      {label.now && <small> {label.now}</small>}
    </span>
  );
}

// Una persona, el sistema o alguien sin entrar (con el correo que usó); `via`, la marca de lo que pidió
// una IA conectada (Zócalo 05 · E67).
export function Author({ actor, via }: { actor: ActorView; via?: string | undefined }) {
  if (actor.kind === 'system') return <span class="who">{texts.system}</span>;
  if (actor.kind === 'outsider')
    return (
      <span class="who is-outsider" {...privateProps()}>
        {actor.email ?? texts.outsider}
      </span>
    );
  return (
    <>
      <Person person={actor} />
      {via && (
        <span class="pill pine via-ai">
          <Icon name="sparkles" size="small" />
          {via}
        </span>
      )}
    </>
  );
}

// Los trozos del texto.
export function Words({ said }: { said: Piece[] }) {
  return (
    <span class="what">
      {said.map((piece, at) => {
        if ('person' in piece) return <Person key={at} person={piece.person} />;
        if ('thing' in piece) return <b key={at}>{piece.thing}</b>;
        if ('hidden' in piece) return <Hidden key={at} label={texts.hiddenLabel} />;
        return <span key={at}>{piece.text}</span>;
      })}
    </span>
  );
}
