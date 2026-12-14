// El panel de los datos del negocio (06 · R16.2, E67; administration.md § 13.10): son un solo ajuste,
// así que lo escrito se junta en un borrador y se guarda recién cuando está todo y vale; mientras falta,
// el panel dice «Falta cargarlo». El logo se sube aparte y lo que vuelve es su huella, que va al ajuste.
import {
  type SettingKey,
  settingValue,
  vatConditions,
} from '@ferrebress/shared/contracts/administration';
import { useRef, useState } from 'preact/hooks';
import { upload } from '../../platform/server/upload.ts';
import { groupTexts } from './texts.ts';

type Business = Record<string, string | number>;
type Field = 'legalName' | 'name' | 'address' | 'pointOfSale' | 'phone';

const fields: Field[] = ['legalName', 'name', 'address', 'pointOfSale', 'phone'];
const words = groupTexts.business;
const nothing = () => {};

type Deps = {
  saved: Business | undefined;
  save: (key: SettingKey, value: never) => unknown;
};

export function useBusiness({ saved, save }: Deps) {
  // local: lo escrito hasta que está completo; lo guardado viaja como cualquier ajuste.
  const [draft, setDraft] = useState<Business>({});
  // Lo último escrito, aunque la pantalla todavía no se volvió a dibujar (dos cajas seguidas).
  const latest = useRef(draft);
  const now: Business = { ...saved, ...draft };
  const put = (field: string, value: string | number) => {
    const next = { ...saved, ...latest.current, [field]: value };
    latest.current = next;
    setDraft(next);
    if (settingValue('business', next) !== undefined) void save('business', next as never);
  };
  return {
    missing: saved === undefined,
    fields: fields.map((id) => ({ id, ...words[id], value: String(now[id] ?? '') })),
    vat: {
      ...words.vatCondition,
      value: String(now.vatCondition ?? ''),
      // La elegida, como se lee; sin elegir, nada.
      shown: vatConditions[now.vatCondition as keyof typeof vatConditions] ?? '',
      options: Object.entries(vatConditions).map(([value, label]) => ({ value, label })),
    },
    hasLogo: now.logo !== undefined,
    // Lo escrito en una caja, al salir; el punto de venta es un número.
    type: (field: Field, text: string) => put(field, field === 'pointOfSale' ? Number(text) : text),
    chooseVat: (value: string) => put('vatCondition', value),
    chooseLogo: async (file: Blob) => {
      const sent = await upload<{ logo: string }>(
        '/api/administration/business/logo',
        file,
        nothing,
      );
      if (sent !== 'cancelled' && sent.ok) put('logo', sent.data.logo);
    },
  };
}

export type BusinessPanel = ReturnType<typeof useBusiness>;
