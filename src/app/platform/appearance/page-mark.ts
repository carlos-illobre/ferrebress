// Una marca en <html> que leen las hojas de estilo (`data-<nombre>`), para cualquier aplicación: así
// lo que cambia cómo se ve toda la página (el modo, lo tapado) se resuelve en el CSS, sin volver a
// dibujar nada. Sin valor, la marca se saca. Quien decide qué marca poner es el módulo que la usa.
export function markPage(name: string, value: string | undefined): void {
  if (value === undefined) delete document.documentElement.dataset[name];
  else document.documentElement.dataset[name] = value;
}
