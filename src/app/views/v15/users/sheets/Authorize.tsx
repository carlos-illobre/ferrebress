// Autorizar a alguien en la 1.5 (02 · R3.3, R3.8, R7.14; maqueta desktop/users y phone/users): primero el
// correo de Google, después el nombre, que es opcional, y los roles, sin ninguno elegido de antemano; los
// que tienen lo cerrado se ven sin poder elegirse (E83). En la computadora, un diálogo con los roles para
// tildar; en el celular, una hoja con «¿Qué puede hacer…?». No se le manda ningún correo: lo dice abajo.
import { sheetTexts as t, useAuthorizeSheet } from '../../../../modules/users/model.ts';
import { privateProps } from '../../../../platform/view/private.ts';
import { Dialog } from '../../ui/dialog/Dialog.tsx';
import { Field } from '../../ui/field/Field.tsx';
import { Input } from '../../ui/field/Input.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import { Notice } from '../../ui/notice/Notice.tsx';
import { Sheet } from '../../ui/sheet/Sheet.tsx';
import { SaveFoot } from './Foot.tsx';
import { RoleOpts } from './RoleOpts.tsx';
import { RolePicker } from './RolePicker.tsx';
import { useSay } from './say.ts';

type Form = ReturnType<typeof useAuthorizeSheet>;

// El correo y el nombre; Enter en una caja autoriza, como el botón.
function Boxes({ form }: { form: Form }) {
  const { say } = useSay();
  return (
    <>
      <Field
        label={t.email}
        help={say(t.emailHelp)}
        error={form.emailError && say(form.emailError)}
      >
        <Input
          value={form.email}
          onInput={form.typeEmail}
          placeholder={t.emailPlaceholder}
          maxLength={form.limits.email}
        />
      </Field>
      <Field label={t.name} optional={t.optional} help={say(t.nameHelp)}>
        <Input
          value={form.name}
          onInput={form.typeName}
          placeholder={t.namePlaceholder}
          maxLength={form.limits.name}
        />
      </Field>
    </>
  );
}

function RolesError({ form }: { form: Form }) {
  if (!form.noRoles) return null;
  return (
    <div class="error-text" role="alert">
      <Icon name="circle-alert" size="s" />
      {t.pickOne.long}
    </div>
  );
}

function Wide({ form }: { form: Form }) {
  const { say } = useSay();
  return (
    <div style="display:grid;gap:16px" {...privateProps()}>
      <Boxes form={form} />
      <Field label={t.roles} optional={t.rolesOptional} group>
        <RoleOpts options={form.options} toggle={form.toggleRole} />
        <RolesError form={form} />
      </Field>
      <Notice icon="mail">{say(t.noMail)}</Notice>
    </div>
  );
}

function Narrow({ form }: { form: Form }) {
  const { say } = useSay();
  return (
    <div class="stack-lg" {...privateProps()}>
      <Boxes form={form} />
      <RolePicker
        options={form.options}
        toggle={form.toggleRole}
        others={form.others}
        like={form.like}
        chosenCount={form.chosenCount}
        groups={form.groups}
        total={form.total}
        delta={undefined}
        error={form.noRoles ? t.pickOne.short : undefined}
      />
      <Notice icon="mail">{say(t.noMail)}</Notice>
    </div>
  );
}

export function Authorize() {
  const form = useAuthorizeSheet();
  const { say, phone } = useSay();
  const submit = (event: Event) => {
    event.preventDefault();
    void form.send();
  };
  const head = { icon: 'user-plus', title: t.authorize, subtitle: say(t.authorizeLead) } as const;
  const foot = {
    yes: t.authorizeYes,
    icon: 'user-plus',
    online: form.online,
    close: form.close,
    send: form.send,
  } as const;
  const body = (
    <form onSubmit={submit} noValidate>
      {phone ? <Narrow form={form} /> : <Wide form={form} />}
    </form>
  );
  if (phone)
    return (
      <Sheet {...head} size="full" onClose={form.close} foot={<SaveFoot {...foot} phone />}>
        {body}
      </Sheet>
    );
  return (
    <Dialog {...head} size="lg" onClose={form.close} foot={<SaveFoot {...foot} phone={false} />}>
      {body}
    </Dialog>
  );
}
