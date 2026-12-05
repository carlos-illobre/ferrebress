// Cómo darle permiso a la cámara a una página, según el navegador (03 · R9.4): sirve a cualquier
// aplicación web que use la cámara, y no dice nada de cuál es.
const permission = {
  chrome:
    'Tocá el candado al lado de la dirección, después «Permisos» y prendé «Cámara». Volvé a abrir el lector.',
  safari: 'Andá a Ajustes → Safari → Cámara y elegí «Permitir». Volvé a abrir el lector.',
  firefox:
    'Tocá el candado al lado de la dirección y sacá el bloqueo de la cámara. Volvé a abrir el lector.',
  other:
    'Dale permiso de usar la cámara a esta página en los ajustes del navegador y volvé a abrir el lector.',
};

export function permissionHelp(userAgent: string): string {
  if (/iPhone|iPad|iPod/.test(userAgent) || /Version\/[\d.]+ .*Safari/.test(userAgent))
    return permission.safari;
  if (/Firefox|FxiOS/.test(userAgent)) return permission.firefox;
  if (/Chrome|CriOS|Edg/.test(userAgent)) return permission.chrome;
  return permission.other;
}
