// La hora del servidor. Las reglas la reciben de acá, así las pruebas fijan la que quieran. También el
// aviso al empezar cada día del negocio (ADR-033): uno solo para todos los módulos, así ninguno
// resuelve por su lado cuándo es medianoche en la zona del negocio.
import { type BusinessDate, businessDateOf } from '@ferrebress/shared/time/business';
import { platformSettings } from './settings.ts';

export type Clock = { now(): Date };

export const systemClock: Clock = { now: () => new Date() };

// Esperar de verdad, sin frenar el cierre del proceso; las pruebas pasan una espera que manejan ellas.
export const sleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms).unref());

// El día que empieza, su mes (`AAAA-MM`) y si el mes es otro que el del día anterior que se vio.
export type BusinessDay = { day: BusinessDate; month: string; monthChanged: boolean };

type Every = (ms: number, job: () => Promise<void>) => void;

const monthOf = (day: BusinessDate) => day.slice(0, 7);
const dayAfter = (previous: BusinessDate | undefined, day: BusinessDate): BusinessDay => ({
  day,
  month: monthOf(day),
  monthChanged: previous === undefined || monthOf(previous) !== monthOf(day),
});

// Llama a `fn` al empezar cada día del negocio. Lo revisa con `every` de la plataforma, sin un
// temporizador propio. Con `lastDay` (el último día que el módulo dejó hecho, guardado en su tabla),
// al arrancar lo llama una vez si el día cambió con el servidor apagado; la promesa termina después,
// así el módulo puede esperarla antes de atender. Lo que hace `fn` tiene que poder repetirse sin
// efecto: con varias copias del servidor corre en cada una (arquitectura, «Escala»). Si falla, se
// vuelve a probar en la vuelta siguiente, también al arrancar: `seen` es el último día hecho, y solo
// avanza cuando `fn` termina bien. Un fallo al arrancar se anota y no frena el arranque.
export async function onBusinessDay(
  { clock, every }: { clock: Clock; every: Every },
  fn: (day: BusinessDay) => Promise<void>,
  { lastDay }: { lastDay?: () => Promise<BusinessDate | undefined> } = {},
): Promise<void> {
  const today = () => businessDateOf(clock.now());
  const started = today();
  let seen: BusinessDate | undefined = started;
  const check = async () => {
    const day = today();
    if (day === seen) return;
    await fn(dayAfter(seen, day));
    seen = day;
  };
  every(platformSettings.businessDayCheckMs, check);
  if (!lastDay) return;
  const last = await lastDay();
  if (last !== undefined && last >= started) return;
  seen = last;
  await check().catch((error: unknown) => console.error(error));
}
