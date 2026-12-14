// «Cambiar los roles» de una persona en la 1.5 (02 · pantalla 3; R7.5, R7.14; maqueta desktop/users y
// phone/users). En la computadora, un diálogo con los roles para tildar y, al costado, «Con este cambio»:
// lo que suma y lo que pierde. En el celular, «¿Qué puede hacer…?». «Guardar los roles» se enciende con el
// primer cambio; sin ningún rol o sacándose lo que la deja administrar, lo dice y no se manda.
import type { PersonRow } from '@ferrebress/shared/contracts/users';
import { sheetTexts as t, useRolesSheet } from '../../../../modules/users/model.ts';
import { privateProps } from '../../../../platform/view/private.ts';
import { Button } from '../../ui/button/Button.tsx';
import { Dialog } from '../../ui/dialog/Dialog.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import { Sheet } from '../../ui/sheet/Sheet.tsx';
import { Changes } from './Changes.tsx';
import { RoleOpts } from './RoleOpts.tsx';
import { RolePicker } from './RolePicker.tsx';
import { useSay } from './say.ts';

type Form = ReturnType<typeof useRolesSheet>;

function Save({ form }: { form: Form }) {
  return (
    <>
      <Button look="plain" doing={t.cancel} onPress={form.close} closes>
        {t.cancel}
      </Button>
      <Button
        look="primary"
        doing={t.saveRoles}
        onPress={form.save}
        disabled={!form.changed || !form.online}
      >
        {t.saveRoles}
      </Button>
    </>
  );
}

function Wide({ form }: { form: Form }) {
  const { say } = useSay();
  const error = form.error && say(form.error);
  return (
    <Dialog
      size="xl"
      icon="shield-check"
      title={form.title}
      subtitle={say(t.rolesLead)}
      onClose={form.close}
      foot={
        <>
          {error && (
            <div class="error-text" role="alert" style="flex:1">
              <Icon name="circle-alert" size="s" />
              {error}
            </div>
          )}
          <span class="spacer" />
          <Save form={form} />
        </>
      }
    >
      <div
        class="pr-grid"
        style="display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:20px"
        {...privateProps()}
      >
        <RoleOpts options={form.options} toggle={form.toggle} />
        <aside style="display:grid;gap:12px;align-content:start">
          <div class="t-label">{t.withChange}</div>
          <div class="pr-diff t-detail">
            {form.changed ? <Changes delta={form.change(false)} /> : t.noChange}
          </div>
        </aside>
      </div>
    </Dialog>
  );
}

function Narrow({ form }: { form: Form }) {
  const { say } = useSay();
  return (
    <Sheet
      size="full"
      icon="shield-check"
      title={form.question}
      subtitle={say(t.rolesLead)}
      onClose={form.close}
      foot={<Save form={form} />}
    >
      <div {...privateProps()}>
        <RolePicker
          options={form.options}
          toggle={form.toggle}
          others={form.others}
          like={form.like}
          chosenCount={form.chosenCount}
          groups={form.groups}
          total={form.total}
          delta={form.changed ? form.change(true) : undefined}
          error={form.error && say(form.error)}
        />
      </div>
    </Sheet>
  );
}

export function PersonRoles({ person }: { person: PersonRow }) {
  const form = useRolesSheet(person);
  const { phone } = useSay();
  return phone ? <Narrow form={form} /> : <Wide form={form} />;
}
