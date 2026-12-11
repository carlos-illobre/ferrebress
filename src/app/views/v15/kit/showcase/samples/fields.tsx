// Las muestras de los campos de la biblioteca (C5): el campo con su caja, la lista, el texto largo y la caja
// con algo pegado, y la tilde, la llave y la cantidad, con cada variante y cada estado de
// v15-components.md § 4.6, como los dibuja la vitrina de la maqueta (common/index.html y common/phone.html
// «Campos»). Las letras con Alt se ven siempre (`show-keys`); angosta, la misma muestra es la del celular.
import { useState } from 'preact/hooks';
import { shortcutHints } from '../../../../../platform/view/shortcut-hints.ts';
import { Check } from '../../../ui/check/Check.tsx';
import { Switch } from '../../../ui/check/Switch.tsx';
import { Field } from '../../../ui/field/Field.tsx';
import { Input } from '../../../ui/field/Input.tsx';
import { InputGroup } from '../../../ui/field/InputGroup.tsx';
import { Select } from '../../../ui/field/Select.tsx';
import { Textarea } from '../../../ui/field/Textarea.tsx';
import { Qty } from '../../../ui/qty/Qty.tsx';
import { none } from '../../sample.ts';

const screen = 'showcase';
// Las letras de la página se suman a las de las otras muestras.
const hints = shortcutHints.get();
shortcutHints.set({ ...hints, [screen]: { ...hints[screen], name: 'D', motion: 'A' } });

const vat = [
  { value: 'ri', label: 'IVA 21 %' },
  { value: 'rr', label: 'IVA 10,5 %' },
];

export function FieldSample() {
  return (
    <div class="show-keys kit-showcase-rows">
      <Field
        label="Descripción"
        shortcut={{ screen, command: 'name' }}
        help="Como la busca el que vende."
      >
        <Input value="" placeholder="Por ejemplo: Tornillo autoperforante 8 × 1" />
      </Field>
      <Field label="Precio" optional="(opcional)" error="Va un número, por ejemplo 4.500">
        <InputGroup value="abc" affix="$" numeric />
      </Field>
      <Field label="Margen" help="Un número entero de 1 a 10.000.">
        <InputGroup value="25" affixEnd="%" numeric inputMode="numeric" />
      </Field>
      <Field label="WhatsApp de" error="«hola» no es un teléfono.">
        <Input value="hola" />
      </Field>
      <div class="kit-showcase-row">
        <Input value="30" label="Días para recordar" numeric />
        <Input value="Ferretería Del Barrio" label="De solo leer" readOnly />
        <InputGroup value="1.250,00" label="Cotización" affix="$" numeric wide />
        <Select options={vat} value="ri" label="Condición frente al IVA" onChange={none} />
        <Select options={vat} value={undefined} placeholder="Elegila" label="IVA" onChange={none} />
      </div>
      <div class="kit-showcase-row">
        <Input value="Grande" label="Grande" size="lg" />
        <InputGroup value="120" label="Llegaron" affixEnd="un." size="lg" numeric />
      </div>
      <Field label="Qué pasó" optional="(opcional)">
        <Textarea value="" placeholder="Contalo como se lo dirías a alguien del negocio" />
      </Field>
      <Field label="Nota" error="Contalo en una línea por lo menos">
        <Textarea value="" />
      </Field>
    </div>
  );
}

export function CheckSample() {
  // vista: la muestra se tilda y se prende, como en la maqueta.
  const [done, setDone] = useState(true);
  // vista: la opción elegida de la muestra.
  const [supplier, setSupplier] = useState('bulonera');
  // vista: la llave de la muestra.
  const [on, setOn] = useState(true);
  return (
    <div class="show-keys kit-showcase-rows">
      <div class="kit-showcase-row">
        <Check checked={done} onChange={setDone}>
          Marcado
        </Check>
        <Check checked={false} disabled onChange={none}>
          Apagado
        </Check>
        <Check checked={false} label="Tildar" onChange={none} />
        {['bulonera', 'pinturería'].map((name) => (
          <Check
            key={name}
            radio
            name="showcase-supplier"
            checked={supplier === name}
            onChange={() => setSupplier(name)}
          >
            {name === 'bulonera' ? 'Uno' : 'Otro'}
          </Check>
        ))}
      </div>
      <Check checked onChange={none} detail=" · compra N.º 12 · 14/03">
        Factura A 0003-00001234
      </Check>
      <div class="kit-showcase-row">
        <Switch
          on={on}
          label="Animaciones"
          shortcut={{ screen, command: 'motion' }}
          onPress={() => setOn(!on)}
        />
        <Switch on={false} label="Apagada" onPress={none} />
        <Switch on label="No se puede cambiar" disabled onPress={none} />
        <span class="t-detail kit-showcase-row">
          Dibujo dentro de otro botón: <Switch on />
        </span>
      </div>
      <QtySample />
    </div>
  );
}

function QtySample() {
  return (
    <div class="kit-showcase-row">
      <Qty
        value="0,35"
        label="Cantidad"
        unit="kg"
        less={{ label: 'Menos', onPress: none }}
        more={{ label: 'Más', onPress: none }}
      />
      <Qty
        value="3"
        label="Cuántos"
        unit="un."
        inputMode="numeric"
        less={{ label: 'Uno menos', onPress: none }}
        more={{ label: 'Uno más', onPress: none }}
      />
      <Qty value="abc" label="A pedir" unit="un." invalid />
      <Qty
        value="2"
        label="Cuántas vuelven"
        readOnly
        disabled
        less={{ label: 'Una menos', onPress: none }}
        more={{ label: 'Una más', onPress: none }}
      />
      <span class="t-detail">
        En una celda: <Qty value="4" label="Cuántos en la celda" inline />
      </span>
    </div>
  );
}
