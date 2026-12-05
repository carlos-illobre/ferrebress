// La caja de la marca (07 · pantalla 1, R3.4): sugiere las marcas que empiezan con lo escrito, con la
// misma espera que la búsqueda, de los que siguen o de los dados de baja según el filtro. Lo que se
// escribe y las sugerencias son del que escribe (no se espejan); la marca elegida, sí.
import { searchLimits } from '@ferrebress/shared/contracts/catalog';
import { useEffect, useState } from 'preact/hooks';
import { useLatest } from '../../../platform/latest.ts';
import { useSettled } from '../../../platform/settled.ts';
import { catalogApi } from '../api.ts';
import { catalogSettings } from '../settings.ts';

export function useBrands(
  brand: string | null,
  setBrand: (brand: string | null) => void,
  discontinued: boolean,
) {
  // local: lo que se escribe en la caja, hasta elegir
  const [typed, setTyped] = useState<string>();
  // local: las sugerencias, del que escribe
  const [suggested, setSuggested] = useState<string[]>([]);
  const latest = useLatest();
  const asked = useSettled(typed, catalogSettings.settleMs);
  useEffect(() => {
    if (asked === undefined) return;
    void latest(catalogApi.brands(asked, discontinued)).then((result) => {
      if (result) setSuggested(result.ok ? result.data.brands : []);
    });
  }, [asked, discontinued]);
  const close = () => {
    setTyped(undefined);
    setSuggested([]);
  };
  return {
    // Lo escrito mientras se escribe; si no, la elegida.
    brandText: typed ?? brand ?? '',
    // La × de la caja, con algo escrito o elegido.
    canClearBrand: (typed ?? brand ?? '') !== '',
    brandMax: searchLimits.letters,
    // Vaciar la caja saca la marca.
    typeBrand: (text: string) => {
      if (text !== '') return setTyped(text.slice(0, searchLimits.letters));
      setBrand(null);
      close();
    },
    suggested: typed === undefined ? [] : suggested,
    chooseBrand: (name: string) => {
      setBrand(name);
      close();
    },
    clearBrand: () => {
      setBrand(null);
      close();
    },
    // Salir de la caja sin elegir deja la marca como estaba.
    leaveBrand: close,
  };
}
