// «Se perdió un celular» en la 1.5 (02 · R5.7, R7.11; maqueta desktop/users y phone/users): de quién es
// (solo quien tiene algún celular para cortar), cuál (si tiene uno solo, ya está elegido) y lo que se va
// a cortar; «Cortar», de un toque y sin confirmación, deja en el mismo lugar lo que cortó, que queda en
// Quién hizo qué. En la computadora, las dos columnas lado a lado; en el celular, una debajo de la otra.
import type { ComponentChildren } from 'preact';
import {
  cutLines,
  type Owner,
  phoneBits,
  type Receipt,
  receiptLines,
  sheetTexts as t,
  useLost,
  useUsersContext,
} from '../../../../modules/users/model.ts';
import { privateProps } from '../../../../platform/view/private.ts';
import { Button } from '../../ui/button/Button.tsx';
import { classes } from '../../ui/classes.ts';
import { Dialog } from '../../ui/dialog/Dialog.tsx';
import { Avatar } from '../../ui/figure/Avatar.tsx';
import { Tile } from '../../ui/figure/Tile.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import { CutList } from './CutList.tsx';
import { useSay } from './say.ts';

type Lost = ReturnType<typeof useLost>;

// Una opción para elegir: el círculo o el ícono, el nombre y su detalle; en el celular, el redondel.
function Pick(props: {
  on: boolean;
  lead: ComponentChildren;
  name: string;
  detail: string;
  phone: boolean;
  choose: () => void;
}) {
  return (
    <button type="button" class={classes('pick', props.on && 'is-selected')} onClick={props.choose}>
      {props.lead}
      <span
        class={props.phone ? 'main' : undefined}
        style={props.phone ? undefined : 'min-width:0'}
      >
        <span
          class={props.phone ? 't-row' : 'nm'}
          style={props.phone ? undefined : 'display:block'}
        >
          {props.name}
        </span>
        <span
          class={props.phone ? 't-detail' : 'dt'}
          style={props.phone ? undefined : 'display:block'}
        >
          {props.detail}
        </span>
      </span>
      {props.phone && <span class="radio" />}
    </button>
  );
}

function Whose({ lost, phone }: { lost: Lost; phone: boolean }) {
  return (
    <>
      {lost.owners.map((one) => (
        <Pick
          key={one.owner.userId}
          on={lost.owner?.userId === one.owner.userId}
          lead={<Avatar initials={one.initials} tone="pine" />}
          name={one.name}
          detail={t.phones(one.owner.phones.length)}
          phone={phone}
          choose={() => lost.choose(one.owner as Owner)}
        />
      ))}
    </>
  );
}

function Which({ lost, phone }: { lost: Lost; phone: boolean }) {
  return (
    <>
      {lost.phones.map((one) => (
        <Pick
          key={one.id}
          on={lost.chosen === one.id}
          lead={<Tile icon="smartphone" iconSize="s" size="sm" tone="muted" />}
          name={one.device}
          detail={phoneBits(one.phone)}
          phone={phone}
          choose={() => lost.pick(one.id)}
        />
      ))}
    </>
  );
}

// Lo que se va a cortar del elegido.
function What({ lost }: { lost: Lost }) {
  const { say, phone } = useSay();
  const one = lost.phones.find((each) => each.id === lost.chosen);
  if (!one) return null;
  const lines = cutLines(one.device, one.phone).map((line) => ({
    icon: line.icon,
    text: say(line.words),
  }));
  if (phone)
    return (
      <div class="card" style="padding:14px 16px">
        <div class="t-label" style="margin-bottom:10px">
          {t.willCut}
        </div>
        <CutList lines={lines} />
      </div>
    );
  return (
    <>
      <div class="t-label" style="margin:10px 0 8px">
        {t.willCut}
      </div>
      <CutList lines={lines} />
    </>
  );
}

function Done({ done, phone }: { done: Receipt; phone: boolean }) {
  const lines = receiptLines(done).map((text) => ({ icon: 'check' as const, text }));
  const detail = phone ? 'color:inherit' : undefined;
  return (
    <div class="receipt fade-in" {...privateProps()}>
      <div class="t-section">
        <Icon name="circle-check" size="l" />
        {phone ? t.cutDone(done.device) : t.cutOf(done.device, done.owner)}
      </div>
      {phone && (
        <div class="t-detail" style={detail}>
          {t.from(done.owner)}
        </div>
      )}
      <CutList lines={lines} />
      <div class="t-detail" style={detail}>
        {t.logged}
      </div>
    </div>
  );
}

function Choosing({ lost }: { lost: Lost }) {
  const { phone } = useSay();
  const whose = lost.owners.length ? (
    <Whose lost={lost} phone={phone} />
  ) : (
    <div class="t-detail">{t.nobody}</div>
  );
  if (phone)
    return (
      <div class="stack-lg" {...privateProps()}>
        <div>
          <div class="section-title" style="margin-top:0">
            {t.whose}
          </div>
          <div>{whose}</div>
        </div>
        <div hidden={!lost.owner}>
          <div class="section-title" style="margin-top:0">
            {t.which}
          </div>
          <div>
            <Which lost={lost} phone />
          </div>
        </div>
        <div>
          <What lost={lost} />
        </div>
      </div>
    );
  return (
    <div class="lost" {...privateProps()}>
      <div class="col">
        <div class="t-label">{t.whose}</div>
        <div class="who" style="display:grid;gap:2px">
          {whose}
        </div>
        <div class="t-detail" style="margin-top:6px">
          {t.whoseNote}
        </div>
      </div>
      <div class="col">
        <div class="t-label">{t.which}</div>
        <div class="which" style="display:grid;gap:4px">
          {lost.owner ? (
            <Which lost={lost} phone={false} />
          ) : (
            <div class="t-detail">{t.whoFirst}</div>
          )}
        </div>
        <div class="what">
          <What lost={lost} />
        </div>
      </div>
    </div>
  );
}

export function LostPhone() {
  const users = useUsersContext();
  const lost = useLost(users, true);
  const { say, phone } = useSay();
  const foot = lost.done ? (
    <>
      {!phone && <span class="spacer" />}
      <Button look="primary" doing={t.done} hint={t.enter} onPress={users.close} closes>
        {t.done}
      </Button>
    </>
  ) : (
    <>
      {!phone && <span class="spacer" />}
      <Button look="plain" doing={t.cancel} onPress={users.close} closes>
        {t.cancel}
      </Button>
      <Button
        look={phone ? 'danger' : 'danger-strong'}
        icon="scissors"
        doing={t.cut}
        onPress={lost.cut}
        disabled={!lost.chosen || !users.online}
      >
        {t.cut}
      </Button>
    </>
  );
  return (
    <Dialog
      size="lg"
      icon="smartphone"
      tone="error"
      title={t.lost}
      subtitle={say(t.lostLead)}
      onClose={users.close}
      foot={foot}
    >
      {lost.done ? <Done done={lost.done} phone={phone} /> : <Choosing lost={lost} />}
    </Dialog>
  );
}
