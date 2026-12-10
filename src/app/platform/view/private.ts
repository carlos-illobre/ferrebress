// Lo privado: lo que la aplicación declara privado (los datos personales de terceros y todo lo que pide
// un permiso para verse, lo tenga o no quien mira; qué es, lo dice cada módulo) se marca con esto para
// que la captura de un aviso lo tape (ADR-051). La vista no sabe cómo se marca. Parte del contrato de
// las vistas (ADR-019).
export const privateProps = (): { 'data-private': '' } => ({ 'data-private': '' });
