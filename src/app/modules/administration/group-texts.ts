// Los textos de Administración en la 1.5, por grupos (maqueta final, desktop/administration y
// phone/administration): aparte de los de la vista básica (texts.ts), que se van con ella.

type Labels = Partial<Record<string, string>>;

export const groupTexts = {
  groups: 'Grupos',
  // El nombre de la lista de los grupos, como la maqueta.
  topics: 'Temas',
  settings: 'Los ajustes',
  forAll: {
    long: 'Vale para todos · se guarda al cambiarlo',
    short: 'Valen para todos',
    help: 'Lo que se fija acá vale para todos los dispositivos, desde su próximo pedido al servidor. Cada ajuste se guarda al cambiarlo y se puede deshacer unos segundos.',
    // Lo que dice su «?» y el título del globo.
    ask: 'Cómo funciona',
    title: 'Administración',
  },
  readOnly: 'Solo para ver: cambiarlos pide «Cambiar los ajustes»',
  readOnlyHelp: { ask: 'Quién lo tiene', title: 'Sin permiso para cambiar' },
  // En el celular, la zona dice la hora: «Buenos Aires · son las 11:47».
  zoneNow: 'son las',
  back: 'Atrás',
  jumps: 'Administración',
  // El acceso que vuelve a los ajustes desde otra pantalla de Administración (R1.10).
  settingsJump: { long: 'Ajustes', short: 'Ajustes' },
  // Los paneles con título dentro de un grupo, como la maqueta.
  blocks: {
    photos: 'Las fotos de los productos',
    files: 'Los archivos de las listas',
    entry: 'La entrada',
  },
  zone: {
    name: 'Zona horaria del negocio',
    help: 'Se fijó al instalar y no se cambia desde acá: correría el día de las ventas y el cierre de la caja.',
  },
  // Lo que haría cada opción, plegado (§ 13.5): el desplegable de cada ajuste y la línea de su fila.
  previews: {
    rounding: 'Cuántos precios cambian',
    day: 'Un día en el mostrador',
    pairing: 'Hasta cuándo dura',
  },
  effect: (option: string, said: string) => `${option} · ${said}`,
  // Las unidades cortas de la maqueta, donde no son las de la vista básica; la que va aparte de sus
  // opciones; y lo que dice cada grupo en la lista del celular.
  units: { googleAttempts: 'por min', passkeyAttempts: 'por min' } as Labels,
  suffixes: { offlineHours: 'horas' } as Labels,
  lines: {
    rounding: (step: string) => `Redondeo ${step}`,
    margins: (margins: string) => `márgenes ${margins} %`,
    review: (percent: number) => `revisar desde ${percent} %`,
    idle: (minutes: number) => `Sin uso ${minutes} min`,
    offline: (hours: number) => `sin conexión ${hours} h`,
  },
  margin: (n: number) => `Margen rápido ${n}`,
  key: (n: number) => `Tecla ${n}`,
  business: {
    missing: 'Falta cargarlo',
    legalName: { label: 'Razón social', hint: 'Como figura en ARCA' },
    name: { label: 'Nombre de fantasía', hint: 'Lo que dice el cartel' },
    address: { label: 'Domicilio', hint: 'Calle, número y localidad' },
    vatCondition: { label: 'Condición frente al IVA', hint: 'Elegila' },
    pointOfSale: { label: 'Punto de venta', hint: 'De 1 a 99.999' },
    phone: { label: 'Teléfono', hint: '11 5555-0100' },
    logo: 'Logo',
    chooseLogo: 'Elegir el logo',
    changeLogo: 'Cambiar',
  },
  ok: 'Entendido',
};
