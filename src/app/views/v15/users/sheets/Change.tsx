// Cambiar el nombre (02 · R3.4, R3.5) y el correo (R3.6) en la 1.5 (maqueta desktop/users y phone/users).
// El correo, en un diálogo chico en la computadora y en una hoja en el celular; el nombre, en el celular en
// una hoja y en la computadora en la cabecera de la tarjeta, con «Guardar» (Enter) y «Cancelar» (Esc),
// que la tarjeta pone con `NameEdit` mientras está abierto. Un correo que no se puede usar se dice
// debajo, sin perder lo escrito (R3.3).
import type { PersonRow } from '@ferrebress/shared/contracts/users';
import { sheetTexts as t, useChangeSheet } from '../../../../modules/users/model.ts';
import { privateProps } from '../../../../platform/view/private.ts';
import { Button } from '../../ui/button/Button.tsx';
import { Dialog } from '../../ui/dialog/Dialog.tsx';
import { Field } from '../../ui/field/Field.tsx';
import { Input } from '../../ui/field/Input.tsx';
import { Sheet } from '../../ui/sheet/Sheet.tsx';
import { SaveFoot } from './Foot.tsx';
import { useSay } from './say.ts';

type Form = ReturnType<typeof useChangeSheet>;

// Enter en la caja guarda, como el botón.
const submitting = (form: Form) => (event: Event) => {
  event.preventDefault();
  void form.save();
};

export function ChangeEmail({ person }: { person: PersonRow }) {
  const form = useChangeSheet(person, 'email');
  const { say, phone } = useSay();
  const error = form.error && say(form.error);
  return (
    <Dialog
      size="sm"
      icon="mail"
      title={t.changeEmail}
      subtitle={person.displayName}
      onClose={form.close}
      foot={
        <SaveFoot
          yes={say(t.saveEmail)}
          phone={phone}
          online={form.online}
          close={form.close}
          send={form.save}
        />
      }
    >
      <form onSubmit={submitting(form)} noValidate {...privateProps()}>
        <Field label={t.email} help={say(t.emailWhile)} error={error}>
          <Input value={form.value} onInput={form.type} />
        </Field>
      </form>
    </Dialog>
  );
}

// En el celular: una hoja con la caja.
export function Rename({ person }: { person: PersonRow }) {
  const form = useChangeSheet(person, 'name');
  const { say } = useSay();
  return (
    <Sheet
      icon="pencil"
      title={t.rename}
      subtitle={person.email}
      onClose={form.close}
      foot={
        <SaveFoot yes={t.save} phone online={form.online} close={form.close} send={form.save} />
      }
    >
      <form onSubmit={submitting(form)} noValidate {...privateProps()}>
        <Field label={t.name} help={say(t.nameSeen)}>
          <Input
            value={form.value}
            onInput={form.type}
            maxLength={60}
            placeholder={say(t.nameEmpty(person.neverSignedIn))}
          />
        </Field>
      </form>
    </Sheet>
  );
}

// En la computadora: la caja en lugar del nombre, en la cabecera de la tarjeta.
export function NameEdit({ person }: { person: PersonRow }) {
  const form = useChangeSheet(person, 'name');
  const { say } = useSay();
  return (
    <>
      <form class="name-edit" onSubmit={submitting(form)} {...privateProps()}>
        <Input
          value={form.value}
          onInput={form.type}
          label={t.name}
          maxLength={60}
          placeholder={say(t.nameEmpty(person.neverSignedIn))}
        />
        <Button
          look="primary"
          size="sm"
          doing={t.save}
          hint={t.enter}
          onPress={form.save}
          disabled={!form.online}
        >
          {t.save}
        </Button>
        <Button look="plain" size="sm" doing={t.cancel} onPress={form.close} closes>
          {t.cancel}
        </Button>
      </form>
      <div class="quieter" style="margin-top:4px">
        {say(t.nameSeen)}
      </div>
    </>
  );
}
