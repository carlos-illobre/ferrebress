// La aplicación entera, sin dibujo (ADR-019; diseño de 01, § 5, «Al abrir la aplicación»): manda
// primero la salida pendiente, pregunta /api/start y dice si va el marco (hay sesión) o la entrada
// (no hay); sin nadie guardado, la entrada se dibuja antes de que conteste. Si la sesión se cierra
// mientras se usa, la entrada aparece encima de lo que había, sin perderlo (R3.4). Atiende también la
// dirección del QR (/link#<código>), la cámara de «Escanear» y el manual, que va encima de todo.

import type { Environment } from '@ferrebress/shared/contracts/header/server-header';
import type { StartResponse } from '@ferrebress/shared/contracts/sign-in';
import {
  businessTimeZone,
  isTimeZone,
  setBusinessTimeZone,
} from '@ferrebress/shared/time/business';
import { useEffect, useRef, useState } from 'preact/hooks';
import { watchDeviceLink } from '../modules/device-link/index.ts';
import {
  announceUpdate,
  forgetReport,
  updateOnOpen,
  watchBackground,
  watchCrashes,
} from '../modules/frame/index.ts';
import { manualPath } from '../modules/manual/index.ts';
import {
  confirmed,
  hasPendingSignOut,
  linkPath,
  pendingEntries,
  person,
  rejectedBefore,
  sendPending,
  signInApi,
  signOut,
  unknownToServer,
  useNonceRenewal,
  usePhoneCode,
  watchOffline,
  watchPermissions,
} from '../modules/sign-in/index.ts';
import { useCurrent } from '../platform/current.ts';
import { readStored, store } from '../platform/device/storage.ts';
import { clearHash, navigate, route } from '../platform/router.ts';
import { sessionClosed } from '../platform/server/api.ts';
import { useReconnect } from '../platform/server/reconnect.ts';
import { startParts } from '../platform/server/start-parts.ts';
import { useStore } from '../platform/store.ts';

// Sin conexión al abrir, no se sabe nada del servidor: se sigue con lo guardado (R3.6), también
// el último ambiente, para que el de pruebas siga con su marco y su menú (00 · R10.1).
export const environmentKey = 'environment';
// La zona horaria del negocio (06 · R5): llega con /api/start y se guarda, así sin conexión las horas
// salen igual (diseño de 06, § 5). Sin ninguna guardada, la del navegador, que en el local es la misma.
const zoneKey = 'businessTimeZone';
// La guardada se valida: una que el navegador no conoce rompería cada fecha (revisión de seguridad
// de 06, 7.4).
function applyZone(zone: string | undefined): string {
  if (zone && isTimeZone(zone)) setBusinessTimeZone(zone);
  return businessTimeZone();
}
const unknown = (): StartResponse => ({
  environment: readStored<Environment>(environmentKey) ?? 'production',
  version: '',
  googleClientId: '',
  googleScriptUrl: '',
  businessTimeZone: applyZone(readStored<string>(zoneKey)),
});

async function boot(): Promise<StartResponse | undefined> {
  await sendPending();
  const start = await signInApi.start();
  if (!start.ok) return unknown();
  startParts.set(start.data.parts ?? {});
  store(environmentKey, start.data.environment);
  store(zoneKey, applyZone(start.data.businessTimeZone));
  // Recién abierta, con una versión nueva en el servidor, se actualiza antes de que se use (R5.2).
  if (updateOnOpen(start.data.version)) return undefined;
  // Una sesión abierta sin conexión que todavía no se pudo confirmar sigue (15 · R2.7); una que el
  // servidor no confirmó vuelve a mostrar la entrada encima (R3.2).
  if (start.data.person || !unknownToServer()) confirmed(start.data.person);
  // Una sesión que venció con la aplicación cerrada borra también el aviso guardado de «Algo salió
  // mal», como la que vence con ella abierta (00 · R9.4): es de la persona anterior.
  if (!start.data.person && !unknownToServer()) forgetReport();
  const rejected = rejectedBefore();
  if (rejected && !start.data.person) sessionClosed.set(rejected);
  return start.data;
}

// Al volver la conexión, el servidor revisa la sesión: si venció durante el corte, aparece la
// entrada encima de lo que había (R3.6, E28b).
async function recheck(): Promise<void> {
  await sendPending();
  if (!person.get() || unknownToServer()) return;
  const start = await signInApi.start();
  if (!start.ok) return;
  startParts.set(start.data.parts ?? {});
  if (!start.data.person) sessionClosed.set('unknown');
}

// Salir borra también el aviso de «Algo salió mal» guardado (diseño de 01, § 7).
export async function leave(): Promise<void> {
  forgetReport();
  await signOut();
}

// El código que trajo la dirección: se lee una vez y se borra, para que no quede en el historial.
function takeCode(): string | undefined {
  const { path, hash } = route.get();
  if (path !== linkPath || !hash) return undefined;
  clearHash();
  navigate('/', { replace: true });
  return hash;
}

// Sin nadie guardado en el dispositivo, lo más probable es la entrada: se dibuja sin esperar al
// servidor, así el marco de Google y el QR cargan mientras tanto (el botón de Google espera el
// nonce). No si hay una salida pendiente, que tiene que salir antes que cualquier otro pedido.
const early = (): StartResponse | undefined =>
  person.get() || hasPendingSignOut() || pendingEntries.get() > 0 ? undefined : unknown();

// Lo que se escucha mientras la aplicación está abierta: los errores, el segundo plano, la conexión,
// los permisos y el vínculo con el otro dispositivo.
const watchWhileOpen = () => [
  watchCrashes(),
  // Una sesión que se cierra (vence, la cierran desde otro lado) borra también el aviso guardado,
  // como «Salir» (00 · R9.4).
  sessionClosed.subscribe((reason) => {
    if (reason) forgetReport();
  }),
  watchBackground(),
  watchOffline(),
  watchPermissions(),
  watchDeviceLink(),
];

// Al abrir: arranca, lee el código del QR si vino en la dirección, y escucha lo que pasa mientras
// la aplicación está abierta (la red, los errores, el segundo plano).
function useStart(scan: (code: string) => void) {
  const scanned = useCurrent(scan);
  const [start, setStart] = useState<StartResponse | undefined>(early);
  const booted = useRef(false);
  const who = useStore(person);
  const closed = useStore(sessionClosed);

  useEffect(() => {
    const linked = takeCode();
    void boot().then((started) => {
      if (!started) return;
      booted.current = true;
      setStart(started);
      announceUpdate();
      if (linked) scanned(linked);
    });
    const retry = () => void recheck();
    addEventListener('online', retry);
    const stops = watchWhileOpen();
    return () => {
      removeEventListener('online', retry);
      for (const stop of stops) stop();
    };
  }, []);

  // La entrada necesita un nonce de Google sin usar: al salir, al cerrarse la sesión y cuando el
  // que tenía venció, se pide otro.
  const refresh = () => void signInApi.start().then((again) => again.ok && setStart(again.data));
  // Con la entrada abierta, solo hace falta otro nonce: un pedido mínimo, que en el celular se paga
  // con datos (01 · R2.1).
  const renew = () =>
    void signInApi.nonce().then((fresh) => {
      if (fresh.ok) setStart((now) => now && { ...now, googleNonce: fresh.data.nonce });
    });
  useEffect(() => {
    if (closed) refresh();
  }, [closed]);
  useEffect(() => {
    if (who && closed) sessionClosed.set(undefined);
    if (!who && booted.current) refresh();
  }, [who]);

  return { start, who, closed, refresh, renew };
}

// Lo que la vista necesita para armar la aplicación: qué va (la entrada, el marco, el manual, la
// cámara), con qué datos, y lo que se puede hacer.
export function useApp() {
  // local: la cámara de «Escanear» es de este celular.
  const [camera, setCamera] = useState(false);
  const code = usePhoneCode();
  const { start, who, closed, refresh, renew } = useStart((linked) => void code.scanned(linked));
  // El manual va encima de todo, haya o no sesión (00 · R6.2): el marco queda debajo, oculto y sin
  // tocarse, con lo que se estaba haciendo; la entrada se desmonta, así se cierran su canal del QR y
  // la renovación de Google (ADR-003), y al volver se monta de nuevo.
  const manual = useStore(route).path === manualPath;
  const signInFirst = code.state.step === 'sign-in-first';
  const entrance = (!who || !!closed || signInFirst) && !manual;
  useNonceRenewal(start?.googleNonce, entrance, renew);
  // Con la entrada apagada por un pedido que falló teniendo red, se vuelve a probar con el mismo
  // pedido mínimo del nonce (01 · R2.8); con una entrada sin conexión por confirmar, mandándola
  // (15 · R3).
  const pending = useStore(pendingEntries) > 0;
  useReconnect(entrance || pending, () => {
    if (pending) void recheck();
    if (entrance) renew();
  });
  return {
    start,
    who,
    closed,
    testing: !!start && start.environment !== 'production',
    manual,
    entrance,
    signInFirst,
    code,
    refresh,
    leave,
    camera,
    openCamera: () => setCamera(true),
    closeCamera: () => setCamera(false),
    scanned(read: string) {
      setCamera(false);
      void code.scanned(read);
    },
  };
}
