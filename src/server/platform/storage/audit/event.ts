// La forma común de una acción anotada (diseño de 05, § 2): quién, a quién, qué cambió, desde dónde
// y de qué color. La comparten todos los módulos que anotan, sin saber nada de cómo se guarda.

// Quién la hizo: una persona (de la sesión o recién probada), el sistema o alguien sin entrar.
export type Actor =
  | { kind: 'person'; userId: string; name?: string }
  | { kind: 'system' }
  | { kind: 'outsider'; email?: string };

// La IA conectada que pidió la acción en nombre de la persona (diseño de 05, § 14.2): solo la pone
// `mcp`, por el actor (platform/actor.ts).
export type Via = { kind: 'ai'; name: string; connectionId: string };

// A quién o a qué: una persona, un rol, una sesión, un celular… con el nombre de ese momento.
export type Target = { kind: string; id: string; name?: string };

export type Tone = 'plain' | 'amber' | 'red';

// De un dato personal de alguien de afuera queda solo que cambió (diseño de 05, § 14.3).
export type Changes = Record<
  string,
  { before: unknown; after: unknown } | { changed: true; before?: never; after?: never }
>;

// El dispositivo en códigos (la lista cerrada de platform/device.ts), no en texto, y el nombre que le
// puso la persona en ese momento, si tiene (04 · R9).
export type DeviceCodes = { phone: boolean; browser?: string; os?: string; name?: string };

// Cómo queda una persona después de esta acción, para «(hoy: …)» y los filtros (diseño de 05, § 3).
export type PersonState = 'active' | 'deactivated' | 'deleted';
export type PersonUpdate = { userId: string; name: string; email?: string; state: PersonState };

export type AuditEvent = {
  type: string;
  at: Date;
  actor: Actor;
  via?: Via;
  // La hora en que llegó, si `at` es otra (lo hecho sin conexión); la del dispositivo, si el servidor
  // no la pudo confirmar.
  arrivedAt?: Date;
  deviceTime?: Date;
  targets?: Target[];
  changes?: Changes;
  data?: Record<string, unknown>;
  device?: DeviceCodes;
  ipAddress?: string;
  people?: PersonUpdate[];
};

// Lo que quedó guardado: con su id (año y número), su color y los nombres de ese momento.
export type StoredEvent = AuditEvent & { id: string; tone: Tone; truncated?: true };

// Cómo se calcula el color de una acción: lo da el módulo que conoce los tipos (diseño de 05, § 4).
export type ToneOf = (event: AuditEvent) => Tone;

// Los campos de `changes` de un tipo que se anotan sin valores: los da quien conoce los tipos.
export type PrivateFieldsOf = (type: string) => readonly string[];
