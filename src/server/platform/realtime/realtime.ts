// El canal en tiempo real del servidor, armado (diseño de 03, § 3, y ADR-017): los temas que declara
// cada módulo, la central, los topes, las rutas y el latido. Es lo que la plataforma le da a cada
// módulo como `realtime`: declarar un tema, publicar en una clave y soltar una clave, saber quién
// espera un tema y mandarle a un solo dispositivo.
import type { DeviceNames } from '../device-names.ts';
import type { Events, ServerEvents } from '../events.ts';
import type { Http } from '../http.ts';
import type { RateLimiter } from '../limits/rate-limit.ts';
import type { SessionGate } from '../session.ts';
import { createAdmission, realtimeSettings } from './admission.ts';
import { createHub, type Hub } from './hub.ts';
import { registerRealtimeRoutes } from './routes.ts';
import { createTopics, type TopicDefinition } from './topics.ts';

type Deps = {
  http: Http;
  sessions: SessionGate;
  limiter: RateLimiter;
  events: Events;
  devices: DeviceNames;
  every(ms: number, job: () => Promise<void>): void;
};

// Un dispositivo que espera un tema: su nombre, si la persona le puso uno (04 · R9), y si no, cuál es.
export type DeviceListening = { deviceId: string; name: string | null; deviceLabel: string };

// Sin clave, qué dispositivos esperan el tema (ADR-033); con clave, cuántas pestañas la escuchan.
function listenersOf(hub: Hub, devices: DeviceNames) {
  function listeners(name: string): DeviceListening[];
  function listeners(name: string, key: string): number;
  function listeners(name: string, key?: string): DeviceListening[] | number {
    if (key !== undefined) return hub.listeners(name, key);
    return hub.devicesListening(name).map(({ deviceId, deviceLabel }) => ({
      ...{ deviceId, deviceLabel },
      name: devices.nameOf(deviceId) ?? null,
    }));
  }
  return listeners;
}

export function createRealtime({ http, sessions, limiter, events, devices, every }: Deps) {
  const topics = createTopics();
  const hub = createHub(topics);
  const admission = createAdmission(limiter);
  registerRealtimeRoutes({ http, hub, sessions, admission });
  sessions.onEnded((session) => hub.closeSession(session.id));

  // Un solo temporizador para todos los canales: el latido, y cerrar los de una sesión que venció
  // sin que nadie lo dijera (tener el canal abierto no cuenta como uso de la sesión).
  every(realtimeSettings.beatEveryMs, async () => {
    for (const channel of [...hub.channels.values()]) {
      const { owner } = channel;
      if (owner.kind === 'session' && !sessions.isOpen(owner.session.id))
        channel.close('session-ended');
      else channel.beat();
    }
  });

  return {
    // Declarar un tema: sumar uno no toca el canal.
    topic<P, E>(definition: TopicDefinition<P, E>): void {
      topics.define(definition);
      // Después de todo lo que corre al confirmar (una memoria de permisos que se borra), sea cual
      // sea el orden en que se registraron los módulos.
      for (const name of definition.recheckOn ?? [])
        events.on(
          name as keyof ServerEvents,
          async () => () => queueMicrotask(() => void hub.recheck(definition.name)),
        );
    },
    publish: hub.publish,
    topics: () => topics.list().map(({ name, anonymous }) => ({ name, anonymous: !!anonymous })),
    drop: hub.drop,
    listeners: listenersOf(hub, devices),
    // Le manda a un solo dispositivo, en las pestañas que esperan ese tema (ADR-083).
    sendTo: hub.sendTo,
  };
}

export type Realtime = ReturnType<typeof createRealtime>;
