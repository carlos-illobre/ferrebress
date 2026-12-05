// La dirección espejada (diseño de 03, § 5.4): viaja solo `{ path, search }`, nunca lo que va después
// del `#` (ahí van los códigos) ni el estado del historial. La que llega del otro entra al historial,
// así «Atrás» funciona en cada uno, y no se vuelve a mandar; pasar de un elemento a otro de la misma
// lista (de un producto a otro) o volver a la lista reemplaza el paso, así «Atrás» no los recorre de a
// uno (diseño de 07a2, § 1). La guarda de lo sin guardar la pregunta
// quien navega: el otro tiene lo mismo escrito y aplica sin preguntar. Solo se va a una dirección que
// `allowed` acepta (las del menú): lo que llega del otro no lleva a cualquier lado (seguridad, 5).
import * as z from 'zod/mini';
import { navigate, route } from '../router.ts';
import type { Mirror } from './registry.ts';

const place = z.strictObject({
  path: z.string().check(z.regex(/^\/[A-Za-z0-9/_-]{0,200}$/)),
  search: z.string().check(z.maxLength(400), z.regex(/^(\?[^#]*)?$/)),
});
type Place = z.infer<typeof place>;

const placeOf = (): Place => ({ path: route.get().path, search: route.get().search });
const same = (a: Place, b: Place) => a.path === b.path && a.search === b.search;

const parentOf = (path: string) => path.slice(0, path.lastIndexOf('/'));

// Otro de la misma lista (la misma dirección salvo lo último) o la lista de la que se venía.
export const replaces = (from: string, to: string) =>
  (parentOf(from) === parentOf(to) && from.split('/').length > 2) || from.startsWith(`${to}/`);

export function bindRoute(mirror: Mirror, allowed: (path: string) => boolean): () => void {
  const value = mirror.register('frame.route', placeOf(), place);
  let applying = false;
  const stopLocal = route.subscribe(() => {
    if (!applying && !same(placeOf(), value.get())) value.set(placeOf());
  });
  const stopRemote = value.subscribe((next) => {
    if (same(next, placeOf()) || !allowed(next.path)) return;
    applying = true;
    const replace = replaces(route.get().path, next.path);
    navigate(next.path + next.search, { force: true, replace });
    applying = false;
  });
  return () => {
    stopLocal();
    stopRemote();
    value.release();
  };
}
